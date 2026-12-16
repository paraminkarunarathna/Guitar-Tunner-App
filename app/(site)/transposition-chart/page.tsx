import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { InstrumentTransposer } from "@/components/Transposition/InstrumentTransposer";
import { otherToolLinks } from "@/lib/toolPages";
import { INSTRUMENTS, keyChart, noteChart } from "@/lib/music/transposingInstruments";

export const metadata: Metadata = {
  title: "Transposition Chart for B♭, E♭, F Instruments",
  description:
    "Transposition chart and converter for band instruments: concert pitch to trumpet, clarinet, alto and tenor sax, French horn and back, for notes, chords and keys.",
  alternates: { canonical: "/transposition-chart" },
  openGraph: {
    title: "Transposition Chart — Concert Pitch to B♭, E♭ and F Instruments",
    description: "Convert notes, chords and keys between concert pitch and trumpet, clarinet, sax and horn parts.",
  },
};

const CHART_IDS = ["trumpet", "alto-sax", "horn"];
const CHART_HEADS = ["B♭ instruments", "E♭ instruments", "F instruments"];

export default function TranspositionPage() {
  const notes = noteChart(CHART_IDS);
  const keys = keyChart(CHART_IDS);
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Instrument Transposer - GuitarTunePro",
    url: "https://www.guitartunepro.com/transposition-chart",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Converts notes and chord symbols between concert pitch and transposing instruments such as trumpet, clarinet, saxophone and horn.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Transposition Chart"
        description="Convert notes and chords between concert pitch and B♭, E♭ and F instruments — trumpet, clarinet, saxophone, French horn — in either direction."
        canonicalPath="/transposition-chart"
        tool={<InstrumentTransposer />}
        otherTools={otherToolLinks("/transposition-chart")}
        faqs={[
          {
            question: "What does concert pitch mean?",
            answer:
              "The pitch that actually sounds. Piano, flute, violin, guitar and voice read concert pitch (guitar and bass an octave lower). A B♭ trumpet does not: when it plays a written C, the note you hear is a concert B♭.",
          },
          {
            question: "How do I transpose from concert pitch to B♭?",
            answer:
              "Raise every note a whole step (two semitones): concert C becomes D, concert F becomes G, and the key of concert E♭ major becomes F major. That works for trumpet, clarinet, soprano and tenor sax — tenor sax also reads an octave higher.",
          },
          {
            question: "How do I transpose for alto sax?",
            answer:
              "Alto sax is in E♭: raise concert pitch by a major sixth (nine semitones), or — simpler — lower it by a minor third and read up an octave. Concert C becomes A, concert B♭ becomes G.",
          },
          {
            question: "How do I transpose for French horn?",
            answer:
              "Horn in F reads a perfect fifth (seven semitones) above concert pitch. Concert C becomes G, and concert B♭ major becomes F major.",
          },
          {
            question: "Why are some instruments transposing at all?",
            answer:
              "So players can switch between sizes of the same instrument without relearning fingerings. A saxophonist reads the same written note with the same fingers on alto and tenor; the instrument does the transposing. The article on transposing instruments explains the history.",
          },
        ]}
        relatedArticles={[
          {
            title: "Transposing Instruments Explained",
            slug: "transposing-instruments-explained",
            description: "Why written notes and sounding notes differ, and how to read them.",
          },
          {
            title: "How to Use a Chromatic Tuner",
            slug: "how-to-use-a-chromatic-tuner",
            description: "Tune a transposing instrument without confusion.",
          },
        ]}
      >
        <h2>Note Transposition Chart</h2>
        <p>The written note each family reads for every concert pitch. Octaves aside, every instrument in a family matches.</p>
        <table>
          <thead>
            <tr>
              <th>Concert pitch</th>
              {CHART_HEADS.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {notes.map((row) => (
              <tr key={row.concert}>
                <td>
                  <strong>{row.concert}</strong>
                </td>
                {row.written.map((w, i) => (
                  <td key={i}>{w}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <h2>Key Transposition Chart</h2>
        <p>The key a part is written in for each concert major key — what a band director means by &quot;concert B♭ is your C&quot;.</p>
        <table>
          <thead>
            <tr>
              <th>Concert key</th>
              {CHART_HEADS.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keys.map((row) => (
              <tr key={row.concert}>
                <td>
                  <strong>{row.concert} major</strong>
                </td>
                {row.written.map((w, i) => (
                  <td key={i}>{w} major</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <h2>Which Instrument Is in Which Key</h2>
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Key</th>
              <th>Sounds</th>
            </tr>
          </thead>
          <tbody>
            {INSTRUMENTS.filter((i) => i.id !== "concert").map((i) => (
              <tr key={i.id}>
                <td>{i.name}</td>
                <td>{i.key === "C" ? "C (octave)" : i.key}</td>
                <td>{i.sounds} than written</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Tuning a transposing instrument? The <Link href="/chromatic-tuner">chromatic tuner</Link> can show notes as written for
          B♭, E♭ and F instruments, so the tuner and your part agree.
        </p>
      </ToolPageLayout>
    </>
  );
}
