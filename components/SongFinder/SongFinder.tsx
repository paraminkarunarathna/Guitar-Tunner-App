"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Link2, Music2, Play, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { fingeringMidiNotes } from "@/lib/chords";
import { getAudioContext, strumAt } from "@/lib/synth";
import { logPractice } from "@/lib/practiceLog";
import {
  STARTER_SETS,
  allSongChords,
  chordFor,
  nextChords,
  playableWith,
  songLevel,
  type EasySong,
} from "@/lib/easySongs";

const STORAGE_KEY = "gtp-known-chords";
const CHORDS = allSongChords();
const CHORD_NAMES = new Set(CHORDS.map((c) => c.name));

/** Display name with real ♯/♭, linking to the chord's own page. */
function ChordChip({ name, known, missing }: { name: string; known?: boolean; missing?: boolean }) {
  const chord = chordFor(name);
  return (
    <Link
      href={chord ? `/chords/${chord.slug}` : "/chords"}
      className={cn(
        "rounded-md border px-2 py-0.5 font-mono text-xs font-semibold transition-colors hover:border-brass/60",
        missing ? "border-off/60 bg-off/10 text-off" : known ? "border-in-tune/40 bg-in-tune/10 text-ink" : "border-line-strong text-ink",
      )}
    >
      {chord?.name ?? name}
    </Link>
  );
}

/** Strum each chord of a song once, a bar apart — enough to hear the change. */
function playSong(song: EasySong) {
  const ctx = getAudioContext();
  const start = ctx.currentTime + 0.05;
  const capo = song.capo ?? 0;
  song.chords.forEach((name, i) => {
    const voicing = chordFor(name)?.voicings[0];
    if (!voicing) return;
    const notes = fingeringMidiNotes(voicing.frets).map((n) => n + capo);
    strumAt(ctx, notes, start + i * 1.1, { length: 1.3 });
  });
}

function SongRow({ song, known }: { song: EasySong; known: Set<string> }) {
  const level = songLevel(song);
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line bg-surface/40 px-4 py-3">
      <button
        type="button"
        onClick={() => playSong(song)}
        aria-label={`Hear the chords of ${song.title}`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink hover:border-brass/60 hover:text-brass transition-colors"
      >
        <Play className="h-4 w-4" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink leading-snug">{song.title}</p>
        <p className="text-xs text-ink-muted">
          {song.artist}
          {song.capo ? ` · capo ${song.capo}` : ""}
          {song.simplified ? " · simplified" : ""}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {song.chords.map((c) => (
          <ChordChip key={c} name={c} known={known.has(c)} missing={!known.has(c)} />
        ))}
        <span
          className={cn(
            "ml-1 rounded-full px-2 py-0.5 text-2xs font-bold uppercase tracking-wider",
            level === "Easiest" ? "bg-in-tune/15 text-in-tune" : level === "Easy" ? "bg-brass/15 text-brass" : "bg-surface-raised text-ink-muted",
          )}
        >
          {level}
        </span>
      </div>
    </li>
  );
}

export function SongFinder() {
  const [mounted, setMounted] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set(["G", "C", "D"]));
  const [copied, setCopied] = useState(false);

  // A shared link (?chords=G,C,D,Em) wins over what this browser remembers.
  useEffect(() => {
    setMounted(true);
    const fromUrl = new URLSearchParams(window.location.search).get("chords");
    let saved: string[] | null = null;
    if (fromUrl) saved = fromUrl.split(",");
    else {
      try {
        saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
      } catch {
        saved = null;
      }
    }
    const valid = Array.isArray(saved) ? saved.filter((c) => typeof c === "string" && CHORD_NAMES.has(c)) : [];
    if (valid.length) setKnown(new Set(valid));
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...known]));
    } catch {
      // Storage blocked: the picks just won't be remembered.
    }
  }, [known, mounted]);

  const playable = useMemo(() => playableWith(known), [known]);
  const next = useMemo(() => nextChords(known).slice(0, 3), [known]);

  const toggle = (name: string) => {
    setKnown((prev) => {
      const nextSet = new Set(prev);
      if (nextSet.has(name)) nextSet.delete(name);
      else nextSet.add(name);
      return nextSet;
    });
    logPractice("easy-guitar-songs");
  };

  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?chords=${[...known].map(encodeURIComponent).join(",")}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked: nothing to show.
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-5">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-5 sm:p-8 backdrop-blur-md shadow-2xl">
        <p className="eyebrow mb-3">1 · Tick the chords you can play</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {STARTER_SETS.map((set) => (
            <button
              key={set.label}
              type="button"
              onClick={() => setKnown(new Set(set.chords.filter((c) => CHORD_NAMES.has(c))))}
              className="rounded-full border border-line bg-surface/40 px-3 py-1.5 text-xs font-semibold text-ink-muted hover:border-brass/50 hover:text-brass transition-colors"
            >
              {set.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setKnown(new Set())}
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink-subtle hover:text-brass transition-colors"
          >
            Clear
          </button>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Chords you know">
          {CHORDS.map(({ name }) => {
            const on = known.has(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(name)}
                className={cn(
                  "inline-flex min-w-[3.25rem] items-center justify-center gap-1 rounded-xl border px-3 py-2 font-mono text-sm font-bold transition-colors",
                  on ? "border-brass bg-brass text-brass-contrast" : "border-line-strong bg-surface/60 text-ink hover:border-brass/50",
                )}
              >
                {on && <Check className="h-3.5 w-3.5" />}
                {chordFor(name)?.name ?? name}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3 border-t border-line pt-5">
          <p className="text-lg text-ink" role="status" aria-live="polite">
            <span className="text-3xl font-bold tabular-nums text-brass">{mounted ? playable.length : "—"}</span>{" "}
            song{playable.length === 1 ? "" : "s"} you can play right now
          </p>
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-xs font-semibold text-ink hover:border-brass/50 hover:text-brass transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
            {copied ? "Link copied" : "Share these chords"}
          </button>
        </div>
      </div>

      {mounted && next.length > 0 && (
        <section aria-labelledby="next-heading" className="rounded-3xl border border-brass/30 bg-brass/5 p-5 sm:p-6">
          <h2 id="next-heading" className="mb-3 inline-flex items-center gap-2 text-lg font-bold text-ink">
            <Sparkles className="h-5 w-5 text-brass" /> Learn one chord, unlock more songs
          </h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {next.map((group) => {
              const chord = chordFor(group.chord);
              return (
                <li key={group.chord} className="rounded-2xl border border-line bg-surface/50 p-4">
                  <p className="text-sm text-ink-muted">
                    Learn{" "}
                    <Link href={chord ? `/chords/${chord.slug}` : "/chords"} className="font-mono text-base font-bold text-brass hover:text-brass-hover">
                      {chord?.name ?? group.chord}
                    </Link>
                  </p>
                  <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
                    +{group.songs.length} song{group.songs.length === 1 ? "" : "s"}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-subtle">{group.songs.map((s) => s.title).join(", ")}</p>
                  <button
                    type="button"
                    onClick={() => toggle(group.chord)}
                    className="mt-3 text-xs font-bold text-brass hover:text-brass-hover"
                  >
                    I know it now →
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="playable-heading">
        <h2 id="playable-heading" className="mb-3 inline-flex items-center gap-2 text-lg font-bold text-ink">
          <Music2 className="h-5 w-5 text-brass" /> Songs you can play
        </h2>
        {mounted && playable.length === 0 ? (
          <p className="rounded-2xl border border-line bg-surface/40 p-5 text-sm text-ink-muted">
            None yet — tick a few chords above, or start with G, C and D: they alone play several classics.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {(mounted ? playable : []).map((song) => (
              <SongRow key={song.slug} song={song} known={known} />
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-ink-subtle">
          Press ▶ to hear the chords in order. Capo numbers match the usual chart, so the shapes stay open.
        </p>
      </section>
    </div>
  );
}
