import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { KeySignatures } from "@/components/KeySignatures/KeySignatures";
import { KeyStaff } from "@/components/KeySignatures/KeyStaff";
import { otherToolLinks } from "@/lib/toolPages";
import { KEYS, ORDER_OF_FLATS, ORDER_OF_SHARPS, majorScale, signatureNotes } from "@/lib/keySignatures";

export const metadata: Metadata = {
  title: "Key Signatures Chart — Major and Minor Keys",
  description:
    "Every key signature on treble and bass clef, with the sharps or flats, relative minor, scale and chords of each key — plus a quiz to learn them. Free.",
  alternates: { canonical: "/key-signatures" },
  openGraph: {
    title: "Key Signatures Chart — Every Major and Minor Key",
    description: "All 15 key signatures on treble and bass clef, with scales, chords and a quiz.",
  },
};

export default function KeySignaturesPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Key Signatures - GuitarTunePro",
    url: "https://www.guitartunepro.com/key-signatures",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "An interactive chart of all major and minor key signatures with scales, chords and a quiz.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Key Signatures"
        description="Pick a key to see its signature on treble and bass clef, its scale, relative minor and chords — or switch to the quiz to learn them by sight."
        canonicalPath="/key-signatures"
        tool={<KeySignatures />}
        otherTools={otherToolLinks("/key-signatures")}
        faqs={[
          {
            question: "How do I identify a key signature?",
            answer:
              "For sharps, the major key is one half step above the last sharp: last sharp C♯ means D major. For flats, the major key is the second-to-last flat: B♭ E♭ A♭ means E♭ major. One flat is F major, and no sharps or flats is C major.",
          },
          {
            question: "What is the order of sharps and flats?",
            answer:
              "Sharps: F C G D A E B — 'Father Charles Goes Down And Ends Battle'. Flats are the same letters backwards: B E A D G C F — 'Battle Ends And Down Goes Charles' Father'.",
          },
          {
            question: "How do I find the relative minor?",
            answer:
              "Count down three half steps (a minor third) from the major key: C major → A minor, G major → E minor, E♭ major → C minor. Relative keys share the same key signature.",
          },
          {
            question: "Why are there 15 key signatures for 12 notes?",
            answer:
              "Three pairs sound identical but are written differently: B / C♭ major, F♯ / G♭ major, and C♯ / D♭ major. Composers choose whichever is easier to read in context.",
          },
        ]}
        relatedArticles={[
          {
            title: "Transposing Instruments Explained",
            slug: "transposing-instruments-explained",
            description: "Why a band's concert B♭ is a trumpet's C.",
          },
          {
            title: "Beginner Chord Progressions",
            slug: "beginner-guitar-chord-progressions",
            description: "Put the chords of each key to use.",
          },
        ]}
      >
        <h2>Key Signature Chart</h2>
        <p>All fifteen major keys with their relative minors, shown on the treble clef.</p>
        <div className="not-prose grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {KEYS.map((k) => (
            <Link
              key={k.slug}
              href={`/key-signatures?key=${k.slug}`}
              className="rounded-xl border border-line bg-surface/40 p-3 text-ink hover:border-brass/40"
            >
              <p className="font-bold">
                {k.major} major / {k.minor} minor
              </p>
              <KeyStaff count={k.count} clef="treble" label={`${k.major} major key signature`} className="mt-1 h-20 w-auto" />
              <p className="text-xs text-ink-muted">
                {k.count === 0 ? "No sharps or flats" : signatureNotes(k.count).join(" ")}
              </p>
            </Link>
          ))}
        </div>

        <h2>Every Key at a Glance</h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Major</th>
                <th>Relative minor</th>
                <th>Signature</th>
                <th>Major scale</th>
              </tr>
            </thead>
            <tbody>
              {KEYS.map((k) => (
                <tr key={k.slug}>
                  <td>
                    <strong>{k.major}</strong>
                  </td>
                  <td>{k.minor} minor</td>
                  <td>{k.count === 0 ? "—" : `${Math.abs(k.count)}${k.count > 0 ? "♯" : "♭"}`}</td>
                  <td>{majorScale(k).join(" ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>The Order of Sharps and Flats</h2>
        <p>
          Sharps are always added in the same order, <strong>{ORDER_OF_SHARPS.join(" ")}</strong>, and flats in the reverse,{" "}
          <strong>{ORDER_OF_FLATS.join(" ")}</strong>. Each new sharp key is a fifth above the last (C, G, D, A…); each new flat key
          a fifth below (C, F, B♭, E♭…). That is the <Link href="/circle-of-fifths">circle of fifths</Link>, and it is why the
          signatures build up one accidental at a time.
        </p>
        <p>
          Hear the keys on the <Link href="/online-piano">online piano</Link> or see their chords in the{" "}
          <Link href="/piano-chords">piano chords</Link> tool, and practise reading notes in any clef with the{" "}
          <Link href="/note-reading-trainer">note reading trainer</Link>.
        </p>
      </ToolPageLayout>
    </>
  );
}
