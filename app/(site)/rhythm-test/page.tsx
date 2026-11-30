import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { RhythmTest } from "@/components/MusicTests/RhythmTest";
import { otherToolLinks } from "@/lib/toolPages";
import { RHYTHM_BANDS, rhythmVerdict } from "@/lib/musicTests";

export const metadata: Metadata = {
  title: "Rhythm Test — Can You Keep the Beat?",
  description:
    "Free online rhythm test: tap along with a click, then keep the beat when it stops. See your timing error in milliseconds and whether you rush or drag.",
  alternates: { canonical: "/rhythm-test" },
  openGraph: {
    title: "Rhythm Test — How Good Is Your Internal Clock?",
    description: "The click stops. Can you keep tapping on the beat? Get your timing in milliseconds and challenge a friend.",
  },
};

const BANDS = RHYTHM_BANDS.map((to, i) => [i === 0 ? 1 : RHYTHM_BANDS[i - 1] + 1, to] as const);

export default function RhythmTestPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Rhythm Test - GuitarTunePro",
    url: "https://www.guitartunepro.com/rhythm-test",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "An internal-clock rhythm test: tap along with a click, keep going when it stops, and get your average timing error in milliseconds plus rushing or dragging.",
    featureList: [
      "Random tempo between 84 and 126 BPM",
      "Scores only the silent beats",
      "Cancels out speaker and screen latency",
      "Shows rushing or dragging in percent",
      "Keyboard or touch tapping",
      "Shareable result card and friend challenge link",
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Rhythm Test"
        description="Tap along with the click, then keep going when it stops. Your score is how close your silent taps stay to the beat, in milliseconds."
        canonicalPath="/rhythm-test"
        tool={<RhythmTest />}
        otherTools={otherToolLinks("/rhythm-test")}
        faqs={[
          {
            question: "What does this rhythm test measure?",
            answer:
              "Your internal clock: how steadily you keep a tempo with nothing to follow. You tap along with a click to lock in, then the click stops and you keep tapping for eight beats. The score is the average distance of those silent taps from where the beats should have fallen.",
          },
          {
            question: "What is a good score?",
            answer:
              "Under about 20 ms is excellent — differences that small are hard for most listeners to notice. 20 to 35 ms is tight, and most people who play an instrument land between 25 and 60 ms on a first try. Above 85 ms means the pulse slipped noticeably once the click stopped.",
          },
          {
            question: "Does my phone or speaker delay affect the score?",
            answer:
              "Very little. Every device has some delay between a sound being scheduled and you hearing it, and between your tap and the page seeing it. The test measures your average offset while you tap along with the click and uses that as your zero, so a constant delay cancels out.",
          },
          {
            question: "What does rushing or dragging mean?",
            answer:
              "Rushing is drifting faster than the tempo; dragging is drifting slower. Most people rush when they are excited or nervous. The result tells you which way you drifted and by how much, as a percentage of the tempo.",
          },
          {
            question: "How do I improve my timing?",
            answer:
              "Practise with a metronome, then make it harder: set it to drop out for a bar or two and land back on the beat when it returns. Counting out loud, tapping your foot, and playing along with recordings all build the same internal clock.",
          },
        ]}
        relatedArticles={[
          {
            title: "How to Use a Metronome for Guitar Practice",
            slug: "how-to-use-a-metronome-for-guitar-practice",
            description: "Build the internal clock this test measures.",
          },
          {
            title: "Beginner Guitar Chord Progressions",
            slug: "beginner-guitar-chord-progressions",
            description: "Put steady time to work on real changes.",
          },
        ]}
      >
        <h2>How the Rhythm Test Works</h2>
        <ol>
          <li>
            <strong>Listen.</strong> A click plays at a random tempo between 84 and 126 BPM. The first four beats are a
            count-in.
          </li>
          <li>
            <strong>Lock in.</strong> Tap along with beats five to eight. These taps are not scored; they measure your personal
            offset from the click, including any delay in your speakers or screen.
          </li>
          <li>
            <strong>Keep going.</strong> The click stops. Tap eight more beats on your own. Each tap is compared with where its
            beat should have landed, in order — so if you speed up or slow down, the error grows, as it would in a band.
          </li>
        </ol>

        <h2>What Your Score Means</h2>
        <table>
          <thead>
            <tr>
              <th>Average error</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {BANDS.map(([from, to]) => (
              <tr key={from}>
                <td>
                  {from}–{to} ms
                </td>
                <td>{rhythmVerdict(to).tier}</td>
              </tr>
            ))}
            <tr>
              <td>Over {RHYTHM_BANDS[RHYTHM_BANDS.length - 1]} ms</td>
              <td>{rhythmVerdict(RHYTHM_BANDS[RHYTHM_BANDS.length - 1] + 1).tier}</td>
            </tr>
          </tbody>
        </table>
        <p>
          For scale: at 120 BPM a beat lasts 500 ms, and a sixteenth note 125 ms. An error of 30 ms is about a quarter of a
          sixteenth note.
        </p>

        <h2>Why Timing Matters More Than Speed</h2>
        <p>
          Listeners forgive a wrong note far more readily than a shaky groove. Steady time is what makes simple strumming sound
          professional and what lets a band lock together. The good news is that it is one of the most trainable skills in
          music.
        </p>
        <p>
          Work on it with the <Link href="/metronome">metronome</Link>, measure each note of a rhythm with the{" "}
          <Link href="/rhythm-trainer">rhythm trainer</Link>, or build tempo gradually with the{" "}
          <Link href="/speed-trainer">speed trainer</Link>. Then come back and beat your score — or try the other{" "}
          <Link href="/music-tests">music tests</Link>.
        </p>
      </ToolPageLayout>
    </>
  );
}
