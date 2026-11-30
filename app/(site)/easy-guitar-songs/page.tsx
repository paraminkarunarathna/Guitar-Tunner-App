import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { SongFinder } from "@/components/SongFinder/SongFinder";
import { otherToolLinks } from "@/lib/toolPages";
import { EASY_SONGS, chordFor, songLevel, type EasySong } from "@/lib/easySongs";

export const metadata: Metadata = {
  title: "Easy Guitar Songs by the Chords You Know",
  description:
    "Tick the guitar chords you can play and see every easy song you can strum right now — 3-chord and 4-chord classics, with capo positions and audio.",
  alternates: { canonical: "/easy-guitar-songs" },
  openGraph: {
    title: "Easy Guitar Songs — What Can You Play With Your Chords?",
    description: "Pick the chords you know and find songs you can play today, plus the one chord that unlocks the most new songs.",
  },
};

const SITE_URL = "https://www.guitartunepro.com";

function ChordList({ chords }: { chords: string[] }) {
  return (
    <>
      {chords.map((c, i) => {
        const chord = chordFor(c);
        return (
          <span key={c}>
            {i > 0 && " "}
            <Link href={chord ? `/chords/${chord.slug}` : "/chords"}>{chord?.name ?? c}</Link>
          </span>
        );
      })}
    </>
  );
}

function SongTable({ songs }: { songs: EasySong[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Song</th>
          <th>Chords</th>
          <th>Capo</th>
        </tr>
      </thead>
      <tbody>
        {songs.map((s) => (
          <tr key={s.slug}>
            <td>
              <strong>{s.title}</strong> — {s.artist}
            </td>
            <td>
              <ChordList chords={s.chords} />
            </td>
            <td>{s.capo ? s.capo : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function EasyGuitarSongsPage() {
  const threeChord = EASY_SONGS.filter((s) => s.chords.length <= 3);
  const fourChord = EASY_SONGS.filter((s) => s.chords.length === 4 && songLevel(s) !== "Next step");
  const more = EASY_SONGS.filter((s) => !threeChord.includes(s) && !fourChord.includes(s));

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Easy Guitar Song Finder - GuitarTunePro",
    url: `${SITE_URL}/easy-guitar-songs`,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Find easy guitar songs you can play with the chords you already know, and the next chord that unlocks the most songs.",
  };
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Easy guitar songs",
    itemListElement: EASY_SONGS.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${s.title} — ${s.artist}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <ToolPageLayout
        title="Easy Guitar Songs"
        description="Tick the chords you can already play and see which songs you can strum right now — plus the one new chord that would unlock the most songs."
        canonicalPath="/easy-guitar-songs"
        tool={<SongFinder />}
        otherTools={otherToolLinks("/easy-guitar-songs")}
        faqs={[
          {
            question: "What is the easiest song to play on guitar?",
            answer:
              "Songs built from two or three open chords, such as A Horse with No Name (Em and D), Sweet Home Alabama (D, C and G) or Three Little Birds (A, D and E). Pick the chords you know in the finder above and it lists every song you can already play.",
          },
          {
            question: "Which chords should a beginner learn first?",
            answer:
              "G, C, D and E minor. Those four open chords play a huge share of popular songs — over half the songs on this page use only chords from that set plus A minor. The finder's “learn one chord” box shows which chord would unlock the most new songs for you.",
          },
          {
            question: "Why do some songs need a capo?",
            answer:
              "A capo raises every string by the same amount, so you can keep using easy open shapes and still match the key of the recording. The capo number shown is where the common chord chart puts it; without a capo the chords still work, just in a lower key — fine if you are singing yourself.",
          },
          {
            question: "Why are some songs marked “simplified”?",
            answer:
              "The original uses a fancier voicing or a chord most beginners have not learned yet, such as the A7sus4 in Wonderwall. The simplified chart swaps it for the nearest plain chord, so it sounds right and is far easier to play.",
          },
          {
            question: "Do you show lyrics or tab?",
            answer:
              "No — just the chords each song uses, which is what you need to know whether you can play it. Look up the lyrics with the chords over them on your favourite chord site, then use the diagrams here to learn any shape you are missing.",
          },
        ]}
        relatedArticles={[
          {
            title: "The Most Searched Guitar Songs",
            slug: "most-searched-guitar-songs",
            description: "The songs people look up chords for most — and how to play them.",
          },
          {
            title: "Beginner Guitar Chord Progressions",
            slug: "beginner-guitar-chord-progressions",
            description: "Why the same few chord moves turn up in so many songs.",
          },
        ]}
      >
        <h2>Easy Two- and Three-Chord Songs</h2>
        <p>
          The fastest way to play a real song. With three chords you can strum through these from start to finish — most use
          the G, C and D shapes every beginner learns first.
        </p>
        <SongTable songs={threeChord} />

        <h2>Four-Chord Songs</h2>
        <p>
          Add E minor or A minor to the first three and a huge catalogue opens up. Many of these share the same four chords in
          a different order — learn the changes once and you can play them all.
        </p>
        <SongTable songs={fourChord} />

        <h2>The Next Step: Barre Chords and Longer Progressions</h2>
        <p>
          These use a barre chord such as F or B minor, or more than five chords. Work up to them once the open chords feel
          comfortable — the <Link href="/chord-quiz">chord quiz</Link> helps the shapes stick.
        </p>
        <SongTable songs={more} />

        <h2>How to Learn a Song Faster</h2>
        <ol>
          <li>
            <strong>Check your tuning first.</strong> A song never sounds right on an out-of-tune guitar — use the{" "}
            <Link href="/">online tuner</Link>.
          </li>
          <li>
            <strong>Practise the changes, not the song.</strong> Switch between each pair of chords for a minute without
            strumming a pattern. Smooth changes are what make a song sound like a song.
          </li>
          <li>
            <strong>Start slow, with a beat.</strong> Strum four down-strokes per chord against the{" "}
            <Link href="/metronome">metronome</Link>, then try a real pattern from the{" "}
            <Link href="/strumming-patterns">strumming patterns</Link>.
          </li>
          <li>
            <strong>Use a capo to match your voice.</strong> If the song sits too high or low to sing, move the capo or use the{" "}
            <Link href="/capo-calculator">capo calculator</Link> to find a better key with the same shapes.
          </li>
        </ol>
        <p>
          New to guitar? The <Link href="/beginner-guitar-course">30-day beginner course</Link> teaches the open chords these
          songs use, one lesson a day.
        </p>
      </ToolPageLayout>
    </>
  );
}
