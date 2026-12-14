import { useEffect, useRef } from "react";
import { setSlotText } from "devand-ui";

interface SlotHeadlineProps {
  readonly text: string;
  readonly direction?: "up" | "down";
  readonly className?: string;
  readonly lang?: string;
}

/**
 * devand-ui SlotText grapheme transition (anim.slot-text):
 * Intl.Segmenter character-by-character vertical micro-blur swap.
 */
export function SlotHeadline({
  text,
  direction = "up",
  className = "",
  lang,
}: SlotHeadlineProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    if (!mountedRef.current) {
      mountedRef.current = true;
      el.dataset.text = text;
      return;
    }
    setSlotText(el, text, direction);
  }, [text, direction]);

  return (
    <span
      ref={spanRef}
      className={`kh-slot-host ${className}`.trim()}
      data-text={text}
      {...(lang ? { lang } : {})}
    >
      {text}
    </span>
  );
}
