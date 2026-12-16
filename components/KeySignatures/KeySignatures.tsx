"use client";

import { useEffect, useMemo, useState } from "react";
import { Play, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAudioContext, pluck } from "@/lib/synth";
import { logPractice } from "@/lib/practiceLog";
import { KEYS, diatonicChords, majorScale, minorScale, signatureNotes, type KeySig } from "@/lib/keySignatures";
import { KeyStaff } from "./KeyStaff";

const STORAGE_KEY = "gtp-key-signatures";
const SHARPS_ORDER = ["c", "g", "d", "a", "e", "b", "f-sharp", "c-sharp"];
const FLATS_ORDER = ["f", "b-flat", "e-flat", "a-flat", "d-flat", "g-flat", "c-flat"];

const sigText = (count: number) => (count === 0 ? "no sharps or flats" : `${Math.abs(count)} ${count > 0 ? "sharp" : "flat"}${Math.abs(count) === 1 ? "" : "s"}`);

/** MIDI for a spelled scale starting near middle C, rising. */
function scaleMidi(scale: string[]): number[] {
  const pc = (n: string) => ([0, 2, 4, 5, 7, 9, 11]["CDEFGAB".indexOf(n[0])] + (n.includes("♯") ? 1 : n.includes("♭") ? -1 : 0) + 12) % 12;
  let prev = 59 + ((pc(scale[0]) - 59 % 12 + 12) % 12);
  if (prev > 66) prev -= 12;
  const out = [prev];
  for (let i = 1; i < 7; i++) {
    let m = out[i - 1] + 1;
    while (m % 12 !== pc(scale[i])) m++;
    out.push(m);
  }
  out.push(out[0] + 12);
  return out;
}

type Mode = "explore" | "quiz";

function shuffle<T>(arr: T[]) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function KeySignatures() {
  const [mode, setMode] = useState<Mode>("explore");
  const [slug, setSlug] = useState("e-flat");
  const [quiz, setQuiz] = useState<{ key: KeySig; clef: "treble" | "bass"; ask: "major" | "minor"; options: string[] } | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, asked: 0, streak: 0, best: 0 });

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("key");
    if (q && KEYS.some((k) => k.slug === q)) setSlug(q);
    try {
      const best = Number(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")?.best);
      if (best > 0) setScore((s) => ({ ...s, best }));
    } catch {
      // Fresh.
    }
  }, []);

  const key = KEYS.find((k) => k.slug === slug) ?? KEYS[0];
  const scale = useMemo(() => majorScale(key), [key]);

  const select = (s: string) => {
    setSlug(s);
    window.history.replaceState(null, "", `?key=${s}`);
  };

  const playScale = (notes: string[]) => {
    const ctx = getAudioContext();
    const t = ctx.currentTime + 0.05;
    scaleMidi(notes).forEach((m, i) => pluck(ctx, m, t + i * 0.28, 0.25, 1.2));
  };

  const nextQuestion = () => {
    const k = KEYS[Math.floor(Math.random() * KEYS.length)];
    const ask = Math.random() < 0.7 ? "major" : "minor";
    const answer = ask === "major" ? k.major : k.minor;
    const pool = [...new Set(KEYS.map((x) => (ask === "major" ? x.major : x.minor)))].filter((x) => x !== answer);
    setQuiz({ key: k, clef: Math.random() < 0.5 ? "treble" : "bass", ask, options: shuffle([answer, ...shuffle(pool).slice(0, 3)]) });
    setPicked(null);
  };

  const answer = (opt: string) => {
    if (!quiz || picked) return;
    const right = opt === (quiz.ask === "major" ? quiz.key.major : quiz.key.minor);
    setPicked(opt);
    setScore((s) => {
      const streak = right ? s.streak + 1 : 0;
      const best = Math.max(s.best, streak);
      if (best > s.best) {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ best }));
        } catch {
          // Not saved.
        }
      }
      return { right: s.right + (right ? 1 : 0), asked: s.asked + 1, streak, best };
    });
    if (score.asked === 0) logPractice("key-signatures");
  };

  const KeyButton = ({ s }: { s: string }) => {
    const k = KEYS.find((x) => x.slug === s)!;
    return (
      <button
        type="button"
        aria-pressed={slug === s}
        onClick={() => select(s)}
        className={cn(
          "min-w-11 rounded-lg border px-2 py-1.5 font-mono text-sm font-bold transition-colors",
          slug === s ? "border-brass bg-brass text-brass-contrast" : "border-line-strong bg-surface/60 text-ink hover:border-brass/50",
        )}
      >
        {k.major}
      </button>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-4">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-5 sm:p-8 backdrop-blur-md shadow-2xl">
        <div className="mb-5 inline-flex rounded-full border border-line-strong p-0.5" role="group" aria-label="Mode">
          {(["explore", "quiz"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m);
                if (m === "quiz" && !quiz) nextQuestion();
              }}
              className={cn("rounded-full px-4 py-1.5 text-xs font-bold capitalize", mode === m ? "bg-brass text-brass-contrast" : "text-ink-muted")}
            >
              {m === "explore" ? "Explore keys" : "Quiz"}
            </button>
          ))}
        </div>

        {mode === "explore" ? (
          <>
            <p className="eyebrow mb-1.5">Sharp keys</p>
            <div className="flex flex-wrap gap-1.5">{SHARPS_ORDER.map((s) => <KeyButton key={s} s={s} />)}</div>
            <p className="eyebrow mt-3 mb-1.5">Flat keys</p>
            <div className="flex flex-wrap gap-1.5">{FLATS_ORDER.map((s) => <KeyButton key={s} s={s} />)}</div>

            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-3xl font-bold text-ink">
                {key.major} major <span className="text-lg font-semibold text-ink-muted">/ {key.minor} minor</span>
              </h2>
              <p className="text-sm text-ink-muted">
                {sigText(key.count)}
                {key.count !== 0 && <>: <span className="font-mono text-ink">{signatureNotes(key.count).join(" ")}</span></>}
              </p>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 text-ink">
              <KeyStaff count={key.count} clef="treble" label={`${key.major} major key signature, treble clef`} className="h-28 w-auto" />
              <KeyStaff count={key.count} clef="bass" label={`${key.major} major key signature, bass clef`} className="h-28 w-auto" />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-2xl border border-line bg-surface/40 p-3">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">{key.major} major scale</p>
                  <button type="button" onClick={() => playScale(scale)} className="inline-flex items-center gap-1 text-xs font-bold text-brass">
                    <Play className="h-3.5 w-3.5" /> Play
                  </button>
                </div>
                <p className="mt-1 font-mono text-base font-bold text-ink">{scale.join(" ")}</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface/40 p-3">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">{key.minor} natural minor</p>
                  <button type="button" onClick={() => playScale(minorScale(key))} className="inline-flex items-center gap-1 text-xs font-bold text-brass">
                    <Play className="h-3.5 w-3.5" /> Play
                  </button>
                </div>
                <p className="mt-1 font-mono text-base font-bold text-ink">{minorScale(key).join(" ")}</p>
              </div>
            </div>
            <div className="mt-3 rounded-2xl border border-line bg-surface/40 p-3">
              <p className="eyebrow mb-1.5">Chords in {key.major} major</p>
              <div className="flex flex-wrap gap-2">
                {diatonicChords(key).map((c) => (
                  <span key={c.numeral} className="rounded-lg border border-line px-2 py-1 text-xs">
                    <span className="text-ink-subtle">{c.numeral}</span> <span className="font-mono font-bold text-ink">{c.chord}</span>
                  </span>
                ))}
              </div>
            </div>
          </>
        ) : quiz ? (
          <div className="text-center">
            <p className="text-xs text-ink-muted tabular-nums">
              {score.right}/{score.asked} correct · streak <strong className="text-brass">{score.streak}</strong> · best {score.best}
            </p>
            <p className="mt-3 text-xl font-semibold text-ink">Which {quiz.ask} key has this signature?</p>
            <div className="mt-3 text-ink">
              <KeyStaff count={quiz.key.count} clef={quiz.clef} label="Key signature to name" className="mx-auto h-32 w-auto" />
            </div>
            <div className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-2">
              {quiz.options.map((o) => {
                const correct = o === (quiz.ask === "major" ? quiz.key.major : quiz.key.minor);
                return (
                  <button
                    key={o}
                    type="button"
                    onClick={() => answer(o)}
                    disabled={picked !== null}
                    className={cn(
                      "rounded-xl border py-3 text-lg font-bold transition-colors",
                      picked === null
                        ? "border-line-strong bg-surface/60 text-ink hover:border-brass/50"
                        : correct
                          ? "border-in-tune bg-in-tune/15 text-in-tune"
                          : picked === o
                            ? "border-off bg-off/15 text-off"
                            : "border-line text-ink-subtle opacity-60",
                    )}
                  >
                    {o} {quiz.ask}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 min-h-[2.5rem]" role="status" aria-live="polite">
              {picked && (
                <button type="button" onClick={nextQuestion} className="inline-flex items-center gap-1.5 rounded-full bg-brass px-5 py-2 text-sm font-bold text-brass-contrast">
                  <Shuffle className="h-4 w-4" /> Next signature
                </button>
              )}
            </div>
            {picked && (
              <p className="text-sm text-ink-muted">
                {quiz.key.major} major and {quiz.key.minor} minor share {sigText(quiz.key.count)}.
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
