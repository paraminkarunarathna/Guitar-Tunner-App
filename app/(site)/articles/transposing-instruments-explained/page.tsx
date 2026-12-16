import { Metadata } from "next";
import Link from "next/link";
import ArticleLayout from "@/components/ArticleLayout";

export const metadata: Metadata = {
  title: "Transposing Instruments Explained",
  description:
    "Why a trumpet's C sounds as a B♭: what concert pitch means, how B♭, E♭ and F instruments work, and how to read, write and tune for them without confusion.",
  alternates: { canonical: "/articles/transposing-instruments-explained" },
  openGraph: {
    title: "Transposing Instruments Explained — Why a Trumpet's C Is a B♭",
    description: "Concert pitch, B♭, E♭ and F instruments, and how to transpose between them.",
  },
};

export default function ArticlePage() {
  return (
    <ArticleLayout
      slug="transposing-instruments-explained"
      title="Transposing Instruments Explained"
      description="When a trumpet player and a pianist both play a written C, you hear two different notes. Here is why, and how to work with it."
      datePublished="2026-12-16"
      dateModified="2026-12-16"
      readingTimeMinutes={8}
      faqs={[
        {
          question: "What is a transposing instrument?",
          answer:
            "An instrument whose written notes differ from the notes that sound. A B♭ clarinet playing a written C sounds a B♭; an alto sax playing a written C sounds an E♭. The instrument's name tells you what its written C sounds as.",
        },
        {
          question: "What is concert pitch?",
          answer:
            "The actual sounding pitch, as a piano, flute, violin or voice reads it. Bands and orchestras talk in concert pitch so everyone means the same note.",
        },
        {
          question: "Is guitar a transposing instrument?",
          answer:
            "In a mild way: guitar and bass are written an octave higher than they sound, to keep notes on the staff. The note names are the same as concert pitch, so guitarists never need to change letters.",
        },
        {
          question: "Why do bands tune to B♭?",
          answer:
            "Concert B♭ is a comfortable, central note for most wind instruments — it is a written C for trumpets and clarinets and a written G for alto saxes — so the whole band can tune to it easily.",
        },
      ]}
      relatedArticles={[
        {
          title: "How to Use a Chromatic Tuner",
          slug: "how-to-use-a-chromatic-tuner",
          description: "Tuners show concert pitch unless you tell them otherwise.",
        },
        {
          title: "Standard Tuning Explained",
          slug: "standard-tuning-explained",
          description: "How the guitar's own notes are named.",
        },
      ]}
    >
      <p>
        Put a pianist and a trumpeter side by side, give them both a page with a C on it, and you will hear two different
        notes: the piano plays C, the trumpet a B♭. Neither is wrong. The trumpet is a <strong>transposing instrument</strong>:
        its music is written at a different pitch from the one that sounds.
      </p>

      <h2>Concert Pitch vs Written Pitch</h2>
      <p>
        <strong>Concert pitch</strong> is the note that actually sounds. Piano, organ, flute, oboe, bassoon, violin, viola,
        cello, trombone, tuba and the voice all read it directly. <strong>Written pitch</strong> is the note on a transposing
        instrument&apos;s part. The instrument&apos;s name says how the two relate: the name is the concert note you hear when
        it plays a written C.
      </p>
      <ul>
        <li>
          <strong>B♭ instruments</strong> — trumpet, cornet, clarinet, soprano and tenor sax: written C sounds B♭.
        </li>
        <li>
          <strong>E♭ instruments</strong> — alto and baritone sax, E♭ clarinet: written C sounds E♭.
        </li>
        <li>
          <strong>F instruments</strong> — French horn, cor anglais: written C sounds F.
        </li>
      </ul>
      <p>
        Some also shift by octaves. A tenor sax sounds a ninth (an octave plus a whole step) below its written note, and a
        baritone sax an octave and a sixth below. Guitar and double bass sound an octave below written, but keep the same note
        names.
      </p>

      <h2>Why Write Music This Way?</h2>
      <p>
        Because it makes the players&apos; lives easier. Saxophones come in several sizes with the same keywork. If each part
        is written so that the same fingering is always the same written note, a player can switch from alto to tenor and read
        normally — the instrument does the transposing. The same logic runs through clarinets and horns, whose ancestors came
        in many keys before valves and modern keywork.
      </p>
      <p>Octave transpositions exist for a simpler reason: they keep very high or low notes on the staff instead of on a ladder of ledger lines.</p>

      <h2>How to Transpose a Part</h2>
      <p>
        To write for a transposing instrument, move every concert note <em>up</em> by the instrument&apos;s interval; to read
        one back to concert pitch, move it down.
      </p>
      <table>
        <thead>
          <tr>
            <th>Instrument</th>
            <th>Concert → written</th>
            <th>Concert C becomes</th>
            <th>Concert B♭ major becomes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>B♭ trumpet / clarinet</td>
            <td>Up a major 2nd</td>
            <td>D</td>
            <td>C major</td>
          </tr>
          <tr>
            <td>E♭ alto sax</td>
            <td>Up a major 6th</td>
            <td>A</td>
            <td>G major</td>
          </tr>
          <tr>
            <td>F horn</td>
            <td>Up a perfect 5th</td>
            <td>G</td>
            <td>F major</td>
          </tr>
        </tbody>
      </table>
      <p>
        Key signatures move the same way. That is why a band piece in concert B♭ is &quot;in C&quot; for the trumpets and
        &quot;in G&quot; for the altos. The <Link href="/transposition-chart">transposition chart</Link> does the arithmetic for
        any notes or chords, in either direction.
      </p>

      <h2>Talking Across the Band</h2>
      <p>
        Confusion starts when a director says &quot;play a C&quot; to a mixed group. The convention is to say{" "}
        <strong>&quot;concert C&quot;</strong> when you mean the sounding pitch. Section players then translate to their own
        written note — a trumpet plays a written D, an alto sax a written A. Writing chord charts for a mixed jazz group works
        the same way: give each section its own transposed chart.
      </p>

      <h2>Tuning a Transposing Instrument</h2>
      <p>
        Ordinary tuners show concert pitch. A trumpeter tuning to their written C will see the tuner read B♭ — which is correct,
        and a common source of panic. Either learn which concert note matches your tuning note, or set the{" "}
        <Link href="/chromatic-tuner">chromatic tuner</Link> to B♭, E♭ or F mode so it shows notes as written on your part.
      </p>
      <p>
        If you also play guitar or piano, the same chord in different keys is in the <Link href="/piano-chords">piano chords</Link>{" "}
        tool and the <Link href="/chords">guitar chord library</Link>, and the <Link href="/chord-transposer">chord transposer</Link>{" "}
        moves a whole chord sheet to a new key.
      </p>
    </ArticleLayout>
  );
}
