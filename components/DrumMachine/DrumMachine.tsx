"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Link2, Play, Square, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLoopScheduler } from "@/hooks/useLoopScheduler";
import { getAudioContext } from "@/lib/synth";
import { playDrum } from "@/lib/drumSynth";
import { logPractice } from "@/lib/practiceLog";
import {
  INSTRUMENTS,
  PRESETS,
  STEPS,
  decodeBeat,
  emptyPattern,
  encodeBeat,
  presetPattern,
  type Pattern,
} from "@/lib/drumMachine";

const STORAGE_KEY = "gtp-drum-machine";

export function DrumMachine() {
  const [pattern, setPattern] = useState<Pattern>(() => presetPattern(PRESETS[0]));
  const [bpm, setBpm] = useState(PRESETS[0].bpm);
  const [swing, setSwing] = useState(PRESETS[0].swing);
  const [steps, setSteps] = useState(16);
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [muted, setMuted] = useState<Set<string>>(new Set());
  const [volume, setVolume] = useState(0.8);
  const [status, setStatus] = useState<string | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const loaded = useRef(false);

  // Shared link first (#beat=…), then the saved beat.
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1)).get("beat");
    const shared = hash ? decodeBeat(hash) : null;
    if (shared) {
      setPattern(shared.pattern);
      setBpm(shared.bpm);
      setSwing(shared.swing);
      setSteps(shared.steps);
      setPresetId("");
    } else {
      try {
        const saved = decodeBeat(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")?.beat ?? "");
        if (saved) {
          setPattern(saved.pattern);
          setBpm(saved.bpm);
          setSwing(saved.swing);
          setSteps(saved.steps);
          setPresetId("");
        }
      } catch {
        // Start from the first preset.
      }
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ beat: encodeBeat(pattern, bpm, swing, steps) }));
    } catch {
      // Not saved.
    }
  }, [pattern, bpm, swing, steps]);

  const master = useCallback(() => {
    const ctx = getAudioContext();
    if (!masterRef.current || masterRef.current.context !== ctx) {
      masterRef.current = ctx.createGain();
      masterRef.current.connect(ctx.destination);
    }
    masterRef.current.gain.value = volume;
    return masterRef.current;
  }, [volume]);

  useEffect(() => {
    if (masterRef.current) masterRef.current.gain.value = volume;
  }, [volume]);

  const onSlot = useCallback(
    (slot: number, time: number, ctx: AudioContext) => {
      // Swing delays every off-beat sixteenth by a fraction of a step.
      const stepDur = 60 / bpm / 4;
      const at = slot % 2 === 1 ? time + swing * stepDur * 0.66 : time;
      const out = master();
      for (const inst of INSTRUMENTS) {
        if (!muted.has(inst.id) && pattern[inst.id][slot]) playDrum(ctx, inst.id, at, out);
      }
    },
    [bpm, swing, pattern, muted, master],
  );

  const { isPlaying, currentSlot, start, stop } = useLoopScheduler({ bpm, slotsPerBeat: 4, loopLength: steps, onSlot });

  const toggle = useCallback(() => {
    if (isPlaying) stop();
    else {
      start();
      logPractice("drum-machine");
    }
  }, [isPlaying, start, stop]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== " " || e.repeat) return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, button, a")) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const loadPreset = (id: string) => {
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(id);
    setPattern(presetPattern(preset));
    setBpm(preset.bpm);
    setSwing(preset.swing);
    setSteps(preset.steps ?? 16);
  };

  const flip = (inst: string, s: number) => {
    setPresetId("");
    setPattern((p) => ({ ...p, [inst]: p[inst].map((on, i) => (i === s ? !on : on)) }));
    if (!isPlaying) playDrum(getAudioContext(), inst, getAudioContext().currentTime + 0.01, master());
  };

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#beat=${encodeBeat(pattern, bpm, swing, steps)}`;
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied");
    } catch {
      setStatus("Couldn't copy");
    }
    window.setTimeout(() => setStatus(null), 2000);
  };

  const preset = PRESETS.find((p) => p.id === presetId);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 flex flex-col gap-4">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-4 sm:p-6 backdrop-blur-md shadow-2xl">
        {/* Transport and settings */}
        <div className="flex flex-wrap items-end gap-3">
          <button
            type="button"
            onClick={toggle}
            className={cn(
              "inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-bold transition-colors",
              isPlaying ? "bg-off/20 text-off" : "bg-brass text-brass-contrast hover:bg-brass-hover",
            )}
          >
            {isPlaying ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isPlaying ? "Stop" : "Play"} <span className="hidden sm:inline text-xs opacity-70">(Space)</span>
          </button>
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Preset
            <select
              value={presetId}
              onChange={(e) => loadPreset(e.target.value)}
              className="rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm text-ink"
            >
              {presetId === "" && <option value="">Your beat</option>}
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            BPM {bpm}
            <input type="range" min={40} max={220} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-32 accent-brass" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Swing {Math.round(swing * 100)}%
            <input type="range" min={0} max={60} value={Math.round(swing * 100)} onChange={(e) => setSwing(Number(e.target.value) / 100)} className="w-28 accent-brass" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Steps
            <select value={steps} onChange={(e) => setSteps(Number(e.target.value))} className="rounded-xl border border-line-strong bg-surface px-2 py-2 text-sm text-ink">
              <option value={16}>16 (4/4)</option>
              <option value={12}>12 (3/4)</option>
              <option value={8}>8 (half bar)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Volume
            <input type="range" min={0} max={100} value={Math.round(volume * 100)} onChange={(e) => setVolume(Number(e.target.value) / 100)} className="w-24 accent-brass" />
          </label>
        </div>
        {preset && <p className="mt-3 text-xs text-ink-muted">{preset.note}</p>}

        {/* Grid */}
        <div className="mt-4 overflow-x-auto">
          <div className="w-max min-w-full" role="grid" aria-label="Drum pattern">
            {INSTRUMENTS.map((inst) => (
              <div key={inst.id} className="flex items-center gap-1 py-0.5" role="row">
                <button
                  type="button"
                  onClick={() => setMuted((m) => { const n = new Set(m); if (n.has(inst.id)) n.delete(inst.id); else n.add(inst.id); return n; })}
                  title={muted.has(inst.id) ? "Unmute" : "Mute"}
                  className={cn(
                    "sticky left-0 z-10 w-24 shrink-0 rounded-md bg-surface px-2 py-1.5 text-left text-xs font-semibold transition-colors",
                    muted.has(inst.id) ? "text-ink-subtle line-through" : "text-ink hover:text-brass",
                  )}
                >
                  {inst.name}
                </button>
                {Array.from({ length: STEPS }, (_, s) => {
                  const on = pattern[inst.id][s];
                  const inLoop = s < steps;
                  const beatStart = s % 4 === 0;
                  return (
                    <button
                      key={s}
                      type="button"
                      role="gridcell"
                      aria-pressed={on}
                      aria-label={`${inst.name}, step ${s + 1}`}
                      disabled={!inLoop}
                      onClick={() => flip(inst.id, s)}
                      className={cn(
                        "h-8 w-8 shrink-0 rounded-md border transition-colors",
                        beatStart && "ml-1",
                        !inLoop && "opacity-20",
                        on ? "border-brass bg-brass" : beatStart ? "border-line-strong bg-surface-raised/80" : "border-line bg-surface/60",
                        currentSlot === s && isPlaying && (on ? "ring-2 ring-in-tune" : "border-in-tune bg-in-tune/20"),
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={share} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3.5 py-2 text-xs font-semibold text-ink hover:border-brass/50 hover:text-brass">
            {status ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />} {status ?? "Share beat"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPattern(emptyPattern());
              setPresetId("");
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3.5 py-2 text-xs font-semibold text-ink hover:border-off/50 hover:text-off"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
          <p className="text-xs text-ink-subtle">Tap a square to add a hit · tap a name to mute it · your beat is saved automatically.</p>
        </div>
      </div>
    </div>
  );
}
