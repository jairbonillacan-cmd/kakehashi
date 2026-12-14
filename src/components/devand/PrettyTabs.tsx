import { useEffect, useRef, type ReactNode } from "react";
import { initPrettyTabs } from "devand-ui";
import { DevandIcon, type IconName } from "../DevandIcon.tsx";

export interface PrettyTabOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly icon?: IconName;
  readonly badge?: ReactNode;
}

interface PrettyTabsProps<T extends string> {
  readonly options: readonly PrettyTabOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly ariaLabel: string;
  readonly orientation?: "horizontal" | "vertical";
  readonly size?: "sm" | "md" | "lg";
  readonly variant?: "default" | "plain";
  readonly className?: string;
}

/**
 * devand-ui PrettyTabs wrapper (comp.pretty-tabs):
 * Native CSS Anchor Positioning sliding indicator (--active-tab) with
 * ResizeObserver translate3d fallback and full arrow-key navigation.
 */
export function PrettyTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  orientation = "horizontal",
  size = "md",
  variant = "default",
  className = "",
}: PrettyTabsProps<T>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const optionKey = options.map((o) => o.value).join("|");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cleanup = initPrettyTabs(root, {
      onChange: (nextVal) => {
        onChangeRef.current(nextVal as T);
      },
    });
    return () => {
      cleanup();
    };
  }, [optionKey]);

  // Keep non-CSS-anchor fallback indicator synchronized on external state changes
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const usesCssAnchor =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("anchor-scope: --active-tab") &&
      CSS.supports("position-anchor: --active-tab");
    if (usesCssAnchor) return;

    const indicator = root.querySelector<HTMLElement>(".pretty-tabs__indicator");
    const activeTab = root.querySelector<HTMLElement>(
      `.pretty-tabs__tab[data-value="${CSS.escape ? CSS.escape(value) : value}"]`
    );
    if (!indicator || !activeTab) return;
    indicator.style.width = `${activeTab.offsetWidth}px`;
    indicator.style.height = `${activeTab.offsetHeight}px`;
    indicator.style.transform = `translate3d(${activeTab.offsetLeft}px, ${activeTab.offsetTop}px, 0)`;
  }, [value, optionKey]);

  const classes = [
    "pretty-tabs",
    orientation === "vertical" ? "orientation-vertical" : "orientation-horizontal",
    size === "sm" ? "size-sm" : size === "lg" ? "size-lg" : "",
    variant === "plain" ? "variant-plain" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={rootRef}
      className={classes}
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation={orientation}
    >
      <span className="pretty-tabs__indicator" aria-hidden="true" />
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            data-value={opt.value}
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            className={`pretty-tabs__tab ${isActive ? "active" : ""}`}
          >
            {opt.icon && <DevandIcon name={opt.icon} size={size === "sm" ? 15 : 17} filled={isActive} />}
            <span>{opt.label}</span>
            {opt.badge}
          </button>
        );
      })}
    </div>
  );
}
