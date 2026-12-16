# GuitarTunePro — Growth & SEO Roadmap


Goal: more organic traffic and higher session depth, without tripping Google's
low-value-content / scaled-content policies.

---


## Context: the "low value content" flag

Diagnosed 2026-08-21. Four contributing causes, in severity order:

1. **Doorway pages.** `/drop-d-tuner`, `/open-g-tuner`, `/half-step-down-tuner`
   are titled as tuners but contain no tuner — just prose and a CTA to `/`.
   This matches Google's doorway-page definition almost word for word.
2. **Fabricated `aggregateRating`** in the homepage JSON-LD (4.9 / 312 ratings
   that exist nowhere on the site). Structured-data spam.
3. **Templated-bulk fingerprints.** All 12 articles share `dateModified`
   `2026-03-29`; several have future `datePublished` values.
4. **No E-E-A-T or original media.** Every hero is a hotlinked Unsplash stock
   photo; author is an Organization with no named person or bio; no original
   screenshots of our own tuner.

AI authorship itself is not the problem. Templated bulk with no first-hand
value is.

---

## Step 1 — Make every tuner landing page a real tool  ✅ DONE

Fixed causes #1 and #2 above, and captures per-tuning search terms.

- [x] Add `initialTuning` / `initialGuitarType` props to `ProfessionalTuner`
- [x] Add presets: DADGAD, Drop C, Drop C#, Drop B, Open E, Open C
- [x] Fix 7-string low-B bug (`-35` semitones is Bb1, should be `-34`)
- [x] New `TunerPageLayout` that embeds the live tuner above the prose, and
      derives its frequency chart from `getTuningForGuitar` so the published
      numbers can never drift from what the tool listens for
- [x] Convert the 3 existing landing pages to it
- [x] New pages: open-d, open-a, open-e, open-c, dadgad, drop-c,
      full-step-down — 10 tuner pages total
- [x] Remove the fake `aggregateRating`
- [x] `lib/tunerPages.ts` registry drives sitemap, navbar, homepage grid, and
      the cross-links on each tuner page
- [x] Navbar "Tunings" dropdown; homepage grid now lists all 10

Known follow-up, not blocking: `ProfessionalTuner` returns `null` until mount
(hydration guard), so the tool is absent from the server-rendered HTML.
Googlebot renders JS so it will see it, but a skeleton placeholder during SSR
would be safer and better for CLS.

## Step 2 — Instrument tuner pages  ✅ DONE

- [x] `/bass-tuner`, `/5-string-bass-tuner`, `/ukulele-tuner`,
      `/7-string-guitar-tuner`, `/12-string-guitar-tuner`
- [x] `lib/instrumentPages.ts` registry, mirroring `lib/tunerPages.ts`
- [x] Added 5-string bass (B0 E1 A1 D2 G2) — the homepage FAQ already claimed
      5-string support that did not exist
- [x] `TunerPageLayout` gained `chartMode="courses"` for the 12-string and
      `chartCaption` for the reentrant ukulele
- [x] Navbar generalised to two dropdowns (Tunings, Instruments); homepage
      gained an instruments grid; sitemap covers all 15 tool pages

### Three real bugs found and fixed along the way

1. **7-string low B was a semitone flat.** `-35` semitones from A4 is B♭1
   (58.27 Hz); B1 is `-34` (61.74 Hz).
2. **Ukulele A string was untunable.** Its target frequency was a literal `0`
   instead of `freqFromSemitones(0)`. `detectPlayingString` skips targets
   `<= 0` and `centsFromFrequency` returns 0 for them, so the string the GCEA
   tuning is named for could never be tuned.
3. **12-string top two courses were octave pairs, not unison.** The data asked
   for B4 (493.88 Hz) and E5 (659.26 Hz) octave strings. Real 12-strings tune
   the B and E courses in unison precisely because those octave strings sit at
   their breaking point. Anyone following the old chart would have snapped
   strings.

All 13 six-string presets plus every instrument tuning were verified
note-by-note against A4 = 440 equal temperament.

## Step 3 — Metronome  ✅ DONE

- [x] `/metronome` — 30-300 BPM, 2-7 beats per measure, eighth/triplet/
      sixteenth subdivisions, accented downbeat, tap tempo, volume
- [x] Keyboard shortcuts: space, arrows, T
- [x] Cross-linked from navbar, homepage, and the tuner pages

**Did not reuse `useAudioTone`.** Its `playSequence` chains `setTimeout`,
which is unusable for a metronome — browser timers are clamped, queue behind
main-thread work, and get throttled hard in background tabs, so beats drift
audibly within a minute. `hooks/useMetronome.ts` instead uses the
lookahead-scheduler pattern: a 25 ms interval that never plays anything
itself, only schedules beats falling in the next 100 ms onto the
sample-accurate Web Audio clock. Verified zero cumulative drift over a
simulated 60 s.

Also extracted `components/ToolPageLayout.tsx` — the generic shell (header,
tool slot, prose, FAQ, links) now shared by the metronome page and
`TunerPageLayout`, rather than duplicated.

Verified in a real browser (Playwright): beat dots advance in sequence
(1000 → 0100 → 0010 → 0001), meter switching redraws the dots, transport
starts and stops cleanly, tap tempo returns exactly 120 BPM from 500 ms taps,
no console errors.

Note: unlike `ProfessionalTuner`, the metronome renders a skeleton during SSR
instead of `null` — the better pattern, and worth backporting to the tuner.

## Step 4 — Chord library  ✅ DONE

- [x] `/chords` index (hand-written long-form guidance) and 156
      `/chords/[slug]` pages — 12 roots × 13 qualities, 281 voicings
- [x] `ChordDiagram` is a **server** component, so the diagrams are in the
      server-rendered HTML rather than appearing only after hydration
- [x] `ChordPlayer` strums the voicing with per-string delay and stacked
      harmonics (a bare sine sounds nothing like a guitar)
- [x] Sitemap, navbar, homepage cross-links

### Correctness by construction

Chord charts on the web are frequently wrong because they were copied by hand.
This library is generated and then verified:

- Barre voicings are transposed programmatically from a small set of movable
  shapes; open positions are entered individually.
- `validateChordLibrary()` recomputes the pitch classes each fingering actually
  sounds and compares them against the chord formula. A voicing that does not
  match is dropped rather than published.
- Enharmonic spelling is derived from scale degrees, so C♯ major is spelled
  C♯ E♯ G♯, not C♯ F G♯.
- Run it with `npm run validate:chords`.

The validator caught two genuine bugs during the build: `buildMovable`
rejected root fret 0 (which silently dropped Adim and Aaug entirely), and the
duplicate-voicing check compared `String(null) → Number("null") → NaN`, so it
never matched anything.

### Site-wide title bug fixed along the way

The root layout sets `title.template = "%s | GuitarTunePro"`, but 22 pages also
hardcoded the brand, so their `<title>` rendered
`... | GuitarTunePro | GuitarTunePro`. This predated Steps 1-4 (the homepage,
contact, privacy policy, and the original tuner pages all had it). All page
titles now omit the brand and let the template add it.

The one exception is `app/page.tsx`: Next applies `title.template` only to
*child* segments, and the homepage shares the root segment with the layout, so
it spells the brand out itself. That is commented in the file — stripping it
there is a regression, and it is an easy one to make.

---

## Step 5 — Article credibility groundwork  ✅ (corpus expansion still to do)

### Fabricated publication dates — fixed

The articles claimed `datePublished` spread across Nov–Dec 2024. The repo's
first commit is **2026-03-21** and the article files were added **2026-03-23**,
so those dates predated the project by over a year. Backdating provenance in
JSON-LD is exactly the kind of signal that feeds a low-value assessment.

- [x] `datePublished` set to 2026-03-23 (when the files actually appeared)
- [x] `dateModified` set to 2026-08-21 (a genuine edit — this work)
- [x] Sitemap `lastModified` aligned
- [x] Removed a duplicate hand-written Article JSON-LD block from
      `does-a-capo-affect-guitar-tuning` that conflicted with the one
      `ArticleLayout` already emits

### Original media

- [x] Captured real screenshots of our own tools into `public/screenshots/`
- [x] Used on the four articles where a screenshot genuinely beats a photo:
      chromatic-tuner, beginners, alternate-tunings, drop-d-guide
- [x] `ArticleLayout` heroes gained `fit: "contain"` so UI screenshots are not
      cropped like photographs

### Named author — WAITING ON YOU

`lib/author.ts` exports `SITE_AUTHOR`, currently `null`. While it is null,
articles are attributed to the organisation exactly as before. Set it to a
real person and the Person JSON-LD, the byline, and the author box all switch
on together.

**Nothing is rendered until you supply a real name and bio.** A fabricated
author is worse than none — it is deceptive, and Google treats invented author
credentials as a spam signal in its own right. Only write what is true.

### Still to do

- [ ] Expand the corpus beyond 12 articles, steadily rather than in one drop
- [ ] Eight articles still hotlink heroes from `images.unsplash.com`
      (agreed to leave for now). Two open questions: whether the Unsplash
      licence suits an ad-supported site, and that hotlinking leaves you
      dependent on their CDN.

## Step 6 — PWA / installable + offline  ✅ DONE

- [x] `public/site.webmanifest` rewritten. It previously had **empty `name`
      and `short_name`**, white theme colours on a dark site, and was **never
      referenced from the layout** — so the app was not installable at all.
      Now has name, description, dark theme colours, three icons, and app
      shortcuts to Tuner / Metronome / Chords.
- [x] `manifest` + `appleWebApp` in layout metadata; `themeColor` in viewport
- [x] `public/sw.js` — navigations network-first (a stale cache can never mask
      a deploy), hashed `/_next/static/*` cache-first, images
      stale-while-revalidate, and **cross-origin requests untouched** so ad and
      analytics traffic is never cached
- [x] `/offline` fallback page, `noindex`
- [x] Versioned caches, cleaned on activate; `SKIP_WAITING` so a deploy is
      picked up on the next navigation

Verified in a real browser: worker registers and takes control, tuner /
metronome / chords all load with the network off, the metronome keeps correct
beat sequencing offline, an uncached URL falls back to `/offline`, and
reconnecting serves fresh content rather than cache.

**Bug found and fixed during verification:** registration was gated on
`window.load`. That event waits for every subresource including the AdSense
and Google Analytics scripts, so on this site it fires very late — and if
those requests hang, never. Registration now happens directly in the effect,
which already runs after hydration.

Note for future debugging: the registrar is intentionally a no-op in
development, so a stray `next dev` on port 3000 will look like a broken
service worker. Test against `npm run build && npm run start`.

## Step 7 — Design system, warm palette, light/dark  ✅ (pass one)

The site read as generic because of specific, findable faults — not vibes:

- **The homepage had no real `<h1>`.** Its only H1 was the tuner's note
  readout, which renders as `-` when idle. No headline, nothing for a screen
  reader, nothing keyword-bearing on the money page.
- **The tuner card was 682 px tall and mostly empty**, because the note area
  was reserved at `text-9xl` but blank while idle. On mobile that pushed the
  gauge entirely off-screen.
- **Three components all announced "not started"** — a STANDBY pill, a
  full-width banner, and an "Action Required" panel.
- **`next-themes` and a `ThemeProvider` were installed but never imported**,
  and `globals.css` defined tokens that nothing consumed. ~755 colour
  usages were hardcoded `zinc`/`cyan`/hex across 34 files.

Fixed:

- [x] Warm token system in `globals.css` — espresso/brass in dark, warm paper
      in light, with a real elevation ladder (canvas → surface → raised)
      instead of one flat colour and faint borders
- [x] Migrated all ~755 hardcoded colour usages to semantic tokens
      (`bg-canvas`, `text-ink-muted`, `border-line`, `text-brass`, …)
- [x] `ThemeProvider` wired up; `ThemeToggle` in desktop and mobile nav
- [x] Real `<h1>` + subtitle on the homepage; note readout is now a
      `role="status"` live region, not a heading
- [x] Idle tuner shows the **target** note and frequency (e.g. "E2 / target
      82.41 Hz") instead of a giant placeholder dash
- [x] Removed the redundant standby banner
- [x] Gauge fixed for light mode — it used `rgba(255,255,255,…)` strokes that
      were invisible on a light ground, and the idle needle rotated to −90°,
      jutting out sideways as if broken. Now `currentColor` and centred.
- [x] Chord diagram SVG themed — hardcoded cyan/zinc fills survived the class
      migration because they are SVG attributes, not classes
- [x] Ambient background glows warmed and made dark-only (cold blue blurs
      turned into a dirty smear on cream)
- [x] Fixed a text bug: "x**means** don't play that string"

## Step 8 — Pass two: contrast, type scale, spacing  ✅ DONE

### WCAG AA contrast — 73 failures → 0

`npm run audit:contrast` (needs `npm run build && npm run start` first) walks
five representative pages in both themes, composites each element's real
background through its ancestors, and reports anything under AA.

Colours are resolved via a **canvas**, not a regex. The first version of this
audit parsed `getComputedStyle().color` directly and reported nonsense —
Tailwind v4 emits `oklab()`/`lab()`/`color-mix()`, which a regex silently
mangles into near-black. It claimed 30+ failures on pages that were fine, and
missed real ones. Worth remembering if the script is ever extended.

Real failures it then found and that were fixed:

- `--foreground-subtle` failed in **both** themes — 2.9:1 on light (most
  captions, labels, and footer text) and 4.43:1 on dark, just under.
- Light `--accent` measured 3.55:1, failing for links and labels at body size.
- Light `--in-tune` measured 4.12:1.
- Leftover `emerald`/`rose`/`blue` state colours the token migration missed,
  because they are semantic states rather than surface colours.

### Type scale

- [x] 21 ad-hoc `text-[10px]`/`text-[11px]` values consolidated onto a defined
      `text-2xs` (11px) step — 0 off-scale sizes remain
- [x] Two competing tracking values normalised to one; added an `.eyebrow`
      component class so the repeated uppercase-label pattern is defined once

### Spacing and layout

- [x] Tuner card padding and section gaps tightened; the gauge now scales up
      on desktop instead of sitting small in a tall, mostly empty panel

### Other

- [x] Gauge gradient driven by the state tokens, so the arc and the note
      readout can no longer disagree
- [x] Manifest `theme_color` was a stale `#050510` matching neither theme;
      now `#17120e`, with media-query `theme-color` tags plus a
      `ThemeToggle` effect that syncs the tag to an explicit user choice
      (media queries alone follow the OS, not the in-app selection)
- [x] Fixed stale copy: the tuner guidance still called the selected-note
      indicator "cyan" after the accent became brass
- [x] 0 hardcoded colour classes remain outside `components/ui/`

### Still open

- [ ] The logo PNG is still cyan and clashes with the brass accent — you said
      you'd redraw it.
- [ ] Contrast audit covers five representative pages, not all 191.
- [ ] `components/ui/*` (shadcn primitives) still use the shadcn token names.
      They inherit the palette correctly but were not reviewed individually.

## Step 9 — SEO audit  ✅ DONE

Three repeatable audits, all requiring `npm run build && npm run start` first:

- `npm run audit:seo` — titles, descriptions, canonicals, H1 counts, JSON-LD
  validity, and duplicates across every sitemap URL
- `npm run audit:links` — orphans, dead ends, inbound counts, click depth
- `npm run audit:contrast` — WCAG AA in both themes

### Sitemap

Complete. Every prerendered route appears except `/_global-error` (internal)
and `/offline` (intentionally `noindex`), and nothing in the sitemap 404s.
191 URLs, generated from the page registries so it cannot drift.

### Fixed

- **19 titles over 62 chars and 14 descriptions over 165** — all were being
  truncated in search results. Rewritten; 0 remain over the limit.
- **56 chord pages had only one inbound link.** `relatedChords` always sliced
  from index 0, so all 156 pages linked to the same handful of siblings and
  the qualities late in the array (6, m6, add9, dim, aug, 5) got no sibling
  links at all. Now rotates to start after the chord's own position, forming
  a ring — every chord links forward and therefore receives links back.
  0 pages now have fewer than 2 inbound links.
- **157 pages under 300 words of server-rendered text**, 156 of them chord
  pages. On a site already flagged for low-value content this was the biggest
  remaining risk. Fixed with *computed* per-chord content rather than padding:
  diatonic key membership with roman numerals and matching progressions, plus
  note-set relationships (C6 ≡ Am7, Csus4 ≡ Fsus2, and the three-way symmetry
  of augmented triads). Down to 22, and those sit at 283–293 words with
  diagrams, audio, and a notes table — legitimate reference pages.

### Clean

0 missing or duplicate titles / descriptions / canonicals · exactly one H1 per
page · 0 invalid JSON-LD · 0 images without alt text · 0 orphans · 0 dead ends
· max click depth 2 · robots.txt points at the sitemap.

### Not covered

- Off-page factors: backlinks, Search Console submission, Core Web Vitals
  under real network conditions.
- `ProfessionalTuner` still renders `null` before mount, so tool pages carry
  less server-rendered content than they appear to. Googlebot renders JS, but
  a skeleton would be safer — same note as Step 1.

---

## Step 10 — Three tools that only this site has  ✅ DONE

AdSense's "low value content" wording asks for *unique* tools and *sustained
user interest*. The tuner, metronome and chord library are good but every
competitor has them. These three are not commodity pages, and one of them is
built to bring people back daily.

### `/chord-finder` — reverse chord lookup

Tap frets on a 15-fret board, get the chord name. `lib/chords/identify.ts` is
`validateChordLibrary` run backwards: it computes the pitch classes the
fingering actually sounds and searches every root × quality formula. Because
both directions share the formulas, anything this names is under that name in
`/chords`, and vice versa.

- Works in all 13 six-string tunings. `lib/tuningMidi.ts` derives MIDI numbers
  from `TUNING_PRESETS` frequencies so the tuner and the finder can never
  disagree about what a tuning is.
- Names slash chords / inversions (C/E), recognises omitted 5ths on 4-note
  chords, ranks complete > slash > simpler, and spells notes from the
  winning chord (C♯ E♯ G♯, not C♯ F G♯).
- URL carries state (`?t=dadgad&f=0-0-0-0-0-0`) — every shape is a link.

### `/ear-training` — interval & chord-type trainer

Intervals (13, three levels, up/down/harmonic) and chord types (9, three
levels, strummed/arpeggio). Song cue on every miss. Session score, streak,
best streak and per-answer accuracy in localStorage — the "weak spots" list
only appears after 4+ attempts and under 80%. Keyboard: R / N / 1–9.

This is the return-visit feature. Everything else on the site is one-and-done.

### `/string-tension-calculator`

Per-string tension from gauge, scale and pitch using the standard
`T = UW·(2LF)²/386.4`. Plain steel is exact from geometry; wound unit weight
is a fitted quadratic (`d²·(0.196 − 0.3d)`) — verified against published
10–46 figures: 17.6/19.5/18.5/16.6/15.4/16.3 lb vs 17.5/19.5/18.4/16.6/15.4/16.2,
total 104.0 vs 103.6. The genuinely useful part is the recommendation: for
each string, the *stocked* single gauge whose tension in the chosen tuning
matches the chosen set in standard. Reference is anchored to the chosen set
(`baseline`), so loading the suggestions is judged against the original feel
rather than against itself.

### Shared plumbing

- `lib/synth.ts` — the plucked-string synth extracted from `ChordPlayer`, with
  one page-wide `AudioContext`. All three tools and the chord pages now sound
  like the same instrument.
- `lib/toolPages.ts` — registry driving the navbar **Tools** menu, the footer,
  the sitemap and each tool's cross-links. Navbar bar is now Tuner + four
  menus; Chords/Metronome/Vocal moved into Tools.
- `lib/intervals.ts` — interval names and song cues, used by both the finder
  (two-note shapes) and the trainer.
- Homepage gained a "Practice & Setup" grid for the three new tools.

Verified in a real browser (Playwright, production build): C → C/E when the
low E is opened, E5 named as a power chord (not "Octave" — a bug caught and
fixed in the interval measure), E shape in Drop D → E7/D, DADGAD open strings
→ Dsus4 from a shared URL; trainer answers via keyboard and persists stats;
10–46 in Drop C reads 77% and the suggested 11–59 set lands at 103%; Tools
menu lists all six; no horizontal overflow at 390 px; zero console errors
(the only 404 is Vercel's analytics script, absent locally).

### Bug found along the way

The fretboard's `aria-label`s and the notes table numbered strings backwards
(state index 5 is the high E — string **1**). Visual layout was right, labels
were not. Caught because the Playwright test clicked "String 6, fret 0" and
the URL showed string 1 muting.

### Not done

- No ESLint config exists in the repo (`npm run lint` fails on ESLint 10), so
  the new files are type-checked but not linted. Pre-existing.
- Wound-string unit weight is one fit for nickel-wound; bronze acoustic sets
  reuse it with a stated ±3%. A per-material table would tighten this.
- The ear trainer's stats are per device. Accounts would let streaks follow a
  user, but that needs a backend the site does not have.

---

## Step 11 — Practice tools and return visits  ✅ DONE (2026-10-09)

GSC at the time: ~82 clicks / ~1,000 impressions, CTR ~8% — people click when
they see the site, but it is shown for too few queries. So each new tool
targets a query the site did not cover, and several are built to bring people
back daily rather than once.

### Nine new tools (all in `lib/toolPages.ts`, so nav/footer/sitemap follow)

| Route | What it does |
|---|---|
| `/practice-routine` | Timed 10/20/30-min routines, daily chord pair + scale + strum pattern, streak, 12-week calendar |
| `/scales` | 12 scales × 12 keys × every 6-string tuning on a fretboard; positions, intervals, playback, drone |
| `/fretboard-trainer` | Name-the-note / find-the-note quiz, per-string accuracy, answer times |
| `/chord-transposer` | Paste a chord sheet, transpose with alignment kept, key detection, diagrams, capo hint |
| `/capo-calculator` | Ranks capo frets by open-shape score; shapes ↔ capo ↔ sounding key; server-rendered capo chart |
| `/strumming-patterns` | 12 patterns, sequenced strums over real voicings, beat highlight |
| `/chord-progressions` | Roman-numeral builder, 10 presets, loops as a backing track, shareable URL |
| `/circle-of-fifths` | Clickable SVG circle, signatures, diatonic chords, cadence playback |
| `/intonation-checker` | Mic: 12th-fret harmonic vs fretted 12th per string, saddle direction |

### Shared plumbing

- `lib/music/scales.ts` — scales, letter-based spelling (F♯ major has E♯),
  keys, signatures, diatonic chords. `lib/music/transpose.ts` — chord-symbol
  parser (strict, so lyric words like "Be" do not parse), sheet transposition,
  key guessing, capo scoring. `lib/music/libraryChord.ts` maps a symbol onto
  the chord library for diagrams/audio.
- `hooks/useLoopScheduler.ts` — the metronome's lookahead scheduler,
  generalised to a looping step grid (strumming trainer + progression player).
- `lib/synth.ts` — `strumAt`, `mutedStrumAt`, `clickAt`, `startDrone`.
- `lib/practiceLog.ts` — on-device practice log. The ear trainer, fretboard
  trainer, scales, strumming trainer and progression builder all call
  `logPractice`, so using any of them keeps the streak alive.
- `components/Fretboard/Fretboard.tsx`, `components/Segmented.tsx` — shared UI.
- Strumming patterns are checked by `validatePattern` (down on even slots, up
  on odd — the hand never stops), not trusted.

### Engagement hooks in existing pages

- Tuner (`ProfessionalTuner`): strings that hold in tune for 0.6 s light up;
  once all are tuned, a "now play something" panel links to the routine,
  strumming, scales and the backing loop.
- Homepage "More Than a Tuner" grid now features six tools, led by the routine.
- Navbar Tools menu is two columns (15 entries).

### Bug fixed along the way: `prose` never worked

The layouts use `prose prose-h2:…` classes from `@tailwindcss/typography`,
which was never installed — so every article and tool page rendered h2s at
body size and lists with no markers. Rather than add the dependency (both
`package-lock.json` and `pnpm-lock.yaml` exist, and changing one risks the
deploy), `app/globals.css` now defines zero-specificity `:where(.prose)` rules
for headings, lists, links, code and blockquotes. Existing utilities still win.

### Verified

`tsc` clean, `npm run build` clean, `validate:chords` passes, `audit:links`
126 pages / 0 orphans / 0 dead ends / depth ≤ 2. `audit:seo` — all new pages
within title/description limits; 3 long titles remain on pre-existing pages
(chord-finder, ear-training, string-tension-calculator), left alone since they
may already rank. Playwright against the production build: 65 checks covering
every tool's main interaction, URL deep links, 375 px overflow, and both mic
tools with Chromium fake audio (E3 tone → intonation "Good"; flat E2 → tuner
marks string 6).

### Not done

- Practice history is per device (no backend), so streaks do not sync.
- Intonation checker is six-string only, like the other tuning-aware tools.

## Step 12 — Six more instrument tuners  ✅ DONE

Reach beyond guitarists: each is a real tuner page, not a doorway.

- [x] `/violin-tuner`, `/viola-tuner`, `/cello-tuner`, `/mandolin-tuner`,
      `/banjo-tuner` (5-string, open G), `/baritone-ukulele-tuner`
- [x] Tunings in `lib/tuningPresets.ts`, entries in `lib/instrumentPages.ts`
      (navbar, footer, homepage grid and sitemap pick them up); Instruments
      menu is now two columns
- [x] Banjo stored 5th-string-first like the reentrant ukulele; mandolin
      courses are unison so each course is one target
- [x] Bowed instruments (`BOWED_INSTRUMENTS`) get metronome / ear-training
      links in the post-tuning prompt instead of guitar practice tools
- [x] All 25 new string targets verified against A4 = 440 equal temperament;
      `tsc`, build, `audit:seo`, `audit:links` clean

### Known, not fixed

- The 5-string bass low B (30.87 Hz) sits below the detector's 40 Hz floor
  in `lib/pitchDetection.ts`; it only reads via harmonics.
- The tuner is fixed at A = 440. String pages tell orchestral players to aim
  for +8 cents at A = 442 rather than offering a reference-pitch setting.

## Step 13 — Spanish tuner pages  ✅ DONE (pass one)

Spanish searches ("afinador de guitarra", "afinador de bajo"…) are a large,
less contested market. Started with four tool pages rather than a bulk
translation, to stay clear of scaled-content signals.

- [x] `/es`, `/es/afinador-de-bajo`, `/es/afinador-de-ukelele`,
      `/es/afinador-de-violin` — hand-written Spanish prose and FAQ, not a
      line-by-line translation (adds a solfège ↔ letter-name section)
- [x] Whole tuner UI translatable via `lib/i18n/tuner.tsx` (`locale` prop on
      `ProfessionalTuner`, `TunerPageLayout`, `ToolPageLayout`); Spanish shows
      notes in solfège (Mi, La, Re…), chart shows "Mi2 (E2)"
- [x] `lib/i18n/esPages.ts` registry drives hreflang (both sides +
      x-default), sitemap `xhtml:link` alternates, the English/Español switch
      on paired pages, and Spanish cross-links
- [x] Verified: build, `audit:seo`, `audit:links`, hreflang in served HTML,
      Playwright with a fake-mic E2 tone on `/es` → "Mi, +3 cents · Afinada"

### Not done

- Navbar and footer stay English on Spanish pages; `<html lang>` is "en"
  site-wide (the root layout is shared), so Spanish content carries
  `lang="es"` on its wrapper instead. A proper fix is a `(es)` route group
  with its own root layout.
- Practice tools, chords and articles are English only; post-tuning links
  from Spanish pages point at them.
- Superseded by Step 16 (all tuner pages in four languages, html lang fixed).

## Step 14 — Tuner upgrades: reference tone, reference pitch, low-note fixes  ✅ DONE

- [x] **Play the target note** under the gauge (`playReferenceNote` in
      `lib/synth.ts`). Detection is ignored while it sounds, or the mic would
      hear the speaker and mark the string tuned.
- [x] **Reference pitch** 415–466 Hz with 432/440/442/443 shortcuts in the
      settings panel, saved per device. `scaleTuning` retargets every string;
      notes are still named on the 440 grid so A = 432 reads "A".
- [x] **`/432-hz-tuner`** page (in the Tunings registry); the 432 article now
      links to it.
- [x] **Octave folding**: phone mics often hear a bass string's 2nd harmonic.
      String detection already tolerated octaves, but cents did not, so a bass
      low E could read +1200 and say "loosen". `foldOctave` fixes the reading
      unless another string matches better.
- [x] **5-string low B**: detector floor drops below 40 Hz only for
      instruments that need it (`minFrequency` on `usePitchDetector`).
- [x] **Detector accuracy**: normalised ACF + parabolic interpolation around
      the chosen peak (selection unchanged, so no new octave errors). Quiet
      mean error 2.0 → 1.0 cents across six strings; high E 4.54 → 0.17.
      `/accuracy` table re-run and updated. ACF now stops at the largest lag
      it can use — about half the per-frame work for guitar.

### Known

- Low B (30.87 Hz) still reads roughly +4 to +13 cents on a synthetic tone:
  a 4096-sample window holds only ~2.6 periods. A bigger window would fix it
  but quadruples the O(n²) autocorrelation cost.

## Step 15 — Embeddable tuner widget  ✅ DONE

For links from teachers, lesson blogs and clubs.

- [x] `/embed/tuner` — compact `ProfessionalTuner` (`compact` prop: gauge,
      play button, string chips), options from the query string
      (`instrument`, `tuning`, `lang`, `a4`, `theme`); unknown values fall
      back to defaults. `noindex, follow`, canonical to the builder.
- [x] `HideOnEmbed` drops the navbar, footer, AdSense, GA and the service
      worker on `/embed/*` — AdSense must not serve inside someone else's
      frame, and the builder page promises no tracking cookies.
- [x] `?theme=` uses next-themes `forcedTheme`, never `setTheme`: the
      builder's preview frame is same-origin, and a saved theme would have
      flipped the whole site for that visitor (caught in testing).
- [x] `/embed-tuner` builder: options, live preview, copy button. Credit
      link uses the brand as anchor text and points at the matching
      instrument page — keyword-rich widget links count as a link scheme.
- [x] Verified cross-origin from a page on another port with a fake mic:
      Spanish, dark, bass → "Mi, +0 cents · Afinada"; zero ad/GA/SW requests.

## Step 16 — Every tuner page in Spanish, Portuguese, French and German  ✅ DONE

23 tuner pages × 4 languages (88 new, plus the 4 hand-written Spanish ones).
Scope chosen by the user: tuner pages only — tools, chords and articles stay
English, which keeps clear of scaled-content risk.

- [x] `lib/i18n/pages.ts` registry: every language's URL for each English
      tuner page (localized slugs: /pt/afinador-de-bandolim,
      /fr/accordeur-alto, /de/geige-stimmen …). Drives hreflang, sitemap,
      navbar selector, cross-links.
- [x] `lib/i18n/content/{es,pt,fr,de}.ts`: each page's own intro, sections
      and FAQ — written per language with local context (violão vs guitarra,
      bandolim/choro, viola de arco vs caipira, Bensusan/DADGAD, German H and
      Es/As/Des, 443 Hz orchestras), not machine-templated.
- [x] `LocalizedTunerPage` renders them; the how-to steps are generated from
      the tuning data, so every note and frequency matches what the tuner
      listens for. Decimal comma in pt/fr/de; French non-breaking spaces.
- [x] Tuner UI in all five languages; note names Do/Dó/Do solfège, German
      letters with **H** (a German B is B♭ — showing B would mistune string 2).
- [x] Navbar language selector (desktop dropdown, mobile row) linking to the
      same page in each language; links stay in the DOM for crawlers. Footer
      links every language home. Logo and "Tuner" link go to the language home.

### SEO

- [x] hreflang en/es/pt/fr/de + x-default on all 115 tuner URLs, in page
      metadata and as sitemap `xhtml:link` alternates (690 links).
- [x] Self-referencing canonicals; localized titles/descriptions within
      limits (`audit:seo`: 0 duplicates, 0 new long titles); `og:locale` +
      `alternateLocale`; WebApplication JSON-LD with `inLanguage`; localized
      FAQPage and BreadcrumbList.
- [x] **`<html lang>` is now correct per language.** Routes moved into
      `app/(site)` (English), `app/es` and `app/[lang]`, each a root layout
      sharing `RootShell` — a single root layout can't vary `lang` on static
      pages. URLs unchanged.
- [x] Multiple root layouts left unmatched URLs with Next's bare 404, so
      `app/global-not-found.tsx` (experimental `globalNotFound` flag) gives a
      styled 404 with real 404 status; localized `not-found` per root layout.
- [x] Verified: all 115 URLs 200, unknown paths 404, `audit:links` no
      orphans or dead ends, Playwright language switching, German fake-mic B
      string reads "H, −1 cents".

### Not done

- Navbar menus and footer columns stay English on translated pages.
- Translated pages are new; expect weeks before they rank. Submit the
  sitemap in Search Console.

## Step 17 — Daily challenge, share images, Drop B / C♯, tunings chart  ✅ DONE (2026-10-25)

Return visits and shareability, plus two missing tunings.

- [x] **`/daily-challenge`** — five questions a day (interval, chord type,
      fretboard note, descending interval, then a harmonic interval or
      seventh chord on alternating days), identical for everyone, one try
      each. Seeded from the date in `lib/dailyChallenge.ts`, so no server and
      no puzzle list. Answers save as they are given, so leaving does not
      grant a retry. Streak, best streak, score distribution, midnight
      countdown, and a Wordle-style text share (🎵🟩 🎸🟥 …) that gives
      nothing away. Counts as a practice day via `logPractice`. In
      `TOOL_PAGES` (first), on the homepage grid, and in the post-tuning
      prompt. Checked over 400 days: every answer correct and in range.
- [x] **Per-page share images** with `next/og`: tuner pages (gauge + note
      chips, in all five languages with local note names), chord pages (the
      first voicing's diagram), tool pages, tunings, daily challenge.
      Shared frame in `lib/og/card.tsx`; builders in `lib/og/images.tsx`;
      each route's `opengraph-image.tsx` is a one-line call. Inter is
      vendored in `lib/og/fonts` (OFL) so builds never fetch fonts; ♯/♭ are
      drawn as SVG because neither Inter nor the next/og font has them.
      Dynamic routes export `generateStaticParams`, so all 300+ images are
      built at deploy time.
- [x] **Metadata bug fixed:** a page's `openGraph` replaces the layout's
      whole, so tuner/tool/chord pages had *no* `og:image`, and every
      Twitter card carried the homepage title. The layout now sets only
      `type`/`siteName`/`locale` and `twitter.card`; Next fills the rest per
      page. `/Logo.png` (4000×4000, declared as 1200×630) is no longer used
      as a share image.
- [x] **Streak share card** — `/share/streak?d=&b=&m=` (noindex,
      self-canonical) with a generated image at `/share/streak/image`.
      Numbers come from the URL and are clamped; there is no account to
      check them against. "Share your streak" / "Save image" on the practice
      routine once a streak reaches two days, and on the routine-done panel.
- [x] **`/drop-b-tuner`, `/drop-c-sharp-tuner`** — presets already existed
      with no page. Hand-written English pages plus es/pt/fr/de copy
      (German: Drop H and Drop Cis, since a German B is B♭).
- [x] **`/tunings`** — server-rendered chart of every six-string tuning
      (notes, octaves, Hz, semitone moves, tension vs standard) and every
      instrument, from `TUNING_PRESETS`. In the navbar Tunings menu, the
      footer and the sitemap.
- [x] `tsc`, build, `audit:seo` (238 pages; only the 3 known long titles),
      `audit:links` (0 orphans, depth ≤ 2), Playwright: full challenge,
      resume after reload, share text, streak share link, no mobile
      overflow, new tuners load their presets.

### Not done

- The daily challenge is English only.
- Shared streak numbers are self-reported by design.
- Articles keep their screenshot share images; `/about`, `/contact` and
  the legal pages use the homepage card.

## Step 18 — Tone generator and strobe tuner  ✅ DONE (2026-10-25)

Two tools for searches the site did not cover ("online tone generator",
"strobe tuner"), both built on audio code that already existed.

- [x] **`/tone-generator`** — continuous tone from 20 Hz to 20 kHz, to
      0.01 Hz, in sine/triangle/square/sawtooth (the bright waves are
      level-matched down). Log slider, ±octave/semitone/1 Hz buttons, note
      buttons and guitar-string pitches at A4 = 432/440/442/443, nearest-note
      readout with cents. Glides and fades so nothing clicks; stops when
      the page goes away. State in the URL (`?f=&w=&a4=`) with a copy-link
      button. Keyboard: Space, ↑/↓, Shift for semitones. Warnings for tones
      most adults can't hear (above 12 kHz) and that phone speakers can't
      play (below 60 Hz).
- [x] **`/strobe-tuner`** — chromatic strobe display on canvas: three bands
      drift left when flat, right when sharp, at 6 px/s per cent, and turn
      green under 1¢. Readout in cents and Hz, adjustable concert pitch.
      Reuses `useVocalPitch` with new opt-in options (range, octave guard,
      reference pitch, `snapCents` so string changes don't glide); its
      defaults are unchanged and the vocal tool still reads the same.
- [x] Both in `TOOL_PAGES` with share images. `tsc`, build, `audit:seo`
      (only the 3 known long titles), `audit:links` clean. Playwright: tone
      URL restore, live frequency/waveform changes on the oscillator,
      nudges, A4 switch, copy link, keyboard; strobe with fake-mic WAVs.

### Known

- Strobe precision is the detector's: a synthetic A2 5¢ sharp reads
  4.6–5.5¢, but a perfect E2 wanders ±3¢, so on low strings the bands
  rock instead of freezing. The page says so instead of claiming
  hardware-strobe (0.1¢) accuracy. A larger analysis window or an
  AudioWorklet detector would tighten it.

## Step 19 — Rhythm trainer  ✅ DONE (2026-10-25)

- [x] **`/rhythm-trainer`** — tap along (pad, Space, J/F or Enter) to ten
      rhythms in `lib/rhythms.ts`, from quarter notes through triplets,
      sixteenths, gallops and 3-2 son clave, at 40–200 BPM after a
      one-bar count-in. Four bars per round.
- [x] Timing on the audio clock: the whole round is scheduled up front
      through one gain node, so Stop cuts it instantly. Taps are timed from
      `event.timeStamp`, not from when the handler ran. Output delay is
      corrected at scoring time, with the browser-reported latency read
      after the round, because Chrome reports ~0 until audio has run (the
      first version read it at start and two identical rounds scored 30 ms
      apart). Optional 8-click calibration measures your own device and
      overrides it.
- [x] Scoring (`scoreRound`): each note takes its nearest unused tap within
      half the gap to its neighbours (max 150 ms), so one tap can't count
      twice and a rushed note isn't credited to the next. Full marks within
      25 ms, nothing past 120 ms, −2 per extra tap (mashing scores 0).
      Results: score, notes hit, average lean (rushing/dragging), spread,
      per-note colours on a four-bar timeline, advice, a "+5 BPM" button
      after a 90+. Best score per rhythm saved; rounds count as practice days.
- [x] Verified: scoring unit cases; Playwright taps fired on the audio clock
      at set offsets — calibrated at +100 ms, a +100 ms round reads +1 ms;
      repeated uncalibrated rounds now agree; no mobile overflow.

## Step 20 — 30-day beginner course  ✅ DONE (2026-10-25)

- [x] **`/beginner-guitar-course`** — 30 daily lessons of 10–20 minutes in
      four weeks (first chords → strumming → riffs, scale & blues → capo,
      fingerpicking, barre chords, a whole song). Data in `lib/course.ts`:
      each day has a goal, 2–4 tasks, a tip, and a "done when" check.
      Sixteen chords, ordered so shapes that share fingers come together;
      no barre until week four.
- [x] One page, not 30: the full curriculum is server-rendered inside
      `<details>`, so it's all in the HTML without 30 thin pages (the
      scaled-content risk from the AdSense review). Course JSON-LD with
      syllabus sections.
- [x] Every task deep-links a tool already set up: chord pages,
      `/chord-progressions?key=&mode=&p=` loops (incl. the 12-bar and
      `5.major`), strumming patterns, scales, and new `?bpm=` on the
      metronome and `?rhythm=&bpm=` on the rhythm trainer. A script checked
      every chord slug and progression code.
- [x] Progress per device: mark a day done, the next opens and scrolls into
      view, undo, a progress strip, "Continue: day N", a nudge after two
      days in one sitting, and a share button at 30/30. Each day logs a
      practice day. Top of the Tools menu and first on the homepage grid.
- [x] Fingerings fact-checked (fixed two: D/A shared finger only with the
      2-1-3 A fingering; Fmaj7's first finger is on the B string).
      Build, audits, Playwright (progress, reload, open/close, undo, every
      deep-link type, mobile) clean.

## Step 21 — Printable charts  ✅ DONE (2026-10-25)

For "printable guitar chord chart"-type searches, and something teachers
hand out (each sheet carries the site address in its footer).

- [x] **`/printable-guitar-charts`** hub + six sheets at
      `/printable-guitar-charts/[sheet]` (registry: `lib/printables.ts`,
      drawings: `components/Printables/Sheets.tsx`): a 24-chord chart,
      major and minor chords in all 12 keys, fretboard notes 0–12, A minor
      pentatonic on the whole neck with the five boxes, blank tab (nine
      staves), and 30 blank chord boxes. Diagrams come from the chord
      library and scale data, so they match the interactive tools.
- [x] Printing: a Print button; `@page` sets the orientation per sheet,
      paper size is left to the printer. Sheets scale with page width, and
      every one comes out on exactly **one page on both A4 and US Letter,
      in light and dark mode** (checked by printing all 24 PDFs). Black on
      white in any theme (`.print-sheet` pins the colour variables, which
      `@theme inline` utilities read directly); `color-scheme: light` in
      print stops dark mode painting the page margins.
- [x] Site-wide print cleanup: navbar, footer, background glows and
      AdSense auto ads are `print:hidden`, and printing any tool page
      prints just the tool (`ToolPageLayout` hides its header and prose).
- [x] Hub in the navbar's More menu, footer and sitemap; ItemList JSON-LD;
      share images for the hub and each sheet. Build, audits (249 pages),
      no mobile overflow.

## Step 22 — Ukulele chord library  ✅ DONE (2026-10-25)

- [x] **`/ukulele-chords`** + **`/ukulele-chords/[slug]`**: 144 chords
      (12 roots × the 12 qualities that fit on four strings) and 410 shapes
      in GCEA tuning (`lib/ukulele/chords.ts`).
- [x] Shapes are searched, not typed in: every fingering on four strings,
      frets 0–12, that a hand can hold (≤ 4-fret span) is indexed by the
      notes it sounds; a chord's shapes are those whose notes are exactly
      the chord's. So they're correct by construction. They're ranked by
      playability (position, fingers, stretch, a barre counts as one finger,
      open strings under a high hand penalised), with alternatives at least
      three frets apart. Checked against standard charts: C 0003/5433,
      D 2220, Am 2000, F 2010, G 0232, Bb 3211, Bm 4222, Fmaj7 5500/2413…
      Six shapes are pinned in `PREFERRED` (E 4442, Em 0432, Bb, B, Bm, D7,
      Dm7), and the validator fails if a pin ever stops winning.
- [x] `npm run validate:chords` now checks the ukulele library too.
- [x] Each page: diagrams (`ChordDiagram` now draws any string count;
      guitar output unchanged), audio, the shape in words, notes, keys and
      progressions, same-note chords, the guitar chord link, and a computed
      **baritone ukulele (DGBE) shape**. ~350 words each, on par with the
      guitar pages.
- [x] Curation as for guitar: major, minor and 7th in every key, m7/maj7 on
      natural roots, sus in C D G A — 58 indexed and in the sitemap; the
      other 86 are `noindex, follow`. Share images (4-string diagram);
      in `TOOL_PAGES`; linked from the ukulele tuner and the guitar library.
- [x] Shared `lib/chords/numeralProgressions.ts`, extracted from the guitar
      chord page. Build and audits (308 pages, depth ≤ 2), no mobile overflow.

## Step 23 — Faster, more precise pitch detection  ✅ DONE (2026-10-25)

- [x] **FFT autocorrelation** (`lib/fft.ts`): `detectPitch` computed
      Σ x[i]·x[i+lag] directly, ~5M multiply-adds per 4096-sample frame,
      about 60 times a second on the main thread. Wiener–Khinchin
      (FFT → |X|² → inverse FFT, zero-padded to 2N so it's linear, not
      circular) gives the same values: **0.00 cents difference on every
      benchmark trial**, 3.9 ms → 0.34 ms per frame. Peak selection and
      refinement are unchanged. All tools using the detector (tuner, embed,
      strobe, vocal) get the speed-up.
- [x] **8192-sample window** for the main tuner (and embed) and the strobe,
      now affordable (0.78 ms/frame). Quiet error on the low strings fell
      roughly 3–4×: E2 1.38 → 0.39¢, A2 1.77 → 0.38¢, bass E1 4.41 → 1.39¢.
      The 5-string low B stopped octave-jumping (19/60 noisy trials → 0;
      with 50 Hz hum, 12.4¢ → 2.4¢). Cost: a reading covers 170 ms instead
      of 85 ms. The vocal tool keeps 4096 for responsiveness.
- [x] Strobe floor lowered to 24 Hz (reads the low B directly); on a
      synthetic E2 its wander dropped from ±3¢ to ±1¢ (Step 18's known issue).
- [x] Why no Web Worker: at under 1 ms a frame the detector is ~5% of the
      frame budget instead of ~23%, and Playwright shows no long tasks
      while listening. A worker would add async plumbing for no
      measurable gain. One ~200 ms task at Start (mic permission + audio
      setup) predates this and remains.
- [x] `scripts/accuracy-test.ts` now runs at the shipped window and floors,
      with bass E1 and B0 added; `/accuracy` re-run, with a dated note on
      what changed and the latency trade-off, and its "does not use an FFT"
      wording corrected (it reads pitch from autocorrelation, computed via FFT).
- [x] Browser check with fake-mic tones: E2/A2 within ±1¢, B0 within ±2¢
      on the 5-string tuner, strobe E2 within ±1¢.

## Step 24 — Progress on any device  ✅ DONE (2026-10-25)

- [x] **`/my-progress`** (noindex): a dashboard of what this browser holds
      (practice streak and days, course N/30 with a link to the next day,
      daily-challenge record, rhythm bests, ear and fretboard accuracy),
      plus send and receive. In the navbar's More menu and the footer, and
      linked from the practice routine, daily challenge and course.
- [x] **Transfer without accounts** (`lib/progressBackup.ts`): every
      `gtp*` storage key, deflated and base64url-encoded into a link
      `…/my-progress#import=…`. The payload is in the fragment, which
      browsers never send to the server. A typical backup is ~360
      characters. Also a downloadable JSON file, a paste box, and
      "clear all on this device". Falls back to uncompressed if
      CompressionStream is missing.
- [x] **Merge, never overwrite**, per data type: practice days union (max
      minutes, both activity lists), fuller daily-challenge result,
      earliest course completion date, max best scores, the
      more-answered tally for trainer accuracy. Importing twice is a no-op.
      Device-specific data stays put: the rhythm trainer's latency
      calibration is stripped from backups and never overwritten;
      settings without a merge rule keep the receiving device's value.
- [x] Always confirms first: a link shows what the backup holds before
      merging, then clears the fragment. Hash changes are handled, since a
      link opened on the same page doesn't reload it (bug found in testing).
- [x] Verified: unit tests of the merge rules, round-trip and rejection of
      bad codes; two-device Playwright test (link → preview → merge →
      dashboard; re-import "Nothing new"; file route; bad paste; clear);
      audits clean.
- [ ] Dropped from the original idea: QR codes. They need a new
      dependency, and a few months of practice history outgrows a
      scannable QR. Sending yourself the link covers the same case.

## Step 25 — Search reach: new tunings, tools, scale pages, real sitemap dates  ✅ DONE (2026-10-28)

- [x] **Real `<lastmod>` in the sitemap.** It was build time on every URL,
      which search engines learn to ignore. `npm run dates`
      (`scripts/page-dates.mjs`) writes `lib/generated/pageDates.json` from
      git — last commit per file, today for uncommitted ones — and the
      sitemap takes the newest date of each page's own sources via
      `lastModifiedOf()` (`lib/pageDates.ts`). The JSON is committed because
      deploys clone shallow. **Run `npm run dates` before every commit that
      changes pages.** Translated pages are dated by their language's
      content file, so they move together.
- [x] **Alternate tunings for other instruments**: `INSTRUMENT_TUNINGS` in
      `lib/tuningPresets.ts` (7-string Drop A, bass Drop D, ukulele low G)
      and `tuningsForGuitar()`; the tuner's preset grid now shows them.
      Tuner pages may set `guitarType` in `TUNER_PAGES`. New six-string
      presets C standard, B standard, Nashville; new instruments double bass
      and cavaquinho.
- [x] **8 tuner pages**: `/c-standard-tuner`, `/b-standard-tuner`,
      `/nashville-tuner`, `/drop-a-tuner`, `/drop-d-bass-tuner`,
      `/low-g-ukulele-tuner`, `/double-bass-tuner`, `/cavaquinho-tuner`
      (the last also in es/pt/fr/de — Brazil is its market).
- [x] **4 tools**: `/key-finder` (mic chroma + Krumhansl–Kessler key
      profiles in `lib/music/keyFinder.ts`, or typed chords via
      `guessKey`), `/note-frequency-chart` (C0–B8 at any A4, playable,
      frequency→note), `/drone-generator` (sustained or tanpura cycle;
      `?key=` deep links), `/fret-calculator`.
- [x] **12 scale pages** at `/scales/[slug]` (`lib/music/scalePages.ts`):
      hand-written prose per page; notes, positions and chords generated.
      Deliberately not every key × scale — scaled-content risk.
- [x] **`/tunings/by-artist`**: documented tunings only, each scoped to an
      album or song; disputed ones left out.
- [x] Fixed 3 over-long titles and 1 over-long description found by the
      audit. Audits: 337 pages, 0 SEO issues, 0 orphans, depth ≤ 2.

### Not done

- The 7 new English tuner pages are not translated yet (cavaquinho is).
- Search Console title rewrites need the query export from the user.

## Step 26 — Five more tools for search and return visits  ✅ DONE (2026-11-13)

Each targets a query the site did not cover, and the quiz and setlist are
built to be used repeatedly. All are in `lib/toolPages.ts`, so the navbar,
footer, sitemap, share images and every tool's cross-links picked them up.

| Route | What it does |
|---|---|
| `/tap-tempo` | Tap a BPM. Averages the last 10 taps, resets after 2.5 s, names the Italian marking, half/double time, ms per beat; opens the metronome / rhythm trainer at that tempo. Timed on `pointerdown`, not click. |
| `/pitch-pipe` | Held reference note per string for guitar, drop D, bass, ukulele, violin, or the 12 chromatic notes, at 432/440/442/443. Server-rendered frequency table from the same MIDI maths as the tuner. |
| `/tuning-fork` | Six forks (A440/442/432, E 329.63, C 523, C 256): near-pure tone with a ~10 s decay and a short 6.27× clang, animated SVG fork. |
| `/chord-quiz` | Name the chord from its diagram, three levels. Distractors share the root or quality; chords with identical note sets (C6/Am7) never appear in one question. Misses come back twice as often. Stats in `gtp-chord-quiz` (merged by the progress transfer). Counts as a practice day. |
| `/setlist-builder` | Songs with key/BPM/capo/tuning/length/notes; flags every retune between songs, "Group by tuning" removes avoidable ones, total running time, print layout, share link (list in the URL fragment, sanitised on import). Saved in `gtp-setlist`. |

Also: contextual links added from the metronome, ear training and tone
generator pages; `startPipeNote` and `strikeFork` in `lib/synth.ts`.

Verified: `tsc`, build, `audit:seo` (342 pages, 0 issues), `audit:links`
(0 orphans, depth ≤ 2), Playwright on a 390 px viewport (tap reading, quiz
answer + feedback, pipe toggle, fork ringing, setlist retune + group button,
no overflow, no console errors).

### Not done

- Search Console submission of the new URLs needs the user.

## Step 27 — The five new tools in Spanish, Portuguese, French and German  ✅ DONE (2026-11-13)

20 new pages (5 tools × 4 languages), at localized URLs: `/es/contador-de-bpm`,
`/pt/diapasao-de-sopro`, `/fr/diapason-en-ligne`, `/de/akkorde-quiz`,
`/de/setlist-erstellen` and so on (registry: `TRANSLATED_TOOLS` in
`lib/i18n/pages.ts`).

- **Real interface translation, not just prose.** `TapTempo`, `PitchPipe`,
  `TuningFork`, `ChordQuiz` and `SetlistBuilder` take a `locale` prop; strings
  live in `lib/i18n/tools/ui.ts` and `setlistUi.ts`. Page copy (intro, steps,
  tips, 5 FAQs each) is written per language in `lib/i18n/tools/pages-<lang>.ts`
  — adapted, not machine-templated (e.g. 4-string "reentrant" ukulele note,
  German tuning labels with H).
- **German B/H handled.** A German "B" is B♭ and B natural is "H". `localName`
  (lib/i18n/tools/names.ts) maps this correctly — `localNote` alone would turn
  B♭ into "H♭". Chord symbols stay in letters in every language (as on most
  charts), with a note explaining Do/Re/Mi equivalents; pitch pipe and fork
  names use solfège in es/pt/fr, matching the tuner. Decimals follow the
  existing convention (comma in pt/fr/de).
- **Kept apart from the tuner registry** so tuner pages do not list tools as
  "more tuners". `versionsOf` / `languageAlternates` read both, so hreflang
  (en/es/pt/fr/de + x-default), the sitemap `xhtml:link` alternates and the
  navbar language switcher work for tools too. The English tool pages now
  emit hreflang.
- **Same data, no drift.** Tempo, frequency and fork tables on translated pages
  are drawn from the same data as the English pages.
- Localized share images (`localizedToolOgImage`); setlist tuning links point to
  the page's own-language tuner page where one exists; the share link uses the
  current path, so a Portuguese list opens on the Portuguese page.
- Verified: build, `audit:seo` (362 pages; 0 duplicate titles/descriptions,
  0 long titles), `audit:links` (0 orphans, depth ≤ 2), Playwright on
  translated pages (taps, quiz answers in German, H/B note names, fork aria
  label, Portuguese setlist retune + tuner link, no overflow at 390 px, no
  console errors).

### Not done

- Links to pages that exist only in English (About, Contact, most other
  tools, the metronome) keep an English label and carry `lang="en"`.
- Italian and other languages; native-speaker review of the copy is advised.

### Step 27b — Navbar and footer in each language  ✅ DONE (2026-11-13)

- `lib/i18n/chrome.ts` builds the menus and footer columns on the server;
  `RootShell` passes them to `Navbar` (new optional `menus` / `text` props,
  English unchanged) and `Footer` (new `locale` prop).
- Menu names and footer text are translated. Tuner and instrument entries link
  to the page's own-language version (labels from the existing content files,
  notes in local note names — solfège, German H). The five translated tools
  lead the Tools menu and footer.
- Destinations that exist only in English keep an English label and
  `lang="en"`, so a link never promises a language the page does not deliver.
- Checked: build, `audit:seo` / `audit:links` unchanged (362 pages, 0 issues),
  Playwright on /fr and /de at 1280 and 390 px.
- Left English: the theme-toggle's aria-label.

## Step 28 — Speed trainer, string change tracker, achievements, Bing/IndexNow  ✅ DONE (2026-11-21)

Engagement: two tools built to be reopened (a best tempo to beat, a string
change coming due) and achievements that reward the streaks already tracked.

| Route | What it does |
|---|---|
| `/speed-trainer` | Metronome that raises the tempo every N bars from a start to a target BPM (ramps down too). Hold, "Too fast" (step back one notch), loop-the-ramp, gap-click silent bars, 2–7 beats. Best tempo saved per named exercise (`gtp-speed-trainer`); shareable `?start=&target=&step=&every=…` links. Counts as a practice day. |
| `/string-change-tracker` | Estimated string life from type, coating, sweat and hours/week; tracks up to 12 guitars with wear bar, due date, practice days since the change and how long each previous set lasted. Downloads an `.ics` reminder for any calendar app. Server-rendered life table from the same model (`lib/stringLife.ts`). Saved in `gtp-strings`. |
| `/my-progress` achievements | 24 milestones (`lib/achievements.ts`) computed from data the tools already store, so existing players get them retroactively. "Next up" nudge, "New" highlight once (`gtp-achievements`). |

- String life model is calibrated to published ranges (6–8 weeks at a few
  hours a week, 2–3 months regular, 3–6 months casual; coated ×2.5,
  capped at 6 / 12 months for corrosion). Presented as an estimate.
- Progress transfer merges the three new keys (best tempo max, guitars by id
  with the union of change dates, seen badges union).
- Speed ramp maths is pure (`lib/music/speedTrainer.ts`); the page's example
  table uses it. Hook `useSpeedTrainer` is the same lookahead scheduler as
  the metronome, with tempo decided on each bar line.
- Contextual links from the metronome, string tension calculator, homepage
  grid; both tools are in `TOOL_PAGES` (nav, footer, sitemap, share images).

### Bing

- **IndexNow**: key file `public/87bd2149a2a253fd6f407187961638ea.txt`;
  `npm run indexnow` submits the live sitemap (or `-- --since YYYY-MM-DD`,
  or specific paths) after a deploy. Shared with Yandex, Seznam, Naver.
- Optional `BING_SITE_VERIFICATION` env var emits the `msvalidate.01` meta
  tag; not needed if Bing is verified by importing from Search Console.

Verified: `tsc`, build, `audit:seo` (364 pages, 0 issues), `audit:links`
(0 orphans, depth ≤ 2), unit checks of the ramp/string maths, Playwright at
390 px (ramp 200→212 on the bar line, best saved, gap preset, guitar add →
ics download → change logged → history, 5 achievements unlocked and "New"
cleared on revisit, no overflow).

### Not done

- The new tools are English only.
- First Start in a cold headless browser once failed to advance (audio
  device start-up); not reproduced in later runs. Worth a manual check on
  a phone.

## Step 29 — Shareable music tests: perfect pitch, tone deaf, hearing age  ✅ DONE (2026-11-23)

Reach: three high-volume searches the site did not cover ("perfect pitch
test", "tone deaf test", "hearing age test"), each built around a score
people want to share and a link that dares a friend to beat it.

| Route | What it does |
|---|---|
| `/perfect-pitch-test` | 12 notes, C3–B5, no reference. A burst of random off-grid tones before each note wipes short-term pitch memory, so relative pitch cannot work out the answer; consecutive notes never share a name or sit within 3 semitones; timbre alternates pluck/tone. Score out of 12 (chance is 1). |
| `/tone-deaf-test` | Higher or lower? Adaptive 2-down/1-up staircase (Levitt 1971; ×0.7 / ×1.4), random centre pitch E4–E5, tones split symmetrically around it. Ends after 8 reversals, 45 trials, or two "harder" steps at the 1 ¢ floor. Threshold = geometric mean of the last 6 reversals. |
| `/hearing-age-test` | 1 kHz volume check, then 8 → 20 kHz pure tones with slow fades (an abrupt onset clicks audibly even when the tone is out of range). One **silent catch trial**: answering "I hear it" to it marks the result unreliable and hides sharing. Tones above the device's Nyquist limit are not played. |
| `/music-tests` | Hub with the visitor's bests, ItemList JSON-LD, links to the longer ear trainers. In the navbar More menu and the sitemap. |
| `/share/test?t=&s=` | noindex, self-canonical landing page for a shared score with a generated card (`/share/test/image`), "Your friend scored …" and a CTA into the test with `?vs=`. |

- **Viral loop:** every result has "Share your result" (native share sheet on
  touch, clipboard elsewhere, link preview is the score card), "Challenge a
  friend" (`/<test>?vs=<score>` — the test opens with a challenge banner and
  ends with "You beat your friend!" / "Rematch?"), and "Save image".
- One module, `lib/musicTests.ts`: verdicts, share URL parsing (clamped —
  scores are claims), saved results (`gtp-music-tests`, merged by the
  progress backup), staircase and sequence logic. Score tables on each page
  are generated from the same verdict functions as the results.
- Simulated listeners (psychometric curve, 200 runs each) recover their true
  threshold: 10 ¢ → median 8, 30 ¢ → 23, 100 ¢ → 68, in 25–42 trials.
- Six new achievements in a new "Ears" group; music test bests on
  `/my-progress`; each test logs a practice day.
- Homepage section "How Good Are Your Ears?"; tests in `TOOL_PAGES` (nav,
  footer, sitemap, cross-links); per-test share images.
- Verified: `tsc`, build, `audit:seo` (368 pages, 0 issues), `audit:links`
  (0 orphans, depth ≤ 2), Playwright at 390 px: challenge banner, a full run
  of each test, catch trial blocks sharing, challenge link copied, share page
  + PNG, progress tiles and achievements, no overflow, no console errors
  (other than the Vercel analytics script, which only exists on Vercel).

### Not done

- ~~English only~~ — translated in Step 30.
- Hearing results depend on uncalibrated speakers; the copy says so and the
  page is not a medical test.
- IndexNow submitted for the four English pages and the homepage (accepted, 2026-11-23).

## Step 30 — Music tests in Spanish, Portuguese, French and German  ✅ DONE (2026-11-23)

16 new pages (3 tests + hub × 4 languages), registered in `TRANSLATED_TOOLS`
from `TEST_PATHS` in `lib/musicTests.ts` — the one place the paths live, so
the routes, hreflang, sitemap alternates, menus and in-test links agree.

| | es | pt | fr | de |
|---|---|---|---|---|
| Perfect pitch | /es/test-de-oido-absoluto | /pt/teste-de-ouvido-absoluto | /fr/test-oreille-absolue | /de/absolutes-gehoer-test |
| Tone deaf | /es/test-de-oido-musical | /pt/teste-de-ouvido-musical | /fr/test-oreille-musicale | /de/tontaub-test |
| Hearing age | /es/test-de-edad-auditiva | /pt/teste-de-idade-auditiva | /fr/test-age-auditif | /de/hoeralter-test |
| Hub | /es/tests-musicales | /pt/testes-musicais | /fr/tests-musicaux | /de/musiktests |

- **Interface, verdicts and share text** in `lib/i18n/tools/testsUi.ts`
  (English included, so every surface reads one source). Verdict functions
  take a locale; bands stay in `lib/musicTests.ts`, so a translated result
  can never grade differently from the English one.
- **Note names:** solfège answer buttons in es/pt/fr (Do♯/Re♭ …); German
  uses Cis/Des … Ais/B and H, via `testNoteNames`.
- **German tiers keep their capitals** when used mid-sentence
  (`tierInSentence`); other languages lower-case them.
- **Shares stay in the sharer's language:** `&l=<locale>` on
  `/share/test` and `/share/test/image` — landing page (`lang` set), card,
  og:title and the "take the test" link all follow it. Challenge links
  point at the same-language test page.
- **Page copy** per language in `lib/i18n/tools/tests-<lang>.ts`, merged into
  `TOOL_COPY`; score tables on translated pages are drawn from the same
  verdict functions. English test pages now emit hreflang.
- Verified: `tsc`, build, `audit:seo` (384 pages, 0 issues), `audit:links`
  (0 orphans, depth ≤ 2), Playwright at 390 px: German run with challenge
  and German note names, French trial UI, Spanish hearing run → Spanish
  share text → Spanish landing page, Portuguese hub, hreflang on English,
  localized tables, English suite re-run unchanged, no console errors.

### Not done

- Native-speaker review of the copy is advised, as for Step 27.
- Achievements and `/my-progress` remain English-only pages.
- After deploy: `npm run indexnow -- --since 2026-11-23`.

## Step 31 — Vocal range test and rhythm test  ✅ DONE (2026-12-01)

Two more shareable tests in the music tests family, for "vocal range test"
and "rhythm test" searches. English only for now.

| Route | What it does |
|---|---|
| `/vocal-range-test` | Mic, in the browser. Step 1: lowest note, step 2: highest; a note counts only when held ~450 ms at clarity ≥ 0.8, so a crack or slide does not stretch the range. Result: notes, octaves + semitones, closest voice type (largest overlap with bass…soprano, ties by midpoint). Score travels as `low × 100 + high` (MIDI), so it fits `?s=`; "beating" a friend means a wider range. |
| `/rhythm-test` | Random 84–126 BPM. 4-beat count-in, tap along 4 beats (sets your personal offset, cancelling speaker/screen latency), then 8 silent beats tapped in order against the continued grid. Score = mean absolute error (ms); also tapped BPM and rushing/dragging %. Taps use `event.timeStamp`; clicks are on the Web Audio clock, mapped once to the event clock. |

- The test registry generalised: each test has `rank` (bigger is better) and
  `normalize` (validates/clamps share-link scores), plus `translated`.
  `testsFor(locale)` keeps translated pages from linking English-only tests
  as if they were translated; shares of English-only tests stay English.
- Share card score sized to its length; drawn with `Words` so ♯ renders.
- Achievements: "Test Everything" (all five), "Two Octaves", "Internal
  Metronome" (≤ 20 ms). Progress page shows both bests.
- Verified: `tsc`, build, `audit:seo` (386 pages, 0 issues), `audit:links`
  (0 orphans), scoring simulations (steady 0 ms; +10 ms/beat drift → 45 ms,
  2 % rushing), Playwright with a fake-mic WAV (A2 then C5 → "A2–C5,
  Baritone", beats a friend's E2–C4), keyboard-tapped rhythm run, share
  card, hub, progress, Spanish hub omits English-only tests, no errors.

## Step 32 — Easy song finder and "most searched songs" article  ✅ DONE (2026-12-01)

Chosen from search data rather than guesswork. Google Trends is not
reachable from the build environment, so the evidence is published search
studies:

- A Wood And Fire Studio survey of 271 songs (reported by MusicRadar and
  Guitar World): Hallelujah ~163k chord searches/month, Perfect ~147k, Wish
  You Were Here ~136k; Seven Nation Army tops riff searches.
- A 2026 Wiingy study of US heartbreak-song guitar searches: Wonderwall is
  the most searched; 73% of searches are for songs learnable in one evening.
- "beginner guitar" ~90k US searches/month (2025 seller data).

The pattern: people search for specific, simple songs. So:

| Route | What it does |
|---|---|
| `/easy-guitar-songs` | Tick the chords you know (or a starter set) → every song you can play now, with capo, level, chord links and a ▶ preview that strums the changes (capo-transposed). "Learn one chord, unlock more songs" ranks the missing chord that unlocks most. Picks saved (`gtp-known-chords`) and shareable (`?chords=G,C,D`). Full 41-song list server-rendered in 3-chord / 4-chord / next-step tables + ItemList JSON-LD. |
| `/articles/most-searched-guitar-songs` | The studies' findings, with sources linked, each song's chords linked to the chord library, and the finder. |

- `lib/easySongs.ts`: chord names only (no lyrics/tab), the common beginner
  chart's capo, `simplified` where a fancy voicing is swapped for a plain
  one. `validateSongs()` checks every chord exists in the chord library
  (0 failures). Claims on the page were checked against the data: G C D Em
  Am plays 22 of 41 songs (54%); with G C D, Em unlocks 13 more.
- Verified: `tsc`, build, `audit:seo` (388 pages, 0 issues), `audit:links`
  (0 orphans), Playwright at 390 px (5 → 18 songs on adding Em, starter
  sets, preview audio, share link, reload memory, URL picks, article links,
  articles index), no console errors.

### Not done

- English only. The song list is a starting set of 41; adding songs is a
  data-only change in `lib/easySongs.ts`.
- After deploy: `npm run indexnow -- --since 2026-12-01`.

## Step 33 — Bing keyword report, chromatic tuner, short descriptions, logo alt  ✅ DONE (2026-12-02)

From Bing Webmaster Tools' keyword report (2026-12-01; the printer keywords
in it are unrelated market data and were ignored). Tuner keywords by
impressions: guitar tuner 78.7k, tuner 36.6k, guitar tuner online 10.7k,
tuner online 2.4k, guitar tuner online free 2.1k, tune guitar 1.6k,
tuning guitar 1.0k, free online guitar tuner 641, instrument tuner 439.

- **Homepage:** title now leads with the exact top query — "Guitar Tuner
  Online — Free Chromatic Tuner"; H1 "Free Guitar Tuner Online";
  description includes "tune your guitar"; new FAQ "How do I tune my guitar
  online?"; links to the chromatic tuner for other instruments.
- **`/chromatic-tuner`** for "tuner", "tuner online", "instrument tuner":
  any note from ~28 Hz to 2.1 kHz, needle/cents/Hz, A4 = 432/440/442/443,
  and transposed note names for B♭, E♭ and F instruments
  (`lib/transposition.ts`; checked: concert B♭3 → trumpet C4, E♭4 → alto
  sax C5, F3 → horn C4). Remembers its settings. In `TOOL_PAGES`.
- **Short meta descriptions (Bing: 30 pages):** guitar chord descriptions
  rebuilt (131–160 chars), ukulele chord descriptions likewise, `/contact`
  rewritten, and 21 translated tuner descriptions (99–119 chars) rewritten
  to 130–160 with concrete detail. Scan of all 389 sitemap pages: 0 under
  120 characters.
- **Logo alt (Bing: 22 pages, re-flagged 12/1):** the navbar logo had alt
  text but also `aria-hidden="true"`, which Bing appears to treat as no alt.
  Removed `aria-hidden`; alt is now "GuitarTunePro online guitar tuner logo"
  (also on /about).
- Verified: `tsc`, build, `audit:seo` (389 pages, 0 issues), `audit:links`
  (0 orphans), Playwright with a fake-mic A2: concert reads A2, B♭ mode reads
  B2 "sounds as concert A2", no overflow at 390 px, no console errors.
- Note for testing: fake-mic runs need `--autoplay-policy=no-user-gesture-required`
  and the WAV must exist — a missing file silently gives a silent mic.

## Step 34 — Guitar size calculator and one-minute chord changes  ✅ DONE (2026-12-02)

| Route | What it does |
|---|---|
| `/guitar-size-calculator` | Height (cm or ft/in) or age → 1/4, 1/2, 3/4, 7/8 or full size, with typical length and scale, per type (acoustic/classical/electric — electrics move to full size a step earlier). Under 100 cm / age 4 suggests a ukulele. Server-rendered size chart from the same data (`lib/guitarSize.ts`). For "guitar size chart" / "what size guitar for a child" searches. |
| `/chord-changes` | The one-minute changes drill: any two of 21 open chords with diagrams, 3-click count-in and end click on the audio clock, tap pad or Space to count, correct the count before saving. Best and history per pair (`gtp-chord-changes`, merged by the progress backup), sparkline, starter pairs with "next up", challenge links (`?pair=G~C&vs=32`) with a beat-your-friend result. Logs a practice day. |

- Achievements "Smooth Switcher" (30/min) and "One Per Second" (60/min).
- Verified: `tsc`, build, `audit:seo` (391 pages, 0 issues), `audit:links`
  (0 orphans), unit checks (size bands, electric step, ukulele fallback,
  pair parsing, backup merge, every chord in the library), Playwright at
  390 px (158 cm → 7/8 acoustic / full electric, 5′2″ conversion, age 3 →
  ukulele; challenge banner, 33 taps → corrected to 32 → beat friend's 25,
  share link, storage, achievement), no console errors.

## Step 35 — AdSense "low value content": investigation and fixes  ✅ DONE (2026-12-05)

AdSense kept rejecting with "low value content". Crawled every page (sitemap
plus non-sitemap routes) and counted the words of server-rendered main
content, i.e. what a reviewer or crawler sees without running the tools.

### Findings

1. **Ads on screens with no content.** The AdSense script loaded site-wide,
   including `/embed/tuner` (24 words), 404s (30), `/offline`, `/share/*`,
   `/my-progress`, print sheets and ~90 noindex long-tail chord pages.
   Policy forbids ads on such screens.
2. **~130 thin, templated chord pages** (guitar median 275 words, ukulele
   256) — a third of the index, near-identical apart from the chord name.
3. `/contact` was 113 words.

### Fixes

- **`components/AdSenseScript.tsx`** replaces the global script: loads only
  on indexable content pages; never on `/embed`, `/offline`, `/share`,
  `/my-progress`, individual print sheets, or anything with a `noindex`
  robots meta (404s, long-tail chords). On client-side navigation to such a
  page it sets `adsbygoogle.pauseAdRequests = 1`.
- **Chord pages** gained sections computed per chord (`lib/chords/insights.ts`):
  how it is built (each interval named, with semitones), the main shape
  string by string with the note each string sounds (in the chord's own
  spelling), capo shortcuts for chords with no open shape (C♯ = C shape,
  capo 1), and songs from the song finder that use it. Ukulele pages got the
  built/string-by-string and songs sections. Guitar chord median 275 → 447
  words; ukulele 256 → 350.
- **`/contact`**: troubleshooting (mic permission, jumpy readings,
  browsers, privacy) and what to include in a bug report.
- **Homepage**: dated "What's New" section (`lib/whatsNew.ts`) and the
  featured tools grid refreshed with the song finder, chord changes,
  chromatic tuner and size calculator.
- Result: pages under 300 words 130 → 8, and those 8 (utility screens and
  print sheets) carry no ads.
- Verified: build, `audit:seo`, `audit:links`, Playwright: ads script
  present on content pages, absent/paused on the excluded ones, paused on
  client navigation into a noindex page.

### For the owner

- Request a new AdSense review only after this is deployed and recrawled
  (give it 1–2 weeks); repeated quick re-requests tend to be refused again.
- In AdSense → Sites, check "Policy center" for the exact flag, and keep
  Auto ads on so placements follow these rules.

## Step 36 — Chord descriptions to 150–160 characters  ✅ DONE (2026-12-12)

Bing re-listed 26 chord pages for short descriptions on 2026-12-12. The live
pages already had 147–159 characters (the report trails the crawl), but two
things were worth fixing: single-shape chords read "the Barre, A shape
shape", and some were just under Bing's suggested 150. Descriptions now pick
the longest of a set of endings that keeps them ≤ 160, giving guitar chords
154–160 and ukulele chords 153–160, with "one shape (Barre, A shape)" for
single-voicing chords. Resubmitted via IndexNow.

## Step 37 — Guitar tab maker and delay time calculator  ✅ DONE (2026-12-12)

| Route | What it does |
|---|---|
| `/tab-maker` | Tab editor: click a string, type the fret (two quick digits = 10+), Space/arrows to move, `|` for a bar line; touch keypad with h p / \ b r ~ x. Any of the 16 six-string tunings (labels and playback follow it). Playback at a chosen BPM (each column an eighth), live plain-text tab wrapped to 72 chars, copy, .txt download, print (text only), share link with the tab in the URL fragment (nothing uploaded), autosaved draft. Logic in `lib/tabMaker.ts` (render, encode/decode round-trip tested). |
| `/delay-time-calculator` | BPM (typed, slider, tap tempo, `?bpm=`) → ms and Hz for 1/1 … 1/32, straight, dotted and triplet; click to copy; dotted eighth highlighted. Server-rendered table for 60–180 BPM and the tempo-independent delays (slapback, doubling, pre-delay). `lib/music/delayTime.ts`. |

- Both in `TOOL_PAGES` and the homepage What's New (now capped at six).
- Grid cells' accessible names include the string number, since "e" and
  "E" read the same to a screen reader.
- Verified: `tsc`, build, `audit:seo` (393 pages, 0 issues), `audit:links`,
  Playwright at 390 px (typed tab renders correctly, playback highlight,
  share link reopens identical tab, draft restored, print shows only the
  tab; 120 BPM → 250 / 375 / 167 ms; tap tempo), no console errors.

## Step 38 — Beyond guitar: piano chords, transposition chart, three articles  ✅ DONE (2026-12-16)

| Route | What it does |
|---|---|
| `/piano-chords` | Any of 156 chords (12 roots × 13 types) on a three-octave SVG keyboard, notes spelled by the same theory engine as the guitar library (C♯ = C♯ E♯ G♯). Inversions (sorted by pitch; high ones dropped an octave to stay on the keys), right/left-hand fingering, formula, block-chord and arpeggio audio, `?chord=` links. Server-rendered chart of 8 common types × 12 roots (scrolls on phones). `lib/pianoChords.ts`. |
| `/transposition-chart` | Notes or chord symbols between concert pitch and 16 instruments (B♭ trumpet/clarinet/tenor sax, E♭ alto/bari sax, F horn, A clarinet, piccolo, guitar…), either direction. Auto spelling guesses the key and spells in the transposed key (concert Am → F♯m for alto, not G♭m). Note chart, key chart and instrument table server-rendered. `lib/music/transposingInstruments.ts`. |

Articles, new category "Other Instruments": How to Tune a Violin, How to Tune
a Ukulele, Transposing Instruments Explained — each linked to the matching
tools. All checked: string notes and frequencies, fret-matching steps,
transposition intervals.

Verified: `tsc`, build, `audit:seo` (398 pages, 0 issues), `audit:links`
(0 orphans), unit checks (no voicing off the keyboard; trumpet/alto/horn
conversions), Playwright at 390 px (B♭7 2nd inversion F A♭ B♭ D, URL state,
audio, auto spelling, articles render, no overflow, no console errors).

## Step 39 — Online drum machine and note reading trainer  ✅ DONE (2026-12-16)

| Route | What it does |
|---|---|
| `/drum-machine` | 9 synthesised voices (`lib/drumSynth.ts`: swept sines for kick/toms, filtered noise for snare/clap/hats, squares for cowbell), 16-step grid on the shared lookahead scheduler, swing (delays off-beat sixteenths), 40–220 BPM, 16/12/8-step loops, per-row mute, volume, 10 genre presets (rock, pop, four-on-the-floor, hip-hop, funk, reggae one drop, bossa, shuffle, metal, waltz), autosave and share links (`#beat=bpm-swing-steps-hexmasks`). Page lists every preset as a drum chart. |
| `/note-reading-trainer` | 20-note rounds on treble, bass or alto clef, three levels (staff, ledger lines, accidentals), SVG staff with ledger lines and stems, A–G keyboard answers, plays the note, tracks streak/speed and per-note misses (`gtp-note-reading`) — misses weight the next picks. `lib/noteReading.ts`. |

- Fixed slider accents: `accent-[var(--brass)]` was not a real token; now
  `accent-brass` (also on the delay calculator).
- Verified: `tsc`, build, `audit:seo` (400 pages, 0 issues), `audit:links`
  (0 orphans), preset/encoding checks, Playwright at 390 px (presets,
  playhead, edit → share link reopens identical beat; full note-reading
  round, clef switch), no console errors.

## Step 40 — Online piano and key signatures  ✅ DONE (2026-12-16)

| Route | What it does |
|---|---|
| `/online-piano` | Three-octave playable piano (shift C1–C5 bases): mouse/touch with glissando, computer keyboard (Z–M + S D G H J lower octave, Q–P + number row upper), Space = sustain pedal, labels (notes / keyboard keys / none), volume, record and play back with timing. Synth voice in `lib/pianoSynth.ts` (stretched partials, register-dependent decay, hammer thump, release on key-up unless sustained). |
| `/key-signatures` | Explore all 15 major keys (sharp and flat sides) on treble and bass staves (`KeyStaff`, server-renderable SVG with engraving-standard accidental positions), signature notes, major and relative natural-minor scales with playback, diatonic chords; quiz mode (name the major or minor key, streak saved). Server-rendered chart of all 15 signatures and a key table. `lib/keySignatures.ts` — every scale checked to step W-W-H-W-W-W-H, relative minors verified. |

Verified: `tsc`, build, `audit:seo` (402 pages, 0 issues), `audit:links`
(0 orphans), Playwright at 390 px (Z C B → C3 E3 G3, release, record 3 →
playback, octave shift, key labels; A♭ major scale, quiz, 15 chart cards),
no console errors.
