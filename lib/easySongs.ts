/** Easy songs for the song finder: well-known songs and the chords their
 *  common beginner chart uses. Only chord names are listed — no lyrics or
 *  tab — and the capo is where the usual chart puts it so the shapes stay
 *  open. Recordings are sometimes in another key or use fancier voicings;
 *  `simplified` marks charts that swap those for the plain shapes.
 *
 *  Chord names are the chord library's ASCII names (`F#m`, `Cadd9`), checked
 *  against it by `validateSongs`, so every chip links to a real chord page.
 *
 *  `searches` notes songs with published search-volume data (see the
 *  "most searched guitar songs" article): the songs people most often look
 *  up chords for come first in the list. */

import { CHORDS, type Chord } from "@/lib/chords";

export interface EasySong {
  slug: string;
  title: string;
  artist: string;
  chords: string[];
  capo?: number;
  simplified?: boolean;
  /** Published monthly search volume for its chords, where a study gives one. */
  searches?: number;
}

export const EASY_SONGS: EasySong[] = [
  { slug: "hallelujah", title: "Hallelujah", artist: "Leonard Cohen", chords: ["C", "Am", "F", "G", "E7"], searches: 163453 },
  { slug: "perfect", title: "Perfect", artist: "Ed Sheeran", chords: ["G", "Em", "C", "D"], capo: 1, searches: 147479 },
  { slug: "wish-you-were-here", title: "Wish You Were Here", artist: "Pink Floyd", chords: ["C", "D", "Am", "G", "Em"], searches: 135979 },
  { slug: "wonderwall", title: "Wonderwall", artist: "Oasis", chords: ["Em", "G", "D", "A"], capo: 2, simplified: true },
  { slug: "knockin-on-heavens-door", title: "Knockin' on Heaven's Door", artist: "Bob Dylan", chords: ["G", "D", "Am", "C"] },
  { slug: "let-it-be", title: "Let It Be", artist: "The Beatles", chords: ["C", "G", "Am", "F"] },
  { slug: "stand-by-me", title: "Stand by Me", artist: "Ben E. King", chords: ["G", "Em", "C", "D"] },
  { slug: "riptide", title: "Riptide", artist: "Vance Joy", chords: ["Am", "G", "C", "F"], capo: 1 },
  { slug: "brown-eyed-girl", title: "Brown Eyed Girl", artist: "Van Morrison", chords: ["G", "C", "D", "Em"] },
  { slug: "sweet-home-alabama", title: "Sweet Home Alabama", artist: "Lynyrd Skynyrd", chords: ["D", "C", "G"] },
  { slug: "free-fallin", title: "Free Fallin'", artist: "Tom Petty", chords: ["D", "Dsus4", "A", "Asus4"], capo: 3 },
  { slug: "leaving-on-a-jet-plane", title: "Leaving on a Jet Plane", artist: "John Denver", chords: ["G", "C", "D"] },
  { slug: "take-me-home-country-roads", title: "Take Me Home, Country Roads", artist: "John Denver", chords: ["G", "Em", "D", "C"] },
  { slug: "ring-of-fire", title: "Ring of Fire", artist: "Johnny Cash", chords: ["G", "C", "D"] },
  { slug: "folsom-prison-blues", title: "Folsom Prison Blues", artist: "Johnny Cash", chords: ["E", "A", "B7"] },
  { slug: "love-me-do", title: "Love Me Do", artist: "The Beatles", chords: ["G", "C", "D"] },
  { slug: "twist-and-shout", title: "Twist and Shout", artist: "The Beatles", chords: ["D", "G", "A"] },
  { slug: "bad-moon-rising", title: "Bad Moon Rising", artist: "Creedence Clearwater Revival", chords: ["D", "A", "G"] },
  { slug: "have-you-ever-seen-the-rain", title: "Have You Ever Seen the Rain", artist: "Creedence Clearwater Revival", chords: ["C", "G", "Am", "F"] },
  { slug: "three-little-birds", title: "Three Little Birds", artist: "Bob Marley", chords: ["A", "D", "E"] },
  { slug: "redemption-song", title: "Redemption Song", artist: "Bob Marley", chords: ["G", "Em", "C", "Am", "D"] },
  { slug: "wild-thing", title: "Wild Thing", artist: "The Troggs", chords: ["A", "D", "E"] },
  { slug: "la-bamba", title: "La Bamba", artist: "Ritchie Valens", chords: ["C", "F", "G"] },
  { slug: "margaritaville", title: "Margaritaville", artist: "Jimmy Buffett", chords: ["D", "A", "G"] },
  { slug: "blowin-in-the-wind", title: "Blowin' in the Wind", artist: "Bob Dylan", chords: ["G", "C", "D"] },
  { slug: "zombie", title: "Zombie", artist: "The Cranberries", chords: ["Em", "C", "G", "D"] },
  { slug: "someone-like-you", title: "Someone Like You", artist: "Adele", chords: ["G", "D", "Em", "C"], capo: 2 },
  { slug: "im-yours", title: "I'm Yours", artist: "Jason Mraz", chords: ["G", "D", "Em", "C"], capo: 4 },
  { slug: "wagon-wheel", title: "Wagon Wheel", artist: "Old Crow Medicine Show", chords: ["G", "D", "Em", "C"], capo: 2 },
  { slug: "viva-la-vida", title: "Viva la Vida", artist: "Coldplay", chords: ["C", "D", "G", "Em"], capo: 1 },
  { slug: "good-riddance", title: "Good Riddance (Time of Your Life)", artist: "Green Day", chords: ["G", "C", "D", "Em"] },
  { slug: "last-kiss", title: "Last Kiss", artist: "Pearl Jam", chords: ["G", "Em", "C", "D"] },
  { slug: "fast-car", title: "Fast Car", artist: "Tracy Chapman", chords: ["Cmaj7", "G", "Em", "D"], capo: 2 },
  { slug: "heart-of-gold", title: "Heart of Gold", artist: "Neil Young", chords: ["Em", "C", "D", "G"] },
  { slug: "jolene", title: "Jolene", artist: "Dolly Parton", chords: ["Am", "C", "G", "Em"], capo: 4 },
  { slug: "horse-with-no-name", title: "A Horse with No Name", artist: "America", chords: ["Em", "D"], simplified: true },
  { slug: "shape-of-you", title: "Shape of You", artist: "Ed Sheeran", chords: ["Am", "Dm", "F", "G"], capo: 4, simplified: true },
  { slug: "imagine", title: "Imagine", artist: "John Lennon", chords: ["C", "Cmaj7", "F", "Am", "Dm", "G", "E7"] },
  { slug: "losing-my-religion", title: "Losing My Religion", artist: "R.E.M.", chords: ["F", "Am", "Dm", "G", "Em", "C"] },
  { slug: "hey-there-delilah", title: "Hey There Delilah", artist: "Plain White T's", chords: ["D", "F#m", "Bm", "G", "A"] },
  { slug: "creep", title: "Creep", artist: "Radiohead", chords: ["G", "B", "C", "Cm"] },
];

/** Shapes that need a barre — the usual wall for a beginner. */
export const BARRE_CHORDS = new Set(["F", "Bm", "F#m", "B", "Cm", "C#m", "Dm7"]);

const BY_ASCII = new Map(CHORDS.map((chord) => [chord.ascii, chord]));

export const chordFor = (name: string): Chord | undefined => BY_ASCII.get(name);

export type SongLevel = "Easiest" | "Easy" | "Next step";

export function songLevel(song: EasySong): SongLevel {
  if (song.chords.some((c) => BARRE_CHORDS.has(c)) || song.chords.length >= 6) return "Next step";
  return song.chords.length <= 3 ? "Easiest" : "Easy";
}

/** Every chord any song uses, most-used first — the order of the picker. */
export function allSongChords(): { name: string; songs: number }[] {
  const count = new Map<string, number>();
  for (const song of EASY_SONGS) for (const c of song.chords) count.set(c, (count.get(c) ?? 0) + 1);
  return [...count.entries()].map(([name, songs]) => ({ name, songs })).sort((a, b) => b.songs - a.songs || a.name.localeCompare(b.name));
}

export const playableWith = (known: Set<string>) => EASY_SONGS.filter((s) => s.chords.every((c) => known.has(c)));

/** Songs missing exactly one chord, grouped by that chord — "learn this next". */
export function nextChords(known: Set<string>): { chord: string; songs: EasySong[] }[] {
  const groups = new Map<string, EasySong[]>();
  for (const song of EASY_SONGS) {
    const missing = song.chords.filter((c) => !known.has(c));
    if (missing.length === 1) groups.set(missing[0], [...(groups.get(missing[0]) ?? []), song]);
  }
  return [...groups.entries()].map(([chord, songs]) => ({ chord, songs })).sort((a, b) => b.songs.length - a.songs.length);
}

/** Chord names the library does not have — must be empty. */
export function validateSongs(): string[] {
  const bad = new Set<string>();
  for (const song of EASY_SONGS) for (const c of song.chords) if (!BY_ASCII.has(c)) bad.add(`${song.slug}: ${c}`);
  const slugs = EASY_SONGS.map((s) => s.slug);
  if (new Set(slugs).size !== slugs.length) bad.add("duplicate slug");
  return [...bad];
}

/** Starter sets for one-click picking. */
export const STARTER_SETS: { label: string; chords: string[] }[] = [
  { label: "G C D", chords: ["G", "C", "D"] },
  { label: "G C D Em", chords: ["G", "C", "D", "Em"] },
  { label: "C G Am F", chords: ["C", "G", "Am", "F"] },
  { label: "A D E", chords: ["A", "D", "E"] },
  { label: "All open chords", chords: ["A", "Am", "C", "D", "E", "Em", "G", "Dm", "E7", "A7", "B7", "D7", "G7", "Cmaj7", "Dsus4", "Asus4"] },
];
