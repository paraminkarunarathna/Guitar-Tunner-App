/** One-minute chord changes: switch between two chords for 60 seconds and
 *  count the changes. The count per pair is the score, and its history is
 *  the progress chart. Stored on the device under `gtp-chord-changes`. */

export const CHANGE_SECONDS = 60;

/** Open chords offered, in the order beginners usually learn them. ASCII
 *  names, as in the chord library. */
export const CHANGE_CHORDS = ["E", "Em", "A", "Am", "D", "Dm", "G", "C", "E7", "A7", "D7", "G7", "C7", "B7", "F", "Cmaj7", "Fmaj7", "Asus2", "Dsus2", "Asus4", "Dsus4"];

/** Classic beginner pairs, easiest first. */
export const STARTER_PAIRS: [string, string][] = [
  ["A", "D"],
  ["A", "E"],
  ["D", "E"],
  ["Em", "G"],
  ["G", "C"],
  ["C", "Am"],
  ["G", "D"],
  ["C", "F"],
  ["Am", "Dm"],
  ["E", "Am"],
];

export interface PairRecord {
  best: number;
  /** Most recent first, at most 30. */
  history: { on: string; count: number }[];
}

export type ChangesData = Record<string, PairRecord>;

const STORAGE_KEY = "gtp-chord-changes";
export const CHANGES_STORAGE_KEY = STORAGE_KEY;

/** Order-free key: A↔D and D↔A are the same drill. */
export const pairKey = (a: string, b: string) => [a, b].sort().join("|");

export function parsePair(raw: string | null | undefined): [string, string] | null {
  if (!raw) return null;
  const parts = raw.split(/[~|]/);
  if (parts.length !== 2 || parts[0] === parts[1]) return null;
  if (!parts.every((p) => CHANGE_CHORDS.includes(p))) return null;
  return [parts[0], parts[1]];
}

export const sanitizeCount = (n: unknown) => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(200, Math.max(0, v)) : 0;
};

export function sanitizeChanges(value: unknown): ChangesData {
  const out: ChangesData = {};
  if (!value || typeof value !== "object") return out;
  for (const [key, rec] of Object.entries(value as Record<string, Partial<PairRecord>>)) {
    const pair = parsePair(key);
    if (!pair || !rec) continue;
    const history = Array.isArray(rec.history)
      ? rec.history
          .filter((h) => h && typeof h.on === "string")
          .map((h) => ({ on: h.on, count: sanitizeCount(h.count) }))
          .slice(0, 30)
      : [];
    out[pairKey(...pair)] = { best: Math.max(sanitizeCount(rec.best), ...history.map((h) => h.count), 0), history };
  }
  return out;
}

export function loadChanges(): ChangesData {
  try {
    return sanitizeChanges(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    return {};
  }
}

export function saveChange(a: string, b: string, count: number, on: string): { record: PairRecord; newBest: boolean } {
  const all = loadChanges();
  const key = pairKey(a, b);
  const prev = all[key] ?? { best: 0, history: [] };
  const c = sanitizeCount(count);
  const record = { best: Math.max(prev.best, c), history: [{ on, count: c }, ...prev.history].slice(0, 30) };
  all[key] = record;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Not saved; the result still shows.
  }
  return { record, newBest: c > prev.best };
}

/** Backup merge: best of both, histories combined by date, newest first. */
export function mergeChanges(a: ChangesData, b: ChangesData): ChangesData {
  const out: ChangesData = { ...a };
  for (const [key, rec] of Object.entries(b)) {
    const mine = out[key];
    if (!mine) {
      out[key] = rec;
      continue;
    }
    const seen = new Set(mine.history.map((h) => `${h.on}:${h.count}`));
    const history = [...mine.history, ...rec.history.filter((h) => !seen.has(`${h.on}:${h.count}`))]
      .sort((x, y) => y.on.localeCompare(x.on))
      .slice(0, 30);
    out[key] = { best: Math.max(mine.best, rec.best), history };
  }
  return out;
}

/** Best changes on any pair — for achievements. */
export const bestAnyPair = (data: ChangesData) => Math.max(0, ...Object.values(data).map((r) => r.best));

/** A rough verdict, from common teaching targets: 30 a minute is a
 *  usable change for slow songs, 60 (one per second) keeps up with most. */
export function changesVerdict(count: number) {
  if (count >= 60) return "Song-ready — you can change on every beat at 60 BPM.";
  if (count >= 45) return "Smooth. Most strumming songs will feel comfortable.";
  if (count >= 30) return "Usable for slow songs. Keep drilling and it will get automatic.";
  if (count >= 15) return "Getting there. A daily minute on this pair builds up fast.";
  return "A start. Look at the next shape before you lift your fingers.";
}
