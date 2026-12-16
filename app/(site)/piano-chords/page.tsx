import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { PianoChords } from "@/components/PianoChords/PianoChords";
import { otherToolLinks } from "@/lib/toolPages";
import { QUALITIES, ROOTS } from "@/lib/chords/theory";
import { CHART_QUALITIES, PIANO_CHORDS } from "@/lib/pianoChords";

export const metadata: Metadata = {
  title: "Piano Chords — Interactive Chord Chart",
  description:
    "Every piano chord in every key on an interactive keyboard: major, minor, 7th, sus, diminished and more, with inversions, fingering, notes and audio. Free.",
  alternates: { canonical: "/piano-chords" },
  openGraph: {
    title: "Piano Chords Chart — Every Chord in Every Key",
    description: "Pick a root and chord type to see it on the keyboard, hear it, and get the fingering and inversions.",
  },
};

const chartQualities = CHART_QUALITIES.map((slug) => QUALITIES.find((q) => q.slug === slug)!);

export default function PianoChordsPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Piano Chords - GuitarTunePro",
    url: "https://www.guitartunepro.com/piano-chords",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "An interactive piano chord chart: 156 chords on a keyboard with inversions, fingering, spelled notes and audio.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Piano Chords"
        description="Choose a root and a chord type to see the chord on the keyboard, hear it, and get the notes, fingering and inversions."
        canonicalPath="/piano-chords"
        tool={<PianoChords />}
        otherTools={otherToolLinks("/piano-chords")}
        faqs={[
          {
            question: "How are piano chords built?",
            answer:
              "From a root plus notes a set number of semitones (piano keys, black and white) above it. A major chord is the root, 4 semitones up, and 7 semitones up: C–E–G. A minor chord lowers the middle note by one: C–E♭–G. Seventh chords add a fourth note on top.",
          },
          {
            question: "Which piano chords should a beginner learn first?",
            answer:
              "C, F, G and A minor — all white keys, and together they play a huge number of songs. Then add D minor, E minor and the dominant 7th G7, which leads back home to C.",
          },
          {
            question: "What is a chord inversion?",
            answer:
              "The same notes with a different one at the bottom. C–E–G is root position; E–G–C is the 1st inversion; G–C–E the 2nd. Inversions let your hand move only a key or two between chords instead of jumping, which is how pianists make changes sound smooth.",
          },
          {
            question: "What fingers do I use for piano chords?",
            answer:
              "For three-note chords, right hand 1–3–5 (thumb, middle, little finger) and left hand 5–3–1. For four-note chords, 1–2–3–5 and 5–3–2–1 are the usual starting points. Big hands and wide inversions sometimes need a different finger; comfort wins.",
          },
          {
            question: "Why is it spelled E♯ instead of F?",
            answer:
              "Chord notes are named by their letter in the chord, not just the key you press. C♯ major is C♯–E♯–G♯ because its third must be a kind of E. On the keyboard E♯ is the same key as F; on paper, the spelling tells you what the note is doing.",
          },
        ]}
        relatedArticles={[
          {
            title: "Transposing Instruments Explained",
            slug: "transposing-instruments-explained",
            description: "Why a trumpet's C is a piano's B♭.",
          },
          {
            title: "Beginner Chord Progressions",
            slug: "beginner-guitar-chord-progressions",
            description: "The progressions these chords make, on any instrument.",
          },
        ]}
      >
        <h2>Piano Chord Chart</h2>
        <p>
          The notes of the most-used chord types in all twelve keys, spelled correctly for each key. Tap a chord name in the
          tool above to see it on the keyboard.
        </p>
        <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Root</th>
              {chartQualities.map((q) => (
                <th key={q.slug}>{q.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROOTS.map((root) => (
              <tr key={root.slug}>
                <td>
                  <strong>{root.name}</strong>
                </td>
                {chartQualities.map((q) => {
                  const chord = PIANO_CHORDS.find((c) => c.root.slug === root.slug && c.quality.slug === q.slug)!;
                  return (
                    <td key={q.slug}>
                      <Link href={`/piano-chords?chord=${chord.slug}`} title={chord.name}>
                        {chord.notes.map((n) => n.name).join(" ")}
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        <h2>Chord Types and Their Sound</h2>
        <ul>
          {QUALITIES.map((q) => (
            <li key={q.slug}>
              <strong>{q.name}</strong> ({q.suffix ? `C${q.suffix}` : "C"}): {q.character}
            </li>
          ))}
        </ul>

        <h2>Practising Piano Chords</h2>
        <ol>
          <li>Learn the shape of each chord type once — the same gaps work from any key, only the black-key pattern changes.</li>
          <li>Play each chord, then its inversions, up and down the keyboard, saying the note names aloud.</li>
          <li>
            Connect chords with the nearest inversion: C to F is smoothest as C–E–G to C–F–A, moving two fingers instead of
            the whole hand.
          </li>
          <li>
            Keep a steady beat with the <Link href="/metronome">metronome</Link>, and build progressions to play along with
            in the <Link href="/chord-progressions">progression builder</Link>.
          </li>
        </ol>
        <p>
          The same chords on guitar are in the <Link href="/chords">guitar chord library</Link> and on ukulele in the{" "}
          <Link href="/ukulele-chords">ukulele chord library</Link>.
        </p>
      </ToolPageLayout>
    </>
  );
}
