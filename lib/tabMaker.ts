/** Guitar tab maker: the data model, the plain-text renderer and the share
 *  link format. Pure, so the editor, the preview and tests share it.
 *
 *  A tab is a list of columns. A column is either a bar line or six cells,
 *  string 6 (lowest) first — the same order as the MIDI tunings — and the
 *  renderer flips it so the high E is the top line, as tab is written. */

import { SIX_STRING_TUNINGS, getMidiTuning } from "@/lib/tuningMidi";

export interface TabColumn {
  bar?: boolean;
  /** Six cells, string 6 first. "" is an empty cell. */
  cells: string[];
}

export interface TabDoc {
  title: string;
  artist: string;
  tuning: string;
  columns: TabColumn[];
}

export const STRINGS = 6;
export const MAX_CELL = 6;
export const MAX_COLUMNS = 400;

/** Fret numbers and the usual tab symbols: h p / \ b r ~ x ( ) and v (vibrato). */
const CELL_CHARS = /^[0-9hpbr/\\~x()v]*$/;

export const emptyColumn = (): TabColumn => ({ cells: Array(STRINGS).fill("") });
export const barColumn = (): TabColumn => ({ bar: true, cells: Array(STRINGS).fill("") });

export function cleanCell(value: string): string {
  const v = value.toLowerCase().replace(/\s/g, "").slice(0, MAX_CELL);
  return CELL_CHARS.test(v) ? v : "";
}

export function newDoc(columns = 32): TabDoc {
  return { title: "", artist: "", tuning: "standard", columns: Array.from({ length: columns }, emptyColumn) };
}

/** String names for the row labels, top line (string 1) first. Octave
 *  numbers dropped; the two E strings become "e" (high) and "E" (low). */
export function rowLabels(tuningKey: string): string[] {
  const tuning = getMidiTuning(tuningKey);
  const names = tuning.notes.split(" ");
  const labels = names.map((n, i) => (i === names.length - 1 && /^E/.test(n) && /^E/.test(names[0]) ? n.toLowerCase() : n));
  return labels.reverse();
}

/** The tab as plain text, wrapped into systems of at most `width` characters
 *  per line so it pastes cleanly into forums, emails and chat. */
export function renderTab(doc: TabDoc, width = 72): string {
  const labels = rowLabels(doc.tuning);
  const labelWidth = Math.max(...labels.map((l) => l.length));
  // Trim trailing empty columns: they are editing space, not music.
  let last = doc.columns.length - 1;
  while (last >= 0 && !doc.columns[last].bar && doc.columns[last].cells.every((c) => !c)) last--;
  const columns = doc.columns.slice(0, last + 1);

  const chunks: string[][] = [];
  let line: string[] = Array(STRINGS).fill("");
  const flush = () => {
    if (line[0].length) chunks.push(line);
    line = Array(STRINGS).fill("");
  };
  for (const col of columns) {
    const w = Math.max(1, ...col.cells.map((c) => c.length));
    const pieces = Array.from({ length: STRINGS }, (_, row) => {
      if (col.bar) return "|";
      const cell = col.cells[STRINGS - 1 - row];
      return cell.padEnd(w, "-") + "-";
    });
    if (line[0].length + pieces[0].length > width - labelWidth - 3) flush();
    line = line.map((l, i) => l + pieces[i]);
  }
  flush();

  const header = [doc.title.trim(), doc.artist.trim() ? `by ${doc.artist.trim()}` : "", `Tuning: ${getMidiTuning(doc.tuning).name} (${getMidiTuning(doc.tuning).notes})`]
    .filter(Boolean)
    .join("\n");
  const body = chunks
    .map((chunk) => chunk.map((l, i) => `${labels[i].padEnd(labelWidth)}|-${l}|`).join("\n"))
    .join("\n\n");
  return `${header}\n\n${body || labels.map((l) => `${l.padEnd(labelWidth)}|--------|`).join("\n")}\n`;
}

/** The fret a cell starts with, for playback ("12h14" → 12). */
export function cellFret(cell: string): number | null {
  const m = /^(\d{1,2})/.exec(cell);
  if (!m) return null;
  const fret = Number(m[1]);
  return fret <= 24 ? fret : null;
}

/** MIDI notes sounding in a column, given a tuning. */
export function columnNotes(col: TabColumn, tuningKey: string): number[] {
  if (col.bar) return [];
  const midi = getMidiTuning(tuningKey).midi;
  return col.cells.flatMap((cell, i) => {
    const fret = cellFret(cell);
    return fret === null ? [] : [midi[i] + fret];
  });
}

// ── Share links ─────────────────────────────────────────────────────────────
// Compact text: tuning~title~artist~columns, columns joined by ",", a column's
// cells by "." (string 6 first), a bar line as "|". Then base64url, in the
// URL fragment so nothing is sent to the server.

const toB64 = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64 = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};
const esc = (s: string) => s.replace(/~/g, "-").slice(0, 80);

export function encodeTab(doc: TabDoc): string {
  let last = doc.columns.length - 1;
  while (last >= 0 && !doc.columns[last].bar && doc.columns[last].cells.every((c) => !c)) last--;
  const cols = doc.columns
    .slice(0, last + 1)
    .map((c) => (c.bar ? "|" : c.cells.join(".")))
    .join(",");
  return toB64([doc.tuning, esc(doc.title), esc(doc.artist), cols].join("~"));
}

export function decodeTab(code: string): TabDoc | null {
  try {
    const [tuning, title, artist, cols] = fromB64(code).split("~");
    if (!SIX_STRING_TUNINGS.some((t) => t.key === tuning)) return null;
    const columns = (cols ? cols.split(",") : [])
      .slice(0, MAX_COLUMNS)
      .map((c) => (c === "|" ? barColumn() : { cells: Array.from({ length: STRINGS }, (_, i) => cleanCell(c.split(".")[i] ?? "")) }));
    // Leave room to keep writing after a shared tab.
    while (columns.length < 32) columns.push(emptyColumn());
    return { tuning, title: title ?? "", artist: artist ?? "", columns: [...columns, ...Array.from({ length: 8 }, emptyColumn)].slice(0, MAX_COLUMNS) };
  } catch {
    return null;
  }
}

export function sanitizeDoc(value: unknown): TabDoc | null {
  const d = value as Partial<TabDoc> | null;
  if (!d || !Array.isArray(d.columns)) return null;
  return {
    title: typeof d.title === "string" ? d.title.slice(0, 80) : "",
    artist: typeof d.artist === "string" ? d.artist.slice(0, 80) : "",
    tuning: SIX_STRING_TUNINGS.some((t) => t.key === d.tuning) ? (d.tuning as string) : "standard",
    columns: d.columns.slice(0, MAX_COLUMNS).map((c) =>
      c && (c as TabColumn).bar
        ? barColumn()
        : { cells: Array.from({ length: STRINGS }, (_, i) => cleanCell(String((c as TabColumn)?.cells?.[i] ?? ""))) },
    ),
  };
}
