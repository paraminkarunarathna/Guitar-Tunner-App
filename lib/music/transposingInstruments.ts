/** Transposing instruments: how far each instrument's written notes sit
 *  above the pitch that actually sounds. A B♭ trumpet's written C sounds as
 *  concert B♭, a major second lower, so its written notes are 2 semitones
 *  above concert. Octave transpositions (tenor sax, guitar) are included in
 *  `semitones` but only change the octave, not the note name.
 *
 *  Shared by the transposition tool and the server-rendered charts. */

import { guessKey, parseChord, spellPitch, transposeChord, type AccidentalPreference, type ParsedChord } from "@/lib/music/transpose";
import { spellingName } from "@/lib/music/scales";

export interface TransposingInstrument {
  id: string;
  name: string;
  /** "in B♭", "in E♭", … or "concert" */
  key: string;
  /** Written = concert + semitones. */
  semitones: number;
  /** How it sounds compared with the written note. */
  sounds: string;
  family: "Brass" | "Woodwind" | "Strings" | "Other";
}

export const INSTRUMENTS: TransposingInstrument[] = [
  { id: "concert", name: "Concert pitch (C)", key: "C", semitones: 0, sounds: "as written", family: "Other" },
  { id: "trumpet", name: "Trumpet / cornet in B♭", key: "B♭", semitones: 2, sounds: "a major 2nd lower", family: "Brass" },
  { id: "flugelhorn", name: "Flugelhorn in B♭", key: "B♭", semitones: 2, sounds: "a major 2nd lower", family: "Brass" },
  { id: "horn", name: "French horn in F", key: "F", semitones: 7, sounds: "a perfect 5th lower", family: "Brass" },
  { id: "euphonium-tc", name: "Euphonium / baritone (treble clef)", key: "B♭", semitones: 14, sounds: "a major 9th lower", family: "Brass" },
  { id: "clarinet", name: "Clarinet in B♭", key: "B♭", semitones: 2, sounds: "a major 2nd lower", family: "Woodwind" },
  { id: "clarinet-a", name: "Clarinet in A", key: "A", semitones: 3, sounds: "a minor 3rd lower", family: "Woodwind" },
  { id: "eb-clarinet", name: "E♭ clarinet", key: "E♭", semitones: -3, sounds: "a minor 3rd higher", family: "Woodwind" },
  { id: "bass-clarinet", name: "Bass clarinet in B♭", key: "B♭", semitones: 14, sounds: "a major 9th lower", family: "Woodwind" },
  { id: "soprano-sax", name: "Soprano sax in B♭", key: "B♭", semitones: 2, sounds: "a major 2nd lower", family: "Woodwind" },
  { id: "alto-sax", name: "Alto sax in E♭", key: "E♭", semitones: 9, sounds: "a major 6th lower", family: "Woodwind" },
  { id: "tenor-sax", name: "Tenor sax in B♭", key: "B♭", semitones: 14, sounds: "a major 9th lower", family: "Woodwind" },
  { id: "baritone-sax", name: "Baritone sax in E♭", key: "E♭", semitones: 21, sounds: "an octave and a major 6th lower", family: "Woodwind" },
  { id: "cor-anglais", name: "Cor anglais (English horn) in F", key: "F", semitones: 7, sounds: "a perfect 5th lower", family: "Woodwind" },
  { id: "piccolo", name: "Piccolo", key: "C", semitones: -12, sounds: "an octave higher", family: "Woodwind" },
  { id: "guitar", name: "Guitar", key: "C", semitones: 12, sounds: "an octave lower", family: "Strings" },
  { id: "double-bass", name: "Double bass / bass guitar", key: "C", semitones: 12, sounds: "an octave lower", family: "Strings" },
];

export const getInstrument = (id: string) => INSTRUMENTS.find((i) => i.id === id) ?? INSTRUMENTS[0];

const mod12 = (n: number) => ((n % 12) + 12) % 12;

/** Semitones to move a note name from one instrument's part to another's.
 *  Only the pitch class matters for names, so octaves drop out. */
export const shiftBetween = (fromId: string, toId: string) => mod12(getInstrument(toId).semitones - getInstrument(fromId).semitones);

export interface TransposedToken {
  source: string;
  result: string | null;
}

/** Transpose a line of notes or chord symbols ("C G Am7 F/A"). Anything
 *  that is not a chord or note is returned unchanged with result null. */
export function transposeText(text: string, fromId: string, toId: string, preference: AccidentalPreference): TransposedToken[] {
  const semitones = shiftBetween(fromId, toId);
  const tokens = text.split(/\s+/).filter(Boolean).map((token) => ({ token, parsed: parseChord(token) }));
  // "auto": work out the key of the input and spell the result in the
  // transposed key, so concert Am becomes F♯m for alto sax, not G♭m.
  let targetKey: { pitchClass: number; mode: "major" | "minor" } | undefined;
  if (preference === "auto") {
    const guess = guessKey(tokens.map((t) => t.parsed).filter((p): p is ParsedChord => p !== null));
    if (guess) targetKey = { pitchClass: ((guess.pitchClass + semitones) % 12 + 12) % 12, mode: guess.mode };
  }
  const pref: AccidentalPreference = preference === "auto" && !targetKey ? "flats" : preference;
  return tokens.map(({ token, parsed }) => ({
    source: token,
    result: parsed ? transposeChord(parsed, { semitones, preference: pref, targetKey }) : null,
  }));
}

/** The 12 concert pitches with the written note for each instrument key,
 *  for the server-rendered chart. Flats, as band parts usually use. */
export function noteChart(instrumentIds: string[]) {
  return Array.from({ length: 12 }, (_, pc) => ({
    concert: spellingName(spellPitch(pc, "flats")),
    written: instrumentIds.map((id) => spellingName(spellPitch(pc + getInstrument(id).semitones, "flats"))),
  }));
}

/** Major keys: the written key for each instrument. Keys are spelled to keep
 *  the familiar signatures (F♯ rather than G♭ only where it is the norm). */
const MAJOR_KEYS = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
export function keyChart(instrumentIds: string[]) {
  return MAJOR_KEYS.map((key, pc) => ({
    concert: key,
    written: instrumentIds.map((id) => MAJOR_KEYS[mod12(pc + getInstrument(id).semitones)]),
  }));
}
