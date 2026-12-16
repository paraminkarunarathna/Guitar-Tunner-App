/** Note reading: where each note sits on the staff in treble, bass and alto
 *  clef, and the note pools for each level. Pure, so the trainer and the
 *  page's reference tables agree.
 *
 *  Notes are diatonic steps counted from C0: index = octave × 7 + letter
 *  (C = 0 … B = 6). A staff position is steps above the bottom line:
 *  0 = bottom line, 1 = first space, 8 = top line. */

export const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const;
export type Letter = (typeof LETTERS)[number];

export interface StaffNote {
  letter: Letter;
  octave: number;
  /** -1 flat, 0 natural, +1 sharp. */
  accidental: -1 | 0 | 1;
}

export type ClefId = "treble" | "bass" | "alto";

export interface Clef {
  id: ClefId;
  name: string;
  /** The note on the bottom line. */
  bottom: { letter: Letter; octave: number };
  /** Used by: for the page copy. */
  usedBy: string;
  /** Classic mnemonic for lines and spaces, if any. */
  lines: string;
  spaces: string;
}

export const CLEFS: Record<ClefId, Clef> = {
  treble: {
    id: "treble",
    name: "Treble clef",
    bottom: { letter: "E", octave: 4 },
    usedBy: "violin, flute, trumpet, clarinet, saxophone, guitar, the piano's right hand and most voices",
    lines: "E G B D F — Every Good Boy Does Fine",
    spaces: "F A C E — spells FACE",
  },
  bass: {
    id: "bass",
    name: "Bass clef",
    bottom: { letter: "G", octave: 2 },
    usedBy: "cello, double bass, bass guitar, trombone, tuba, bassoon and the piano's left hand",
    lines: "G B D F A — Good Boys Do Fine Always",
    spaces: "A C E G — All Cows Eat Grass",
  },
  alto: {
    id: "alto",
    name: "Alto clef",
    bottom: { letter: "F", octave: 3 },
    usedBy: "viola (and occasionally trombone)",
    lines: "F A C E G — middle C is the middle line",
    spaces: "G B D F",
  },
};

export const diatonicIndex = (n: { letter: Letter; octave: number }) => n.octave * 7 + LETTERS.indexOf(n.letter);

export const staffPosition = (note: StaffNote, clef: ClefId) => diatonicIndex(note) - diatonicIndex(CLEFS[clef].bottom);

/** Ledger lines needed, as staff positions (below: -2, -4…; above: 10, 12…). */
export function ledgerLines(position: number): number[] {
  const out: number[] = [];
  for (let p = -2; p >= position; p -= 2) out.push(p);
  for (let p = 10; p <= position; p += 2) out.push(p);
  return out;
}

const noteAt = (clef: ClefId, position: number): StaffNote => {
  const idx = diatonicIndex(CLEFS[clef].bottom) + position;
  return { letter: LETTERS[((idx % 7) + 7) % 7], octave: Math.floor(idx / 7), accidental: 0 };
};

export type Level = "lines-spaces" | "ledger" | "accidentals";

export const LEVELS: { id: Level; name: string; detail: string }[] = [
  { id: "lines-spaces", name: "On the staff", detail: "Notes on the five lines and four spaces" },
  { id: "ledger", name: "With ledger lines", detail: "Up to three ledger lines above and below" },
  { id: "accidentals", name: "Sharps and flats", detail: "Ledger lines plus ♯ and ♭" },
];

/** Every note a level can ask, as staff positions. */
export function notePool(clef: ClefId, level: Level): StaffNote[] {
  const [lo, hi] = level === "lines-spaces" ? [-1, 9] : [-6, 14];
  const naturals = Array.from({ length: hi - lo + 1 }, (_, i) => noteAt(clef, lo + i));
  if (level !== "accidentals") return naturals;
  return naturals.flatMap((n) => [n, { ...n, accidental: 1 as const }, { ...n, accidental: -1 as const }]);
}

/** MIDI number, for playing the note. */
export function noteMidi(n: StaffNote): number {
  const semis = [0, 2, 4, 5, 7, 9, 11][LETTERS.indexOf(n.letter)];
  return (n.octave + 1) * 12 + semis + n.accidental;
}

export const noteLabel = (n: StaffNote) => `${n.letter}${n.accidental === 1 ? "♯" : n.accidental === -1 ? "♭" : ""}`;
export const noteKey = (n: StaffNote) => `${noteLabel(n)}${n.octave}`;

/** Pick the next note, avoiding an immediate repeat, and favouring notes
 *  the player has missed (each miss adds weight). */
export function pickNote(pool: StaffNote[], previous: StaffNote | null, misses: Record<string, number>, random = Math.random): StaffNote {
  const weights = pool.map((n) => (previous && noteKey(n) === noteKey(previous) ? 0 : 1 + Math.min(4, misses[noteKey(n)] ?? 0)));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}
