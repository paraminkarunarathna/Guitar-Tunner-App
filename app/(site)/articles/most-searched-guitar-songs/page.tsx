import { Metadata } from "next";
import Link from "next/link";
import ArticleLayout from "@/components/ArticleLayout";
import { EASY_SONGS, chordFor } from "@/lib/easySongs";

export const metadata: Metadata = {
  title: "Most Searched Guitar Songs and Their Chords",
  description:
    "Hallelujah, Perfect and Wish You Were Here top the world's guitar chord searches. Here is what the search studies found, and the chords to play each song.",
  alternates: { canonical: "/articles/most-searched-guitar-songs" },
  openGraph: {
    title: "The Most Searched Guitar Songs — and the Chords to Play Them",
    description: "What millions of monthly searches say about the songs people want to learn, and how few chords they need.",
  },
};

const song = (slug: string) => EASY_SONGS.find((s) => s.slug === slug)!;

function Chords({ slug }: { slug: string }) {
  const s = song(slug);
  return (
    <>
      {s.chords.map((c, i) => {
        const chord = chordFor(c);
        return (
          <span key={c}>
            {i > 0 && ", "}
            <Link href={chord ? `/chords/${chord.slug}` : "/chords"}>{chord?.name ?? c}</Link>
          </span>
        );
      })}
      {s.capo ? ` (capo ${s.capo})` : ""}
    </>
  );
}

export default function ArticlePage() {
  return (
    <ArticleLayout
      slug="most-searched-guitar-songs"
      title="The Most Searched Guitar Songs (and Their Chords)"
      description="Search data shows which songs people most want to play on guitar — and most of them need only four or five open chords."
      datePublished="2026-12-01"
      dateModified="2026-12-01"
      readingTimeMinutes={7}
      faqs={[
        {
          question: "What is the most searched song for guitar chords?",
          answer:
            "Leonard Cohen's Hallelujah. A survey of search volume for 271 songs found its chords searched around 163,000 times a month worldwide, ahead of Ed Sheeran's Perfect (about 147,000) and Pink Floyd's Wish You Were Here (about 136,000).",
        },
        {
          question: "What is the most searched guitar riff?",
          answer:
            "Seven Nation Army by The White Stripes topped the riff searches in the same survey — a single-string riff that is one of the first many guitarists learn.",
        },
        {
          question: "Are the most searched songs hard to play?",
          answer:
            "Mostly not. Hallelujah uses five chords, Perfect four and Wish You Were Here five, all open shapes. A 2026 study of heartbreak-song searches found that 73% of them were for songs a beginner could learn in a single evening.",
        },
        {
          question: "Which chords do I need for most popular songs?",
          answer:
            "G, C, D, E minor and A minor. Of the songs in our easy song finder, more than half use nothing else. Learn those five and the list of songs you can play grows quickly.",
        },
      ]}
      relatedArticles={[
        {
          title: "Beginner Guitar Chord Progressions",
          slug: "beginner-guitar-chord-progressions",
          description: "Why the same few chord moves run through so many hits.",
        },
        {
          title: "How to Read Guitar Tabs",
          slug: "how-to-read-guitar-tabs",
          description: "For the riffs that chord charts cannot capture.",
        },
      ]}
    >
      <p>
        Every month, millions of people type a song title and the word &quot;chords&quot; into a search engine. Those
        searches are a remarkably honest record of what people actually want to play — not what guitar magazines say they
        should. Two recent studies of that search data point the same way: the most wanted songs are emotional, familiar,
        and far easier to play than most beginners expect.
      </p>

      <h2>The Top Three: Hallelujah, Perfect, Wish You Were Here</h2>
      <p>
        A survey by Wood And Fire Studio measured search volume for the chords and riffs of 271 songs, country by country, and
        was reported by{" "}
        <a href="https://www.musicradar.com/news/guitar-chords-riffs-survey" target="_blank" rel="noopener noreferrer">
          MusicRadar
        </a>{" "}
        and{" "}
        <a href="https://www.guitarworld.com/news/worlds-most-googled-riffs" target="_blank" rel="noopener noreferrer">
          Guitar World
        </a>
        . Three songs led the chord searches worldwide:
      </p>
      <ol>
        <li>
          <strong>Hallelujah — Leonard Cohen</strong>, about 163,000 searches a month. Chords: <Chords slug="hallelujah" />.
          It was the top chord search in the USA, Australia, France and Sweden.
        </li>
        <li>
          <strong>Perfect — Ed Sheeran</strong>, about 147,000. Chords: <Chords slug="perfect" />.
        </li>
        <li>
          <strong>Wish You Were Here — Pink Floyd</strong>, about 136,000. Chords: <Chords slug="wish-you-were-here" />.
        </li>
      </ol>
      <p>
        Look at those chord lists. Apart from the single E7 in Hallelujah, every chord is one of the first half-dozen shapes
        a beginner learns. Not one needs a barre. The most-searched songs in the world are, in practical terms, beginner
        songs.
      </p>
      <p>
        For riffs rather than chords, the same survey put <strong>Seven Nation Army</strong> by The White Stripes on top — a
        riff played on one string, which is exactly why it is so often the first riff people learn.
      </p>

      <h2>Heartbreak Drives Searches</h2>
      <p>
        A 2026{" "}
        <a
          href="https://wiingy.com/research/heartbreak-guitar-songs-americans-search-after-breakup/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Wiingy study
        </a>{" "}
        looked at a year of guitar searches for breakup songs across 25 US cities. Oasis&apos;s{" "}
        <strong>Wonderwall</strong> was the single most-searched heartbreak song, with about 16,000 monthly searches in those
        cities. Four songs accounted for 41% of all heartbreak guitar searches, and 73% of the searches were for songs simple
        enough to learn in one evening.
      </p>
      <p>
        Wonderwall itself uses fancy-sounding chords — Em7, Dsus4, A7sus4 — but they are open shapes that share two fingers
        anchored on the top strings. The common simplified chart, <Chords slug="wonderwall" />, gets you playing it
        straight away.
      </p>
      <p>
        (Some of the study&apos;s per-song figures are hard to reconcile with each other, so treat its exact ranking with
        caution. The broader pattern — a handful of simple, emotional songs dominating — is clear.)
      </p>

      <h2>Why the Most Wanted Songs Are So Simple</h2>
      <p>
        Songs that move people tend to put the weight on the melody and the words, and leave the harmony simple enough to sing
        over. That is good news for anyone learning. A large share of popular music cycles through the same four chords of a
        key — in G, that is G, D, E minor and C — in different orders and rhythms. The{" "}
        <Link href="/articles/beginner-guitar-chord-progressions">beginner chord progressions</Link> guide explains why.
      </p>
      <p>
        We checked this against our own list of easy songs: with just <strong>G, C, D, E minor and A minor</strong>, you can
        play more than half of them. Adding E and A covers most of the rest except those that need a barre chord.
      </p>

      <h2>Find the Songs You Can Already Play</h2>
      <p>
        The <Link href="/easy-guitar-songs">easy guitar song finder</Link> turns this around: tick the chords you know and it
        lists every song you can play right now, with the capo position, a quick audio preview of the changes, and the one new
        chord that would unlock the most songs. If you know G, C and D, it will tell you that learning E minor adds over a
        dozen.
      </p>
      <p>
        Whatever you choose, start in tune — a song never sounds right on an out-of-tune guitar. The{" "}
        <Link href="/">online tuner</Link> takes a minute, and every chord name above links to a diagram you can hear.
      </p>
    </ArticleLayout>
  );
}
