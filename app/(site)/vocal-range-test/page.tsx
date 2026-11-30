import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { VocalRangeTest } from "@/components/MusicTests/VocalRangeTest";
import { otherToolLinks } from "@/lib/toolPages";
import { VOICE_TYPES, midiName } from "@/lib/musicTests";
import { midiToFrequency } from "@/lib/synth";

export const metadata: Metadata = {
  title: "Vocal Range Test — Find Your Voice Type",
  description:
    "Free vocal range test: sing your lowest and highest notes into the mic and see your range, how many octaves it spans, and the voice type it fits.",
  alternates: { canonical: "/vocal-range-test" },
  openGraph: {
    title: "Vocal Range Test — What Is Your Voice Type?",
    description: "Sing low, sing high, and see your vocal range and voice type in about a minute. Then challenge a friend.",
  },
};

export default function VocalRangeTestPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Vocal Range Test - GuitarTunePro",
    url: "https://www.guitartunepro.com/vocal-range-test",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "A microphone vocal range test that counts only notes held steadily, then reports your range in notes and octaves and the closest voice type.",
    featureList: [
      "Live pitch detection in the browser",
      "Counts only notes held for about half a second",
      "Range in notes, semitones and octaves",
      "Closest voice type from bass to soprano",
      "Shareable result card and friend challenge link",
      "Audio never leaves your device",
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Vocal Range Test"
        description="Sing down to your lowest note and up to your highest. See your vocal range in notes and octaves, and the voice type it is closest to."
        canonicalPath="/vocal-range-test"
        tool={<VocalRangeTest />}
        otherTools={otherToolLinks("/vocal-range-test")}
        faqs={[
          {
            question: "How do I find my vocal range?",
            answer:
              "Warm up for a minute, then slide down on an “ah” to the lowest note you can hold clearly, and up to the highest you can hold without straining. Your range is everything between the two. This test listens for each note and only counts it once you have held it steadily for about half a second.",
          },
          {
            question: "What is a normal vocal range?",
            answer:
              "Most untrained adults have a usable range of about an octave and a half (18 or so semitones). Trained singers typically work with two octaves or a little more, and a three-octave range is unusual.",
          },
          {
            question: "How accurate is the voice type?",
            answer:
              "It is a rough guide. The test compares your lowest and highest notes with the standard ranges for bass, baritone, tenor, alto, mezzo-soprano and soprano. Teachers also listen to where your voice sits comfortably (its tessitura), where it changes register, and its colour — none of which a range alone can show.",
          },
          {
            question: "Should I count falsetto or whistle notes?",
            answer:
              "Count what you would actually use when you sing. Including falsetto widens the range, which is fine for fun, but for choosing song keys the notes you can sing with your normal voice matter more.",
          },
          {
            question: "Can I widen my vocal range?",
            answer:
              "Usually by a few notes at each end, with regular warm-ups and good technique, and more easily at the top than the bottom. Never push into pain or hoarseness; a range grows from relaxed practice, not from forcing.",
          },
        ]}
        relatedArticles={[
          {
            title: "How to Find Your Vocal Range",
            slug: "how-to-find-your-vocal-range",
            description: "The longer guide, with warm-ups and song keys.",
          },
          {
            title: "How to Use a Chromatic Tuner",
            slug: "how-to-use-a-chromatic-tuner",
            description: "Read the notes your voice is singing.",
          },
        ]}
      >
        <h2>Voice Types and Their Ranges</h2>
        <p>
          The classical voice types are defined by range and by where the voice sits most comfortably. These are the typical
          ranges the test compares you with:
        </p>
        <table>
          <thead>
            <tr>
              <th>Voice type</th>
              <th>Typical range</th>
              <th>Frequencies</th>
            </tr>
          </thead>
          <tbody>
            {VOICE_TYPES.map((t) => (
              <tr key={t.name}>
                <td>{t.name}</td>
                <td>
                  {midiName(t.low)}–{midiName(t.high)}
                </td>
                <td>
                  {Math.round(midiToFrequency(t.low))}–{Math.round(midiToFrequency(t.high))} Hz
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Ranges overlap a lot, and most people fit more than one. The result names the one your range overlaps most, which is
          the most useful starting point for picking song keys.
        </p>

        <h2>How the Test Works</h2>
        <ol>
          <li>
            <strong>Lowest note.</strong> Slide down slowly and hold the bottom. The test tracks the lowest note you hold
            steadily — a growl or a crack that lasts a split second does not count.
          </li>
          <li>
            <strong>Highest note.</strong> Slide up and hold the top in the same way. Stop when it starts to strain.
          </li>
          <li>
            <strong>Your range.</strong> The two notes, the distance between them in octaves and semitones, and your closest
            voice type. Share it, or send a friend a challenge to beat your range.
          </li>
        </ol>
        <p>
          Pitch is measured in your browser with the same detector as the{" "}
          <Link href="/vocal-pitch-detector">vocal pitch detector</Link>, and the audio is never recorded or uploaded.
        </p>

        <h2>Using Your Range With a Guitar</h2>
        <p>
          Knowing your range tells you which key to play a song in. If a melody goes above your top note, move it down with
          the <Link href="/chord-transposer">chord transposer</Link>, or find a capo position that keeps the chords easy with
          the <Link href="/capo-calculator">capo calculator</Link>. For the other side of singing — hearing whether you are in
          tune — try the <Link href="/tone-deaf-test">tone deaf test</Link>, or see all the{" "}
          <Link href="/music-tests">music tests</Link>.
        </p>
      </ToolPageLayout>
    </>
  );
}
