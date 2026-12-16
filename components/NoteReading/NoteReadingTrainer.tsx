"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAudioContext, midiToFrequency, pluckFrequency } from "@/lib/synth";
import { logPractice } from "@/lib/practiceLog";
import {
  CLEFS,
  LETTERS,
  LEVELS,
  ledgerLines,
  noteKey,
  noteLabel,
  noteMidi,
  notePool,
  pickNote,
  staffPosition,
  type ClefId,
  type Letter,
  type Level,
  type StaffNote,
} from "@/lib/noteReading";

const ROUND = 20;
const STORAGE_KEY = "gtp-note-reading";

interface Saved {
  best: Record<string, { correct: number; avgMs: number }>;
  misses: Record<string, Record<string, number>>;
}

function load(): Saved {
  try {
    const s = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    return { best: s?.best && typeof s.best === "object" ? s.best : {}, misses: s?.misses && typeof s.misses === "object" ? s.misses : {} };
  } catch {
    return { best: {}, misses: {} };
  }
}

function save(s: Saved) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // Not saved.
  }
}

const GAP = 12;
const TOP = 46;
const W = 240;

/** One note on a five-line staff, with clef, ledger lines and accidental. */
function Staff({ note, clef, result }: { note: StaffNote; clef: ClefId; result: boolean | null }) {
  const pos = staffPosition(note, clef);
  const bottomY = TOP + GAP * 4;
  const y = (p: number) => bottomY - (p * GAP) / 2;
  const x = 150;
  const colour = result === null ? "currentColor" : result ? "var(--in-tune)" : "var(--off)";
  const glyph = clef === "treble" ? "𝄞" : clef === "bass" ? "𝄢" : "𝄡";
  const glyphY = clef === "treble" ? y(2) + 16 : clef === "bass" ? y(6) + 10 : y(4) + 15;
  const glyphSize = clef === "treble" ? 64 : 46;
  return (
    <svg viewBox={`0 0 ${W} ${TOP * 2 + GAP * 4}`} className="mx-auto w-full max-w-sm text-ink" role="img" aria-label={`${CLEFS[clef].name} staff with a note`}>
      {[0, 2, 4, 6, 8].map((p) => (
        <line key={p} x1={8} x2={W - 8} y1={y(p)} y2={y(p)} stroke="currentColor" strokeWidth={1.2} opacity={0.75} />
      ))}
      <text
        x={14}
        y={glyphY}
        fontSize={glyphSize}
        fill="currentColor"
        style={{ fontFamily: "'Noto Music','Bravura','Segoe UI Symbol','Apple Symbols','Symbola',serif" }}
      >
        {glyph}
      </text>
      {ledgerLines(pos).map((p) => (
        <line key={p} x1={x - 15} x2={x + 15} y1={y(p)} y2={y(p)} stroke="currentColor" strokeWidth={1.2} />
      ))}
      {note.accidental !== 0 && (
        <text x={x - 30} y={y(pos) + 7} fontSize={22} fill={colour} fontWeight={700}>
          {note.accidental === 1 ? "♯" : "♭"}
        </text>
      )}
      <ellipse cx={x} cy={y(pos)} rx={8} ry={5.8} transform={`rotate(-20 ${x} ${y(pos)})`} fill={colour} />
      {/* Stem up below the middle line, down from it upward. */}
      {pos < 4 ? (
        <line x1={x + 7.4} x2={x + 7.4} y1={y(pos)} y2={y(pos) - 40} stroke={colour} strokeWidth={1.5} />
      ) : (
        <line x1={x - 7.4} x2={x - 7.4} y1={y(pos)} y2={y(pos) + 40} stroke={colour} strokeWidth={1.5} />
      )}
    </svg>
  );
}

export function NoteReadingTrainer() {
  const [mounted, setMounted] = useState(false);
  const [clef, setClef] = useState<ClefId>("treble");
  const [level, setLevel] = useState<Level>("lines-spaces");
  const [saved, setSaved] = useState<Saved>({ best: {}, misses: {} });
  const [phase, setPhase] = useState<"ready" | "playing" | "done">("ready");
  const [note, setNote] = useState<StaffNote | null>(null);
  const [asked, setAsked] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [accidental, setAccidental] = useState<-1 | 0 | 1>(0);
  const [roundMisses, setRoundMisses] = useState<string[]>([]);
  const [newBest, setNewBest] = useState(false);
  const shownAt = useRef(0);
  const nextTimer = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
    setSaved(load());
    return () => {
      if (nextTimer.current) window.clearTimeout(nextTimer.current);
    };
  }, []);

  const key = `${clef}|${level}`;

  const ask = useCallback(
    (prev: StaffNote | null) => {
      const pool = notePool(clef, level);
      const n = pickNote(pool, prev, saved.misses[key] ?? {});
      setNote(n);
      setResult(null);
      setAccidental(0);
      shownAt.current = performance.now();
    },
    [clef, level, saved.misses, key],
  );

  const start = () => {
    setAsked(0);
    setCorrect(0);
    setStreak(0);
    setTimes([]);
    setRoundMisses([]);
    setNewBest(false);
    setPhase("playing");
    ask(null);
  };

  const answer = useCallback(
    (letter: Letter) => {
      if (phase !== "playing" || !note || result !== null) return;
      const ok = letter === note.letter && accidental === note.accidental;
      const ms = performance.now() - shownAt.current;
      setResult(ok);
      setAsked((a) => a + 1);
      setTimes((t) => [...t, ms]);
      const ctx = getAudioContext();
      pluckFrequency(ctx, midiToFrequency(noteMidi(note)), ctx.currentTime + 0.02, 0.25, 1.2);
      if (ok) {
        setCorrect((c) => c + 1);
        setStreak((s) => s + 1);
      } else {
        setStreak(0);
        setRoundMisses((m) => [...m, noteKey(note)]);
      }
      setSaved((s) => {
        const misses = { ...s.misses, [key]: { ...(s.misses[key] ?? {}) } };
        const k = noteKey(note);
        misses[key][k] = Math.max(0, (misses[key][k] ?? 0) + (ok ? -1 : 2));
        const next = { ...s, misses };
        save(next);
        return next;
      });
      nextTimer.current = window.setTimeout(
        () => {
          if (asked + 1 >= ROUND) {
            setPhase("done");
            logPractice("note-reading");
          } else ask(note);
        },
        ok ? 550 : 1300,
      );
    },
    [phase, note, result, accidental, key, ask, asked],
  );

  // Save the round's best when it ends.
  useEffect(() => {
    if (phase !== "done") return;
    const avgMs = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    setSaved((s) => {
      const prev = s.best[key];
      const better = !prev || correct > prev.correct || (correct === prev.correct && avgMs < prev.avgMs);
      if (!better) return s;
      setNewBest(true);
      const next = { ...s, best: { ...s.best, [key]: { correct, avgMs: Math.round(avgMs) } } };
      save(next);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      const k = e.key.toUpperCase();
      if ((LETTERS as readonly string[]).includes(k)) {
        e.preventDefault();
        answer(k as Letter);
      } else if (e.key === "Enter" && phase !== "playing") {
        e.preventDefault();
        start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!mounted) return <div className="w-full max-w-3xl mx-auto px-4 sm:px-6"><div className="h-[30rem] rounded-3xl border border-line bg-surface-sunken/30" /></div>;

  const best = saved.best[key];
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length / 100) / 10 : 0;
  const toughest = Object.entries(saved.misses[key] ?? {})
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([k]) => k);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 flex flex-col gap-4">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-5 sm:p-8 backdrop-blur-md shadow-2xl">
        <div className="flex flex-wrap gap-3">
          <div className="flex rounded-full border border-line-strong p-0.5" role="group" aria-label="Clef">
            {(Object.keys(CLEFS) as ClefId[]).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={clef === c}
                disabled={phase === "playing"}
                onClick={() => setClef(c)}
                className={cn("rounded-full px-3 py-1.5 text-xs font-bold capitalize transition-colors", clef === c ? "bg-brass text-brass-contrast" : "text-ink-muted hover:text-ink disabled:opacity-50")}
              >
                {c}
              </button>
            ))}
          </div>
          <select
            value={level}
            disabled={phase === "playing"}
            onChange={(e) => setLevel(e.target.value as Level)}
            aria-label="Level"
            className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink"
          >
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {phase === "playing" && note ? (
          <>
            <div className="mt-4 flex items-center justify-between text-xs text-ink-muted tabular-nums">
              <span>
                {asked + (result === null ? 1 : 0)} / {ROUND}
              </span>
              <span>
                Correct {correct} · streak <strong className="text-brass">{streak}</strong>
              </span>
            </div>
            <div className="mt-2">
              <Staff note={note} clef={clef} result={result} />
            </div>
            <p className="min-h-[1.75rem] text-center text-lg font-bold" role="status" aria-live="polite">
              {result === null ? "" : result ? <span className="text-in-tune">{noteLabel(note)} ✓</span> : <span className="text-off">It was {noteLabel(note)}{note.octave}</span>}
            </p>
            {level === "accidentals" && (
              <div className="mx-auto mt-2 flex w-max rounded-full border border-line-strong p-0.5" role="group" aria-label="Accidental">
                {([[-1, "♭"], [0, "♮"], [1, "♯"]] as const).map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={accidental === v}
                    onClick={() => setAccidental(v)}
                    className={cn("rounded-full px-4 py-1 text-lg font-bold", accidental === v ? "bg-brass text-brass-contrast" : "text-ink-muted")}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-4 grid grid-cols-7 gap-1.5" role="group" aria-label="Which note?">
              {LETTERS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => answer(l)}
                  disabled={result !== null}
                  className="rounded-xl border border-line-strong bg-surface/60 py-3.5 text-lg font-bold text-ink hover:border-brass/50 hover:text-brass disabled:opacity-60"
                >
                  {l}
                </button>
              ))}
            </div>
            <p className="mt-2 text-center text-2xs text-ink-subtle">Keyboard: press the letter A–G.</p>
          </>
        ) : phase === "done" ? (
          <div className="mt-6 text-center" role="status">
            <p className="eyebrow">Round complete</p>
            <p className="mt-1 text-5xl font-bold text-ink tabular-nums">
              {correct}/{ROUND}
            </p>
            <p className="mt-1 text-sm text-ink-muted">Average {avg}s per note</p>
            {newBest && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-brass">
                <Trophy className="h-4 w-4" /> New best for {CLEFS[clef].name.toLowerCase()}
              </p>
            )}
            {roundMisses.length > 0 && (
              <p className="mt-3 text-sm text-ink-muted">
                Missed: <span className="font-mono text-ink">{[...new Set(roundMisses)].join(", ")}</span> — they will come up more often next time.
              </p>
            )}
            <button type="button" onClick={start} className="mt-5 inline-flex items-center gap-2 rounded-full bg-brass px-6 py-3 text-sm font-bold text-brass-contrast hover:bg-brass-hover">
              <RotateCcw className="h-4 w-4" /> Another round
            </button>
          </div>
        ) : (
          <div className="mt-6 text-center">
            <p className="text-lg text-ink-muted">
              {ROUND} notes on the {CLEFS[clef].name.toLowerCase()}. Name each one as fast as you can.
            </p>
            <p className="mt-1 text-sm text-ink-subtle">
              Lines: {CLEFS[clef].lines}. Spaces: {CLEFS[clef].spaces}.
            </p>
            <button type="button" onClick={start} className="mt-5 inline-flex items-center gap-2 rounded-full bg-brass px-7 py-3 text-sm font-bold text-brass-contrast hover:bg-brass-hover">
              <Play className="h-4 w-4" /> Start
            </button>
            {best && (
              <p className="mt-3 text-sm text-ink-muted">
                Best: <strong className="text-ink">{best.correct}/{ROUND}</strong> at {(best.avgMs / 1000).toFixed(1)}s a note
              </p>
            )}
          </div>
        )}
      </div>
      {toughest.length > 0 && phase !== "playing" && (
        <p className="text-center text-xs text-ink-muted">
          Notes you find hardest on this clef: <span className="font-mono text-ink">{toughest.join(", ")}</span>
        </p>
      )}
    </div>
  );
}
