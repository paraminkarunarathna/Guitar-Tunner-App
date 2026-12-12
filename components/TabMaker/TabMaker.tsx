"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Link2, Play, Plus, Printer, Square, Trash2, Columns, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SIX_STRING_TUNINGS } from "@/lib/tuningMidi";
import { getAudioContext, midiToFrequency, pluckFrequency } from "@/lib/synth";
import { logPractice } from "@/lib/practiceLog";
import {
  MAX_CELL,
  MAX_COLUMNS,
  STRINGS,
  barColumn,
  cleanCell,
  columnNotes,
  decodeTab,
  emptyColumn,
  encodeTab,
  newDoc,
  renderTab,
  rowLabels,
  sanitizeDoc,
  type TabDoc,
} from "@/lib/tabMaker";

const STORAGE_KEY = "gtp-tab-maker";
/** Typing a second character within this window extends the cell ("1" then
 *  "2" = 12); after it, a new keypress replaces what is there. */
const APPEND_MS = 900;

const KEYPAD = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "h", "p", "/", "\\", "b", "r", "~", "x"];

const BTN =
  "inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/60 px-3.5 py-2 text-xs font-semibold text-ink hover:border-brass/50 hover:text-brass transition-colors";

/** A small worked example so the grid is not a blank wall: a rising C major
 *  arpeggio, then an open G chord after a bar line. Clear removes it. */
function exampleDoc(): TabDoc {
  const doc = newDoc(32);
  doc.title = "My riff";
  const put = (col: number, string6First: number, v: string) => (doc.columns[col].cells[string6First] = v);
  put(0, 1, "3");
  put(1, 2, "2");
  put(2, 3, "0");
  put(3, 4, "1");
  put(4, 5, "0");
  put(5, 4, "1");
  put(6, 3, "0");
  put(7, 2, "2");
  doc.columns[8] = barColumn();
  ["3", "2", "0", "0", "0", "3"].forEach((v, i) => put(9, i, v));
  return doc;
}

export function TabMaker() {
  const [mounted, setMounted] = useState(false);
  const [doc, setDoc] = useState<TabDoc>(() => newDoc(32));
  const [cursor, setCursor] = useState({ col: 0, row: 0 }); // row 0 = top line (high string)
  const [playing, setPlaying] = useState<number | null>(null);
  const [bpm, setBpm] = useState(100);
  const [status, setStatus] = useState<string | null>(null);
  const lastKey = useRef(0);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const playTimers = useRef<number[]>([]);

  // Load: a shared link (#tab=…) first, then the saved draft, then the example.
  useEffect(() => {
    setMounted(true);
    const hash = new URLSearchParams(window.location.hash.slice(1)).get("tab");
    const shared = hash ? decodeTab(hash) : null;
    if (shared) {
      setDoc(shared);
      return;
    }
    try {
      const saved = sanitizeDoc(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
      setDoc(saved && saved.columns.length ? saved : exampleDoc());
    } catch {
      setDoc(exampleDoc());
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const id = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
      } catch {
        // Draft not saved.
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [doc, mounted]);

  useEffect(() => () => playTimers.current.forEach((t) => window.clearTimeout(t)), []);

  const labels = rowLabels(doc.tuning);
  const text = useMemo(() => renderTab(doc), [doc]);
  const flash = (msg: string) => {
    setStatus(msg);
    window.setTimeout(() => setStatus(null), 2200);
  };

  /** Row on screen (0 = top, high string) → cell index (string 6 first). */
  const cellIndex = (row: number) => STRINGS - 1 - row;

  const update = useCallback((fn: (d: TabDoc) => TabDoc) => setDoc((d) => fn({ ...d, columns: d.columns.map((c) => ({ ...c, cells: [...c.cells] })) })), []);

  const move = useCallback(
    (dc: number, dr: number) => {
      const col = Math.max(0, Math.min(cursor.col + dc, MAX_COLUMNS - 1));
      // Walking off the end grows the tab, eight columns at a time.
      if (col >= doc.columns.length) update((d) => ({ ...d, columns: [...d.columns, ...Array.from({ length: 8 }, emptyColumn)] }));
      setCursor({ col, row: Math.max(0, Math.min(STRINGS - 1, cursor.row + dr)) });
      lastKey.current = 0;
    },
    [cursor, doc.columns.length, update],
  );

  const typeChar = useCallback(
    (ch: string) => {
      const now = Date.now();
      update((d) => {
        const col = d.columns[cursor.col];
        if (!col || col.bar) return d;
        const i = cellIndex(cursor.row);
        const current = col.cells[i];
        const append = now - lastKey.current < APPEND_MS && current.length < MAX_CELL;
        col.cells[i] = cleanCell(append ? current + ch : ch) || current;
        return d;
      });
      lastKey.current = now;
    },
    [cursor, update],
  );

  const clearCell = useCallback(() => {
    update((d) => {
      const col = d.columns[cursor.col];
      if (col?.bar) d.columns[cursor.col] = emptyColumn();
      else if (col) col.cells[cellIndex(cursor.row)] = "";
      return d;
    });
    lastKey.current = 0;
  }, [cursor, update]);

  const insertColumn = (bar = false) => {
    update((d) => {
      if (d.columns.length >= MAX_COLUMNS) return d;
      d.columns.splice(cursor.col + 1, 0, bar ? barColumn() : emptyColumn());
      return d;
    });
    setCursor((c) => ({ ...c, col: c.col + 1 }));
  };

  const deleteColumn = () => {
    update((d) => {
      if (d.columns.length <= 1) return d;
      d.columns.splice(cursor.col, 1);
      return d;
    });
    setCursor((c) => ({ ...c, col: Math.max(0, Math.min(c.col, doc.columns.length - 2)) }));
  };

  const onGridKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (/^[0-9hpbr/\\~xv()]$/i.test(k)) {
      e.preventDefault();
      typeChar(k.toLowerCase());
    } else if (k === "Backspace") {
      e.preventDefault();
      update((d) => {
        const col = d.columns[cursor.col];
        if (col && !col.bar) col.cells[cellIndex(cursor.row)] = col.cells[cellIndex(cursor.row)].slice(0, -1);
        return d;
      });
    } else if (k === "Delete") {
      e.preventDefault();
      clearCell();
    } else if (k === "ArrowRight" || k === " " || (k === "Tab" && !e.shiftKey)) {
      e.preventDefault();
      move(1, 0);
    } else if (k === "ArrowLeft" || (k === "Tab" && e.shiftKey)) {
      e.preventDefault();
      move(-1, 0);
    } else if (k === "ArrowUp") {
      e.preventDefault();
      move(0, -1);
    } else if (k === "ArrowDown" || k === "Enter") {
      e.preventDefault();
      move(0, 1);
    } else if (k === "|") {
      e.preventDefault();
      insertColumn(true);
    }
  };

  // Keep the cursor column in view while typing or playing.
  useEffect(() => {
    const target = gridRef.current?.querySelector<HTMLElement>(`[data-col="${playing ?? cursor.col}"]`);
    target?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [cursor.col, playing]);

  const stop = () => {
    playTimers.current.forEach((t) => window.clearTimeout(t));
    playTimers.current = [];
    setPlaying(null);
  };

  /** Each column is an eighth note at the chosen tempo; bar lines take no time. */
  const play = () => {
    stop();
    const ctx = getAudioContext();
    const step = 30 / bpm;
    let t = ctx.currentTime + 0.1;
    const start = t;
    let lastMusic = -1;
    doc.columns.forEach((col, i) => {
      if (col.bar) return;
      const notes = columnNotes(col, doc.tuning);
      if (notes.length) lastMusic = i;
    });
    if (lastMusic < 0) {
      flash("Nothing to play yet — type some fret numbers.");
      return;
    }
    doc.columns.slice(0, lastMusic + 1).forEach((col, i) => {
      if (col.bar) return;
      const at = t;
      columnNotes(col, doc.tuning).forEach((midi, j) => pluckFrequency(ctx, midiToFrequency(midi), at + j * 0.012, 0.22, 1.4));
      playTimers.current.push(window.setTimeout(() => setPlaying(i), (at - start) * 1000 + 100));
      t += step;
    });
    playTimers.current.push(window.setTimeout(() => setPlaying(null), (t - start) * 1000 + 300));
    logPractice("tab-maker");
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      flash("Tab copied as text");
    } catch {
      flash("Couldn't copy");
    }
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(doc.title || "guitar-tab").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const shareLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#tab=${encodeTab(doc)}`;
    try {
      await navigator.clipboard.writeText(url);
      flash("Share link copied");
    } catch {
      flash("Couldn't copy the link");
    }
  };

  const clearAll = () => {
    if (!window.confirm("Clear the whole tab? This can't be undone.")) return;
    stop();
    setDoc((d) => ({ ...newDoc(32), tuning: d.tuning }));
    setCursor({ col: 0, row: 0 });
  };

  if (!mounted) return <div className="w-full max-w-5xl mx-auto px-4 sm:px-6"><div className="h-[34rem] rounded-3xl border border-line bg-surface-sunken/30" /></div>;

  return (
    <>
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 flex flex-col gap-4 print:hidden">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-4 sm:p-6 backdrop-blur-md shadow-2xl">
        {/* Title, artist, tuning, tempo */}
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto]">
          <input
            value={doc.title}
            onChange={(e) => setDoc((d) => ({ ...d, title: e.target.value.slice(0, 80) }))}
            placeholder="Title"
            aria-label="Tab title"
            className="rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm font-semibold text-ink"
          />
          <input
            value={doc.artist}
            onChange={(e) => setDoc((d) => ({ ...d, artist: e.target.value.slice(0, 80) }))}
            placeholder="Artist or your name"
            aria-label="Artist"
            className="rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm text-ink"
          />
          <select
            value={doc.tuning}
            onChange={(e) => setDoc((d) => ({ ...d, tuning: e.target.value }))}
            aria-label="Tuning"
            className="rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm text-ink"
          >
            {SIX_STRING_TUNINGS.map((t) => (
              <option key={t.key} value={t.key}>
                {t.name} ({t.notes})
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
            BPM
            <input
              type="number"
              min={40}
              max={240}
              value={bpm}
              onChange={(e) => setBpm(Math.max(40, Math.min(240, Number(e.target.value) || 100)))}
              className="w-16 rounded-xl border border-line-strong bg-surface px-2 py-2 text-sm text-ink tabular-nums"
            />
          </label>
        </div>

        {/* The grid */}
        <div
          ref={gridRef}
          tabIndex={0}
          role="grid"
          aria-label="Tab editor. Type fret numbers; arrow keys move; Space moves on; | adds a bar line."
          onKeyDown={onGridKey}
          className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface/40 p-2 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass/60"
        >
          <div className="flex w-max">
            <div className="sticky left-0 z-10 flex flex-col bg-surface pr-1">
              {labels.map((l, row) => (
                <div key={row} className="flex h-8 w-7 items-center justify-end pr-1 font-bold text-ink-muted">
                  {l}
                </div>
              ))}
            </div>
            {doc.columns.map((col, ci) => (
              <div key={ci} data-col={ci} className={cn("flex flex-col", playing === ci && "bg-in-tune/15")}>
                {Array.from({ length: STRINGS }, (_, row) => {
                  const active = cursor.col === ci && cursor.row === row;
                  const value = col.bar ? "|" : col.cells[cellIndex(row)];
                  return (
                    <button
                      key={row}
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        setCursor({ col: ci, row });
                        lastKey.current = 0;
                        gridRef.current?.focus();
                      }}
                      aria-label={`Column ${ci + 1}, string ${row + 1} (${labels[row]})${value ? `: ${value}` : ""}`}
                      className={cn(
                        "relative flex h-8 items-center justify-center border-b border-line/60 px-0.5 text-center",
                        col.bar ? "w-3 font-bold text-ink-subtle" : value.length > 2 ? "min-w-[3.25rem]" : "w-8",
                        active ? "bg-brass text-brass-contrast rounded-md" : value ? "text-ink font-bold" : "text-ink-subtle/50",
                      )}
                    >
                      {value || (col.bar ? "|" : "–")}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Keypad: for touch screens, and a reminder of the symbols */}
        <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Keypad">
          {KEYPAD.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                typeChar(k);
                gridRef.current?.focus();
              }}
              className="h-9 min-w-9 rounded-lg border border-line-strong bg-surface/60 px-2 font-mono text-sm font-bold text-ink hover:border-brass/50"
            >
              {k}
            </button>
          ))}
          <button type="button" onClick={() => { clearCell(); gridRef.current?.focus(); }} className="h-9 rounded-lg border border-line-strong px-3 text-xs font-semibold text-ink-muted hover:text-off">
            Clear
          </button>
          <button type="button" onClick={() => { move(-1, 0); gridRef.current?.focus(); }} className="h-9 rounded-lg border border-line-strong px-3 text-sm" aria-label="Previous column">←</button>
          <button type="button" onClick={() => { move(0, -1); gridRef.current?.focus(); }} className="h-9 rounded-lg border border-line-strong px-3 text-sm" aria-label="String up">↑</button>
          <button type="button" onClick={() => { move(0, 1); gridRef.current?.focus(); }} className="h-9 rounded-lg border border-line-strong px-3 text-sm" aria-label="String down">↓</button>
          <button type="button" onClick={() => { move(1, 0); gridRef.current?.focus(); }} className="h-9 rounded-lg border border-line-strong px-3 text-sm" aria-label="Next column">→</button>
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {playing === null ? (
            <button type="button" onClick={play} className="inline-flex items-center gap-1.5 rounded-full bg-brass px-4 py-2 text-xs font-bold text-brass-contrast hover:bg-brass-hover">
              <Play className="h-3.5 w-3.5" /> Play
            </button>
          ) : (
            <button type="button" onClick={stop} className="inline-flex items-center gap-1.5 rounded-full bg-off/20 px-4 py-2 text-xs font-bold text-off">
              <Square className="h-3.5 w-3.5" /> Stop
            </button>
          )}
          <button type="button" onClick={() => insertColumn(false)} className={BTN}>
            <Plus className="h-3.5 w-3.5" /> Column
          </button>
          <button type="button" onClick={() => insertColumn(true)} className={BTN}>
            <Columns className="h-3.5 w-3.5" /> Bar line
          </button>
          <button type="button" onClick={deleteColumn} className={BTN}>
            <Minus className="h-3.5 w-3.5" /> Delete column
          </button>
          <span className="mx-1 h-5 w-px bg-line" aria-hidden />
          <button type="button" onClick={copyText} className={BTN}>
            <Copy className="h-3.5 w-3.5" /> Copy text
          </button>
          <button type="button" onClick={download} className={BTN}>
            <Download className="h-3.5 w-3.5" /> .txt
          </button>
          <button type="button" onClick={() => window.print()} className={BTN}>
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
          <button type="button" onClick={shareLink} className={BTN}>
            <Link2 className="h-3.5 w-3.5" /> Share link
          </button>
          <button type="button" onClick={clearAll} className={cn(BTN, "hover:text-off hover:border-off/50")}>
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
          <span className="text-xs font-semibold text-in-tune" role="status" aria-live="polite">
            {status && (
              <span className="inline-flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> {status}
              </span>
            )}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface/40 p-4">
        <p className="eyebrow mb-2">Text tab — paste anywhere</p>
        <pre className="max-h-80 overflow-auto whitespace-pre font-mono text-xs sm:text-sm leading-snug text-ink">{text}</pre>
      </div>

    </div>
    {/* What gets printed: the text tab alone. */}
    <pre className="hidden print:block print:text-black font-mono text-sm px-4">{text}</pre>
    </>
  );
}
