/** Transposing instruments: what a chromatic tuner should call a note so it
 *  matches the player's part. A B♭ clarinet's written C sounds as concert
 *  B♭, so the written note is the concert note *raised* by the interval. */

export interface Transposition {
  id: string;
  short: string;
  label: string;
  /** Semitones from concert pitch up to the written note. */
  semitones: number;
  examples: string;
}

export const TRANSPOSITIONS: Transposition[] = [
  { id: "C", short: "C (concert)", label: "C instruments", semitones: 0, examples: "Guitar, bass, piano, violin, flute, oboe, voice — what you read is what sounds." },
  { id: "Bb", short: "B♭", label: "B♭ instruments", semitones: 2, examples: "Trumpet, clarinet, soprano and tenor sax: notes shown as written on your part." },
  { id: "Eb", short: "E♭", label: "E♭ instruments", semitones: 9, examples: "Alto and baritone sax, E♭ clarinet: notes shown as written on your part." },
  { id: "F", short: "F", label: "F instruments", semitones: 7, examples: "French horn, cor anglais: notes shown as written on your part." },
];

const SHARPS = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
/** Wind players read flats far more often than sharps. */
const FLATS = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];

/** The nearest note to `frequency`, raised by `semitones`, as name + octave. */
export function writtenNote(frequency: number, a4: number, semitones: number) {
  const midi = Math.round(12 * Math.log2(frequency / a4) + 69) + semitones;
  const names = semitones === 0 ? SHARPS : FLATS;
  return { name: names[((midi % 12) + 12) % 12], octave: Math.floor(midi / 12) - 1, midi };
}
