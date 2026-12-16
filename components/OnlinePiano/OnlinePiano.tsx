"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Circle, Minus, Play, Plus, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAudioContext } from "@/lib/synth";
import { logPractice } from "@/lib/practiceLog";
import { KEY_MAP, isBlack, midiLabel, pianoNote } from "@/lib/pianoSynth";

const SPAN = 37; // three octaves and a top C
const WHITE_W = 44;

/** On-screen label per semitone: bottom row for the first octave, top row
 *  for the second — the keys people actually reach for. */
const TOP_ROW = "q2w3er5t6y7ui9o0p[=]";
const LABELS: Record<number, string> = {};
for (const [k, v] of Object.entries(KEY_MAP)) {
  if (LABELS[v] === undefined || (v >= 12 && TOP_ROW.includes(k))) LABELS[v] = k.toUpperCase();
}

type LabelMode = "notes" | "keys" | "off";
interface RecEvent {
  midi: number;
  at: number;
  dur: number;
}

export function OnlinePiano() {
  const [base, setBase] = useState(48); // C3
  const [active, setActive] = useState<Set<number>>(new Set());
  const [sustain, setSustain] = useState(false);
  const [labels, setLabels] = useState<LabelMode>("notes");
  const [volume, setVolume] = useState(0.8);
  const [recording, setRecording] = useState(false);
  const [take, setTake] = useState<RecEvent[]>([]);
  const [playingBack, setPlayingBack] = useState(false);

  const voices = useRef(new Map<number, (sustain?: boolean) => void>());
  const masterRef = useRef<GainNode | null>(null);
  const recStart = useRef(0);
  const recOpen = useRef(new Map<number, number>());
  const recEvents = useRef<RecEvent[]>([]);
  const sustainRef = useRef(false);
  const held = useRef(new Set<number>());
  const pointerDown = useRef(false);
  const timers = useRef<number[]>([]);
  const logged = useRef(false);

  sustainRef.current = sustain;

  const out = useCallback(() => {
    const ctx = getAudioContext();
    if (!masterRef.current || masterRef.current.context !== ctx) {
      masterRef.current = ctx.createGain();
      masterRef.current.connect(ctx.destination);
    }
    masterRef.current.gain.value = volume;
    return masterRef.current;
  }, [volume]);

  const noteOn = useCallback(
    (midi: number) => {
      if (held.current.has(midi)) return;
      held.current.add(midi);
      voices.current.get(midi)?.();
      const ctx = getAudioContext();
      voices.current.set(midi, pianoNote(ctx, midi, out()));
      setActive((a) => new Set(a).add(midi));
      if (recording) recOpen.current.set(midi, performance.now());
      if (!logged.current) {
        logged.current = true;
        logPractice("online-piano");
      }
    },
    [out, recording],
  );

  const noteOff = useCallback(
    (midi: number) => {
      if (!held.current.has(midi)) return;
      held.current.delete(midi);
      voices.current.get(midi)?.(sustainRef.current);
      setActive((a) => {
        const n = new Set(a);
        n.delete(midi);
        return n;
      });
      const startedAt = recOpen.current.get(midi);
      if (recording && startedAt !== undefined) {
        recEvents.current.push({ midi, at: startedAt - recStart.current, dur: performance.now() - startedAt });
        recOpen.current.delete(midi);
      }
    },
    [recording],
  );

  // Releasing the pedal lets every note that is no longer held stop.
  useEffect(() => {
    if (sustain) return;
    voices.current.forEach((release, midi) => {
      if (!held.current.has(midi)) release(false);
    });
  }, [sustain]);

  // Computer keyboard: letters play, Space is the sustain pedal.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " ") {
        e.preventDefault();
        setSustain(true);
        return;
      }
      const offset = KEY_MAP[e.key.toLowerCase()];
      if (offset === undefined || e.repeat) return;
      e.preventDefault();
      noteOn(base + offset);
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === " ") {
        setSustain(false);
        return;
      }
      const offset = KEY_MAP[e.key.toLowerCase()];
      if (offset !== undefined) noteOff(base + offset);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [base, noteOn, noteOff]);

  useEffect(() => {
    const release = () => {
      pointerDown.current = false;
      [...held.current].forEach((m) => noteOff(m));
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("blur", release);
    };
  }, [noteOff]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const toggleRecord = () => {
    if (recording) {
      setRecording(false);
      setTake([...recEvents.current].sort((a, b) => a.at - b.at));
    } else {
      recEvents.current = [];
      recOpen.current.clear();
      recStart.current = performance.now();
      setRecording(true);
    }
  };

  const playBack = () => {
    if (!take.length) return;
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setPlayingBack(true);
    for (const ev of take) {
      timers.current.push(window.setTimeout(() => noteOn(ev.midi), ev.at));
      timers.current.push(window.setTimeout(() => noteOff(ev.midi), ev.at + ev.dur));
    }
    const end = Math.max(...take.map((e) => e.at + e.dur)) + 200;
    timers.current.push(window.setTimeout(() => setPlayingBack(false), end));
  };

  const keys = Array.from({ length: SPAN }, (_, i) => base + i);
  const whites = keys.filter((m) => !isBlack(m));
  const label = (midi: number) => (labels === "notes" ? midiLabel(midi) : labels === "keys" ? LABELS[midi - base] ?? "" : "");

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 flex flex-col gap-4">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-4 sm:p-6 backdrop-blur-md shadow-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full border border-line-strong p-1">
            <button type="button" onClick={() => setBase((b) => Math.max(24, b - 12))} aria-label="Octave down" className="rounded-full p-1.5 hover:text-brass">
              <Minus className="h-4 w-4" />
            </button>
            <span className="px-1 text-xs font-bold tabular-nums text-ink">C{Math.floor(base / 12) - 1}</span>
            <button type="button" onClick={() => setBase((b) => Math.min(72, b + 12))} aria-label="Octave up" className="rounded-full p-1.5 hover:text-brass">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            aria-pressed={sustain}
            onPointerDown={() => setSustain((s) => !s)}
            className={cn("rounded-full border px-3 py-1.5 text-xs font-bold", sustain ? "border-brass bg-brass text-brass-contrast" : "border-line-strong text-ink")}
          >
            Sustain {sustain ? "on" : "off"} <span className="hidden sm:inline font-normal opacity-70">(hold Space)</span>
          </button>
          <div className="inline-flex rounded-full border border-line-strong p-0.5" role="group" aria-label="Key labels">
            {(["notes", "keys", "off"] as LabelMode[]).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={labels === m}
                onClick={() => setLabels(m)}
                className={cn("rounded-full px-2.5 py-1 text-xs font-semibold capitalize", labels === m ? "bg-brass text-brass-contrast" : "text-ink-muted")}
              >
                {m === "keys" ? "Keyboard" : m === "off" ? "No labels" : "Notes"}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
            Volume
            <input type="range" min={0} max={100} value={Math.round(volume * 100)} onChange={(e) => setVolume(Number(e.target.value) / 100)} className="w-20 accent-brass" />
          </label>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={toggleRecord}
              className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold", recording ? "border-off bg-off/20 text-off" : "border-line-strong text-ink")}
            >
              {recording ? <Square className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5 fill-off text-off" />}
              {recording ? "Stop recording" : "Record"}
            </button>
            <button
              type="button"
              onClick={playBack}
              disabled={!take.length || recording || playingBack}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-xs font-bold text-ink disabled:opacity-40"
            >
              <Play className="h-3.5 w-3.5" /> Play back{take.length ? ` (${take.length})` : ""}
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-[#1d1814] p-2 select-none touch-none">
          <div className="relative" style={{ width: whites.length * WHITE_W, height: 190 }}>
            {whites.map((midi, i) => (
              <button
                key={midi}
                type="button"
                aria-label={midiLabel(midi)}
                onPointerDown={(e) => {
                  e.preventDefault();
                  pointerDown.current = true;
                  noteOn(midi);
                }}
                onPointerEnter={() => pointerDown.current && noteOn(midi)}
                onPointerLeave={() => noteOff(midi)}
                className={cn(
                  "absolute top-0 flex h-full items-end justify-center rounded-b-md border border-[#8a7d6e] pb-2 text-[10px] font-bold transition-colors",
                  active.has(midi) ? "bg-brass text-brass-contrast" : "bg-white text-[#6b5f52]",
                )}
                style={{ left: i * WHITE_W, width: WHITE_W - 1 }}
              >
                {label(midi)}
              </button>
            ))}
            {keys
              .filter(isBlack)
              .map((midi) => {
                const leftWhite = whites.indexOf(midi - 1);
                return (
                  <button
                    key={midi}
                    type="button"
                    aria-label={midiLabel(midi)}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      pointerDown.current = true;
                      noteOn(midi);
                    }}
                    onPointerEnter={() => pointerDown.current && noteOn(midi)}
                    onPointerLeave={() => noteOff(midi)}
                    className={cn(
                      "absolute top-0 z-10 flex h-[60%] items-end justify-center rounded-b-md pb-1.5 text-[9px] font-bold",
                      active.has(midi) ? "bg-brass text-brass-contrast" : "bg-[#1d1814] text-[#b8ab9b] border border-black",
                    )}
                    style={{ left: (leftWhite + 1) * WHITE_W - 13, width: 26 }}
                  >
                    {labels === "keys" ? label(midi) : ""}
                  </button>
                );
              })}
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-subtle">
          Click or tap the keys, or play with your computer keyboard: Z–M for the lower octave, Q–P for the upper one, with the
          rows above them as the black keys. Hold Space for the sustain pedal.
        </p>
      </div>
    </div>
  );
}
