"use client";

import { useEffect, useState } from "react";
import { Baby, Ruler } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Segmented } from "@/components/Segmented";
import { GUITAR_SIZES, cmToFeet, feetToCm, recommendSize, type GuitarType } from "@/lib/guitarSize";

type Unit = "cm" | "ft";
type Mode = "height" | "age";

const INPUT =
  "w-full rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-lg font-bold text-ink tabular-nums focus:border-brass focus:outline-none";

export function GuitarSizeCalculator() {
  const [mode, setMode] = useState<Mode>("height");
  const [unit, setUnit] = useState<Unit>("cm");
  const [cm, setCm] = useState("140");
  const [feet, setFeet] = useState("4");
  const [inches, setInches] = useState("7");
  const [age, setAge] = useState("9");
  const [type, setType] = useState<GuitarType>("acoustic");

  // Feet/inches default from the cm value the first time imperial is picked.
  useEffect(() => {
    if (unit !== "ft") return;
    const n = Number(cm);
    if (n > 0) {
      const total = Math.round(n / 2.54);
      setFeet(String(Math.floor(total / 12)));
      setInches(String(total % 12));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit]);

  const heightCm = mode === "height" ? (unit === "cm" ? Number(cm) : feetToCm(Number(feet) || 0, Number(inches) || 0)) : null;
  const advice = recommendSize({ heightCm: heightCm && heightCm > 50 ? heightCm : null, age: mode === "age" ? Number(age) : null, type });
  const size = advice.size;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 flex flex-col gap-5">
      <div className="rounded-3xl border border-line bg-surface-sunken/30 p-5 sm:p-8 backdrop-blur-md shadow-2xl">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="eyebrow mb-2">Size by</p>
            <Segmented items={[{ value: "height", label: "Height (best)" }, { value: "age", label: "Age" }]} value={mode} onChange={setMode} label="Size by" />
          </div>
          <div>
            <p className="eyebrow mb-2">Guitar type</p>
            <Segmented
              items={[
                { value: "acoustic", label: "Acoustic" },
                { value: "classical", label: "Classical" },
                { value: "electric", label: "Electric" },
              ]}
              value={type}
              onChange={setType}
              label="Guitar type"
            />
          </div>
        </div>

        <div className="mt-5">
          {mode === "height" ? (
            <div className="flex flex-wrap items-end gap-3">
              {unit === "cm" ? (
                <label className="flex w-36 flex-col gap-1 text-xs font-semibold text-ink-muted">
                  Player&apos;s height (cm)
                  <input type="number" inputMode="numeric" min={80} max={220} value={cm} onChange={(e) => setCm(e.target.value)} className={INPUT} />
                </label>
              ) : (
                <>
                  <label className="flex w-24 flex-col gap-1 text-xs font-semibold text-ink-muted">
                    Feet
                    <input type="number" inputMode="numeric" min={2} max={7} value={feet} onChange={(e) => setFeet(e.target.value)} className={INPUT} />
                  </label>
                  <label className="flex w-24 flex-col gap-1 text-xs font-semibold text-ink-muted">
                    Inches
                    <input type="number" inputMode="numeric" min={0} max={11} value={inches} onChange={(e) => setInches(e.target.value)} className={INPUT} />
                  </label>
                </>
              )}
              <Segmented items={[{ value: "cm", label: "cm" }, { value: "ft", label: "ft / in" }]} value={unit} onChange={setUnit} label="Units" />
            </div>
          ) : (
            <label className="flex w-36 flex-col gap-1 text-xs font-semibold text-ink-muted">
              Player&apos;s age
              <input type="number" inputMode="numeric" min={2} max={99} value={age} onChange={(e) => setAge(e.target.value)} className={INPUT} />
            </label>
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-brass/40 bg-brass/5 p-5 text-center" role="status" aria-live="polite">
          {advice.tooSmall ? (
            <>
              <Baby className="mx-auto h-8 w-8 text-brass" />
              <p className="mt-2 text-2xl font-bold text-ink">Try a ukulele first</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
                Even a 1/4-size guitar is a stretch at this size. A soprano ukulele — four soft nylon strings — teaches the same
                chord skills and moves straight across to guitar later. Tune it with the{" "}
                <Link href="/ukulele-tuner" className="text-brass font-semibold">ukulele tuner</Link>.
              </p>
            </>
          ) : size ? (
            <>
              <Ruler className="mx-auto h-8 w-8 text-brass" />
              <p className="eyebrow mt-2">Recommended size</p>
              <p className="text-4xl sm:text-5xl font-bold text-ink">{size.name}</p>
              <p className="mt-2 text-sm text-ink-muted">
                About {size.lengthIn}&quot; long · scale {size.scaleIn[0]}–{size.scaleIn[1]}&quot; · typical for ages {size.ages}
              </p>
              <p className="mx-auto mt-3 max-w-lg text-sm text-ink">{size.note}</p>
              <p className="mx-auto mt-2 max-w-lg text-xs text-ink-muted">{advice.typeNote}</p>
              {advice.basis === "age" && (
                <p className="mt-2 text-xs text-ink-subtle">Based on age. Height gives a better fit — switch to Height if you can measure.</p>
              )}
            </>
          ) : (
            <p className="text-ink-muted">Enter a height or age to see the right size.</p>
          )}
        </div>

        {/* The scale, with the recommended size highlighted */}
        <ol className="mt-5 grid grid-cols-5 gap-1.5" aria-label="Guitar sizes">
          {GUITAR_SIZES.map((s) => (
            <li
              key={s.id}
              className={cn(
                "rounded-xl border px-1 py-2 text-center",
                size?.id === s.id ? "border-brass bg-brass text-brass-contrast" : "border-line bg-surface/40 text-ink-muted",
              )}
            >
              <p className="text-xs sm:text-sm font-bold">{s.name.replace(" size", "")}</p>
              <p className="text-2xs opacity-80">{cmToFeet(s.minCm)}+</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
