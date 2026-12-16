/** Recent additions, newest first, for the homepage "What's new" section.
 *  Dates are when each feature went live; keep this list honest and short
 *  (the last few months), and add to it when a feature ships. */

export interface WhatsNewItem {
  date: string;
  href: string;
  title: string;
  text: string;
}

export const WHATS_NEW: WhatsNewItem[] = [
  {
    date: "2026-12-16",
    href: "/online-piano",
    title: "Online piano",
    text: "Play a virtual piano with your mouse, touchscreen or computer keyboard — sustain pedal and recording included.",
  },
  {
    date: "2026-12-16",
    href: "/key-signatures",
    title: "Key signatures chart and quiz",
    text: "Every major and minor key signature on treble and bass clef, with scales, chords and a quiz.",
  },
  {
    date: "2026-12-16",
    href: "/drum-machine",
    title: "Online drum machine",
    text: "Program a beat on a 16-step grid with genre presets and swing, then practise to it or share it.",
  },
  {
    date: "2026-12-16",
    href: "/note-reading-trainer",
    title: "Note reading trainer",
    text: "Flashcards for treble, bass and alto clef that bring back the notes you miss.",
  },
  {
    date: "2026-12-16",
    href: "/piano-chords",
    title: "Piano chords",
    text: "Every chord in every key on an interactive keyboard, with inversions, fingering and audio.",
  },
  {
    date: "2026-12-16",
    href: "/transposition-chart",
    title: "Transposition chart for band instruments",
    text: "Concert pitch to trumpet, clarinet, sax and horn parts and back — notes, chords and keys.",
  },
  {
    date: "2026-12-12",
    href: "/tab-maker",
    title: "Guitar tab maker",
    text: "Write tab by clicking strings and typing frets, hear it played back, then copy, print or share it.",
  },
  {
    date: "2026-12-12",
    href: "/delay-time-calculator",
    title: "Delay time calculator",
    text: "Any tempo to milliseconds for quarter, dotted-eighth and triplet delays — with tap tempo.",
  },
  {
    date: "2026-12-02",
    href: "/chord-changes",
    title: "One-minute chord changes",
    text: "The classic practice drill: switch between two chords for a minute, beat your best for each pair, and challenge a friend.",
  },
  {
    date: "2026-12-02",
    href: "/guitar-size-calculator",
    title: "Guitar size calculator",
    text: "Height or age in, the right guitar size out — 1/4 to full size, for acoustic, classical and electric.",
  },
  {
    date: "2026-12-02",
    href: "/chromatic-tuner",
    title: "Chromatic tuner for any instrument",
    text: "Violin, sax, trumpet, flute or voice — with note names for B♭, E♭ and F instruments.",
  },
  {
    date: "2026-12-01",
    href: "/easy-guitar-songs",
    title: "Easy song finder",
    text: "Tick the chords you know and see every song you can play now — plus the one chord that unlocks the most new ones.",
  },
  {
    date: "2026-12-01",
    href: "/vocal-range-test",
    title: "Vocal range and rhythm tests",
    text: "Sing your lowest and highest notes to find your voice type, or test how steady your timing is without a click.",
  },
  {
    date: "2026-11-23",
    href: "/music-tests",
    title: "Music tests",
    text: "Perfect pitch, tone deafness and hearing age — two-minute tests with a score to share, now in five languages.",
  },
];

export const formatNewsDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
