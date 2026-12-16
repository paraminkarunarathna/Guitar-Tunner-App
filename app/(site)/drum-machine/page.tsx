import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { DrumMachine } from "@/components/DrumMachine/DrumMachine";
import { otherToolLinks } from "@/lib/toolPages";
import { INSTRUMENTS, PRESETS } from "@/lib/drumMachine";

export const metadata: Metadata = {
  title: "Online Drum Machine — Free Beat Maker",
  description:
    "Free online drum machine: program a beat on a 16-step grid with kick, snare, hats, toms and more. Rock, hip-hop, funk and reggae presets, swing, and share links.",
  alternates: { canonical: "/drum-machine" },
  openGraph: {
    title: "Online Drum Machine — Make a Beat in Your Browser",
    description: "A 16-step beat maker with genre presets, swing and tempo control. Practise to it or share your beat.",
  },
};

const row = (s?: string) => (s ? s.replace(/x/g, "●").replace(/\./g, "·") : "");

export default function DrumMachinePage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Online Drum Machine - GuitarTunePro",
    url: "https://www.guitartunepro.com/drum-machine",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "A 16-step drum machine with synthesised kits, ten genre presets, swing, tempo and share links.",
    featureList: ["9 synthesised drum sounds", "16-step grid, 3/4 and 4/4", "10 genre presets", "Swing and tempo 40–220 BPM", "Share a beat as a link"],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Online Drum Machine"
        description="Program a beat on the grid, pick a genre preset, set the tempo and swing, and play along. Free, in your browser, no sounds to download."
        canonicalPath="/drum-machine"
        tool={<DrumMachine />}
        otherTools={otherToolLinks("/drum-machine")}
        faqs={[
          {
            question: "How do I make a beat?",
            answer:
              "Each row is one drum and each square one sixteenth note; four squares make a beat and sixteen a bar of 4/4. Tap squares to add hits and press Play. Start with a kick on 1 and 3, a snare on 2 and 4 (squares 5 and 13), and hi-hats on every other square.",
          },
          {
            question: "What does swing do?",
            answer:
              "It delays every second sixteenth note slightly, turning a straight, mechanical feel into a loose, bouncing one. A little swing suits hip-hop and funk; a lot turns straight eighths into a blues shuffle.",
          },
          {
            question: "Can I practise my instrument with it?",
            answer:
              "Yes — that is what it is for. A drum groove is more musical to practise against than a click: load a preset in the style you play, set the tempo, and play along on guitar, bass, piano or any instrument.",
          },
          {
            question: "Can I save or share a beat?",
            answer:
              "Your beat is saved in this browser automatically. Share beat copies a link with the whole pattern, tempo and swing in it, so anyone who opens it hears the same groove.",
          },
          {
            question: "Where do the sounds come from?",
            answer:
              "They are synthesised live in your browser the way classic analogue drum machines did it: pitch-swept sine waves for kicks and toms, filtered noise for snares and cymbals. Nothing is downloaded or recorded.",
          },
        ]}
        relatedArticles={[
          {
            title: "How to Use a Metronome for Practice",
            slug: "how-to-use-a-metronome-for-guitar-practice",
            description: "Build timing that holds up against any groove.",
          },
          {
            title: "Beginner Chord Progressions",
            slug: "beginner-guitar-chord-progressions",
            description: "Something to play over your beat.",
          },
        ]}
      >
        <h2>Drum Patterns in Each Preset</h2>
        <p>Each preset as a drum chart, one bar of sixteenth notes (● = hit). Load any of them in the drum machine above.</p>
        {PRESETS.map((p) => (
          <div key={p.id}>
            <h3>
              {p.name} — {p.bpm} BPM{p.swing ? `, ${Math.round(p.swing * 100)}% swing` : ""}
            </h3>
            <p>{p.note}</p>
            <pre>
              {INSTRUMENTS.filter((i) => p.rows[i.id] && p.rows[i.id]!.includes("x"))
                .map((i) => `${i.short} ${row(p.rows[i.id]!.slice(0, p.steps ?? 16))}`)
                .join("\n")}
            </pre>
          </div>
        ))}

        <h2>The Backbeat: Where to Start</h2>
        <p>
          Almost all popular music rests on the same idea: kick drum on beats 1 and 3, snare on 2 and 4. On a 16-step grid that is
          squares 1 and 9 for the kick and 5 and 13 for the snare. Add a hi-hat on every other square and you have a usable rock
          beat. From there, move one kick hit a square earlier or later and listen to how much the groove changes.
        </p>
        <p>
          Keep the beat steady with your own playing: the <Link href="/rhythm-test">rhythm test</Link> measures how well you hold a
          tempo, the <Link href="/metronome">metronome</Link> gives you a plain click, and the{" "}
          <Link href="/chord-progressions">progression builder</Link> loops chords to play over the beat.
        </p>
      </ToolPageLayout>
    </>
  );
}
