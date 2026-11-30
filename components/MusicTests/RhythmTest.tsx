"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { clickAt, getAudioContext } from "@/lib/synth";
import { logPractice } from "@/lib/practiceLog";
import {
  MUSIC_TESTS,
  RHYTHM_CLICKS,
  RHYTHM_COUNT_IN,
  RHYTHM_SILENT,
  analyseRhythm,
  loadResults,
  saveResult,
  type RhythmAnalysis,
} from "@/lib/musicTests";
import { BTN_PRIMARY, ChallengeBanner, TestResult, TestShell, today, useChallengeScore } from "./TestResult";

const ID = "rhythm" as const;
const TOTAL = RHYTHM_CLICKS + RHYTHM_SILENT;

/** A tempo picked at random each time, so the test is not memorised. */
const randomBpm = () => 84 + Math.floor(Math.random() * 43);

type Phase = "intro" | "running" | "done" | "retry";

export function RhythmTest() {
  const [mounted, setMounted] = useState(false);
  const vs = useChallengeScore(ID);
  const [phase, setPhase] = useState<Phase>("intro");
  const [bpm, setBpm] = useState(100);
  const [beat, setBeat] = useState(-1);
  const [tapCount, setTapCount] = useState(0);
  const [flash, setFlash] = useState(false);
  const [analysis, setAnalysis] = useState<RhythmAnalysis | null>(null);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ best: number | null; newBest: boolean }>({ best: null, newBest: false });

  const run = useRef<{ beats: number[]; taps: number[]; interval: number; timers: number[] } | null>(null);

  useEffect(() => {
    setMounted(true);
    setResult({ best: loadResults()[ID]?.best ?? null, newBest: false });
    return () => run.current?.timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const finish = useCallback(() => {
    const r = run.current;
    if (!r) return;
    r.timers.forEach((t) => window.clearTimeout(t));
    const a = analyseRhythm(r.beats, r.taps, r.interval);
    setBeat(-1);
    if (!a) {
      setPhase("retry");
      return;
    }
    const ms = Math.max(1, Math.round(a.errorMs));
    const saved = saveResult(ID, ms, today());
    logPractice(MUSIC_TESTS[ID].activity);
    setAnalysis(a);
    setScore(ms);
    setResult({ best: saved.record.best, newBest: saved.newBest });
    setPhase("done");
  }, []);

  const begin = () => {
    run.current?.timers.forEach((t) => window.clearTimeout(t));
    const tempo = randomBpm();
    const interval = 60000 / tempo;
    const ctx = getAudioContext();
    // One moment sampled on both clocks maps audio time to event time.
    // Any fixed output delay is absorbed by the player's own offset.
    const ctx0 = ctx.currentTime;
    const perf0 = performance.now();
    const first = ctx0 + 0.6;
    const beats: number[] = [];
    const timers: number[] = [];
    for (let i = 0; i < TOTAL; i++) {
      const at = first + (i * interval) / 1000;
      if (i < RHYTHM_CLICKS) clickAt(ctx, at, i % 4 === 0);
      const due = perf0 + (at - ctx0) * 1000;
      beats.push(due);
      timers.push(window.setTimeout(() => setBeat(i), Math.max(0, due - performance.now())));
    }
    timers.push(window.setTimeout(finish, beats[TOTAL - 1] - performance.now() + interval * 1.5));
    run.current = { beats, taps: [], interval, timers };
    setBpm(tempo);
    setBeat(-1);
    setTapCount(0);
    setPhase("running");
  };

  const tap = useCallback(
    (timeStamp: number) => {
      const r = run.current;
      if (phase !== "running" || !r) return;
      r.taps.push(timeStamp);
      setTapCount(r.taps.length);
      setFlash(true);
      window.setTimeout(() => setFlash(false), 90);
      // Every silent beat tapped: no need to wait for the timer.
      const silentStart = r.beats[RHYTHM_CLICKS] - r.interval / 2;
      if (r.taps.filter((t) => t >= silentStart).length >= RHYTHM_SILENT) finish();
    },
    [finish, phase],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.key !== " " && e.key !== "Enter")) return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, a")) return;
      if (phase !== "running") return;
      e.preventDefault();
      tap(e.timeStamp);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, tap]);

  if (!mounted) return <TestShell />;

  const stage =
    beat < 0
      ? "Get ready…"
      : beat < RHYTHM_COUNT_IN
        ? "Listen — count along"
        : beat < RHYTHM_CLICKS
          ? "Tap along with the click"
          : "Keep going — the click is off";

  return (
    <TestShell>
      {phase === "done" && analysis ? (
        <TestResult
          id={ID}
          score={score}
          best={result.best}
          newBest={result.newBest}
          vs={vs}
          onRetry={begin}
          note={
            <span className="text-ink-muted">
              Click at {bpm} BPM; on your own you settled at{" "}
              <strong className="text-ink">{Math.round(analysis.bpm)} BPM</strong>
              {Math.abs(analysis.drift) < 1.5
                ? " — right on tempo."
                : analysis.drift > 0
                  ? ` — rushing by ${analysis.drift.toFixed(1)}%.`
                  : ` — dragging by ${Math.abs(analysis.drift).toFixed(1)}%.`}
            </span>
          }
        />
      ) : phase === "intro" || phase === "retry" ? (
        <div className="text-center py-2">
          <ChallengeBanner id={ID} vs={vs} />
          {phase === "retry" && (
            <p className="mx-auto mb-4 max-w-md rounded-xl border border-off/50 bg-off/10 px-4 py-2 text-sm font-semibold text-off">
              Not enough taps to score. Tap along from beat 5, and keep tapping for eight beats after the click stops.
            </p>
          )}
          <p className="text-lg text-ink-muted mb-2">
            Eight clicks: listen to four, tap along with four. Then the click stops — keep tapping eight more beats on your own.
          </p>
          <p className="text-sm text-ink-subtle mb-6">
            Tap the pad or press Space. Your score is how far, on average, your silent taps landed from the beat. The tempo is
            different each time.
          </p>
          <button type="button" onClick={begin} className={BTN_PRIMARY}>
            <Play className="h-4 w-4" />
            {phase === "retry" ? "Try again" : "Start the test"}
          </button>
          {result.best !== null && (
            <p className="mt-4 text-sm text-ink-muted">
              Your best so far: <span className="font-bold text-ink tabular-nums">{result.best} ms</span>
            </p>
          )}
        </div>
      ) : (
        <div className="text-center">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-left">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-subtle">{bpm} BPM</p>
            <p className="text-xs text-ink-muted tabular-nums">Taps: {tapCount}</p>
          </div>
          <ol className="mb-6 grid grid-cols-8 gap-1.5 sm:gap-2" aria-label="Beats">
            {Array.from({ length: TOTAL }, (_, i) => (
              <li
                key={i}
                className={cn(
                  "h-3 rounded-full transition-colors duration-75",
                  i === beat && i < RHYTHM_CLICKS
                    ? "bg-brass"
                    : i < RHYTHM_CLICKS
                      ? i < beat ? "bg-brass/40" : "bg-surface-raised"
                      : "border border-dashed border-line-strong bg-transparent",
                )}
              />
            ))}
          </ol>
          <p className="mb-5 text-xl font-semibold text-ink" role="status" aria-live="polite">
            {stage}
          </p>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              tap(e.timeStamp);
            }}
            className={cn(
              "mx-auto flex h-40 w-40 sm:h-48 sm:w-48 select-none touch-none items-center justify-center rounded-full border-4 text-2xl font-bold transition-transform",
              flash ? "scale-95 border-brass bg-brass/30 text-brass" : "border-brass/50 bg-brass/10 text-ink",
            )}
            aria-label="Tap on the beat"
          >
            TAP
          </button>
          <p className="mt-5 text-xs text-ink-subtle">The dashed beats are silent — that is where you are scored.</p>
        </div>
      )}
    </TestShell>
  );
}
