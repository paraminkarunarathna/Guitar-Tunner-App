"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { INSTRUMENTS, getInstrument, transposeText } from "@/lib/music/transposingInstruments";

const STORAGE_KEY = "gtp-transposer";
const SELECT = "w-full rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-sm font-semibold text-ink";
const NOTES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

/** Notes or chords from one instrument's part to another's — concert pitch
 *  to trumpet, alto sax to piano, horn to clarinet. */
export function InstrumentTransposer() {
  const [from, setFrom] = useState("concert");
  const [to, setTo] = useState("trumpet");
  const [text, setText] = useState("C F G7 Am Dm7 Bb");
  const [pref, setPref] = useState<"auto" | "flats" | "sharps">("auto");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
      if (s?.from && INSTRUMENTS.some((i) => i.id === s.from)) setFrom(s.from);
      if (s?.to && INSTRUMENTS.some((i) => i.id === s.to)) setTo(s.to);
      if (typeof s?.text === "string") setText(s.text.slice(0, 500));
    } catch {
      // Defaults.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ from, to, text }));
    } catch {
      // Not remembered.
    }
  }, [from, to, text]);

  const out = useMemo(() => transposeText(text, from, to, pref), [text, from, to, pref]);
  const grid = useMemo(() => transposeText(NOTES.join(" "), from, to, pref === "auto" ? "flats" : pref), [from, to, pref]);
  const result = out.map((t) => t.result ?? t.source).join(" ");
  const a = getInstrument(from);
  const b = getInstrument(to);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Blocked.
    }
  };

  const options = (
    <>
      {(["Other", "Brass", "Woodwind", "Strings"] as const).map((family) => (
        <optgroup key={family} label={family === "Other" ? "Reference" : family}>
          {INSTRUMENTS.filter((i) => i.family === family).map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-4">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-5 sm:p-8 backdrop-blur-md shadow-2xl">
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            From (what is written now)
            <select value={from} onChange={(e) => setFrom(e.target.value)} className={SELECT}>
              {options}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            aria-label="Swap instruments"
            className="mx-auto rounded-full border border-line-strong p-2.5 text-ink hover:border-brass/50 hover:text-brass"
          >
            <ArrowRightLeft className="h-4 w-4" />
          </button>
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            To (the part you need)
            <select value={to} onChange={(e) => setTo(e.target.value)} className={SELECT}>
              {options}
            </select>
          </label>
        </div>

        <label className="mt-5 flex flex-col gap-1 text-xs font-semibold text-ink-muted">
          Notes or chords, separated by spaces
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 500))}
            rows={2}
            className="rounded-xl border border-line-strong bg-surface px-3 py-2.5 font-mono text-base text-ink"
            placeholder="C F G7 Am  or  Bb Eb F"
          />
        </label>

        <div className="mt-4 rounded-2xl border border-brass/40 bg-brass/5 p-4" role="status" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="eyebrow">For {b.name}</p>
            <div className="flex items-center gap-2">
              {(["auto", "flats", "sharps"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPref(p)}
                  aria-pressed={pref === p}
                  className={cn("rounded-full px-2.5 py-1 text-2xs font-bold uppercase tracking-wider", pref === p ? "bg-brass text-brass-contrast" : "text-ink-muted hover:text-ink")}
                >
                  {p === "auto" ? "Auto" : p === "flats" ? "♭ flats" : "♯ sharps"}
                </button>
              ))}
              <button type="button" onClick={copy} className="inline-flex items-center gap-1 rounded-full border border-line-strong px-2.5 py-1 text-2xs font-bold text-ink hover:text-brass">
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} Copy
              </button>
            </div>
          </div>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-2xl font-bold">
            {out.map((t, i) => (
              <span key={i} className={t.result ? "text-ink" : "text-ink-subtle line-through"} title={t.result ? `${t.source} → ${t.result}` : "Not a note or chord"}>
                {t.result ?? t.source}
              </span>
            ))}
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            {a.name} sounds {a.sounds}; {b.name} sounds {b.sounds}. Octaves aside, notes move by{" "}
            {((b.semitones - a.semitones) % 12 + 12) % 12} semitones up.
          </p>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-center text-sm">
            <tbody>
              <tr>
                <th className="pr-2 text-left text-xs font-semibold text-ink-muted">{a.key === "C" && a.id === "concert" ? "Concert" : a.name.split(" ")[0]}</th>
                {grid.map((g) => (
                  <td key={g.source} className="py-1 font-mono text-ink-muted">
                    {g.source.replace("b", "♭")}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="pr-2 text-left text-xs font-semibold text-brass">{b.id === "concert" ? "Concert" : b.name.split(" ")[0]}</th>
                {grid.map((g) => (
                  <td key={g.source} className="py-1 font-mono font-bold text-ink">
                    {g.result}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
