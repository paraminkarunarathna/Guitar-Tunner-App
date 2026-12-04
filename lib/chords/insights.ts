/** Per-chord facts for the chord pages, all computed from the chord itself —
 *  so each page says something specific about its chord rather than
 *  repeating the same paragraph with a different name in it.
 *
 *  - how the chord is built (interval by interval, with semitone counts)
 *  - the main shape described string by string, with the note each sounds
 *  - capo shortcuts: an open shape plus a capo that gives the same chord
 *  - songs in the easy-song list that use it */

import { CHORDS, type Chord } from "@/lib/chords";
import { EASY_SONGS, type EasySong } from "@/lib/easySongs";

const INTERVAL_NAMES: Record<number, string> = {
  0: "root",
  1: "minor second",
  2: "major second",
  3: "minor third",
  4: "major third",
  5: "perfect fourth",
  6: "tritone",
  7: "perfect fifth",
  8: "augmented fifth",
  9: "major sixth",
  10: "minor seventh",
  11: "major seventh",
  14: "ninth",
};

/** Name of an interval by semitones, using the chord's degree to tell a
 *  ♭5 from a ♯4 or a ♯5 from a ♭6. */
function intervalName(semitones: number, degree: number): string {
  if (semitones === 6) return degree === 5 ? "diminished fifth" : "augmented fourth";
  if (semitones === 8 && degree === 6) return "minor sixth";
  if (semitones === 9 && degree === 7) return "diminished seventh";
  if (semitones === 2 && degree === 9) return "ninth";
  return INTERVAL_NAMES[semitones] ?? `${semitones} semitones`;
}

export interface BuiltNote {
  name: string;
  interval: string;
  semitones: number;
}

export function howItsBuilt(chord: Chord): BuiltNote[] {
  return chord.quality.tones.map((tone, i) => ({
    name: chord.notes[i]?.name ?? "",
    interval: intervalName(tone.semitones % 12 === 2 && tone.degree === 9 ? 14 : tone.semitones, tone.degree),
    semitones: tone.semitones,
  }));
}

export function builtSentence(chord: Chord): string {
  const parts = howItsBuilt(chord);
  const list = parts.map((p, i) =>
    i === 0
      ? `${p.name} (the root)`
      : p.interval === "ninth"
        ? `${p.name} (a ninth — a major second an octave up)`
        : `${p.name} (${/^[aeiou]/.test(p.interval) ? "an" : "a"} ${p.interval}, ${p.semitones} semitone${p.semitones === 1 ? "" : "s"} above)`,
  );
  const joined = list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : list[0];
  const count = ["", "one", "two", "three", "four", "five"][parts.length] ?? String(parts.length);
  return `${chord.name} is built from ${count} notes: ${joined}.`;
}

const ORDINAL = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
const fretOrdinal = (fret: number) => ORDINAL[fret] ?? `${fret}th`;
const SHARPS = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

/** The shape string by string, lowest first, naming each note in the
 *  chord's own spelling (so E♯ in C♯ major, not F). */
export function stepByStep(
  chord: Chord,
  frets: (number | null)[],
  openMidi: number[],
  stringLabels: string[],
): string[] {
  const spelled = new Map(chord.notes.map((n) => [n.pitchClass, n.name]));
  return frets.map((fret, i) => {
    const label = stringLabels[i];
    if (fret === null) return `${label}: don't play it (mute it or avoid it with your strum).`;
    const pc = (openMidi[i] + fret) % 12;
    const note = spelled.get(pc) ?? SHARPS[pc];
    return fret === 0 ? `${label}: play it open — it sounds ${note}.` : `${label}: ${fretOrdinal(fret)} fret, which sounds ${note}.`;
  });
}

export const GUITAR_STRING_LABELS = ["6th string (low E)", "5th string (A)", "4th string (D)", "3rd string (G)", "2nd string (B)", "1st string (high E)"];

const rootPc = (chord: Chord) => chord.notes[0]?.pitchClass ?? 0;
const hasOpenShape = (chord: Chord) => chord.voicings.some((v) => v.baseFret === 1 && v.frets.includes(0));

/** Open shapes of the same quality that, with a capo, give this chord —
 *  the lowest capo first. Skipped for chords that already have an open
 *  shape of their own. */
export function capoShortcuts(chord: Chord, max = 3): { shape: Chord; capo: number }[] {
  if (hasOpenShape(chord)) return [];
  return CHORDS.filter((c) => c.quality.slug === chord.quality.slug && c.slug !== chord.slug && hasOpenShape(c))
    .map((shape) => ({ shape, capo: (rootPc(chord) - rootPc(shape) + 12) % 12 }))
    .filter((s) => s.capo >= 1 && s.capo <= 7)
    .sort((a, b) => a.capo - b.capo)
    .slice(0, max);
}

/** Songs from the easy-song list that use this chord (by ASCII name). */
export function songsUsing(ascii: string, max = 6): EasySong[] {
  return EASY_SONGS.filter((s) => s.chords.includes(ascii)).slice(0, max);
}
