import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { TabMaker } from "@/components/TabMaker/TabMaker";
import { otherToolLinks } from "@/lib/toolPages";

export const metadata: Metadata = {
  title: "Guitar Tab Maker — Write and Share Tabs Free",
  description:
    "Free online guitar tab maker: click a string, type the fret, hear it played back, then copy the tab as text, print it, or share a link. Any tuning, no sign-up.",
  alternates: { canonical: "/tab-maker" },
  openGraph: {
    title: "Guitar Tab Maker — Write, Play Back and Share Tabs",
    description: "Write guitar tab in your browser, hear it played, and copy it as clean text or share it as a link.",
  },
};

const SYMBOLS: [string, string][] = [
  ["0–24", "Fret number. 0 is the open string."],
  ["h", "Hammer-on: 5h7 means pick the 5th fret, then hammer the 7th."],
  ["p", "Pull-off: 7p5 means pick the 7th fret, then pull off to the 5th."],
  ["/ and \\", "Slide up or down: 5/7 slides from 5 to 7."],
  ["b and r", "Bend and release: 7b9 bends the 7th fret up to the pitch of the 9th."],
  ["~ or v", "Vibrato on the held note."],
  ["x", "A muted, percussive string."],
  ["|", "Bar line."],
];

export default function TabMakerPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Guitar Tab Maker - GuitarTunePro",
    url: "https://www.guitartunepro.com/tab-maker",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Write guitar tablature in the browser, hear it played back, and export it as plain text, print or a share link.",
    featureList: [
      "Click-and-type tab grid with keyboard and touch keypad",
      "Playback at any tempo",
      "16 tunings, from standard to drop and open tunings",
      "Copy as plain-text tab, download .txt, or print",
      "Share link that opens the same tab",
      "Draft saved automatically in your browser",
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Guitar Tab Maker"
        description="Click a string, type the fret number, and build your tab. Hear it played back, then copy it as text, print it, or send a link."
        canonicalPath="/tab-maker"
        tool={<TabMaker />}
        otherTools={otherToolLinks("/tab-maker")}
        faqs={[
          {
            question: "How do I write guitar tab with this tool?",
            answer:
              "Click a cell on the string you want, type the fret number, and press Space or the right arrow to move on. Type two digits quickly for frets 10 and up. Use the keypad below the grid on a phone. Press | to add a bar line, and Play to hear what you have written.",
          },
          {
            question: "Can I share or save my tab?",
            answer:
              "Your draft is saved in this browser automatically. Share link copies a web address that opens the same tab for anyone — the tab is stored in the link itself, so nothing is uploaded. Copy text and Download .txt give plain-text tab for forums, emails and chat.",
          },
          {
            question: "Does it work with alternate tunings?",
            answer:
              "Yes. Pick a tuning and the string names and the playback follow it — drop D, DADGAD, open G, half-step down and more. Fret numbers stay the same; only the notes they sound change.",
          },
          {
            question: "Why does the tab not show rhythm?",
            answer:
              "Plain-text tab shows which string and fret, not how long each note lasts. Playback treats every column as an eighth note at your tempo, which is enough to check the notes. Leave empty columns to space notes out, and add bar lines to group them.",
          },
          {
            question: "Can I print my tab?",
            answer:
              "Yes — Print sends just the text tab to your printer, without the editor around it. It also prints well to PDF from the print dialog.",
          },
        ]}
        relatedArticles={[
          {
            title: "How to Read Guitar Tabs",
            slug: "how-to-read-guitar-tabs",
            description: "Every line, number and symbol, explained.",
          },
          {
            title: "Guitar Fretboard Notes Map",
            slug: "guitar-fretboard-notes-map",
            description: "Turn fret numbers back into note names.",
          },
        ]}
      >
        <h2>Tab Symbols You Can Use</h2>
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            {SYMBOLS.map(([sym, meaning]) => (
              <tr key={sym}>
                <td>
                  <code>{sym}</code>
                </td>
                <td>{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>How to Write a Tab Others Can Read</h2>
        <ul>
          <li>
            <strong>Name the tuning.</strong> The text tab always states it, because the same fret numbers sound different in
            drop D or open G.
          </li>
          <li>
            <strong>Use bar lines.</strong> Grouping notes into bars is the closest plain tab gets to showing rhythm, and makes
            long riffs far easier to follow.
          </li>
          <li>
            <strong>Stack chords in one column.</strong> Notes in the same column are played together; spread them over
            columns for an arpeggio.
          </li>
          <li>
            <strong>Check it by ear.</strong> Play it back at a slow tempo — a wrong fret stands out immediately.
          </li>
        </ul>
        <p>
          Writing tab is also a good way to learn the neck. The <Link href="/fretboard-trainer">fretboard trainer</Link> drills
          note names, the <Link href="/chord-finder">chord finder</Link> names any shape you stack in a column, and the{" "}
          <Link href="/printable-guitar-charts/blank-guitar-tab">blank tab sheet</Link> is there if you prefer paper.
        </p>
      </ToolPageLayout>
    </>
  );
}
