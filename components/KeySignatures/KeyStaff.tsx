import { accidentalPositions } from "@/lib/keySignatures";

const GAP = 10;
const TOP = 34;

/** A staff with a clef and a key signature. No hooks, so it renders on the
 *  server for the chart and in the client for the quiz. */
export function KeyStaff({ count, clef, label, className }: { count: number; clef: "treble" | "bass"; label: string; className?: string }) {
  const width = 70 + Math.abs(count) * 13 + 24;
  const bottomY = TOP + GAP * 4;
  const y = (p: number) => bottomY - (p * GAP) / 2;
  const glyph = clef === "treble" ? "𝄞" : "𝄢";
  const positions = accidentalPositions(count, clef);
  return (
    <svg viewBox={`0 0 ${width} ${TOP * 2 + GAP * 4}`} className={className} role="img" aria-label={label}>
      {[0, 2, 4, 6, 8].map((p) => (
        <line key={p} x1={4} x2={width - 4} y1={y(p)} y2={y(p)} stroke="currentColor" strokeWidth={1} opacity={0.75} />
      ))}
      <text
        x={8}
        y={clef === "treble" ? y(2) + 14 : y(6) + 9}
        fontSize={clef === "treble" ? 54 : 38}
        fill="currentColor"
        style={{ fontFamily: "'Noto Music','Bravura','Segoe UI Symbol','Apple Symbols','Symbola',serif" }}
      >
        {glyph}
      </text>
      {positions.map((p, i) => (
        <text key={i} x={58 + i * 13} y={y(p) + (count > 0 ? 6 : 4)} fontSize={count > 0 ? 19 : 21} fontWeight={700} fill="currentColor">
          {count > 0 ? "♯" : "♭"}
        </text>
      ))}
    </svg>
  );
}
