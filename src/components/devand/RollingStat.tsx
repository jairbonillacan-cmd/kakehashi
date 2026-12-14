import { useEffect, useRef } from "react";
import { setRollingNumber } from "devand-ui";

interface RollingStatProps {
  readonly value: number;
  readonly className?: string;
}

/**
 * devand-ui RollingNumber odometer counter (anim.rolling-number):
 * Fixed-width tabular digit columns with zero layout shift (0 CLS).
 */
export function RollingStat({ value, className = "" }: RollingStatProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    if (!mountedRef.current) {
      mountedRef.current = true;
      el.dataset.value = String(value);
      return;
    }
    setRollingNumber(el, value);
  }, [value]);

  return (
    <span
      ref={spanRef}
      className={`rolling-number ${className}`.trim()}
      data-value={value}
    >
      {value}
    </span>
  );
}
