import { useEffect, useId, useRef, useState } from "react";
import { positionPopoverFallback } from "devand-ui";
import { DevandIcon, type IconName } from "../DevandIcon.tsx";

export interface SplitActionOption {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly icon?: IconName;
  readonly onSelect: () => void;
}

interface SplitActionButtonProps {
  readonly primaryLabel: string;
  readonly primaryIcon?: IconName;
  readonly menuAriaLabel: string;
  readonly options: readonly SplitActionOption[];
  readonly onPrimaryClick: () => void;
}

const POPOVER_AUTO = { popover: "auto" } as Record<string, string>;
const FOCUSGROUP_MENU = { focusgroup: "menu wrap" } as Record<string, string>;

/**
 * devand-ui Split Button (btn.split):
 * Primary pill action + anchored top-layer popover menu using
 * commandfor="...", CSS Anchor Positioning, and focusgroup keyboard navigation.
 */
export function SplitActionButton({
  primaryLabel,
  primaryIcon,
  menuAriaLabel,
  options,
  onPrimaryClick,
}: SplitActionButtonProps) {
  const reactId = useId();
  const menuId = `kh-split-${reactId.replace(/:/g, "")}`;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const menu = menuRef.current;
    const toggle = toggleRef.current;
    if (!menu || !toggle) return;

    const onToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent;
      const open = toggleEvent.newState === "open";
      setIsOpen(open);
      if (open) {
        positionPopoverFallback(toggle, menu, { align: "end" });
      }
    };

    menu.addEventListener("toggle", onToggle);
    return () => {
      menu.removeEventListener("toggle", onToggle);
    };
  }, []);

  const commandAttrs = {
    commandfor: menuId,
    command: "toggle-popover",
  } as Record<string, string>;

  const handleSelectOption = (option: SplitActionOption) => {
    const menu = menuRef.current as (HTMLDivElement & { hidePopover?: () => void }) | null;
    try {
      menu?.hidePopover?.();
    } catch {
      // Ignore in non-popover environments
    }
    setIsOpen(false);
    option.onSelect();
  };

  return (
    <div className="btn-split variant-bright">
      <button
        type="button"
        className="btn-split__main anim-ripple"
        onClick={onPrimaryClick}
      >
        {primaryIcon && <DevandIcon name={primaryIcon} size={16} />}
        <span>{primaryLabel}</span>
      </button>
      <button
        ref={toggleRef}
        type="button"
        className="btn-split__toggle"
        aria-label={menuAriaLabel}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        {...commandAttrs}
      >
        <DevandIcon
          name="expand_more"
          size={16}
          className={isOpen ? "kh-caret-open" : "kh-caret"}
        />
      </button>

      <div
        ref={menuRef}
        id={menuId}
        className="btn-split__menu"
        role="menu"
        aria-label={menuAriaLabel}
        {...POPOVER_AUTO}
      >
        <div {...FOCUSGROUP_MENU}>
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="menuitem"
              className="btn-split__option"
              onClick={() => handleSelectOption(opt)}
            >
              {opt.icon && <DevandIcon name={opt.icon} size={15} />}
              <span className="flex-1">{opt.label}</span>
              {opt.hint && <span className="label-small kh-mono kh-muted">{opt.hint}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
