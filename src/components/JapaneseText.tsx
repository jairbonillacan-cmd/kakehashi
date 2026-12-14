import { computePitchContour } from "../domain/fsrs.ts";
import type { PitchAccent, RubySegment, UiLocale } from "../domain/types.ts";

interface JapaneseRubyTextProps {
  readonly segments: readonly RubySegment[];
  readonly showFurigana: boolean;
  readonly className?: string;
}

/**
 * Renders Japanese text with WCAG 3.1.2 `lang="ja"` and semantic `<ruby><rt>` furigana.
 */
export function JapaneseRubyText({
  segments,
  showFurigana,
  className,
}: JapaneseRubyTextProps) {
  return (
    <span lang="ja" className={className}>
      {segments.map((seg, index) =>
        seg.ruby && showFurigana ? (
          <ruby key={`${seg.base}-${index}`}>
            {seg.base}
            <rp>(</rp>
            <rt>{seg.ruby}</rt>
            <rp>)</rp>
          </ruby>
        ) : (
          <span key={`${seg.base}-${index}`}>{seg.base}</span>
        )
      )}
    </span>
  );
}

interface PitchAccentRailProps {
  readonly pitch: PitchAccent;
  readonly locale?: UiLocale;
}

const PATTERN_LABELS_EN: Record<PitchAccent["pattern"], string> = {
  heiban: "Heiban · flat",
  atamadaka: "Atamadaka · drop after 1st",
  nakadaka: "Nakadaka · mid drop",
  odaka: "Odaka · drops on particle",
};

const PATTERN_LABELS_ES: Record<PitchAccent["pattern"], string> = {
  heiban: "Heiban · plano",
  atamadaka: "Atamadaka · cae tras la 1ª",
  nakadaka: "Nakadaka · caída media",
  odaka: "Odaka · cae en partícula",
};

/**
 * Signature Kakehashi Pitch-Accent Contour Rail (SVG).
 * Draws the Tokyo standard high/low mora pitch contour with calibrated
 * stroke-dashoffset animation and staggered mora dot settle.
 */
export function PitchAccentRail({ pitch, locale = "en" }: PitchAccentRailProps) {
  const contour = computePitchContour(pitch);
  const stepX = 30;
  const padX = 16;
  const highY = 10;
  const lowY = 26;
  const totalSlots = pitch.morae.length + 1;
  const svgWidth = Math.max(90, padX * 2 + (totalSlots - 1) * stepX);
  const svgHeight = 52;

  const points: Array<{ x: number; y: number; isParticle: boolean; label: string }> = [
    ...contour.levels.map((level, i) => ({
      x: padX + i * stepX,
      y: level === "H" ? highY : lowY,
      isParticle: false,
      label: pitch.morae[i] ?? "",
    })),
    {
      x: padX + pitch.morae.length * stepX,
      y: contour.particleLevel === "H" ? highY : lowY,
      isParticle: true,
      label: "が",
    },
  ];

  // Exact polyline length for calibrated SVG stroke-draw (zero guessing)
  let pathLength = 1;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]!;
    const curr = points[i]!;
    pathLength += Math.hypot(curr.x - prev.x, curr.y - prev.y);
  }
  const roundedLen = Math.ceil(pathLength) + 2;
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
  const pitchKey = `${pitch.pattern}-${pitch.dropMora}-${pitch.morae.join("")}`;
  const labels = locale === "es-MX" ? PATTERN_LABELS_ES : PATTERN_LABELS_EN;

  return (
    <div key={pitchKey} className="kh-pitch-rail">
      <svg
        className="kh-pitch-svg"
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        role="img"
        aria-label={`Tokyo pitch accent: ${labels[pitch.pattern]}, pattern ${contour.levels.join("-")}`}
      >
        <polyline
          className="kh-pitch-line kh-pitch-line--draw"
          points={polylinePoints}
          style={{ "--kh-pitch-len": roundedLen } as Record<string, number>}
        />
        {points.map((pt, idx) => (
          <g key={`${pt.label}-${idx}`}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={pt.isParticle ? 3.5 : 4}
              className={
                pt.isParticle
                  ? "kh-pitch-dot--particle kh-pitch-dot--anim"
                  : "kh-pitch-dot kh-pitch-dot--anim"
              }
              style={{ "--kh-dot-i": idx } as Record<string, number>}
            />
            <text
              x={pt.x}
              y={46}
              className="kh-pitch-mora"
              opacity={pt.isParticle ? 0.5 : 1}
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
      <span className="kh-pitch-caption">
        {labels[pitch.pattern]} ({contour.levels.join("·")})
      </span>
    </div>
  );
}
