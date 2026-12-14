import { useEffect, useRef, useState } from "react";
import { getMotionScale } from "devand-ui";
import { DevandIcon, type IconName } from "../DevandIcon.tsx";

interface HoldConfirmButtonProps {
  readonly label: string;
  readonly confirmedLabel?: string;
  readonly icon?: IconName;
  readonly holdDurationMs?: number;
  readonly compact?: boolean;
  readonly ariaLabel?: string;
  readonly onConfirm: () => void;
}

/**
 * devand-ui Hold-to-Confirm Destructive Button (btn.hold-confirm):
 * Linear clip-path progress fill during hold (pointer or Space/Enter),
 * 200ms ease-out snap-back on early cancel (Emil Kowalski asymmetric timing).
 */
export function HoldConfirmButton({
  label,
  confirmedLabel = "Confirmed",
  icon = "delete",
  holdDurationMs = 850,
  compact = false,
  ariaLabel,
  onConfirm,
}: HoldConfirmButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const rafRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const startAtRef = useRef<number>(0);
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const cancelHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    btnRef.current?.style.setProperty("--hold-pct", "0%");
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const beginHold = () => {
    if (confirmed || rafRef.current !== null) return;
    startAtRef.current = performance.now();
    setHolding(true);

    const scale = getMotionScale();
    // Respect reduced motion (short deliberate confirmation) and slow-motion inspector
    const effectiveDuration =
      scale === 0 ? Math.min(350, holdDurationMs) : holdDurationMs * Math.max(0.5, scale);

    const tick = (now: number) => {
      const btn = btnRef.current;
      if (!btn) {
        rafRef.current = null;
        return;
      }
      const progress = Math.min(1, (now - startAtRef.current) / effectiveDuration);
      btn.style.setProperty("--hold-pct", `${(progress * 100).toFixed(1)}%`);

      if (progress >= 1) {
        rafRef.current = null;
        setHolding(false);
        setConfirmed(true);
        onConfirm();
        resetTimerRef.current = window.setTimeout(() => {
          setConfirmed(false);
          btnRef.current?.style.setProperty("--hold-pct", "0%");
        }, 1200);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const classes = [
    "btn-hold-confirm",
    compact ? "kh-hold-compact" : "",
    holding ? "is-holding" : "",
    confirmed ? "is-confirmed" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={btnRef}
      type="button"
      className={classes}
      aria-label={ariaLabel ?? `${label} (press and hold)`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        beginHold();
      }}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          beginHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          cancelHold();
        }
      }}
      onBlur={cancelHold}
    >
      <span className="btn-hold-confirm__fill" aria-hidden="true" />
      <DevandIcon name={confirmed ? "check" : icon} size={compact ? 14 : 16} />
      <span className="btn-hold-confirm__label">{confirmed ? confirmedLabel : label}</span>
    </button>
  );
}
