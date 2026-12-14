interface MasteryRingProps {
  readonly percent: number;
  readonly label: string;
  readonly sublabel?: string;
  readonly size?: number;
}

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * devand-ui circular SVG progress ring (.sb-ring-svg / .sb-ring-bg / .sb-ring-val).
 */
export function MasteryRing({ percent, label, sublabel, size = 56 }: MasteryRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const offset = CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <div className="kh-ring-wrap" role="img" aria-label={`${label}: ${clamped}%`}>
      <div className="kh-ring-box" style={{ inlineSize: `${size}px`, blockSize: `${size}px` }}>
        <svg
          className="sb-ring-svg"
          viewBox="0 0 48 48"
          aria-hidden="true"
          style={{ inlineSize: `${size}px`, blockSize: `${size}px` }}
        >
          <circle className="sb-ring-bg" cx="24" cy="24" r={RADIUS} />
          <circle
            className="sb-ring-val"
            cx="24"
            cy="24"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE.toFixed(2)}
            strokeDashoffset={offset.toFixed(2)}
          />
        </svg>
        <span className="kh-ring-pct kh-mono" aria-hidden="true">
          {clamped}%
        </span>
      </div>
      <div className="simple-container direction-column gap-0">
        <span className="body-small weight-500">{label}</span>
        {sublabel && <span className="label-small kh-muted">{sublabel}</span>}
      </div>
    </div>
  );
}
