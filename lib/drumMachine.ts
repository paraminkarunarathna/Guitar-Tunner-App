/** Drum machine: the instruments, the genre presets, and the share format.
 *  A pattern is 16 sixteenth-note steps per instrument (one bar of 4/4).
 *  Presets are written as strings, "x" for a hit and "." for a rest, so they
 *  read like a drum chart. */

export const STEPS = 16;

export interface DrumInstrument {
  id: string;
  name: string;
  short: string;
}

export const INSTRUMENTS: DrumInstrument[] = [
  { id: "kick", name: "Kick", short: "BD" },
  { id: "snare", name: "Snare", short: "SD" },
  { id: "clap", name: "Clap", short: "CP" },
  { id: "rim", name: "Rimshot", short: "RS" },
  { id: "hat", name: "Closed hi-hat", short: "CH" },
  { id: "open", name: "Open hi-hat", short: "OH" },
  { id: "tomLow", name: "Low tom", short: "LT" },
  { id: "tomHigh", name: "High tom", short: "HT" },
  { id: "cowbell", name: "Cowbell", short: "CB" },
];

export type Pattern = Record<string, boolean[]>;

export interface DrumPreset {
  id: string;
  name: string;
  bpm: number;
  /** 0–0.6: how late the off-beat sixteenths land. */
  swing: number;
  /** Loop length in sixteenths: 16 for 4/4, 12 for 3/4. Default 16. */
  steps?: number;
  rows: Partial<Record<string, string>>;
  note: string;
}

export const PRESETS: DrumPreset[] = [
  {
    id: "rock",
    name: "Rock",
    bpm: 110,
    swing: 0,
    rows: { kick: "x.......x.x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
    note: "Kick on 1 and the 'and' of 3, snare on 2 and 4 — the backbeat behind most rock and pop.",
  },
  {
    id: "pop",
    name: "Pop",
    bpm: 100,
    swing: 0,
    rows: { kick: "x.....x.x.......", snare: "....x.......x...", clap: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
    note: "A syncopated kick and a snare doubled with a clap for a bright modern backbeat.",
  },
  {
    id: "four-floor",
    name: "Four on the floor",
    bpm: 124,
    swing: 0,
    rows: { kick: "x...x...x...x...", clap: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", open: "..x...x...x...x." },
    note: "A kick on every beat with open hats on the off-beats — house, disco and dance music.",
  },
  {
    id: "hip-hop",
    name: "Hip-hop",
    bpm: 90,
    swing: 0.3,
    rows: { kick: "x.....x...x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
    note: "A boom-bap groove: loose, swung sixteenths and a heavy snare on 2 and 4.",
  },
  {
    id: "funk",
    name: "Funk",
    bpm: 100,
    swing: 0.1,
    rows: { kick: "x..x..x...x..x..", snare: "....x..x.x..x...", hat: "xxxxxxxxxxxxxxxx", open: "..............x." },
    note: "Busy sixteenth hats and ghost-note snares around the backbeat.",
  },
  {
    id: "reggae",
    name: "Reggae one drop",
    bpm: 76,
    swing: 0.2,
    rows: { kick: "........x.......", rim: "........x.......", hat: "x.x.x.x.x.x.x.x." },
    note: "Kick and rimshot together on beat 3 only — the 'one drop' that leaves the first beat empty.",
  },
  {
    id: "bossa",
    name: "Bossa nova",
    bpm: 130,
    swing: 0,
    rows: { kick: "x..xx..xx..xx..x", rim: "x..x..x...x..x..", hat: "x.x.x.x.x.x.x.x." },
    note: "A steady bass-drum pulse under a clave-like rimshot pattern.",
  },
  {
    id: "shuffle",
    name: "Blues shuffle",
    bpm: 96,
    swing: 0.55,
    rows: { kick: "x.......x.......", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
    note: "Heavy swing turns straight eighths into a triplet shuffle — the blues feel.",
  },
  {
    id: "metal",
    name: "Metal",
    bpm: 140,
    swing: 0,
    rows: { kick: "xxxxxxxxxxxxxxxx", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
    note: "Continuous double-kick sixteenths under a backbeat snare.",
  },
  {
    id: "waltz",
    name: "Waltz (3/4 feel)",
    bpm: 150,
    swing: 0,
    steps: 12,
    rows: { kick: "x...............", hat: "....x...x.......", rim: "....x...x......." },
    note: "Count 1-2-3 over a 12-step loop: kick on 1, hats and rimshot on 2 and 3.",
  },
];

export const emptyPattern = (): Pattern => Object.fromEntries(INSTRUMENTS.map((i) => [i.id, Array(STEPS).fill(false)]));

export function presetPattern(preset: DrumPreset): Pattern {
  const p = emptyPattern();
  for (const [id, row] of Object.entries(preset.rows)) if (row && p[id]) p[id] = [...row].map((c) => c === "x");
  return p;
}

// Share: bpm.swing.steps, then one 4-hex-digit mask per instrument, in URL fragment.
export function encodeBeat(pattern: Pattern, bpm: number, swing: number, steps: number): string {
  const masks = INSTRUMENTS.map((i) => {
    const bits = pattern[i.id].reduce((acc, on, s) => (on ? acc | (1 << s) : acc), 0);
    return bits.toString(16).padStart(4, "0");
  });
  return `${Math.round(bpm)}-${Math.round(swing * 100)}-${steps}-${masks.join("")}`;
}

export function decodeBeat(code: string): { pattern: Pattern; bpm: number; swing: number; steps: number } | null {
  const m = /^(\d{2,3})-(\d{1,2})-(\d{1,2})-([0-9a-f]+)$/.exec(code.trim());
  if (!m) return null;
  const bpm = Math.min(220, Math.max(40, Number(m[1])));
  const swing = Math.min(0.6, Math.max(0, Number(m[2]) / 100));
  const steps = [8, 12, 16].includes(Number(m[3])) ? Number(m[3]) : 16;
  const hex = m[4];
  if (hex.length !== INSTRUMENTS.length * 4) return null;
  const pattern = emptyPattern();
  INSTRUMENTS.forEach((inst, i) => {
    const bits = parseInt(hex.slice(i * 4, i * 4 + 4), 16);
    pattern[inst.id] = Array.from({ length: STEPS }, (_, s) => (bits & (1 << s)) !== 0);
  });
  return { pattern, bpm, swing, steps };
}
