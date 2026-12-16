import { Metadata } from "next";
import Link from "next/link";
import ArticleLayout from "@/components/ArticleLayout";

export const metadata: Metadata = {
  title: "How to Tune a Ukulele (G C E A) Step by Step",
  description:
    "Tune a soprano, concert or tenor ukulele to G C E A with a tuner or by ear — plus why the G string is high, low-G tuning, and why new strings keep slipping.",
  alternates: { canonical: "/articles/how-to-tune-a-ukulele" },
  openGraph: {
    title: "How to Tune a Ukulele — G C E A, Step by Step",
    description: "Standard ukulele tuning, the high G, tuning by ear, and keeping new strings in tune.",
  },
};

export default function ArticlePage() {
  return (
    <ArticleLayout
      slug="how-to-tune-a-ukulele"
      title="How to Tune a Ukulele (G C E A) Step by Step"
      description="Four strings, one tuning, and a quirk that confuses most beginners: the G string is the high one. Here is how to tune it, with a tuner or by ear."
      datePublished="2026-12-16"
      dateModified="2026-12-16"
      readingTimeMinutes={7}
      faqs={[
        {
          question: "What are the standard ukulele string notes?",
          answer:
            "G C E A — G4, C4, E4, A4 — for soprano, concert and tenor ukuleles. The baritone ukulele is different: D G B E, like the top four strings of a guitar.",
        },
        {
          question: "Why is the G string higher than the C string?",
          answer:
            "Standard ukulele tuning is reentrant: the G is tuned above middle C, so the strings go high, low, then up. It gives the ukulele its bright, close-voiced chords. Low-G tuning drops that string an octave for a fuller bass.",
        },
        {
          question: "Why won't my new ukulele strings stay in tune?",
          answer:
            "Nylon and fluorocarbon strings stretch a lot at first. For the first few days, tune up, gently pull each string away from the fingerboard along its length, and retune. Repeat until they hold.",
        },
        {
          question: "Can I use a guitar tuner for ukulele?",
          answer:
            "Yes — any chromatic tuner works. Our ukulele tuner already knows the four target notes and which string you are playing.",
        },
        {
          question: "What is the 'My Dog Has Fleas' tune?",
          answer:
            "A memory aid: sing 'my dog has fleas' to the four open strings, G C E A, and the melody matches the tuning. It is useful for a rough check by ear.",
        },
      ]}
      relatedArticles={[
        {
          title: "How to Use a Chromatic Tuner",
          slug: "how-to-use-a-chromatic-tuner",
          description: "Read any tuner's needle with confidence.",
        },
        {
          title: "How to Tune a Violin",
          slug: "how-to-tune-a-violin",
          description: "Another four-string instrument, tuned in fifths.",
        },
      ]}
    >
      <p>
        Soprano, concert and tenor ukuleles all use the same tuning: <strong>G C E A</strong>, from the string nearest your
        chin to the one nearest the floor. Baritone ukuleles are the exception, tuned D G B E like a guitar&apos;s top four
        strings.
      </p>

      <h2>The High G: Why It Sounds Backwards</h2>
      <p>
        On most string instruments the strings get higher as you go down. On a ukulele the first string you reach, G, is
        tuned <em>higher</em> than the next one, C. This is called reentrant tuning, and it is the reason a strummed ukulele
        sounds bright and sparkly rather than bassy. When you tune, the G string&apos;s target is G4 (392 Hz), not the G below
        middle C.
      </p>
      <p>
        Some players fit a thicker <strong>low-G</strong> string tuned an octave down (G3, 196 Hz) for a fuller sound,
        especially for fingerpicking. If you have one, use the <Link href="/low-g-ukulele-tuner">low-G ukulele tuner</Link>,
        which expects the lower note.
      </p>

      <h2>Tuning With a Tuner</h2>
      <ol>
        <li>
          Open the <Link href="/ukulele-tuner">ukulele tuner</Link> and allow the microphone. Hold the uke close and keep the
          room quiet.
        </li>
        <li>Pluck one string at a time with the pad of your thumb and let it ring.</li>
        <li>
          Watch the needle. Left of centre means flat: tighten the string by turning its tuning peg. Right means sharp: loosen
          it. On most ukuleles, check which way a peg moves the pitch with a tiny turn first — the layout varies.
        </li>
        <li>Go through G, C, E and A, then check all four again. Tuning one string shifts the others slightly.</li>
      </ol>
      <table>
        <thead>
          <tr>
            <th>String</th>
            <th>Note</th>
            <th>Frequency</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>4th (top)</td>
            <td>G4</td>
            <td>392.00 Hz</td>
          </tr>
          <tr>
            <td>3rd</td>
            <td>C4</td>
            <td>261.63 Hz</td>
          </tr>
          <tr>
            <td>2nd</td>
            <td>E4</td>
            <td>329.63 Hz</td>
          </tr>
          <tr>
            <td>1st (bottom)</td>
            <td>A4</td>
            <td>440.00 Hz</td>
          </tr>
        </tbody>
      </table>

      <h2>Tuning by Ear</h2>
      <p>
        With one string in tune — say A, from the <Link href="/pitch-pipe">pitch pipe</Link> or a piano — you can tune the rest
        by matching frets:
      </p>
      <ul>
        <li>Press the E string at the 5th fret: it should match the open A.</li>
        <li>Press the C string at the 4th fret: it should match the open E.</li>
        <li>Press the C string at the 7th fret: it should match the open G (the high G).</li>
      </ul>
      <p>
        Pluck the fretted note and the open string one after the other, then together. If you hear a slow wobble, the two are
        slightly apart; turn the peg until the wobble stops.
      </p>

      <h2>New Strings and Why They Slip</h2>
      <p>
        Ukulele strings are nylon or fluorocarbon, and they stretch far more than steel guitar strings. A newly strung uke can
        drop a semitone within minutes. It is not faulty. Tune it up, then gently pull each string a few centimetres away from
        the fingerboard along its length, retune, and repeat. After a few days of this the strings settle and hold their pitch.
      </p>
      <p>
        Once you are in tune, the <Link href="/ukulele-chords">ukulele chord library</Link> has every chord with the easiest
        shape first, and the <Link href="/easy-guitar-songs">easy song finder</Link> works for ukulele too — the chord names
        are the same.
      </p>
    </ArticleLayout>
  );
}
