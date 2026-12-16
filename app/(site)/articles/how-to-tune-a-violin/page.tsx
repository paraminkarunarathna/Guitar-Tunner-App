import { Metadata } from "next";
import Link from "next/link";
import ArticleLayout from "@/components/ArticleLayout";

export const metadata: Metadata = {
  title: "How to Tune a Violin: A Beginner's Guide",
  description:
    "How to tune a violin to G D A E with fine tuners and pegs — safely, without snapping a string — using a tuner, a reference A or perfect fifths by ear.",
  alternates: { canonical: "/articles/how-to-tune-a-violin" },
  openGraph: {
    title: "How to Tune a Violin (G D A E) — Step by Step",
    description: "Fine tuners, pegs, and tuning by fifths: tune your violin safely and accurately.",
  },
};

export default function ArticlePage() {
  return (
    <ArticleLayout
      slug="how-to-tune-a-violin"
      title="How to Tune a Violin: A Beginner's Guide"
      description="Fine tuners for small changes, pegs for big ones, and your ear for the final check. Here is the safe way to tune G, D, A and E."
      datePublished="2026-12-16"
      dateModified="2026-12-16"
      readingTimeMinutes={8}
      faqs={[
        {
          question: "What are the notes of the violin strings?",
          answer:
            "From lowest to highest: G (196 Hz), D (293.66 Hz), A (440 Hz) and E (659.26 Hz). Each string is a perfect fifth above the one below it.",
        },
        {
          question: "Should I use the fine tuners or the pegs?",
          answer:
            "Fine tuners for anything within a few cents to about a quarter of a tone — which is most daily tuning. Use the pegs only when a string is well out, such as after fitting a new one, because a small peg turn makes a big change.",
        },
        {
          question: "Why does my peg keep slipping?",
          answer:
            "Pegs hold by friction. Push the peg gently into the pegbox as you turn it, so it seats as it stops. If it still slips, a luthier can apply peg compound or refit the peg; do not force it.",
        },
        {
          question: "How often should I tune my violin?",
          answer:
            "Check it every time you play. Violins drift with temperature and humidity, and new strings stretch for several days. A quick check takes under a minute with fine tuners.",
        },
        {
          question: "Which string do I tune first?",
          answer:
            "A, because it is the reference orchestras tune to and the string most tuners and tuning forks give. Then D, G and E — each checked against the A as a perfect fifth.",
        },
      ]}
      relatedArticles={[
        {
          title: "How to Use a Chromatic Tuner",
          slug: "how-to-use-a-chromatic-tuner",
          description: "Read the needle and cents on any tuner.",
        },
        {
          title: "432 Hz vs 440 Hz Tuning",
          slug: "432-hz-vs-440-hz-tuning",
          description: "Why the reference A is 440 Hz — and when it isn't.",
        },
      ]}
    >
      <p>
        A violin goes out of tune more easily than a guitar: it has no frets, the strings are tuned by friction pegs, and the
        whole instrument responds to the weather. The good news is that tuning it takes a minute once you know which control to
        use. The violin is tuned to <strong>G, D, A and E</strong>, lowest to highest, each a perfect fifth apart.
      </p>

      <h2>The Two Ways to Change a String&apos;s Pitch</h2>
      <ul>
        <li>
          <strong>Fine tuners</strong> are the small screws on the tailpiece. Turning one clockwise raises the pitch slightly;
          anticlockwise lowers it. Most student violins have four; many advanced players keep one, on the E string only.
        </li>
        <li>
          <strong>Pegs</strong> in the scroll wind the string. A tiny turn makes a large change, so they are for big
          adjustments — a new string, or a string that has dropped by more than a quarter-tone.
        </li>
      </ul>
      <p>
        Start with the fine tuners. If a fine tuner is already screwed nearly all the way in or out, turn it back to the middle
        of its range and make up the difference with the peg.
      </p>

      <h2>Tuning With a Tuner (the Easiest Way)</h2>
      <ol>
        <li>
          Open the <Link href="/violin-tuner">violin tuner</Link> and allow the microphone. Hold the violin as you would to play,
          a little away from your face.
        </li>
        <li>
          Pluck or bow the <strong>A string</strong> gently and steadily. Long, even bow strokes give a steadier reading than
          plucking.
        </li>
        <li>
          If the needle is left of centre the string is flat: turn the fine tuner clockwise. If it is right, it is sharp: turn
          anticlockwise. Small movements — a quarter turn at a time.
        </li>
        <li>Repeat for D, G and E. Then check A again: changing one string slightly changes the tension on the others.</li>
      </ol>
      <p>
        Within about ±5 cents is in tune for practice. Orchestras often tune A to 442 Hz rather than 440; if you play with one,
        set the reference pitch on the tuner to match.
      </p>

      <h2>Using the Pegs Safely</h2>
      <p>
        Most snapped strings and cracked pegboxes come from turning a peg the wrong way, or too far. To avoid both:
      </p>
      <ol>
        <li>Loosen first. Turn the peg slightly toward you to lower the pitch a little, which frees it.</li>
        <li>
          Then bring the string up slowly while plucking it, so you can hear where it is. Never wind upward past the note
          without listening.
        </li>
        <li>Push the peg gently into the pegbox as you turn, so it holds when you let go.</li>
        <li>Finish the last few cents with the fine tuner.</li>
      </ol>
      <p>
        Watch the bridge as you tune. Raising strings pulls its top toward the fingerboard; if it starts to lean, ease it back
        upright with both thumbs, or ask a teacher to show you. A bridge left leaning can warp or fall.
      </p>

      <h2>Tuning by Ear in Perfect Fifths</h2>
      <p>
        Once A is right — from a tuner, a piano or the <Link href="/tuning-fork">tuning fork</Link> — the other strings can be
        tuned to it by ear. Bow two neighbouring strings together, A and D first. When the fifth is in tune it sounds smooth and
        open; when it is out you hear a slow wobble, called beating. Adjust the lower string until the wobble disappears. Then
        tune G against D, and E against A.
      </p>
      <p>
        Tuning by fifths is how string players check themselves in rehearsal, and it trains the ear. If you are just starting,
        use a tuner for each string, then play the fifths to hear what &quot;in tune&quot; sounds like.
      </p>

      <h2>Why a Violin Goes Out of Tune</h2>
      <ul>
        <li>
          <strong>New strings</strong> stretch for several days and need tuning every session.
        </li>
        <li>
          <strong>Humidity and temperature</strong> change the wood and the pegs&apos; grip — a violin moved from a cold car to a
          warm room will drift for a while.
        </li>
        <li>
          <strong>Pegs</strong> that slip are a fitting issue, not a playing one: a luthier can fix them in minutes.
        </li>
      </ul>
      <p>
        Viola and cello tune the same way, a fifth lower: viola C G D A, cello C G D A an octave below that. Use the{" "}
        <Link href="/viola-tuner">viola tuner</Link> or <Link href="/cello-tuner">cello tuner</Link>, or the{" "}
        <Link href="/chromatic-tuner">chromatic tuner</Link> for any other instrument.
      </p>
    </ArticleLayout>
  );
}
