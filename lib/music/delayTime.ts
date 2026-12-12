/** Delay and reverb timing from a tempo: the length of each note value in
 *  milliseconds, straight, dotted and triplet, and the matching rate in Hz
 *  (for modulation or tremolo synced to the beat). A quarter note is one
 *  beat, as BPM counts it. Shared by the calculator and its reference table. */

export interface NoteValue {
  id: string;
  label: string;
  /** Length in quarter-note beats. */
  beats: number;
}

export const NOTE_VALUES: NoteValue[] = [
  { id: "1/1", label: "Whole", beats: 4 },
  { id: "1/2", label: "Half", beats: 2 },
  { id: "1/4", label: "Quarter", beats: 1 },
  { id: "1/8", label: "Eighth", beats: 0.5 },
  { id: "1/16", label: "Sixteenth", beats: 0.25 },
  { id: "1/32", label: "Thirty-second", beats: 0.125 },
];

export type Feel = "straight" | "dotted" | "triplet";

export const FEELS: { id: Feel; label: string; factor: number }[] = [
  { id: "straight", label: "Straight", factor: 1 },
  { id: "dotted", label: "Dotted", factor: 1.5 },
  { id: "triplet", label: "Triplet", factor: 2 / 3 },
];

export const msFor = (bpm: number, beats: number, factor = 1) => (60000 / bpm) * beats * factor;
export const hzFor = (ms: number) => 1000 / ms;

/** Rounded for display: whole ms above 100, one decimal below. */
export const fmtMs = (ms: number) => (ms >= 100 ? Math.round(ms).toString() : ms.toFixed(1));
export const fmtHz = (hz: number) => (hz >= 10 ? hz.toFixed(1) : hz.toFixed(2));

/** Tempos for the server-rendered reference table. */
export const TABLE_BPMS = [60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180];

/** Common delay settings guitarists ask about, in ms ranges that do not
 *  depend on tempo. */
export const FIXED_DELAYS = [
  { name: "Slapback", range: "80–140 ms", use: "One quick repeat, set mix fairly high and feedback low — rockabilly and country lead." },
  { name: "Doubling", range: "20–40 ms", use: "A very short repeat that thickens a part, like two guitars playing together." },
  { name: "Reverb pre-delay", range: "10–40 ms", use: "A gap before the reverb starts, so the dry note stays clear in front of it." },
];
