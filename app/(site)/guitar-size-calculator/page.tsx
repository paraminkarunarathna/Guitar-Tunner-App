import { Metadata } from "next";
import Link from "next/link";
import ToolPageLayout from "@/components/ToolPageLayout";
import { GuitarSizeCalculator } from "@/components/GuitarSize/GuitarSizeCalculator";
import { otherToolLinks } from "@/lib/toolPages";
import { GUITAR_SIZES, cmToFeet } from "@/lib/guitarSize";

export const metadata: Metadata = {
  title: "Guitar Size Calculator by Age and Height",
  description:
    "What size guitar does your child need? Enter height or age to get 1/4, 1/2, 3/4, 7/8 or full size, with a guitar size chart for acoustic, classical and electric.",
  alternates: { canonical: "/guitar-size-calculator" },
  openGraph: {
    title: "What Size Guitar? Size Chart by Age and Height",
    description: "Find the right guitar size for a child or a smaller adult in seconds — plus the full size chart with lengths and scale.",
  },
};

export default function GuitarSizePage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Guitar Size Calculator - GuitarTunePro",
    url: "https://www.guitartunepro.com/guitar-size-calculator",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Recommends a guitar size (1/4, 1/2, 3/4, 7/8 or full) from height or age, for acoustic, classical and electric guitars.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <ToolPageLayout
        title="Guitar Size Calculator"
        description="Enter a height or age and see which guitar size fits: 1/4, 1/2, 3/4, 7/8 or full. Height gives the best fit, because reach follows arm length."
        canonicalPath="/guitar-size-calculator"
        tool={<GuitarSizeCalculator />}
        otherTools={otherToolLinks("/guitar-size-calculator")}
        faqs={[
          {
            question: "What size guitar should my child get?",
            answer:
              "Go by height first: under about 115 cm (3′9″) a 1/4 size, up to 135 cm (4′5″) a 1/2, up to 150 cm (4′11″) a 3/4, up to 160 cm (5′3″) a 7/8, and full size above that. By age that is roughly 4–6, 6–8, 8–11, 11–13 and 13+. Between sizes, choose the smaller one: a guitar that is too big is much harder to learn on than one a little small.",
          },
          {
            question: "Is a 3/4 guitar too small for an adult?",
            answer:
              "Not necessarily. Plenty of adults play 3/4 guitars for travel or comfort, and smaller players often prefer them. The strings sit closer together and the frets are nearer, so chords stretch less; the trade-off is a quieter, less bassy sound.",
          },
          {
            question: "How do I check if a guitar fits?",
            answer:
              "Sitting down with the guitar on the leg, the player should reach the first fret with a slightly bent left arm, without leaning forward, and get their right arm over the body without lifting the shoulder. If either is a stretch, go down a size.",
          },
          {
            question: "Should a child start on classical or acoustic guitar?",
            answer:
              "Under about 10, many teachers prefer a classical guitar: nylon strings are softer on fingertips and need less pressure. A steel-string acoustic is louder and brighter but harder to press down. Electric guitars have light strings too and are a good choice if the child wants to play rock.",
          },
          {
            question: "What is scale length?",
            answer:
              "The vibrating length of the string, from the nut to the saddle. It sets how far apart the frets are. A full-size guitar is about 25 to 25.5 inches; a 3/4 size about 22 to 23. A shorter scale means easier stretches and slightly slacker strings.",
          },
        ]}
        relatedArticles={[
          {
            title: "How to Tune a Guitar for Beginners",
            slug: "how-to-tune-a-guitar-for-beginners",
            description: "The first thing to do with a new guitar.",
          },
          {
            title: "Acoustic vs Electric Guitar Tuning",
            slug: "acoustic-vs-electric-guitar-tuning",
            description: "How the two types differ, beyond size.",
          },
        ]}
      >
        <h2>Guitar Size Chart</h2>
        <table>
          <thead>
            <tr>
              <th>Size</th>
              <th>Player height</th>
              <th>Typical age</th>
              <th>Length</th>
              <th>Scale</th>
            </tr>
          </thead>
          <tbody>
            {GUITAR_SIZES.map((s, i) => (
              <tr key={s.id}>
                <td>
                  <strong>{s.name}</strong>
                </td>
                <td>
                  {i === GUITAR_SIZES.length - 1
                    ? `${s.minCm} cm+ (${cmToFeet(s.minCm)}+)`
                    : `${s.minCm}–${s.maxCm} cm (${cmToFeet(s.minCm)}–${cmToFeet(s.maxCm)})`}
                </td>
                <td>{s.ages}</td>
                <td>~{s.lengthIn}&quot;</td>
                <td>
                  {s.scaleIn[0]}–{s.scaleIn[1]}&quot;
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Lengths are typical; individual models vary by an inch or so. Sizes are names, not exact fractions — a 3/4 guitar is
          about 90% the length of a full-size one, not three quarters.
        </p>

        <h2>Height Matters More Than Age</h2>
        <p>
          Children of the same age can differ by 20 cm or more, and what decides whether a guitar fits is reach — the length of
          the arms and fingers, which follows height. Use age only as a rough guide when you can&apos;t measure. If a child sits
          between two sizes, choose the smaller: frustration with a guitar that is too big is the most common reason young
          players give up.
        </p>

        <h2>Sizes for Each Type of Guitar</h2>
        <ul>
          <li>
            <strong>Classical (nylon strings):</strong> the gentlest on young fingertips and the usual first guitar for under-10s.
            Necks are wider, so don&apos;t size up.
          </li>
          <li>
            <strong>Acoustic (steel strings):</strong> louder and brighter, with the deepest bodies — the reach over the body is
            the thing to check.
          </li>
          <li>
            <strong>Electric:</strong> thin bodies and light strings, so children usually manage a full-size or short-scale (about
            24″) electric earlier than a full-size acoustic.
          </li>
        </ul>

        <h2>Once You Have It</h2>
        <p>
          New guitars go out of tune quickly while the strings stretch, so tune before every session with the{" "}
          <Link href="/">online guitar tuner</Link>. The <Link href="/beginner-guitar-course">30-day beginner course</Link> and the{" "}
          <Link href="/easy-guitar-songs">easy song finder</Link> give a new player something to play from day one.
        </p>
      </ToolPageLayout>
    </>
  );
}
