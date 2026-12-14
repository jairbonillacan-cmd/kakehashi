import { useEffect, useRef } from "react";

interface SuccessCheckMarkProps {
  readonly size?: number;
  readonly active?: boolean;
  readonly className?: string;
}

/**
 * transitions.dev Success Check (10-success-check):
 * Composes fade + rotate (80deg -> 0) + blur (10px -> 0) + spring Y-bob +
 * calibrated SVG path stroke-draw (measured via getTotalLength()).
 */
export function SuccessCheckMark({
  size = 44,
  active = true,
  className = "",
}: SuccessCheckMarkProps) {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    if (!path || typeof path.getTotalLength !== "function") return;
    const len = Math.ceil(path.getTotalLength()) + 1;
    path.style.setProperty("--kh-check-len", String(len));
  }, []);

  return (
    <span
      className={`kh-success-check ${className}`.trim()}
      data-state={active ? "in" : "out"}
      aria-hidden="true"
      style={{ inlineSize: `${size}px`, blockSize: `${size}px` }}
    >
      <svg viewBox="0 0 48 48" fill="none" width={size} height={size}>
        <circle
          className="kh-success-check__ring"
          cx="24"
          cy="24"
          r="21"
        />
        <path
          ref={pathRef}
          className="kh-success-check__path"
          d="M14.5 24.5L21 31L34 17.5"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
