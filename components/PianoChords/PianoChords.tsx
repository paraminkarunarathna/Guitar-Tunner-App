"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Music, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { QUALITIES, ROOTS } from "@/lib/chords/theory";
import { getAudioContext, midiToFrequency, pluckFrequency, toneAt } from "@/lib/synth";
import {
  INVERSION_NAMES,
  KEYBOARD_HIGH,
  KEYBOARD_LOW,
  PIANO_CHORDS,
  fingering,
  getPianoChord,
  isBlackKey,
  voicing,
} from "@/lib/pianoChords";

const WHITE_W = 28;
const WHITE_H = 120;
const BLACK_W = 17;
const BLACK_H = 76;

/** A softer, sustained tone stacked on a pluck reads more like a piano than
 *  either alone. */
function strike(ctx: AudioContext, midi: number, at: number) {
  const f = midiToFrequency(midi);
  pluckFrequency(ctx, f, at, 0.16, 2.2);
  toneAt(ctx, f, at, 1.4, { peak: 0.035, pure: true });
}

function Keyboard({ lit, names }: { lit: number[]; names: Map<number, string> }) {
  const whites: number[] = [];
  for (let m = KEYBOARD_LOW; m <= KEYBOARD_HIGH; m++) if (!isBlackKey(m)) whites.push(m);
  const xOfWhite = new Map(whites.map((m, i) => [m, i * WHITE_W]));
  const width = whites.length * WHITE_W;
  const blacks: { midi: number; x: number }[] = [];
  for (let m = KEYBOARD_LOW; m <= KEYBOARD_HIGH; m++) {
    if (isBlackKey(m)) blacks.push({ midi: m, x: (xOfWhite.get(m - 1) ?? 0) + WHITE_W - BLACK_W / 2 });
  }
  const on = new Set(lit);
  return (
    <svg
      viewBox={`0 0 ${width} ${WHITE_H + 2}`}
      className="h-auto w-full min-w-[560px]"
      role="img"
      aria-label={`Keyboard with ${lit.map((m) => names.get(m)).join(", ")} pressed`}
    >
      {whites.map((m) => (
        <g key={m}>
          <rect
            x={xOfWhite.get(m)! + 0.5}
            y={0.5}
            width={WHITE_W - 1}
            height={WHITE_H}
            rx={3}
            className={on.has(m) ? "fill-brass" : "fill-white"}
            stroke="#8a7d6e"
            strokeWidth={1}
          />
          {on.has(m) && (
            <text x={xOfWhite.get(m)! + WHITE_W / 2} y={WHITE_H - 10} textAnchor="middle" fontSize={11} fontWeight={700} fill="#17120e">
              {names.get(m)}
            </text>
          )}
          {m % 12 === 0 && !on.has(m) && (
            <text x={xOfWhite.get(m)! + WHITE_W / 2} y={WHITE_H - 10} textAnchor="middle" fontSize={9} fill="#8a7d6e">
              C{Math.floor(m / 12) - 1}
            </text>
          )}
        </g>
      ))}
      {blacks.map(({ midi, x }) => (
        <g key={midi}>
          <rect x={x} y={0.5} width={BLACK_W} height={BLACK_H} rx={2} className={on.has(midi) ? "fill-brass" : "fill-[#1d1814]"} stroke="#000" strokeWidth={0.5} />
          {on.has(midi) && (
            <text x={x + BLACK_W / 2} y={BLACK_H - 8} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#17120e">
              {names.get(midi)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function PianoChords() {
  const [slug, setSlug] = useState("c");
  const [inversion, setInversion] = useState(0);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("chord");
    if (q && getPianoChord(q)) setSlug(q);
  }, []);

  const chord = getPianoChord(slug) ?? PIANO_CHORDS[0];
  const v = useMemo(() => voicing(chord, inversion), [chord, inversion]);
  const names = useMemo(() => new Map(v.midi.map((m, i) => [m, v.names[i]])), [v]);
  const maxInv = chord.notes.length - 1;
  const hands = fingering(chord.notes.length);

  const select = (rootSlug: string, qualitySlug: string) => {
    const next = PIANO_CHORDS.find((c) => c.root.slug === rootSlug && c.quality.slug === qualitySlug);
    if (!next) return;
    setSlug(next.slug);
    setInversion((i) => Math.min(i, next.notes.length - 1));
    window.history.replaceState(null, "", `?chord=${next.slug}`);
  };

  const play = (arpeggio: boolean) => {
    const ctx = getAudioContext();
    const t = ctx.currentTime + 0.05;
    v.midi.forEach((m, i) => strike(ctx, m, t + (arpeggio ? i * 0.28 : i * 0.008)));
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-4">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-5 sm:p-8 backdrop-blur-md shadow-2xl">
        <p className="eyebrow mb-2">Root</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Root note">
          {ROOTS.map((r) => (
            <button
              key={r.slug}
              type="button"
              aria-pressed={chord.root.slug === r.slug}
              onClick={() => select(r.slug, chord.quality.slug)}
              className={cn(
                "min-w-11 rounded-lg border px-2.5 py-1.5 font-mono text-sm font-bold transition-colors",
                chord.root.slug === r.slug ? "border-brass bg-brass text-brass-contrast" : "border-line-strong bg-surface/60 text-ink hover:border-brass/50",
              )}
            >
              {r.name}
            </button>
          ))}
        </div>
        <p className="eyebrow mt-4 mb-2">Chord type</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Chord type">
          {QUALITIES.map((q) => (
            <button
              key={q.slug}
              type="button"
              aria-pressed={chord.quality.slug === q.slug}
              onClick={() => select(chord.root.slug, q.slug)}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors",
                chord.quality.slug === q.slug ? "border-brass bg-brass/15 text-brass" : "border-line text-ink-muted hover:border-brass/50 hover:text-ink",
              )}
            >
              {q.name}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-4xl font-bold text-ink">
              {chord.name} <span className="text-lg font-semibold text-ink-muted">{chord.root.name} {chord.quality.name}</span>
            </h2>
            <p className="mt-1 font-mono text-lg text-brass">{v.names.join(" – ")}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => play(false)} className="inline-flex items-center gap-1.5 rounded-full bg-brass px-4 py-2 text-sm font-bold text-brass-contrast hover:bg-brass-hover">
              <Play className="h-4 w-4" /> Chord
            </button>
            <button type="button" onClick={() => play(true)} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:border-brass/50">
              <Music className="h-4 w-4" /> Arpeggio
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface/40 p-2">
          <Keyboard lit={v.midi} names={names} />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Inversion">
          {INVERSION_NAMES.slice(0, maxInv + 1).map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={inversion === i}
              onClick={() => setInversion(i)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                inversion === i ? "border-brass bg-brass/15 text-brass" : "border-line text-ink-muted hover:border-brass/50",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-2xl border border-line bg-surface/40 p-3">
            <p className="eyebrow mb-1">Right hand</p>
            <p className="font-mono font-bold text-ink">{hands.right}</p>
          </div>
          <div className="rounded-2xl border border-line bg-surface/40 p-3">
            <p className="eyebrow mb-1">Left hand</p>
            <p className="font-mono font-bold text-ink">{hands.left}</p>
          </div>
          <div className="rounded-2xl border border-line bg-surface/40 p-3">
            <p className="eyebrow mb-1">Formula</p>
            <p className="font-mono font-bold text-ink">{chord.notes.map((n) => n.interval).join(" ")}</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-subtle">
          Fingers count 1 = thumb to 5 = little finger. {chord.quality.character}{" "}
          <Link href={`/chords/${chord.slug}`} className="text-brass hover:text-brass-hover">
            {chord.name} on guitar →
          </Link>
        </p>
      </div>
    </div>
  );
}
