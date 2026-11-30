/** Three short listening tests built to be shared: perfect pitch, pitch
 *  discrimination ("am I tone deaf?") and high-frequency hearing.
 *
 *  This file is the part both sides need — the client components that run
 *  the tests, and the server routes that draw share cards and landing pages
 *  for a result. A result travels as one number in a URL (`?t=&s=`), so
 *  everything here treats it as a claim: parsed, clamped, never trusted. */

import { LOCALES, type Locale } from './i18n/tuner';
import { TESTS_UI } from './i18n/tools/testsUi';
import { fmt } from './i18n/tools/ui';

export type MusicTestId = 'perfect-pitch' | 'tone-deaf' | 'hearing-age' | 'vocal-range' | 'rhythm';

/** The tests that have translated pages and interface text. */
export type TranslatedTestId = 'perfect-pitch' | 'tone-deaf' | 'hearing-age';

export interface MusicTestDef {
  id: MusicTestId;
  href: string;
  name: string;
  /** Short question for cards and the share landing page. */
  question: string;
  /** Unit phrase for the score in copy. */
  unit: string;
  /** Lowest and highest score a URL may carry. */
  min: number;
  max: number;
  /** Which way is better, for "beat your friend". */
  higherIsBetter: boolean;
  /** Bigger is better. Scores of different shapes (a vocal range is two
   *  notes packed into one number) compare through this. */
  rank: (score: number) => number;
  /** A valid score, or null; clamps what can be clamped. */
  normalize: (raw: number) => number | null;
  /** Has pages and interface text in es/pt/fr/de. */
  translated: boolean;
  /** Practice-log activity id, so a test counts toward the day's streak. */
  activity: string;
}

export const PERFECT_PITCH_ROUNDS = 12;

/** Frequencies the hearing test steps through, low to high. 8 kHz is the
 *  floor: nearly everyone hears it, so failing it means the volume or the
 *  speaker, not the ears. */
export const HEARING_STEPS = [8000, 10000, 12000, 14000, 15000, 16000, 17000, 18000, 19000, 20000];

export const MUSIC_TESTS: Record<MusicTestId, MusicTestDef> = {
  'perfect-pitch': {
    id: 'perfect-pitch',
    href: '/perfect-pitch-test',
    name: 'Perfect Pitch Test',
    question: 'Can you name a note with no reference?',
    unit: `out of ${PERFECT_PITCH_ROUNDS}`,
    min: 0,
    max: PERFECT_PITCH_ROUNDS,
    higherIsBetter: true,
    rank: (s) => s,
    normalize: (n) => clamp(n, 0, PERFECT_PITCH_ROUNDS),
    translated: true,
    activity: 'perfect-pitch-test',
  },
  'tone-deaf': {
    id: 'tone-deaf',
    href: '/tone-deaf-test',
    name: 'Tone Deaf Test',
    question: 'How small a pitch change can you hear?',
    unit: 'cents',
    min: 1,
    max: 300,
    higherIsBetter: false,
    rank: (s) => -s,
    normalize: (n) => clamp(n, 1, 300),
    translated: true,
    activity: 'tone-deaf-test',
  },
  'hearing-age': {
    id: 'hearing-age',
    href: '/hearing-age-test',
    name: 'Hearing Age Test',
    question: 'How high can you hear?',
    unit: 'Hz',
    min: 0,
    max: 20000,
    higherIsBetter: true,
    rank: (s) => s,
    normalize: (n) => clamp(n, 0, 20000),
    translated: true,
    activity: 'hearing-age-test',
  },
  'vocal-range': {
    id: 'vocal-range',
    href: '/vocal-range-test',
    name: 'Vocal Range Test',
    question: 'What is your vocal range?',
    unit: 'semitones',
    min: 0,
    max: 9999,
    higherIsBetter: true,
    // A wider range wins; the notes themselves are not better or worse.
    rank: (s) => unpackRange(s)?.span ?? 0,
    normalize: (n) => (unpackRange(n) ? n : null),
    translated: false,
    activity: 'vocal-range-test',
  },
  rhythm: {
    id: 'rhythm',
    href: '/rhythm-test',
    name: 'Rhythm Test',
    question: 'Can you keep the beat when the click stops?',
    unit: 'ms',
    min: 1,
    max: 400,
    higherIsBetter: false,
    rank: (s) => -s,
    normalize: (n) => clamp(n, 1, 400),
    translated: false,
    activity: 'rhythm-test',
  },
};

/** The tests to offer on a page in `locale`: all of them in English, only
 *  the translated ones elsewhere, so a Spanish page never links into an
 *  English-only test as if it were Spanish. */
export const testsFor = (locale: Locale) =>
  (Object.keys(MUSIC_TESTS) as MusicTestId[]).filter((id) => locale === 'en' || MUSIC_TESTS[id].translated);

/** Text for a test in a language, falling back to English for the tests
 *  that are not translated. */
const textLocale = (id: MusicTestId, locale: Locale): Locale => (MUSIC_TESTS[id].translated ? locale : 'en');

export const MUSIC_TEST_IDS = Object.keys(MUSIC_TESTS) as MusicTestId[];

export const isMusicTestId = (value: unknown): value is MusicTestId =>
  typeof value === 'string' && value in MUSIC_TESTS;

// ── Verdicts ────────────────────────────────────────────────────────────────

export interface Verdict {
  /** The big line: "9/12", "8 cents", "17 kHz". */
  score: string;
  /** Short label for the result tier. */
  tier: string;
  /** One or two sentences on what the score means. */
  detail: string;
  /** Rough standing, 0–1, for a meter. Not a population percentile. */
  level: number;
}

const khz = (hz: number) => `${Number((hz / 1000).toFixed(1))} kHz`;

/** A tier inside a sentence: lower-cased, except in German, where nouns
 *  keep their capital. */
export const tierInSentence = (tier: string, locale: Locale) => (locale === 'de' ? tier : tier.toLowerCase());

export function perfectPitchVerdict(score: number, locale: Locale = 'en'): Verdict {
  const s = clamp(score, 0, PERFECT_PITCH_ROUNDS);
  const band = s >= 11 ? 0 : s >= 8 ? 1 : s >= 5 ? 2 : s >= 3 ? 3 : 4;
  return { score: `${s}/${PERFECT_PITCH_ROUNDS}`, level: s / PERFECT_PITCH_ROUNDS, ...TESTS_UI[locale].pp[band] };
}

/** Upper edge of each tone-deaf band, in cents; anything above the last is
 *  the final band. */
export const TONE_DEAF_BANDS = [5, 12, 25, 60, 110];

export function toneDeafVerdict(cents: number, locale: Locale = 'en'): Verdict {
  const ui = TESTS_UI[locale];
  const c = clamp(cents, 1, 300);
  const band = TONE_DEAF_BANDS.findIndex((edge) => c <= edge);
  const text = ui.td[band < 0 ? TONE_DEAF_BANDS.length : band];
  return {
    score: c === 1 ? ui.cent1 : fmt(ui.cents, { n: c }),
    // log scale: 1 ¢ → 1, 300 ¢ → 0
    level: 1 - Math.log(c) / Math.log(300),
    tier: text.tier,
    detail: fmt(text.detail, { c }),
  };
}

/** Rule-of-thumb ages for the highest frequency heard. High-frequency hearing
 *  falls steadily with age (presbycusis), but noise exposure and the device
 *  matter as much — the copy says so wherever this is shown. Labels for
 *  other languages are aligned with this list in TESTS_UI. */
export const HEARING_AGE: { hz: number; age: string }[] = [
  { hz: 19000, age: 'under 20' },
  { hz: 18000, age: 'under 25' },
  { hz: 17000, age: 'under 30' },
  { hz: 16000, age: 'under 40' },
  { hz: 15000, age: 'under 45' },
  { hz: 14000, age: 'under 50' },
  { hz: 12000, age: 'under 60' },
  { hz: 10000, age: 'under 70' },
  { hz: 8000, age: '70 or over' },
];

const hearingRow = (hz: number) => HEARING_AGE.findIndex((row) => hz >= row.hz);

export function hearingAge(hz: number, locale: Locale = 'en'): string | null {
  const i = hearingRow(hz);
  return i < 0 ? null : TESTS_UI[locale].ha.ages[i];
}

export function hearingVerdict(hz: number, locale: Locale = 'en'): Verdict {
  const ha = TESTS_UI[locale].ha;
  const h = clamp(hz, 0, 20000);
  const i = hearingRow(h);
  if (i < 0) return { score: ha.belowScore, level: 0, ...ha.below };
  return {
    score: khz(h),
    level: (h - 8000) / 12000,
    tier: fmt(ha.tier, { age: ha.ages[i] }),
    detail: fmt(ha.detail, { khz: khz(h), people: ha.people[i] }),
  };
}

export function verdictFor(id: MusicTestId, score: number, locale: Locale = 'en'): Verdict {
  if (id === 'vocal-range') return vocalRangeVerdict(score);
  if (id === 'rhythm') return rhythmVerdict(score);
  if (id === 'perfect-pitch') return perfectPitchVerdict(score, locale);
  if (id === 'tone-deaf') return toneDeafVerdict(score, locale);
  return hearingVerdict(score, locale);
}

/** The test's name in a language. */
export const testName = (id: MusicTestId, locale: Locale = 'en') =>
  MUSIC_TESTS[id].translated ? TESTS_UI[locale].names[id as TranslatedTestId] : MUSIC_TESTS[id].name;

export const testQuestion = (id: MusicTestId, locale: Locale = 'en') =>
  MUSIC_TESTS[id].translated ? TESTS_UI[locale].questions[id as TranslatedTestId] : MUSIC_TESTS[id].question;

/** First-person headline for a share: "I scored 9/12 on the perfect pitch test". */
export function brag(id: MusicTestId, score: number, locale: Locale = 'en'): string {
  if (id === 'vocal-range') {
    const v = vocalRangeVerdict(score);
    return `My vocal range is ${v.score} — ${v.tier.toLowerCase()}`;
  }
  if (id === 'rhythm') return `My timing is off by just ${rhythmVerdict(score).score} without a click`;
  const ui = TESTS_UI[locale];
  const v = verdictFor(id, score, locale);
  if (id === 'hearing-age' && score < 8000) return ui.brag.hearingNone;
  return fmt(ui.brag[id as TranslatedTestId], { score: v.score, tier: tierInSentence(v.tier, locale) });
}

/** Third-person version for the landing page a share opens on. */
export function friendLine(id: MusicTestId, score: number, locale: Locale = 'en'): string {
  if (id === 'vocal-range') return `Your friend's vocal range is ${vocalRangeVerdict(score).score}`;
  if (id === 'rhythm') return `Your friend kept the beat to within ${rhythmVerdict(score).score}`;
  const ui = TESTS_UI[locale];
  if (id === 'hearing-age' && score < 8000) return ui.friend.hearingNone;
  return fmt(ui.friend[id as TranslatedTestId], { score: verdictFor(id, score, locale).score });
}

/** +1 when `mine` beats `theirs`, -1 when it loses, 0 for a tie. */
export function compareScores(id: MusicTestId, mine: number, theirs: number): -1 | 0 | 1 {
  const a = MUSIC_TESTS[id].rank(mine);
  const b = MUSIC_TESTS[id].rank(theirs);
  return a === b ? 0 : a > b ? 1 : -1;
}

export function isBetter(id: MusicTestId, a: number, b: number | null | undefined) {
  return b === null || b === undefined || compareScores(id, a, b) === 1;
}

// ── Share URLs ──────────────────────────────────────────────────────────────

export const SITE_URL = 'https://www.guitartunepro.com';

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function parseScore(id: MusicTestId, raw: string | string[] | null | undefined): number | null {
  const n = Number.parseInt(Array.isArray(raw) ? raw[0] : raw ?? '', 10);
  if (!Number.isFinite(n)) return null;
  return MUSIC_TESTS[id].normalize(n);
}

/** The language a share link was made in (`l=`), English when absent. */
export function parseLocale(raw: string | string[] | null | undefined): Locale {
  const l = Array.isArray(raw) ? raw[0] : raw;
  return (LOCALES as string[]).includes(l ?? '') ? (l as Locale) : 'en';
}

export function parseShareParams(get: (key: string) => string | string[] | null | undefined) {
  const raw = get('t');
  const id = Array.isArray(raw) ? raw[0] : raw;
  if (!isMusicTestId(id)) return null;
  const score = parseScore(id, get('s'));
  return score === null ? null : { id, score, locale: textLocale(id, parseLocale(get('l'))) };
}

/** Each test's page — and the hub's — in every language. The translated
 *  tools registry (lib/i18n/pages) reads these, so links from inside the
 *  tests and the routes themselves cannot disagree. */
export const TEST_PATHS: Record<MusicTestId | 'hub', Record<Locale, string>> = {
  'perfect-pitch': {
    en: '/perfect-pitch-test',
    es: '/es/test-de-oido-absoluto',
    pt: '/pt/teste-de-ouvido-absoluto',
    fr: '/fr/test-oreille-absolue',
    de: '/de/absolutes-gehoer-test',
  },
  'tone-deaf': {
    en: '/tone-deaf-test',
    es: '/es/test-de-oido-musical',
    pt: '/pt/teste-de-ouvido-musical',
    fr: '/fr/test-oreille-musicale',
    de: '/de/tontaub-test',
  },
  'hearing-age': {
    en: '/hearing-age-test',
    es: '/es/test-de-edad-auditiva',
    pt: '/pt/teste-de-idade-auditiva',
    fr: '/fr/test-age-auditif',
    de: '/de/hoeralter-test',
  },
  // English only for now: every language points at the English page.
  'vocal-range': { en: '/vocal-range-test', es: '/vocal-range-test', pt: '/vocal-range-test', fr: '/vocal-range-test', de: '/vocal-range-test' },
  rhythm: { en: '/rhythm-test', es: '/rhythm-test', pt: '/rhythm-test', fr: '/rhythm-test', de: '/rhythm-test' },
  hub: {
    en: '/music-tests',
    es: '/es/tests-musicales',
    pt: '/pt/testes-musicais',
    fr: '/fr/tests-musicaux',
    de: '/de/musiktests',
  },
};

export const shareQuery = (id: MusicTestId, score: number, locale: Locale = 'en') => {
  const l = textLocale(id, locale);
  return `t=${id}&s=${score}${l === 'en' ? '' : `&l=${l}`}`;
};
export const sharePath = (id: MusicTestId, score: number, locale: Locale = 'en') =>
  `/share/test?${shareQuery(id, score, locale)}`;
export const challengePath = (id: MusicTestId, score: number, locale: Locale = 'en') =>
  `${TEST_PATHS[id][locale]}?vs=${score}`;

// ── Saved results ───────────────────────────────────────────────────────────

export const TESTS_STORAGE_KEY = 'gtp-music-tests';

export interface TestRecord {
  best: number;
  last: number;
  plays: number;
  /** YYYY-MM-DD of the best result. */
  on: string;
}

export type TestResults = Partial<Record<MusicTestId, TestRecord>>;

export function sanitizeResults(value: unknown): TestResults {
  const out: TestResults = {};
  if (!value || typeof value !== 'object') return out;
  for (const id of MUSIC_TEST_IDS) {
    const rec = (value as Record<string, Partial<TestRecord>>)[id];
    if (!rec || typeof rec.best !== 'number') continue;
    const norm = MUSIC_TESTS[id].normalize;
    const best = norm(rec.best);
    if (best === null) continue;
    out[id] = {
      best,
      last: norm(typeof rec.last === 'number' ? rec.last : rec.best) ?? best,
      plays: Math.max(1, Math.round(Number(rec.plays) || 1)),
      on: typeof rec.on === 'string' ? rec.on : '',
    };
  }
  return out;
}

/** Keep the better best on each side — used by the progress backup. */
export function mergeResults(a: TestResults, b: TestResults): TestResults {
  const out: TestResults = { ...a };
  for (const id of MUSIC_TEST_IDS) {
    const mine = a[id];
    const theirs = b[id];
    if (!theirs) continue;
    if (!mine) {
      out[id] = theirs;
      continue;
    }
    const theirsWins = compareScores(id, theirs.best, mine.best) === 1;
    out[id] = {
      best: theirsWins ? theirs.best : mine.best,
      on: theirsWins ? theirs.on : mine.on,
      last: mine.last,
      plays: Math.max(mine.plays, theirs.plays),
    };
  }
  return out;
}

export function loadResults(): TestResults {
  try {
    return sanitizeResults(JSON.parse(window.localStorage.getItem(TESTS_STORAGE_KEY) ?? 'null'));
  } catch {
    return {};
  }
}

/** Record a finished test; returns the updated record and whether it is a
 *  new personal best. */
export function saveResult(id: MusicTestId, score: number, today: string): { record: TestRecord; newBest: boolean } {
  const all = loadResults();
  const prev = all[id];
  const newBest = !prev || compareScores(id, score, prev.best) === 1;
  const record: TestRecord = {
    best: newBest ? score : prev!.best,
    on: newBest ? today : prev!.on,
    last: score,
    plays: (prev?.plays ?? 0) + 1,
  };
  all[id] = record;
  try {
    window.localStorage.setItem(TESTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Storage blocked: the result still shows and shares.
  }
  return { record, newBest };
}

// ── Test logic (pure, so it can be checked outside a browser) ───────────────

/** Twelve notes between C3 and B5, never the same pitch class twice in a
 *  row and never in the same octave as the last one, so the previous note
 *  is a weaker clue. */
export function perfectPitchSequence(rounds = PERFECT_PITCH_ROUNDS, random = Math.random): number[] {
  const out: number[] = [];
  while (out.length < rounds) {
    const midi = 48 + Math.floor(random() * 36);
    const prev = out[out.length - 1];
    if (prev !== undefined && (midi % 12 === prev % 12 || Math.abs(midi - prev) < 3)) continue;
    out.push(midi);
  }
  return out;
}

/** Semitones between two pitch classes, the short way round (0–6). */
export function pitchClassDistance(a: number, b: number) {
  const d = Math.abs((((a - b) % 12) + 12) % 12);
  return Math.min(d, 12 - d);
}

/** Adaptive staircase for the pitch-discrimination test: 2-down/1-up,
 *  which converges on the difference heard correctly about 71% of the time
 *  (Levitt, 1971). Steps shrink by ×0.7 after two right answers and grow by
 *  ×1.4 after a wrong one. */
export interface Staircase {
  cents: number;
  correctRun: number;
  /** Direction of the last change: -1 harder, +1 easier. */
  lastMove: -1 | 0 | 1;
  reversals: number[];
  trials: number;
  /** Times a "harder" step was asked for at the 1-cent floor. */
  floorHits: number;
}

export const STAIRCASE_START = 100;
export const STAIRCASE_REVERSALS = 8;
export const STAIRCASE_MAX_TRIALS = 45;

export const newStaircase = (): Staircase => ({ cents: STAIRCASE_START, correctRun: 0, lastMove: 0, reversals: [], trials: 0, floorHits: 0 });

export function stepStaircase(s: Staircase, correct: boolean): Staircase {
  let { cents, correctRun, lastMove } = s;
  const reversals = [...s.reversals];
  let move: -1 | 0 | 1 = 0;
  let floorHits = s.floorHits;
  if (correct) {
    correctRun += 1;
    if (correctRun >= 2) {
      move = -1;
      correctRun = 0;
    }
  } else {
    move = 1;
    correctRun = 0;
  }
  if (move !== 0) {
    if (lastMove !== 0 && move !== lastMove) reversals.push(cents);
    if (move === -1 && cents <= 1) floorHits += 1;
    cents = move === -1 ? Math.max(1, cents * 0.7) : Math.min(300, cents * 1.4);
    lastMove = move;
  }
  return { cents, correctRun, lastMove, reversals, trials: s.trials + 1, floorHits };
}

/** Done after enough reversals, a trial cap, or a listener who keeps
 *  getting the smallest step right — there is nowhere further to go. */
export const staircaseDone = (s: Staircase) =>
  s.reversals.length >= STAIRCASE_REVERSALS || s.trials >= STAIRCASE_MAX_TRIALS || s.floorHits >= 2;

/** Threshold: geometric mean of the last six reversals (the first two are
 *  still homing in), or the current step if there were too few. */
export function staircaseThreshold(s: Staircase): number {
  if (s.floorHits >= 2) return 1;
  const tail = s.reversals.slice(-6);
  const value = tail.length >= 2 ? Math.exp(tail.reduce((sum, c) => sum + Math.log(c), 0) / tail.length) : s.cents;
  return Math.min(300, Math.max(1, Math.round(value)));
}

// ── Vocal range ─────────────────────────────────────────────────────────────

/** Notes a singer could plausibly produce: C1 to C7. */
const VOICE_MIN = 24;
const VOICE_MAX = 96;

/** A range travels as one number, low × 100 + high (MIDI notes), so it fits
 *  the same `?s=` share links as every other test. 4572 = A2–C5. */
export const packRange = (low: number, high: number) => Math.round(low) * 100 + Math.round(high);

export function unpackRange(score: number): { low: number; high: number; span: number } | null {
  if (!Number.isInteger(score)) return null;
  const low = Math.floor(score / 100);
  const high = score % 100;
  if (low < VOICE_MIN || high > VOICE_MAX || high - low < 3) return null;
  return { low, high, span: high - low };
}

const SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export const midiName = (midi: number) => `${SHARP_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;

/** Typical classical ranges (MIDI). Real voice types also depend on where the
 *  voice sits comfortably and its colour; the copy says so. */
export const VOICE_TYPES = [
  { name: 'Bass', low: 40, high: 64 },
  { name: 'Baritone', low: 45, high: 69 },
  { name: 'Tenor', low: 48, high: 72 },
  { name: 'Alto', low: 53, high: 77 },
  { name: 'Mezzo-soprano', low: 57, high: 81 },
  { name: 'Soprano', low: 60, high: 84 },
];

/** The voice type whose range the singer's overlaps most, ties broken by
 *  how close the middles are. */
export function voiceTypeFor(low: number, high: number) {
  const mid = (low + high) / 2;
  return [...VOICE_TYPES].sort((a, b) => {
    const overlap = (t: typeof a) => Math.max(0, Math.min(high, t.high) - Math.max(low, t.low));
    return overlap(b) - overlap(a) || Math.abs((a.low + a.high) / 2 - mid) - Math.abs((b.low + b.high) / 2 - mid);
  })[0];
}

export function spanPhrase(span: number) {
  const oct = Math.floor(span / 12);
  const rem = span % 12;
  const parts = [];
  if (oct) parts.push(`${oct} octave${oct === 1 ? '' : 's'}`);
  if (rem) parts.push(`${rem} semitone${rem === 1 ? '' : 's'}`);
  return parts.join(' and ') || '0 semitones';
}

export function vocalRangeVerdict(score: number): Verdict {
  const r = unpackRange(score);
  if (!r) return { score: '—', tier: 'No range yet', detail: 'Sing a low note and a high note to find your range.', level: 0 };
  const type = voiceTypeFor(r.low, r.high);
  const breadth =
    r.span >= 36
      ? 'Three octaves or more is rare, even among trained singers.'
      : r.span >= 24
        ? 'Two octaves or more is a wide range — about what trained singers work with.'
        : r.span >= 17
          ? 'About an octave and a half is typical for an untrained adult voice.'
          : 'A narrow range so far. Most voices gain several notes with warm-ups and practice.';
  return {
    score: `${midiName(r.low)}–${midiName(r.high)}`,
    tier: type.name,
    detail: `${spanPhrase(r.span)} (${r.span} semitones). Your range overlaps most with the ${type.name.toLowerCase()} range, ${midiName(type.low)}–${midiName(type.high)}. ${breadth}`,
    level: Math.min(1, r.span / 36),
  };
}

// ── Rhythm ──────────────────────────────────────────────────────────────────

/** Beats with the click, of which the first `RHYTHM_COUNT_IN` are a count-in
 *  and the rest are tapped along; then the click stops for `RHYTHM_SILENT`. */
export const RHYTHM_CLICKS = 8;
export const RHYTHM_COUNT_IN = 4;
export const RHYTHM_SILENT = 8;

export const RHYTHM_BANDS = [12, 22, 35, 55, 85];
const RHYTHM_TEXT = [
  { tier: 'Human metronome', detail: 'Your taps barely strayed from the beat with nothing to follow. That is studio-drummer territory.' },
  { tier: 'Rock-solid timing', detail: 'Better than most musicians manage without a click. A band could lock onto you.' },
  { tier: 'Tight', detail: 'A dependable internal pulse. Small wobbles, but nothing a listener would notice.' },
  { tier: 'Steady', detail: 'You held the tempo with some drift. Practising with a metronome that drops out now and then sharpens this fast.' },
  { tier: 'Wandering', detail: 'The beat slipped once the click stopped — very common. Counting out loud and tapping your foot both help.' },
  { tier: 'Lost the pulse', detail: 'The silent bars were hard to hold. Try again and count “1 2 3 4” under your breath as the click fades.' },
];

export function rhythmVerdict(ms: number): Verdict {
  const m = clamp(ms, 1, 400);
  const band = RHYTHM_BANDS.findIndex((edge) => m <= edge);
  return {
    score: `${m} ms`,
    level: Math.max(0, 1 - Math.log(m) / Math.log(250)),
    ...RHYTHM_TEXT[band < 0 ? RHYTHM_BANDS.length : band],
  };
}

export interface RhythmAnalysis {
  /** Mean absolute error in the silent bars, ms — the score. */
  errorMs: number;
  /** Tempo the taps settled to in the silent bars, BPM. */
  bpm: number;
  /** % faster (+) or slower (−) than the click. */
  drift: number;
  /** Silent-bar taps that counted. */
  counted: number;
}

/** Score a rhythm test. `beats` are when each beat was due (click times,
 *  then the silent beats continuing the grid), and `taps` are tap times, all
 *  in ms on one clock. Your own taps along with the click set your offset
 *  from it, so speaker and touchscreen latency cancel out; the silent taps
 *  are judged against that offset grid, in order, so drift shows as error
 *  instead of being snapped to the nearest beat. */
export function analyseRhythm(beats: number[], taps: number[], interval: number): RhythmAnalysis | null {
  const syncBeats = beats.slice(RHYTHM_COUNT_IN, RHYTHM_CLICKS);
  const offsets: number[] = [];
  for (const b of syncBeats) {
    const near = taps.filter((t) => Math.abs(t - b) < interval / 2);
    if (near.length) offsets.push(near.reduce((x, y) => (Math.abs(y - b) < Math.abs(x - b) ? y : x)) - b);
  }
  if (offsets.length < 2) return null;
  offsets.sort((a, b) => a - b);
  const offset = offsets[Math.floor(offsets.length / 2)];

  const silent = beats.slice(RHYTHM_CLICKS, RHYTHM_CLICKS + RHYTHM_SILENT).map((b) => b + offset);
  const start = silent[0] - interval / 2;
  const after = taps.filter((t) => t >= start).slice(0, RHYTHM_SILENT);
  if (after.length < RHYTHM_SILENT - 2) return null;
  const errors = after.map((t, i) => t - silent[i]);
  const errorMs = errors.reduce((sum, e) => sum + Math.abs(e), 0) / errors.length;

  // Least-squares slope of tap time against beat number → tapped interval.
  const n = after.length;
  const meanK = (n - 1) / 2;
  const meanT = after.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  after.forEach((t, k) => {
    num += (k - meanK) * (t - meanT);
    den += (k - meanK) ** 2;
  });
  const tapped = den ? num / den : interval;
  const bpm = 60000 / tapped;
  return { errorMs, bpm, drift: (interval / tapped - 1) * 100, counted: n };
}
