"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Check, Minus, Play, Plus, RotateCcw, Share2, Square, Swords, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import ChordDiagram from "@/components/Chords/ChordDiagram";
import { CHORDS } from "@/lib/chords";
import { clickAt, getAudioContext } from "@/lib/synth";
import { logPractice } from "@/lib/practiceLog";
import {
  CHANGE_CHORDS,
  CHANGE_SECONDS,
  STARTER_PAIRS,
  changesVerdict,
  loadChanges,
  pairKey,
  parsePair,
  sanitizeCount,
  saveChange,
  type ChangesData,
} from "@/lib/chordChanges";

const BY_ASCII = new Map(CHORDS.map((c) => [c.ascii, c]));
const chordOf = (ascii: string) => BY_ASCII.get(ascii);
const display = (ascii: string) => chordOf(ascii)?.name ?? ascii;

type Phase = "setup" | "countdown" | "running" | "review" | "saved";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** A small line of the last sessions, oldest left — progress at a glance. */
function Sparkline({ counts }: { counts: number[] }) {
  if (counts.length < 2) return null;
  const w = 220;
  const h = 48;
  const max = Math.max(...counts, 10);
  const pts = counts.map((c, i) => `${(i / (counts.length - 1)) * (w - 8) + 4},${h - 4 - (c / max) * (h - 8)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-12 w-full max-w-[220px] text-brass" role="img" aria-label={`Last ${counts.length} sessions: ${counts.join(", ")}`}>
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function ChordPicker({ value, onChange, other, label }: { value: string; onChange: (v: string) => void; other: string; label: string }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-line-strong bg-surface px-3 py-2.5 font-mono text-base font-bold text-ink"
      >
        {CHANGE_CHORDS.filter((c) => c !== other).map((c) => (
          <option key={c} value={c}>
            {display(c)}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ChordChanges() {
  const [mounted, setMounted] = useState(false);
  const [a, setA] = useState("A");
  const [b, setB] = useState("D");
  const [data, setData] = useState<ChangesData>({});
  const [phase, setPhase] = useState<Phase>("setup");
  const [count, setCount] = useState(0);
  const [left, setLeft] = useState(CHANGE_SECONDS);
  const [countdown, setCountdown] = useState(3);
  const [vs, setVs] = useState<number | null>(null);
  const [saved, setSaved] = useState<{ newBest: boolean } | null>(null);
  const [shareState, setShareState] = useState<"copied" | "failed" | null>(null);
  const timers = useRef<number[]>([]);
  const endsAt = useRef(0);

  useEffect(() => {
    setMounted(true);
    setData(loadChanges());
    const params = new URLSearchParams(window.location.search);
    const pair = parsePair(params.get("pair"));
    if (pair) {
      setA(pair[0]);
      setB(pair[1]);
      const n = Number(params.get("vs"));
      if (Number.isFinite(n) && n > 0) setVs(sanitizeCount(n));
    }
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, []);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const start = () => {
    clear();
    const ctx = getAudioContext();
    const t0 = ctx.currentTime + 0.05;
    // Three count-in clicks, then a high click for "go" and one at the end.
    [0, 1, 2].forEach((i) => clickAt(ctx, t0 + i, false));
    clickAt(ctx, t0 + 3, true);
    clickAt(ctx, t0 + 3 + CHANGE_SECONDS, true);
    setCount(0);
    setSaved(null);
    setCountdown(3);
    setPhase("countdown");
    [1, 2].forEach((i) => timers.current.push(window.setTimeout(() => setCountdown(3 - i), i * 1000)));
    timers.current.push(
      window.setTimeout(() => {
        endsAt.current = performance.now() + CHANGE_SECONDS * 1000;
        setLeft(CHANGE_SECONDS);
        setPhase("running");
      }, 3000),
    );
  };

  // Seconds left, and the end of the minute.
  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      const s = Math.max(0, Math.ceil((endsAt.current - performance.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        window.clearInterval(id);
        setPhase("review");
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [phase]);

  const tap = useCallback(() => {
    if (phase === "running") setCount((c) => c + 1);
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.key !== " " && e.key !== "Enter")) return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, a, button:not([data-tap])")) return;
      if (phase !== "running") return;
      e.preventDefault();
      tap();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, tap]);

  const stop = () => {
    clear();
    setPhase("setup");
  };

  const save = () => {
    const result = saveChange(a, b, count, today());
    logPractice("chord-changes");
    setData(loadChanges());
    setSaved({ newBest: result.newBest });
    setPhase("saved");
  };

  const share = async () => {
    const url = `https://www.guitartunepro.com/chord-changes?pair=${encodeURIComponent(`${a}~${b}`)}&vs=${count}`;
    const text = `I switched ${display(a)} ↔ ${display(b)} ${count} times in one minute 🎸 Can you beat it?`;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareState("copied");
    } catch (error) {
      if ((error as DOMException)?.name !== "AbortError") setShareState("failed");
    }
    window.setTimeout(() => setShareState(null), 2500);
  };

  if (!mounted) {
    return <div className="w-full max-w-3xl mx-auto px-4 sm:px-6"><div className="h-[30rem] rounded-3xl border border-line bg-surface-sunken/30" /></div>;
  }

  const record = data[pairKey(a, b)];
  const history = record ? [...record.history].reverse().map((h) => h.count) : [];
  const chordA = chordOf(a);
  const chordB = chordOf(b);
  const tried = STARTER_PAIRS.filter(([x, y]) => data[pairKey(x, y)]);
  const suggestion = STARTER_PAIRS.find(([x, y]) => !data[pairKey(x, y)]);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 flex flex-col gap-5">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-5 sm:p-8 backdrop-blur-md shadow-2xl">
        {vs !== null && phase !== "saved" && (
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-brass/40 bg-brass/10 px-4 py-3 text-sm text-ink">
            <Swords className="h-5 w-5 shrink-0 text-brass" />
            <p>
              <strong>You&apos;ve been challenged:</strong> a friend made <strong>{vs}</strong> changes between {display(a)} and{" "}
              {display(b)} in a minute. Beat it!
            </p>
          </div>
        )}

        {/* The two chords */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
          {[chordA, chordB].map((chord, i) => (
            <div key={i} className={cn("text-center", i === 1 && "col-start-3")}>
              <p className="font-mono text-3xl font-bold text-ink">{chord?.name ?? (i ? b : a)}</p>
              {chord && (
                <ChordDiagram voicing={chord.voicings[0]} title={`${chord.name} chord, ${chord.voicings[0].label}`} className="mx-auto mt-2 w-28 sm:w-36 text-ink" />
              )}
            </div>
          ))}
          <ArrowLeftRight className="col-start-2 row-start-1 h-7 w-7 text-brass" aria-hidden />
        </div>

        {phase === "setup" && (
          <div className="mt-6">
            <div className="grid grid-cols-2 gap-3">
              <ChordPicker label="First chord" value={a} onChange={setA} other={b} />
              <ChordPicker label="Second chord" value={b} onChange={setB} other={a} />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {STARTER_PAIRS.map(([x, y]) => (
                <button
                  key={`${x}${y}`}
                  type="button"
                  onClick={() => {
                    setA(x);
                    setB(y);
                    setVs(null);
                  }}
                  className={cn(
                    "rounded-full border px-3 py-1 font-mono text-xs font-semibold transition-colors",
                    pairKey(x, y) === pairKey(a, b) ? "border-brass bg-brass/15 text-brass" : "border-line text-ink-muted hover:border-brass/50 hover:text-brass",
                  )}
                >
                  {display(x)}↔{display(y)}
                  {data[pairKey(x, y)] ? ` · ${data[pairKey(x, y)].best}` : ""}
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={start}
                className="inline-flex items-center gap-2 rounded-full bg-brass px-8 py-3.5 text-base font-bold text-brass-contrast hover:bg-brass-hover transition-colors"
              >
                <Play className="h-5 w-5" /> Start the minute
              </button>
              <p className="max-w-md text-center text-xs text-ink-subtle">
                Strum once on each chord and tap the pad (or press Space) every time you land a change. Accuracy first — a
                change only counts if every string rings.
              </p>
            </div>
          </div>
        )}

        {phase === "countdown" && (
          <p className="mt-8 text-center text-7xl font-bold text-brass tabular-nums" aria-live="assertive">
            {countdown}
          </p>
        )}

        {phase === "running" && (
          <div className="mt-6 flex flex-col items-center gap-4">
            <div className="flex w-full items-center justify-between text-sm">
              <span className="font-mono text-2xl font-bold tabular-nums text-ink">{left}s</span>
              <span className="font-mono text-2xl font-bold tabular-nums text-brass" aria-live="polite">
                {count} changes
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-raised" aria-hidden>
              <div className="h-full bg-brass transition-[width] duration-100 ease-linear" style={{ width: `${(left / CHANGE_SECONDS) * 100}%` }} />
            </div>
            <button
              type="button"
              data-tap
              onPointerDown={(e) => {
                e.preventDefault();
                tap();
              }}
              className="flex h-40 w-full max-w-sm select-none touch-none items-center justify-center rounded-3xl border-4 border-brass/50 bg-brass/10 text-2xl font-bold text-ink active:scale-[0.98] active:bg-brass/25 transition-transform"
            >
              TAP on each change
            </button>
            <button type="button" onClick={stop} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-subtle hover:text-off">
              <Square className="h-3.5 w-3.5" /> Stop without saving
            </button>
          </div>
        )}

        {phase === "review" && (
          <div className="mt-6 flex flex-col items-center gap-4 text-center">
            <p className="eyebrow">Time! Check your count</p>
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => setCount((c) => Math.max(0, c - 1))} aria-label="One fewer" className="rounded-full border border-line-strong p-2 hover:border-brass/50">
                <Minus className="h-5 w-5" />
              </button>
              <p className="w-28 font-mono text-6xl font-bold tabular-nums text-ink">{count}</p>
              <button type="button" onClick={() => setCount((c) => Math.min(200, c + 1))} aria-label="One more" className="rounded-full border border-line-strong p-2 hover:border-brass/50">
                <Plus className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-ink-subtle">Missed a tap or counted a fumble? Fix it before saving.</p>
            <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-full bg-brass px-7 py-3 text-sm font-bold text-brass-contrast hover:bg-brass-hover">
              <Check className="h-4 w-4" /> Save {count} changes
            </button>
          </div>
        )}

        {phase === "saved" && (
          <div className="mt-6 flex flex-col items-center gap-3 text-center" role="status">
            <p className="font-mono text-6xl font-bold tabular-nums text-ink">{count}</p>
            <p className="text-sm text-ink-muted">
              changes in one minute · {display(a)} ↔ {display(b)}
            </p>
            {saved?.newBest && (
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-brass">
                <Trophy className="h-4 w-4" /> New best for this pair!
              </p>
            )}
            {vs !== null && (
              <p className={cn("rounded-xl border px-4 py-2 text-sm font-semibold", count > vs ? "border-in-tune/50 text-in-tune" : count === vs ? "border-line-strong text-ink" : "border-off/50 text-off")}>
                {count > vs ? `You beat your friend's ${vs}!` : count === vs ? `A tie at ${vs}.` : `Your friend's ${vs} stands. Rematch?`}
              </p>
            )}
            <p className="max-w-md text-sm text-ink-muted">{changesVerdict(count)}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full bg-brass px-6 py-3 text-sm font-bold text-brass-contrast hover:bg-brass-hover">
                {shareState === "copied" ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                {shareState === "copied" ? "Copied — send it to a friend" : shareState === "failed" ? "Couldn't copy" : "Challenge a friend"}
              </button>
              <button type="button" onClick={start} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm font-semibold text-ink hover:border-brass/50 hover:text-brass">
                <RotateCcw className="h-4 w-4" /> Again
              </button>
              <button type="button" onClick={() => setPhase("setup")} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm font-semibold text-ink hover:border-brass/50 hover:text-brass">
                Change chords
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Progress for this pair, and overall */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface/40 p-4">
          <p className="eyebrow mb-1">
            {display(a)} ↔ {display(b)}
          </p>
          {record ? (
            <>
              <p className="text-2xl font-bold text-ink tabular-nums">
                Best {record.best} <span className="text-sm font-normal text-ink-muted">· {record.history.length} session{record.history.length === 1 ? "" : "s"}</span>
              </p>
              <Sparkline counts={history.slice(-12)} />
            </>
          ) : (
            <p className="text-sm text-ink-muted">No minutes on this pair yet.</p>
          )}
        </div>
        <div className="rounded-2xl border border-line bg-surface/40 p-4">
          <p className="eyebrow mb-1">Starter pairs</p>
          <p className="text-2xl font-bold text-ink tabular-nums">
            {tried.length} of {STARTER_PAIRS.length} <span className="text-sm font-normal text-ink-muted">tried</span>
          </p>
          {suggestion && (
            <button
              type="button"
              onClick={() => {
                setA(suggestion[0]);
                setB(suggestion[1]);
                setPhase("setup");
              }}
              className="mt-1 text-sm font-semibold text-brass hover:text-brass-hover"
            >
              Next up: {display(suggestion[0])} ↔ {display(suggestion[1])} →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

