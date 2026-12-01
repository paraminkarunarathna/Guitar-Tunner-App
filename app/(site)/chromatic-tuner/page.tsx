import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { ChromaticTuner } from "@/components/ChromaticTuner/ChromaticTuner";
import { otherToolLinks } from "@/lib/toolPages";
import { TRANSPOSITIONS } from "@/lib/transposition";

export const metadata: Metadata = {
  title: "Chromatic Tuner Online — Tune Any Instrument",
  description:
    "Free online chromatic tuner for any instrument: guitar, bass, violin, ukulele, sax, trumpet, flute or voice. Needle, cents and Hz, with B♭, E♭ and F modes.",
  alternates: { canonical: "/chromatic-tuner" },
  openGraph: {
    title: "Online Chromatic Tuner — Any Instrument, Free",
    description: "Play a note and see its name, how many cents sharp or flat it is, and the frequency. Works with transposing instruments too.",
  },
};

export default function ChromaticTunerPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Online Chromatic Tuner - GuitarTunePro",
    url: "https://www.guitartunepro.com/chromatic-tuner",
    applicationCategory: "MusicApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "A free online chromatic tuner for any instrument, with a needle, cents and frequency readout, adjustable A4 and transposed note names for B♭, E♭ and F instruments.",
    featureList: [
      "Detects any note from about 28 Hz to 2.1 kHz",
      "Needle, cents and frequency readout",
      "Reference pitch 432, 440, 442 or 443 Hz",
      "Transposed note names for B♭, E♭ and F instruments",
      "Runs in the browser; audio never uploaded",
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Online Chromatic Tuner"
        description="A tuner for any instrument. Play a note and see its name, how many cents sharp or flat it is, and its exact frequency — no app, no sign-up."
        canonicalPath="/chromatic-tuner"
        tool={<ChromaticTuner />}
        otherTools={otherToolLinks("/chromatic-tuner")}
        faqs={[
          {
            question: "What is a chromatic tuner?",
            answer:
              "A tuner that recognises all twelve notes, not just the strings of one instrument. It names whatever note it hears and shows how far it is from perfectly in tune, so it works for any instrument and any tuning.",
          },
          {
            question: "How do I use an online tuner?",
            answer:
              "Press Start, allow the microphone, and play one note at a time. If the needle is left of centre the note is flat — tighten the string or push in your mouthpiece slide to raise it. Right of centre is sharp. Within ±5 cents is in tune.",
          },
          {
            question: "Which instruments can I tune with it?",
            answer:
              "Any instrument with a steady pitch: guitar, bass, ukulele, mandolin, banjo, violin, viola, cello, double bass, flute, clarinet, saxophone, trumpet, trombone, horn, harmonica — and your voice. For guitar and other string instruments there are also dedicated tuners that know each string's target note.",
          },
          {
            question: "What does the B♭ / E♭ / F setting do?",
            answer:
              "Transposing instruments read different note names from the pitch that sounds. A trumpet's written C sounds as concert B♭. Choose your instrument's key and the tuner shows the note as written on your part, while still measuring the real pitch.",
          },
          {
            question: "Should I tune to 440 Hz or 442 Hz?",
            answer:
              "440 Hz is the standard reference for A4. Many orchestras tune to 442 Hz, and some ensembles to 443. Match whatever the group you play with uses; on your own, 440 is the safe choice.",
          },
        ]}
        relatedArticles={[
          {
            title: "How to Use a Chromatic Tuner",
            slug: "how-to-use-a-chromatic-tuner",
            description: "Reading the needle, cents and note display.",
          },
          {
            title: "432 Hz vs 440 Hz Tuning",
            slug: "432-hz-vs-440-hz-tuning",
            description: "What the reference pitch setting changes.",
          },
        ]}
      >
        <h2>How to Tune Any Instrument</h2>
        <ol>
          <li>Press <strong>Start tuner</strong> and allow the microphone.</li>
          <li>Play a single, steady note near the microphone. Let it ring — don&apos;t pick hard.</li>
          <li>
            Watch the needle. <strong>Left = flat</strong>, raise the pitch. <strong>Right = sharp</strong>, lower it.
          </li>
          <li>Adjust until the note name is the one you want and the reading turns green within ±5 cents.</li>
        </ol>

        <h2>Transposing Instruments</h2>
        <p>
          Many wind instruments are written in a different key from the pitch they sound, so a tuner that shows concert pitch
          can be confusing. Pick your instrument&apos;s key and the note is shown as it appears on your part:
        </p>
        <table>
          <thead>
            <tr>
              <th>Setting</th>
              <th>Written note is</th>
              <th>Instruments</th>
            </tr>
          </thead>
          <tbody>
            {TRANSPOSITIONS.map((t) => (
              <tr key={t.id}>
                <td>{t.short}</td>
                <td>{t.semitones === 0 ? "Same as concert pitch" : `${t.semitones} semitones above concert pitch`}</td>
                <td>{t.examples.split(":")[0].replace(/ —.*/, "")}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>Chromatic Tuner vs Guitar Tuner</h2>
        <p>
          The <Link href="/">guitar tuner</Link> on our homepage knows the six target notes of each tuning and tells you which
          string you are playing — the quickest way to tune a guitar. This chromatic tuner makes no assumptions, which is what
          you want for other instruments, unusual tunings, or checking a single note. For the finest adjustments, the{" "}
          <Link href="/strobe-tuner">strobe tuner</Link> shows errors under a cent, and there are dedicated tuners for{" "}
          <Link href="/violin-tuner">violin</Link>, <Link href="/ukulele-tuner">ukulele</Link> and{" "}
          <Link href="/bass-tuner">bass</Link>.
        </p>
      </ToolPageLayout>
    </>
  );
}
