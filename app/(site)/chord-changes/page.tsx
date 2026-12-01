import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { ChordChanges } from "@/components/ChordChanges/ChordChanges";
import { otherToolLinks } from "@/lib/toolPages";

export const metadata: Metadata = {
  title: "One-Minute Chord Changes Trainer",
  description:
    "Practise one-minute chord changes: pick two chords, switch for 60 seconds and count the changes. Track your best for each pair and challenge a friend. Free.",
  alternates: { canonical: "/chord-changes" },
  openGraph: {
    title: "One-Minute Chord Changes — How Fast Can You Switch?",
    description: "The drill that makes chord changes automatic: 60 seconds, two chords, one score to beat.",
  },
};

export default function ChordChangesPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "One-Minute Chord Changes - GuitarTunePro",
    url: "https://www.guitartunepro.com/chord-changes",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "A one-minute chord change drill with a count-in, tap counter, best score and progress chart for every chord pair.",
    featureList: [
      "Any two of 21 open chords, with diagrams",
      "Count-in and end clicks",
      "Tap or Space to count each change",
      "Best score and progress chart per pair",
      "Challenge link to send to a friend",
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="One-Minute Chord Changes"
        description="Pick two chords and switch between them for one minute, counting every clean change. Beat your score each day and the changes become automatic."
        canonicalPath="/chord-changes"
        tool={<ChordChanges />}
        otherTools={otherToolLinks("/chord-changes")}
        faqs={[
          {
            question: "What are one-minute chord changes?",
            answer:
              "A practice drill: you set a timer for a minute and switch back and forth between two chords, strumming once on each, counting how many changes you make. Writing the number down each day turns a frustrating skill into a score you can watch rise.",
          },
          {
            question: "How many chord changes per minute is good?",
            answer:
              "Around 30 a minute is enough for slow songs. Once you reach 60 — one change per second — most strumming songs at moderate tempos feel comfortable. Fast players reach 80 or more on easy pairs.",
          },
          {
            question: "Which chord pairs should I practise first?",
            answer:
              "Start with pairs that share fingers or shapes, such as A and D, A and E, or E minor and G. Then move to the changes that appear in the songs you want to play — G to C and C to A minor are in countless songs.",
          },
          {
            question: "Should I count a change if a string buzzes?",
            answer:
              "Be honest: count only changes where every string rings. Speed built on sloppy changes does not transfer to songs. After the minute you can correct the count before saving it.",
          },
          {
            question: "How often should I do chord changes?",
            answer:
              "A few minutes a day beats a long session once a week. Pick two or three pairs, do a minute each, and save the scores. Most players see their counts rise every few days at first.",
          },
        ]}
        relatedArticles={[
          {
            title: "Beginner Guitar Chord Progressions",
            slug: "beginner-guitar-chord-progressions",
            description: "Where the changes you are drilling turn up in songs.",
          },
          {
            title: "The Most Searched Guitar Songs",
            slug: "most-searched-guitar-songs",
            description: "Songs that need only the chords you are practising.",
          },
        ]}
      >
        <h2>How to Do One-Minute Changes</h2>
        <ol>
          <li>Choose two chords — start with a pair from the list, or the two you stumble on most.</li>
          <li>Press start. After three clicks, strum the first chord once, switch, strum the second, and keep going.</li>
          <li>Tap the pad (or press Space) on each clean change. Don&apos;t worry about rhythm — this drill is about the fingers.</li>
          <li>When the end click sounds, fix the count if you need to and save it. Do the same pair tomorrow and beat it.</li>
        </ol>

        <h2>Tips for Faster Changes</h2>
        <ul>
          <li>
            <strong>Look for anchor fingers.</strong> Fingers that stay on the same string between chords (like the ring finger in
            C to A minor) can slide instead of lifting.
          </li>
          <li>
            <strong>Move all fingers together.</strong> Lift and land as one shape rather than placing fingers one at a time.
          </li>
          <li>
            <strong>Look ahead.</strong> Picture the next shape before your hand leaves the current one.
          </li>
          <li>
            <strong>Stay relaxed.</strong> Pressing harder than needed slows every move; press just enough for the note to ring.
          </li>
        </ul>
        <p>
          Once a pair is smooth, put it to work: find songs that use your chords in the{" "}
          <Link href="/easy-guitar-songs">easy song finder</Link>, strum them in time with the{" "}
          <Link href="/strumming-patterns">strumming patterns</Link>, and look up any shape in the{" "}
          <Link href="/chords">chord library</Link>.
        </p>
      </ToolPageLayout>
    </>
  );
}
