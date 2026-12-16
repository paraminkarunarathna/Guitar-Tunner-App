import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { OnlinePiano } from "@/components/OnlinePiano/OnlinePiano";
import { otherToolLinks } from "@/lib/toolPages";

export const metadata: Metadata = {
  title: "Online Piano — Play a Virtual Piano Keyboard",
  description:
    "Free online piano you can play with your mouse, touchscreen or computer keyboard. Three octaves, sustain pedal, note labels, and record and play back.",
  alternates: { canonical: "/online-piano" },
  openGraph: {
    title: "Online Piano — Play With Your Computer Keyboard",
    description: "A virtual piano in your browser: play, sustain, label the keys, and record what you play.",
  },
};

const ROWS: [string, string][] = [
  ["Z X C V B N M", "C D E F G A B — the lower octave's white keys"],
  ["S D G H J", "C♯ D♯ F♯ G♯ A♯ — the lower octave's black keys"],
  ["Q W E R T Y U I O P", "C to E — the upper octave's white keys"],
  ["2 3 5 6 7 9 0", "the upper octave's black keys"],
  ["Space (hold)", "sustain pedal"],
];

export default function OnlinePianoPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Online Piano - GuitarTunePro",
    url: "https://www.guitartunepro.com/online-piano",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "A playable virtual piano with computer-keyboard play, sustain pedal, note labels, octave shift and recording.",
    featureList: ["Three octaves, shiftable", "Computer keyboard, mouse and touch", "Sustain pedal", "Note or key labels", "Record and play back"],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Online Piano"
        description="Play the piano in your browser with a mouse, touchscreen or your computer keyboard. Hold Space for the sustain pedal, and record what you play."
        canonicalPath="/online-piano"
        tool={<OnlinePiano />}
        otherTools={otherToolLinks("/online-piano")}
        faqs={[
          {
            question: "How do I play the piano with my computer keyboard?",
            answer:
              "The bottom row of letters, Z to M, plays the white keys of the lower octave, with S, D, G, H and J as its black keys. The top row, Q to P, plays the next octave up, with the number keys above as its black keys. Use the − and + buttons to move the whole keyboard up or down an octave.",
          },
          {
            question: "Can I play more than one note at once?",
            answer:
              "Yes. Hold several keys together for a chord, on the computer keyboard or the screen. Some keyboards limit how many keys they report at once, so very large chords may drop a note — the on-screen keys have no such limit.",
          },
          {
            question: "How does the sustain pedal work?",
            answer:
              "Hold Space, or tap the Sustain button, and notes keep ringing after you let go of the keys, like a piano's right pedal. Release it and they stop.",
          },
          {
            question: "Can I record what I play?",
            answer:
              "Press Record, play, then press Stop recording. Play back replays it with the timing you played. Recordings stay in the page and are not uploaded.",
          },
          {
            question: "Does it work on a phone or tablet?",
            answer:
              "Yes. Tap the keys; slide your finger across them to play a run. Turn the phone sideways for wider keys, and scroll the keyboard sideways to reach higher notes.",
          },
        ]}
        relatedArticles={[
          {
            title: "Transposing Instruments Explained",
            slug: "transposing-instruments-explained",
            description: "Piano reads concert pitch — here is why trumpets don't.",
          },
          {
            title: "Beginner Chord Progressions",
            slug: "beginner-guitar-chord-progressions",
            description: "Progressions to try on the keys.",
          },
        ]}
      >
        <h2>Keyboard Controls</h2>
        <table>
          <thead>
            <tr>
              <th>Keys</th>
              <th>Play</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([k, v]) => (
              <tr key={k}>
                <td>
                  <code>{k}</code>
                </td>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>Finding Your Way Around the Keys</h2>
        <p>
          The black keys come in groups of two and three. Every C is the white key just left of a group of two; every F is just
          left of a group of three. Find middle C (C4) and you can name every other key by counting up the alphabet A to G.
        </p>
        <p>
          A good first exercise: play the C major scale (all white keys from C to C), then the three chords that go with it — C
          (C E G), F (F A C) and G (G B D). The <Link href="/piano-chords">piano chords</Link> tool shows any chord on the keys, and
          the <Link href="/key-signatures">key signatures</Link> page explains which black keys each key uses.
        </p>

        <h2>Practice Ideas</h2>
        <ul>
          <li>Learn to read the notes you play with the <Link href="/note-reading-trainer">note reading trainer</Link>.</li>
          <li>Play along with a beat from the <Link href="/drum-machine">drum machine</Link> or the <Link href="/metronome">metronome</Link>.</li>
          <li>Train your ear: play a note, sing it, then check it with the <Link href="/vocal-pitch-detector">vocal pitch detector</Link>.</li>
        </ul>
      </ToolPageLayout>
    </>
  );
}
