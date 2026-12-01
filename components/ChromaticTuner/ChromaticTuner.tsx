"use client";

import { useEffect, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/Segmented";
import { TunerGauge } from "@/components/TunerGauge";
import { useAudioCapture } from "@/hooks/useAudioCapture";
import { useVocalPitch } from "@/hooks/useVocalPitch";
import { REFERENCE_PITCH_PRESETS } from "@/lib/tuningPresets";
import { TRANSPOSITIONS, writtenNote } from "@/lib/transposition";

const STORAGE_KEY = "gtp-chromatic-tuner";
const IN_TUNE_CENTS = 5;

/** A chromatic tuner for any instrument: names whatever note it hears, with
 *  a needle, the frequency and the cents — and, for B♭, E♭ and F
 *  instruments, the note as written on their part. */
export function ChromaticTuner() {
  const [buffer, setBuffer] = useState<Float32Array | null>(null);
  const [a4, setA4] = useState(440);
  const [transposeId, setTransposeId] = useState("C");

  const { state: audio, requestMicrophone, stopAudioCapture, isSupported } = useAudioCapture({
    onDataAvailable: setBuffer,
  });
  const listening = audio.isActive;

  // Low B of a 5-string bass (31 Hz) up to the top of a flute's normal range.
  const pitch = useVocalPitch(buffer, 48000, {
    minFrequency: 28,
    maxFrequency: 2100,
    octaveGuard: false,
    referencePitch: a4,
    snapCents: 60,
    accuracyCents: IN_TUNE_CENTS,
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved && typeof saved.a4 === "number") setA4(saved.a4);
      if (saved && TRANSPOSITIONS.some((t) => t.id === saved.transpose)) setTransposeId(saved.transpose);
    } catch {
      // Defaults.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ a4, transpose: transposeId }));
    } catch {
      // Not remembered.
    }
  }, [a4, transposeId]);

  const transpose = TRANSPOSITIONS.find((t) => t.id === transposeId) ?? TRANSPOSITIONS[0];
  const live = listening && pitch.detected && pitch.frequency > 0;
  const cents = pitch.cents;
  const inTune = live && Math.abs(cents) <= IN_TUNE_CENTS;
  const written = live ? writtenNote(pitch.frequency, a4, transpose.semitones) : null;
  const concert = live ? writtenNote(pitch.frequency, a4, 0) : null;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 flex flex-col gap-5">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/40 px-4 py-2 backdrop-blur-md">
          <span className={cn("h-2 w-2 rounded-full", listening ? "animate-pulse bg-in-tune" : "bg-line-strong")} />
          <span className="font-mono text-2xs font-medium uppercase tracking-wider text-ink-muted">
            {listening ? "Listening" : "Microphone off"}
          </span>
        </div>
        <Button
          onClick={() => (listening ? stopAudioCapture() : requestMicrophone())}
          disabled={!isSupported}
          className={cn(
            "h-11 w-full rounded-full px-6 text-xs font-bold uppercase tracking-wider sm:w-auto",
            listening
              ? "border border-off/40 bg-off/20 text-off hover:bg-off/30"
              : "bg-brass text-brass-contrast shadow-lg shadow-brass/15 hover:bg-brass-hover",
          )}
        >
          {listening ? (
            <span className="inline-flex items-center gap-2">
              <MicOff className="h-4 w-4" /> Stop
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <Mic className="h-4 w-4" /> Start tuner
            </span>
          )}
        </Button>
      </div>

      {!isSupported && (
        <p className="rounded-xl border border-off/30 bg-off/10 p-4 text-center text-sm text-ink">
          This browser cannot use the microphone for tuning. Try a recent Chrome, Firefox, Safari or Edge.
        </p>
      )}
      {audio.permission === "denied" && (
        <p className="rounded-xl border border-off/30 bg-off/10 p-4 text-center text-sm text-ink">
          Microphone access was blocked. Allow it for this site in your browser settings, then press Start again. Audio is
          processed on your device and never uploaded.
        </p>
      )}

      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
        <div className="text-center">
          <p
            className={cn(
              "font-bold leading-none tracking-tight transition-colors text-[5.5rem] sm:text-[7rem]",
              !live ? "text-ink-subtle" : inTune ? "text-in-tune" : "text-brass",
            )}
            aria-live="polite"
          >
            {written ? written.name : "—"}
            {written && <span className="align-top text-2xl font-semibold text-ink-muted">{written.octave}</span>}
          </p>
          {transpose.semitones !== 0 && (
            <p className="mt-1 text-xs text-ink-muted">
              Written for {transpose.label}
              {concert ? ` · sounds as concert ${concert.name}${concert.octave}` : ""}
            </p>
          )}
        </div>

        <div className="mx-auto mt-4 max-w-md">
          <TunerGauge cents={live ? cents : 0} isInTune={inTune} centOffset={live ? cents : 0} />
        </div>

        <div className="mt-2 grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="eyebrow">Offset</p>
            <p className={cn("font-mono text-xl font-bold tabular-nums", !live ? "text-ink-subtle" : inTune ? "text-in-tune" : "text-off")}>
              {live ? `${cents >= 0 ? "+" : "−"}${Math.abs(cents).toFixed(1)}¢` : "—"}
            </p>
          </div>
          <div>
            <p className="eyebrow">Frequency</p>
            <p className="font-mono text-xl font-bold tabular-nums text-ink">{live ? `${pitch.frequency.toFixed(1)} Hz` : "—"}</p>
          </div>
          <div>
            <p className="eyebrow">Status</p>
            <p className={cn("text-xl font-bold", !live ? "text-ink-subtle" : inTune ? "text-in-tune" : "text-off")}>
              {!live ? "—" : inTune ? "In tune" : cents < 0 ? "Flat ↑" : "Sharp ↓"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface/40 p-4">
          <p className="eyebrow mb-2">Instrument key</p>
          <Segmented
            items={TRANSPOSITIONS.map((t) => ({ value: t.id, label: t.short }))}
            value={transposeId}
            onChange={setTransposeId}
            label="Instrument transposition"
          />
          <p className="mt-2 text-xs text-ink-muted">{transpose.examples}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface/40 p-4">
          <p className="eyebrow mb-2">Reference pitch (A4)</p>
          <Segmented
            items={REFERENCE_PITCH_PRESETS.map((hz) => ({ value: hz, label: `${hz}` }))}
            value={a4}
            onChange={setA4}
            label="Reference pitch"
          />
          <p className="mt-2 text-xs text-ink-muted">440 Hz is standard. Orchestras often use 442; some players prefer 432.</p>
        </div>
      </div>
    </div>
  );
}
