import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { NoteReadingTrainer } from "@/components/NoteReading/NoteReadingTrainer";
import { otherToolLinks } from "@/lib/toolPages";
import { CLEFS, type ClefId } from "@/lib/noteReading";

export const metadata: Metadata = {
  title: "Note Reading Trainer: Treble, Bass, Alto Clef",
  description:
    "Free note reading practice: name notes on the treble, bass or alto clef as fast as you can, with ledger lines and accidentals, and track the notes you miss.",
  alternates: { canonical: "/note-reading-trainer" },
  openGraph: {
    title: "Note Reading Trainer — Learn to Read Music Faster",
    description: "Flashcards for the treble, bass and alto clef that focus on the notes you get wrong.",
  },
};

export default function NoteReadingPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Note Reading Trainer - GuitarTunePro",
    url: "https://www.guitartunepro.com/note-reading-trainer",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Sight-reading flashcards for treble, bass and alto clef with three levels, timing and a focus on missed notes.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Note Reading Trainer"
        description="A note appears on the staff — name it. Twenty notes a round on treble, bass or alto clef, with the ones you miss coming back more often."
        canonicalPath="/note-reading-trainer"
        tool={<NoteReadingTrainer />}
        otherTools={otherToolLinks("/note-reading-trainer")}
        faqs={[
          {
            question: "How can I learn to read music notes faster?",
            answer:
              "Short daily practice with instant feedback. A few rounds a day of naming notes, starting on the staff and adding ledger lines once you are quick, works better than long sessions. Landmark notes help too: in treble clef, know G (second line) and high F (top line) instantly and read the rest from them.",
          },
          {
            question: "Which clef should I learn?",
            answer:
              "The one your instrument reads. Treble for violin, flute, trumpet, clarinet, sax, guitar and singing; bass for cello, double bass, bass guitar, trombone, tuba and bassoon; alto for viola. Pianists need treble and bass.",
          },
          {
            question: "What are ledger lines?",
            answer:
              "Short extra lines above or below the staff for notes that do not fit on its five lines. Middle C sits on one ledger line below the treble staff and one above the bass staff.",
          },
          {
            question: "Why do I keep getting the same notes?",
            answer:
              "On purpose: every miss makes that note come up more often, and every correct answer makes it rarer again. Your weak notes get the most practice until they are as quick as the rest.",
          },
        ]}
        relatedArticles={[
          {
            title: "Transposing Instruments Explained",
            slug: "transposing-instruments-explained",
            description: "When the written note is not the note you hear.",
          },
          {
            title: "Guitar Fretboard Notes Map",
            slug: "guitar-fretboard-notes-map",
            description: "Connect note names to where they sit on the guitar.",
          },
        ]}
      >
        <h2>Reading the Three Clefs</h2>
        <table>
          <thead>
            <tr>
              <th>Clef</th>
              <th>Lines (bottom to top)</th>
              <th>Spaces</th>
              <th>Read by</th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(CLEFS) as ClefId[]).map((id) => (
              <tr key={id}>
                <td>
                  <strong>{CLEFS[id].name}</strong>
                </td>
                <td>{CLEFS[id].lines}</td>
                <td>{CLEFS[id].spaces}</td>
                <td>{CLEFS[id].usedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>A Practice Plan</h2>
        <ol>
          <li>Start with the notes on the staff in your instrument&apos;s clef until you score 18 or more out of 20.</li>
          <li>Then aim for speed: under two seconds a note means you are reading, not counting lines.</li>
          <li>Add ledger lines, then sharps and flats.</li>
          <li>Finish by naming the notes of a real piece before you play it.</li>
        </ol>
        <p>
          Hearing notes matters as much as reading them: the <Link href="/ear-training">ear trainer</Link> drills intervals, and the{" "}
          <Link href="/piano-chords">piano chords</Link> tool shows where the notes you read sit on a keyboard. Guitarists can link
          note names to the neck with the <Link href="/fretboard-trainer">fretboard trainer</Link>.
        </p>
      </ToolPageLayout>
    </>
  );
}
