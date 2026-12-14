import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { initTooltipsAndToggletips, positionPopoverFallback } from "devand-ui";
import { DevandIcon, type IconName } from "../DevandIcon.tsx";

const POPOVER_HINT = { popover: "hint" } as Record<string, string>;
const POPOVER_AUTO = { popover: "auto" } as Record<string, string>;

interface TooltipHintButtonProps {
  readonly tip: string;
  readonly className?: string;
  readonly ariaLabel?: string;
  readonly onClick?: (el: HTMLButtonElement) => void;
  readonly children: ReactNode;
}

/**
 * devand-ui Tooltip Button (comp.tooltip-hint):
 * Uses popover="hint" + interestfor + anchored auto-flip arrow
 * with consecutive warm-up timing and automatic cleanup().
 */
export function TooltipHintButton({
  tip,
  className = "style-7 slim rounded",
  ariaLabel,
  onClick,
  children,
}: TooltipHintButtonProps) {
  const reactId = useId();
  const tipId = `kh-tip-${reactId.replace(/:/g, "")}`;
  const hostRef = useRef<HTMLSpanElement>(null);

  const tipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const cleanup = initTooltipsAndToggletips(host);
    return () => {
      cleanup();
    };
  }, []);

  const interestAttrs = { interestfor: tipId } as Record<string, string>;

  return (
    <span ref={hostRef} className="kh-tip-host">
      <button
        type="button"
        className={className}
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        {...interestAttrs}
        onClick={(e) => {
          const tipEl = tipRef.current as (HTMLDivElement & { hidePopover?: () => void }) | null;
          try {
            tipEl?.hidePopover?.();
          } catch {
            // Ignore if popover already closed
          }
          onClick?.(e.currentTarget);
        }}
      >
        {children}
      </button>
      <div ref={tipRef} id={tipId} role="tooltip" className="sb-tooltip" {...POPOVER_HINT}>
        <div className="sb-tooltip__inner">{tip}</div>
      </div>
    </span>
  );
}

interface ToggletipButtonProps {
  readonly label: string;
  readonly icon?: IconName;
  readonly title: string;
  readonly children: ReactNode;
}

/**
 * devand-ui Interactive Toggletip (comp.tooltip-hint rich variant):
 * Click/keyboard popover="auto" disclosure anchored to an info icon button.
 */
export function ToggletipButton({
  label,
  icon = "help",
  title,
  children,
}: ToggletipButtonProps) {
  const reactId = useId();
  const popId = `kh-toggletip-${reactId.replace(/:/g, "")}`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const pop = popRef.current;
    const trigger = triggerRef.current;
    if (!pop || !trigger) return;

    const onToggle = (event: Event) => {
      const next = (event as ToggleEvent).newState === "open";
      setOpen(next);
      if (next) {
        positionPopoverFallback(trigger, pop);
      }
    };

    pop.addEventListener("toggle", onToggle);
    return () => {
      pop.removeEventListener("toggle", onToggle);
    };
  }, []);

  const cmdAttrs = {
    commandfor: popId,
    command: "toggle-popover",
  } as Record<string, string>;

  return (
    <span className="kh-tip-host">
      <button
        ref={triggerRef}
        type="button"
        className="style-7 for-icon small rounded clear"
        aria-label={label}
        aria-expanded={open}
        aria-controls={popId}
        {...cmdAttrs}
      >
        <DevandIcon name={icon} size={15} />
      </button>
      <div ref={popRef} id={popId} className="sb-toggletip" {...POPOVER_AUTO}>
        <div className="sb-toggletip__inner simple-container direction-column gap-6">
          <strong className="label-large">{title}</strong>
          <div className="body-small kh-muted">{children}</div>
        </div>
      </div>
    </span>
  );
}
