/** Key signatures: the 15 major keys and their relative minors, the order of
 *  sharps and flats, where each accidental sits on the treble and bass
 *  staff, and each key's scale and diatonic chords. Shared by the chart
 *  (server-rendered) and the quiz. */

import { LETTERS, diatonicIndex, type ClefId } from "@/lib/noteReading";

export interface KeySig {
  /** e.g. "E♭" */
  major: string;
  minor: string;
  /** +n sharps or -n flats. */
  count: number;
  slug: string;
}

export const ORDER_OF_SHARPS = ["F", "C", "G", "D", "A", "E", "B"];
export const ORDER_OF_FLATS = ["B", "E", "A", "D", "G", "C", "F"];

export const KEYS: KeySig[] = [
  { major: "C", minor: "A", count: 0, slug: "c" },
  { major: "G", minor: "E", count: 1, slug: "g" },
  { major: "D", minor: "B", count: 2, slug: "d" },
  { major: "A", minor: "F♯", count: 3, slug: "a" },
  { major: "E", minor: "C♯", count: 4, slug: "e" },
  { major: "B", minor: "G♯", count: 5, slug: "b" },
  { major: "F♯", minor: "D♯", count: 6, slug: "f-sharp" },
  { major: "C♯", minor: "A♯", count: 7, slug: "c-sharp" },
  { major: "F", minor: "D", count: -1, slug: "f" },
  { major: "B♭", minor: "G", count: -2, slug: "b-flat" },
  { major: "E♭", minor: "C", count: -3, slug: "e-flat" },
  { major: "A♭", minor: "F", count: -4, slug: "a-flat" },
  { major: "D♭", minor: "B♭", count: -5, slug: "d-flat" },
  { major: "G♭", minor: "E♭", count: -6, slug: "g-flat" },
  { major: "C♭", minor: "A♭", count: -7, slug: "c-flat" },
];

/** The accidentals in a signature, in order: ["F♯", "C♯"] for D major. */
export function signatureNotes(count: number): string[] {
  return count >= 0 ? ORDER_OF_SHARPS.slice(0, count).map((n) => `${n}♯`) : ORDER_OF_FLATS.slice(0, -count).map((n) => `${n}♭`);
}

/** Staff positions (0 = bottom line) where each accidental is drawn,
 *  following engraving convention for treble and bass clef. */
const SHARP_POS: Record<"treble" | "bass", { letter: string; octave: number }[]> = {
  treble: [
    { letter: "F", octave: 5 },
    { letter: "C", octave: 5 },
    { letter: "G", octave: 5 },
    { letter: "D", octave: 5 },
    { letter: "A", octave: 4 },
    { letter: "E", octave: 5 },
    { letter: "B", octave: 4 },
  ],
  bass: [
    { letter: "F", octave: 3 },
    { letter: "C", octave: 3 },
    { letter: "G", octave: 3 },
    { letter: "D", octave: 3 },
    { letter: "A", octave: 2 },
    { letter: "E", octave: 3 },
    { letter: "B", octave: 2 },
  ],
};
const FLAT_POS: Record<"treble" | "bass", { letter: string; octave: number }[]> = {
  treble: [
    { letter: "B", octave: 4 },
    { letter: "E", octave: 5 },
    { letter: "A", octave: 4 },
    { letter: "D", octave: 5 },
    { letter: "G", octave: 4 },
    { letter: "C", octave: 5 },
    { letter: "F", octave: 4 },
  ],
  bass: [
    { letter: "B", octave: 2 },
    { letter: "E", octave: 3 },
    { letter: "A", octave: 2 },
    { letter: "D", octave: 3 },
    { letter: "G", octave: 2 },
    { letter: "C", octave: 3 },
    { letter: "F", octave: 2 },
  ],
};

const BOTTOM: Record<"treble" | "bass", { letter: (typeof LETTERS)[number]; octave: number }> = {
  treble: { letter: "E", octave: 4 },
  bass: { letter: "G", octave: 2 },
};

export function accidentalPositions(count: number, clef: Extract<ClefId, "treble" | "bass">): number[] {
  const list = count >= 0 ? SHARP_POS[clef].slice(0, count) : FLAT_POS[clef].slice(0, -count);
  return list.map((n) => diatonicIndex(n as { letter: (typeof LETTERS)[number]; octave: number }) - diatonicIndex(BOTTOM[clef]));
}

const MAJOR_STEPS = [2, 2, 1, 2, 2, 2, 1];

/** The seven notes of the major scale, spelled with one of each letter. */
export function majorScale(key: KeySig): string[] {
  const sig = new Set(signatureNotes(key.count));
  const start = LETTERS.indexOf(key.major[0] as (typeof LETTERS)[number]);
  return Array.from({ length: 7 }, (_, i) => {
    const letter = LETTERS[(start + i) % 7];
    return sig.has(`${letter}♯`) ? `${letter}♯` : sig.has(`${letter}♭`) ? `${letter}♭` : letter;
  });
}

/** Natural minor of the relative minor: the major scale from its 6th note. */
export const minorScale = (key: KeySig) => {
  const s = majorScale(key);
  return [...s.slice(5), ...s.slice(0, 5)];
};

const TRIADS = ["", "m", "m", "", "", "m", "dim"];
const NUMERALS = ["I", "ii", "iii", "IV", "V", "vi", "vii°"];

export const diatonicChords = (key: KeySig) => majorScale(key).map((n, i) => ({ numeral: NUMERALS[i], chord: `${n}${TRIADS[i]}` }));

/** Check the step pattern of a spelled scale (used by tests). */
export function scaleSemitones(scale: string[]): number[] {
  const pc = (n: string) => ([0, 2, 4, 5, 7, 9, 11][LETTERS.indexOf(n[0] as (typeof LETTERS)[number])] + (n.includes("♯") ? 1 : n.includes("♭") ? -1 : 0) + 12) % 12;
  return scale.map((n, i) => (pc(scale[(i + 1) % 7]) - pc(n) + 12) % 12);
}

export { MAJOR_STEPS };
