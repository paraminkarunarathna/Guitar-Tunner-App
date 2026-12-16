/** Piano chords from the same theory engine as the guitar chord library, so
 *  a chord is spelled identically on both (C♯ major is C♯ E♯ G♯ here too).
 *
 *  Keys are MIDI numbers on a three-octave keyboard, C3 (48) to B5 (83).
 *  The root sits between F♯3 and F4, which keeps every chord and its
 *  inversions on the keyboard and in a comfortable middle register. */

import { QUALITIES, ROOTS, spellChord, type ChordQuality, type Root, type SpelledNote } from "@/lib/chords/theory";

export const KEYBOARD_LOW = 48;
export const KEYBOARD_HIGH = 83;

export interface PianoChord {
  slug: string;
  name: string;
  root: Root;
  quality: ChordQuality;
  notes: SpelledNote[];
}

const chordSlug = (root: Root, quality: ChordQuality) => (quality.slug === "major" ? root.slug : `${root.slug}-${quality.slug}`);

export const PIANO_CHORDS: PianoChord[] = ROOTS.flatMap((root) =>
  QUALITIES.map((quality) => ({
    slug: chordSlug(root, quality),
    name: `${root.name}${quality.suffix}`,
    root,
    quality,
    notes: spellChord(root, quality),
  })),
);

export const getPianoChord = (slug: string) => PIANO_CHORDS.find((c) => c.slug === slug);

/** Root in MIDI, between F♯3 (54) and F4 (65). */
const rootMidi = (root: Root) => 48 + root.pitchClass + (root.pitchClass < 6 ? 12 : 0);

export interface PianoVoicing {
  /** Keys pressed, low to high. */
  midi: number[];
  /** Note name for each key, in the chord's own spelling. */
  names: string[];
}

/** Root position, or an inversion: inversion n moves the lowest n notes up
 *  an octave. Inversions beyond the number of notes are clamped. */
export function voicing(chord: PianoChord, inversion = 0): PianoVoicing {
  const base = rootMidi(chord.root);
  const tones = chord.quality.tones
    .map((t, i) => ({ midi: base + t.semitones, name: chord.notes[i].name }))
    .sort((a, b) => a.midi - b.midi);
  const inv = Math.min(inversion, tones.length - 1);
  const moved = tones.map((t, i) => (i < inv ? { ...t, midi: t.midi + 12 } : t)).sort((a, b) => a.midi - b.midi);
  // A high inversion of a wide chord can run off the top: drop it an octave.
  const shift = moved[moved.length - 1].midi > KEYBOARD_HIGH ? -12 : 0;
  return { midi: moved.map((t) => t.midi + shift), names: moved.map((t) => t.name) };
}

export const INVERSION_NAMES = ["Root position", "1st inversion", "2nd inversion", "3rd inversion"];

/** Standard fingerings: right hand counts up from the thumb (1), left hand
 *  from the little finger (5) down. Common teaching defaults; hands vary. */
export function fingering(noteCount: number): { right: string; left: string } {
  if (noteCount <= 2) return { right: "1 – 5", left: "5 – 1" };
  if (noteCount === 3) return { right: "1 – 3 – 5", left: "5 – 3 – 1" };
  return { right: "1 – 2 – 3 – 5", left: "5 – 3 – 2 – 1" };
}

export const isBlackKey = (midi: number) => [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);

/** Qualities shown in the server-rendered chart, most-used first. */
export const CHART_QUALITIES = ["major", "minor", "7", "maj7", "m7", "dim", "aug", "sus4"];
