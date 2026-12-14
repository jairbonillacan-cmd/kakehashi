import { useEffect, useRef, useState } from "react";
import { getMotionScale } from "devand-ui";
import { DevandIcon } from "../DevandIcon.tsx";

interface CopySwapButtonProps {
  readonly textToCopy: string;
  readonly idleLabel?: string;
  readonly copiedLabel?: string;
  readonly iconOnly?: boolean;
  readonly ariaLabel?: string;
  readonly onCopied?: (text: string) => void;
}

/**
 * devand-ui Icon-Swap Copy Button (btn.icon-swap):
 * Micro-blur (2px) + scale(0.6) swap between copy icon and confirmation check.
 */
export function CopySwapButton({
  textToCopy,
  idleLabel = "Copy",
  copiedLabel = "Copied",
  iconOnly = false,
  ariaLabel,
  onCopied,
}: CopySwapButtonProps) {
  const [swapping, setSwapping] = useState(false);
  const [copied, setCopied] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  const handleClick = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(textToCopy).catch(() => {});
    }

    clearTimers();
    const scale = getMotionScale();
    const swapMs = Math.round(120 * scale);
    const holdMs = Math.round(1350 * Math.max(1, scale || 1));

    if (swapMs === 0) {
      setCopied(true);
      onCopied?.(textToCopy);
      const t = window.setTimeout(() => setCopied(false), holdMs);
      timersRef.current.push(t);
      return;
    }

    setSwapping(true);
    const t1 = window.setTimeout(() => {
      setCopied(true);
      setSwapping(false);
      onCopied?.(textToCopy);

      const t2 = window.setTimeout(() => {
        setSwapping(true);
        const t3 = window.setTimeout(() => {
          setCopied(false);
          setSwapping(false);
        }, swapMs);
        timersRef.current.push(t3);
      }, holdMs);
      timersRef.current.push(t2);
    }, swapMs);
    timersRef.current.push(t1);
  };

  const classes = [
    "style-7",
    iconOnly ? "for-icon small" : "slim",
    "rounded",
    "btn-icon-swap",
    "anim-ripple",
    swapping ? "is-swapping" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={classes}
      aria-label={ariaLabel ?? (copied ? `${copiedLabel}: ${textToCopy}` : `${idleLabel} ${textToCopy}`)}
      onClick={handleClick}
    >
      <DevandIcon
        name={copied ? "check" : "content_copy"}
        size={iconOnly ? 14 : 15}
        className="swap-icon"
      />
      {!iconOnly && <span className="swap-label">{copied ? copiedLabel : idleLabel}</span>}
    </button>
  );
}
