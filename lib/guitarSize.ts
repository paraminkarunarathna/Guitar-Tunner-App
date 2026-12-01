/** Guitar sizes for children and smaller adults.
 *
 *  The bands follow the ranges music retailers and teachers commonly publish:
 *  height is the better guide (arm length tracks it), age is a fallback when
 *  height is unknown. Lengths are typical for a steel-string or classical
 *  guitar of that size; individual models vary by an inch or so, which the
 *  page says. Shared by the calculator and the server-rendered chart. */

export interface GuitarSize {
  id: string;
  name: string;
  /** Height range in cm, inclusive lower bound. */
  minCm: number;
  maxCm: number;
  ages: string;
  minAge: number;
  /** Typical overall length, inches. */
  lengthIn: number;
  /** Typical scale length (nut to saddle), inches. */
  scaleIn: [number, number];
  note: string;
}

export const GUITAR_SIZES: GuitarSize[] = [
  {
    id: "quarter",
    name: "1/4 size",
    minCm: 100,
    maxCm: 115,
    ages: "4–6",
    minAge: 4,
    lengthIn: 30,
    scaleIn: [17, 19],
    note: "For the youngest players. Many teachers start this age on ukulele instead — four nylon strings are gentler on small fingers.",
  },
  {
    id: "half",
    name: "1/2 size",
    minCm: 116,
    maxCm: 135,
    ages: "6–8",
    minAge: 6,
    lengthIn: 34,
    scaleIn: [20, 21],
    note: "A common first guitar for young children. Nylon strings (a classical guitar) are easiest to press down.",
  },
  {
    id: "three-quarter",
    name: "3/4 size",
    minCm: 136,
    maxCm: 150,
    ages: "8–11",
    minAge: 8,
    lengthIn: 36,
    scaleIn: [22, 23],
    note: "The most popular children's size, and a good travel guitar for adults too.",
  },
  {
    id: "seven-eighths",
    name: "7/8 size",
    minCm: 151,
    maxCm: 160,
    ages: "11–13",
    minAge: 11,
    lengthIn: 38,
    scaleIn: [23.5, 24.5],
    note: "Bridges the gap to full size. Short-scale electric guitars (about 24\") feel similar.",
  },
  {
    id: "full",
    name: "Full size",
    minCm: 161,
    maxCm: 250,
    ages: "13+ and adults",
    minAge: 13,
    lengthIn: 40,
    scaleIn: [24.75, 25.5],
    note: "Standard for teens and adults. Smaller adults may prefer a short-scale or parlour body — same playing feel, less reach.",
  },
];

export type GuitarType = "acoustic" | "classical" | "electric";

export interface SizeAdvice {
  size: GuitarSize | null;
  /** Under the smallest guitar size: suggest a ukulele. */
  tooSmall: boolean;
  basis: "height" | "age";
  typeNote: string;
}

const TYPE_NOTE: Record<GuitarType, string> = {
  acoustic:
    "Steel-string acoustics have the deepest bodies and the highest string tension. If your child struggles with the reach over the body, drop one size or choose a classical guitar.",
  classical:
    "Classical guitars use soft nylon strings that are kind to fingertips, which is why teachers often recommend them for children under 10. Their necks are wider, so don't size up.",
  electric:
    "Electric guitars have thin bodies and light strings, so most children can move to a full-size or short-scale (about 24\") electric a year or two earlier than to a full-size acoustic.",
};

/** Height wins over age when both are known. */
export function recommendSize({ heightCm, age, type }: { heightCm?: number | null; age?: number | null; type: GuitarType }): SizeAdvice {
  const typeNote = TYPE_NOTE[type];
  if (heightCm && heightCm > 0) {
    if (heightCm < GUITAR_SIZES[0].minCm) return { size: null, tooSmall: true, basis: "height", typeNote };
    // Electric guitars run small: move up one size from 7/8 onwards.
    let size = GUITAR_SIZES.find((s) => heightCm >= s.minCm && heightCm <= s.maxCm) ?? GUITAR_SIZES[GUITAR_SIZES.length - 1];
    if (type === "electric" && size.id === "seven-eighths") size = GUITAR_SIZES[GUITAR_SIZES.length - 1];
    return { size, tooSmall: false, basis: "height", typeNote };
  }
  if (age && age > 0) {
    if (age < GUITAR_SIZES[0].minAge) return { size: null, tooSmall: true, basis: "age", typeNote };
    let size = [...GUITAR_SIZES].reverse().find((s) => age >= s.minAge)!;
    if (type === "electric" && size.id === "seven-eighths") size = GUITAR_SIZES[GUITAR_SIZES.length - 1];
    return { size, tooSmall: false, basis: "age", typeNote };
  }
  return { size: null, tooSmall: false, basis: "height", typeNote };
}

export const cmToFeet = (cm: number) => {
  const totalIn = Math.round(cm / 2.54);
  return `${Math.floor(totalIn / 12)}′${totalIn % 12}″`;
};

export const feetToCm = (feet: number, inches: number) => Math.round((feet * 12 + inches) * 2.54);
