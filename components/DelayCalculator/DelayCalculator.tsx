"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Hand } from "lucide-react";
import { cn } from "@/lib/utils";
import { addTap, bpmFromTaps } from "@/lib/music/tempo";
import { FEELS, NOTE_VALUES, fmtHz, fmtMs, hzFor, msFor } from "@/lib/music/delayTime";

const STORAGE_KEY = "gtp-delay-calculator";

/** BPM in, every note value out in ms and Hz. Tap to set the tempo;
 *  click a value to copy it. */
export function DelayCalculator() {
  const [bpm, setBpm] = useState(120);
  const [taps, setTaps] = useState<number[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    const q = Number(new URLSearchParams(window.location.search).get("bpm"));
    if (q >= 30 && q <= 300) setBpm(Math.round(q));
    else {
      try {
        const saved = Number(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")?.bpm);
        if (saved >= 30 && saved <= 300) setBpm(saved);
      } catch {
        // Default.
      }
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ bpm }));
    } catch {
      // Not remembered.
    }
  }, [bpm]);

  const tap = (t: number) => {
    const next = addTap(taps, t);
    setTaps(next);
    const b = bpmFromTaps(next);
    if (b) setBpm(Math.round(b));
  };

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard blocked.
    }
  };

  const clamp = (n: number) => Math.max(30, Math.min(300, Math.round(n) || 120));

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-4">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-5 sm:p-8 backdrop-blur-md shadow-2xl">
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Tempo (BPM)
            <input
              type="number"
              min={30}
              max={300}
              value={bpm}
              onChange={(e) => setBpm(clamp(Number(e.target.value)))}
              className="w-28 rounded-xl border border-line-strong bg-surface px-3 py-2 text-3xl font-bold text-ink tabular-nums"
            />
          </label>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              tap(e.timeStamp);
            }}
            className="inline-flex h-14 items-center gap-2 rounded-2xl border-2 border-brass/60 bg-brass/10 px-5 text-sm font-bold text-ink select-none touch-none active:scale-95 transition-transform"
          >
            <Hand className="h-5 w-5 text-brass" /> Tap tempo
          </button>
          <div className="flex-1 min-w-[12rem]">
            <input
              type="range"
              min={30}
              max={300}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              aria-label="Tempo slider"
              className="w-full accent-[var(--brass)]"
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-ink-subtle">
          {taps.length === 1 ? "Keep tapping…" : "Type a BPM, drag the slider, or tap along to the song."} A quarter note at {bpm} BPM is{" "}
          <strong className="text-ink">{fmtMs(msFor(bpm, 1))} ms</strong>.
        </p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[30rem] text-sm">
            <thead>
              <tr className="text-left text-ink-muted">
                <th className="py-2 pr-3 font-semibold">Note</th>
                {FEELS.map((f) => (
                  <th key={f.id} className="py-2 pr-3 font-semibold">
                    {f.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {NOTE_VALUES.map((n) => (
                <tr key={n.id}>
                  <td className="py-2 pr-3">
                    <span className="font-mono font-bold text-ink">{n.id}</span> <span className="text-xs text-ink-subtle">{n.label}</span>
                  </td>
                  {FEELS.map((f) => {
                    const ms = msFor(bpm, n.beats, f.factor);
                    const key = `${n.id}-${f.id}`;
                    // The dotted eighth is the classic rhythmic guitar delay.
                    const star = n.id === "1/8" && f.id === "dotted";
                    return (
                      <td key={f.id} className="py-1.5 pr-3">
                        <button
                          type="button"
                          onClick={() => copy(fmtMs(ms), key)}
                          title="Copy milliseconds"
                          className={cn(
                            "w-full rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-brass/10",
                            star && "bg-brass/15 ring-1 ring-brass/40",
                          )}
                        >
                          <span className="font-mono text-base font-bold text-ink tabular-nums">
                            {copied === key ? <Check className="inline h-4 w-4 text-in-tune" /> : fmtMs(ms)}
                          </span>
                          <span className="text-xs text-ink-muted"> ms</span>
                          <span className="block text-2xs text-ink-subtle tabular-nums">{fmtHz(hzFor(ms))} Hz</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-subtle">
          Click any value to copy it. Highlighted: the dotted eighth, the most-used rhythmic delay for guitar.
        </p>
      </div>
    </div>
  );
}
