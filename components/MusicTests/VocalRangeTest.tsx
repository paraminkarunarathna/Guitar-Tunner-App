"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Mic, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAudioCapture } from "@/hooks/useAudioCapture";
import { useVocalPitch } from "@/hooks/useVocalPitch";
import { logPractice } from "@/lib/practiceLog";
import { MUSIC_TESTS, loadResults, midiName, packRange, saveResult } from "@/lib/musicTests";
import { BTN_PRIMARY, BTN_SECONDARY, ChallengeBanner, TestResult, TestShell, today, useChallengeScore } from "./TestResult";

const ID = "vocal-range" as const;
/** A note only counts once it has been held this long, at this clarity —
 *  so a crack, a breath or a passing slide does not stretch the range. */
const HOLD_MS = 450;
const MIN_CLARITY = 0.8;

type Phase = "intro" | "low" | "high" | "done";

export function VocalRangeTest() {
  const [mounted, setMounted] = useState(false);
  const vs = useChallengeScore(ID);
  const [phase, setPhase] = useState<Phase>("intro");
  const [buffer, setBuffer] = useState<Float32Array | null>(null);
  const [low, setLow] = useState<number | null>(null);
  const [high, setHigh] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ best: number | null; newBest: boolean }>({ best: null, newBest: false });
  const candidate = useRef<{ note: number; since: number } | null>(null);

  const { state: audio, requestMicrophone, stopAudioCapture, isSupported } = useAudioCapture({ onDataAvailable: setBuffer });
  const pitch = useVocalPitch(buffer, 48000, { minFrequency: 60, maxFrequency: 1400 });

  useEffect(() => {
    setMounted(true);
    setResult({ best: loadResults()[ID]?.best ?? null, newBest: false });
  }, []);

  // Track the held note for whichever end of the range is being sung.
  useEffect(() => {
    if ((phase !== "low" && phase !== "high") || !pitch.detected || pitch.midi <= 0 || pitch.clarity < MIN_CLARITY) {
      candidate.current = null;
      return;
    }
    const note = Math.round(pitch.midi);
    const now = Date.now();
    if (!candidate.current || candidate.current.note !== note) {
      candidate.current = { note, since: now };
      return;
    }
    if (now - candidate.current.since < HOLD_MS) return;
    if (phase === "low") setLow((prev) => (prev === null || note < prev ? note : prev));
    else setHigh((prev) => (prev === null || note > prev ? note : prev));
  }, [phase, pitch.detected, pitch.midi, pitch.clarity]);

  const begin = async () => {
    setLow(null);
    setHigh(null);
    candidate.current = null;
    if (!audio.isActive) await requestMicrophone();
    setPhase("low");
  };

  const finish = useCallback(() => {
    stopAudioCapture();
    if (low === null || high === null) return;
    const packed = packRange(Math.min(low, high), Math.max(low, high));
    const saved = saveResult(ID, packed, today());
    logPractice(MUSIC_TESTS[ID].activity);
    setScore(packed);
    setResult({ best: saved.record.best, newBest: saved.newBest });
    setPhase("done");
  }, [high, low, stopAudioCapture]);

  if (!mounted) return <TestShell />;

  if (!isSupported) {
    return (
      <TestShell>
        <p className="text-center text-ink-muted">This browser cannot use the microphone. Try a recent Chrome, Safari, Edge or Firefox.</p>
      </TestShell>
    );
  }

  const live = pitch.detected && pitch.midi > 0 ? Math.round(pitch.midi) : null;
  const denied = audio.permission === "denied" || audio.permission === "error";
  const tooNarrow = low !== null && high !== null && Math.abs(high - low) < 3;

  return (
    <TestShell>
      {phase === "done" ? (
        <TestResult id={ID} score={score} best={result.best} newBest={result.newBest} vs={vs} onRetry={begin} />
      ) : phase === "intro" ? (
        <div className="text-center py-2">
          <ChallengeBanner id={ID} vs={vs} />
          <p className="text-lg text-ink-muted mb-2">
            Two steps: sing down to your lowest comfortable note, then up to your highest. Hold each one for a moment.
          </p>
          <p className="text-sm text-ink-subtle mb-6">
            Use an &quot;ah&quot; or &quot;oo&quot;. Don&apos;t strain — a note only counts if you can hold it steadily. Your audio never
            leaves your device.
          </p>
          <button type="button" onClick={begin} className={BTN_PRIMARY}>
            <Mic className="h-4 w-4" />
            Allow the mic and start
          </button>
          {denied && (
            <p className="mt-4 text-sm text-off">Microphone access was blocked. Allow it in your browser&apos;s site settings and try again.</p>
          )}
          {result.best !== null && (
            <p className="mt-4 text-sm text-ink-muted">
              Your widest range so far:{" "}
              <span className="font-bold text-ink">
                {midiName(Math.floor(result.best / 100))}–{midiName(result.best % 100)}
              </span>
            </p>
          )}
        </div>
      ) : (
        <div className="text-center">
          <p className="eyebrow mb-2">Step {phase === "low" ? 1 : 2} of 2</p>
          <p className="mb-6 text-xl font-semibold text-ink">
            {phase === "low" ? "Slide down to your lowest note and hold it" : "Now slide up to your highest note and hold it"}
          </p>

          <div className="mx-auto mb-6 grid max-w-md grid-cols-3 gap-3">
            {([
              ["Lowest", low, phase === "low"],
              ["Singing", live, false],
              ["Highest", high, phase === "high"],
            ] as const).map(([label, note, active]) => (
              <div
                key={label}
                className={cn(
                  "rounded-2xl border p-3",
                  active ? "border-brass/60 bg-brass/10" : "border-line bg-surface/40",
                  label === "Singing" && live !== null && "border-in-tune/50",
                )}
              >
                <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">{label}</p>
                <p className={cn("mt-1 font-mono text-2xl font-bold tabular-nums", label === "Singing" ? "text-in-tune" : "text-ink")}>
                  {note !== null ? midiName(note) : "—"}
                </p>
              </div>
            ))}
          </div>

          <div className="mx-auto mb-6 h-2 max-w-md overflow-hidden rounded-full bg-surface-raised" aria-hidden>
            <div className="h-full bg-in-tune transition-all duration-150" style={{ width: `${Math.min(100, audio.signalStrength)}%` }} />
          </div>

          {tooNarrow && <p className="mb-4 text-sm text-off">Those notes are very close together — sing a higher note to finish.</p>}

          <div className="flex flex-wrap justify-center gap-2">
            {phase === "low" ? (
              <button type="button" disabled={low === null} onClick={() => setPhase("high")} className={cn(BTN_PRIMARY, "disabled:opacity-50")}>
                That&apos;s my lowest <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" disabled={high === null || low === null || tooNarrow} onClick={finish} className={cn(BTN_PRIMARY, "disabled:opacity-50")}>
                That&apos;s my highest — see my range <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => (phase === "low" ? setLow(null) : setHigh(null))}
              className={BTN_SECONDARY}
            >
              <RotateCcw className="h-4 w-4" /> Redo this note
            </button>
          </div>
          {!audio.isActive && <p className="mt-4 text-sm text-ink-muted">Waiting for the microphone…</p>}
        </div>
      )}
    </TestShell>
  );
}
