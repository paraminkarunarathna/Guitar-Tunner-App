import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { DelayCalculator } from "@/components/DelayCalculator/DelayCalculator";
import { otherToolLinks } from "@/lib/toolPages";
import { FIXED_DELAYS, TABLE_BPMS, fmtMs, msFor } from "@/lib/music/delayTime";

export const metadata: Metadata = {
  title: "Delay Time Calculator — BPM to Milliseconds",
  description:
    "Free delay time calculator: turn any BPM into milliseconds for quarter, eighth, dotted-eighth and triplet delays, with Hz and tap tempo. Set your pedal in seconds.",
  alternates: { canonical: "/delay-time-calculator" },
  openGraph: {
    title: "Delay Time Calculator — BPM to ms for Guitar Delay",
    description: "Every note value at any tempo in milliseconds and Hz, plus a table of common tempos.",
  },
};

const TABLE_COLS: [string, number, number][] = [
  ["Quarter", 1, 1],
  ["Dotted 8th", 0.5, 1.5],
  ["8th", 0.5, 1],
  ["8th triplet", 0.5, 2 / 3],
  ["16th", 0.25, 1],
];

export default function DelayTimePage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Delay Time Calculator - GuitarTunePro",
    url: "https://www.guitartunepro.com/delay-time-calculator",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Converts BPM to delay times in milliseconds and Hz for straight, dotted and triplet note values, with tap tempo.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Delay Time Calculator"
        description="Enter or tap a tempo and read the delay time for every note value — straight, dotted and triplet — in milliseconds, plus the rate in Hz."
        canonicalPath="/delay-time-calculator"
        tool={<DelayCalculator />}
        otherTools={otherToolLinks("/delay-time-calculator")}
        faqs={[
          {
            question: "How do I convert BPM to milliseconds?",
            answer:
              "Divide 60,000 by the BPM to get one beat (a quarter note) in milliseconds. At 120 BPM that is 500 ms. Halve it for an eighth note, multiply an eighth by 1.5 for a dotted eighth, and by two-thirds for an eighth-note triplet.",
          },
          {
            question: "What is a dotted eighth delay?",
            answer:
              "A delay set to three-quarters of a beat. Played with straight eighth notes, the repeats fall between your notes and fill in the sixteenths, creating a shimmering, rhythmic pattern. At 120 BPM it is 375 ms.",
          },
          {
            question: "Why use Hz as well as milliseconds?",
            answer:
              "Modulation effects — tremolo, chorus, phaser — set their speed as a rate in Hz. Using the Hz value for a note length makes the effect pulse in time with the song.",
          },
          {
            question: "My pedal has tap tempo. Do I need this?",
            answer:
              "Tap tempo is great on stage, but for recording or presets an exact number is more reliable, and many pedals and plugins take a value in ms. This also shows dotted and triplet values that a tap only gives you if the pedal has a subdivision setting.",
          },
          {
            question: "What delay time should I use for slapback?",
            answer:
              "Slapback is not tied to the tempo: one repeat at around 80 to 140 ms, with little or no feedback. Shorter sounds tighter; longer sounds more like a distinct echo.",
          },
        ]}
        relatedArticles={[
          {
            title: "How to Use a Metronome for Guitar Practice",
            slug: "how-to-use-a-metronome-for-guitar-practice",
            description: "Lock your playing to the tempo your delay follows.",
          },
          {
            title: "Acoustic vs Electric Guitar Tuning",
            slug: "acoustic-vs-electric-guitar-tuning",
            description: "More on getting an electric rig set up.",
          },
        ]}
      >
        <h2>Delay Times at Common Tempos</h2>
        <table>
          <thead>
            <tr>
              <th>BPM</th>
              {TABLE_COLS.map(([label]) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TABLE_BPMS.map((bpm) => (
              <tr key={bpm}>
                <td>
                  <strong>{bpm}</strong>
                </td>
                {TABLE_COLS.map(([label, beats, factor]) => (
                  <td key={label}>{fmtMs(msFor(bpm, beats, factor))} ms</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <h2>Delays That Don&apos;t Follow the Tempo</h2>
        <ul>
          {FIXED_DELAYS.map((d) => (
            <li key={d.name}>
              <strong>
                {d.name} ({d.range}):
              </strong>{" "}
              {d.use}
            </li>
          ))}
        </ul>

        <h2>Setting a Rhythmic Delay</h2>
        <ol>
          <li>Find the song&apos;s tempo — tap along above, or use the <Link href="/tap-tempo">tap tempo tool</Link>.</li>
          <li>Pick the note value. Quarter notes give a clear echo; a dotted eighth fills the gaps between eighth notes.</li>
          <li>Enter the milliseconds into your pedal or plugin, or match it with the pedal&apos;s tap tempo and subdivision.</li>
          <li>Keep the mix lower than you think: repeats should sit behind the dry note, not compete with it.</li>
        </ol>
        <p>
          Practise against the same tempo with the <Link href="/metronome">metronome</Link>, and check your timing holds with
          the <Link href="/rhythm-test">rhythm test</Link>.
        </p>
      </ToolPageLayout>
    </>
  );
}
