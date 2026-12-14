import type { ReactNode } from "react";
import { DevandIcon, type IconName } from "../DevandIcon.tsx";

interface PrettyAccordionProps {
  readonly title: string;
  readonly icon?: IconName;
  readonly groupName?: string;
  readonly defaultOpen?: boolean;
  readonly badge?: ReactNode;
  readonly children: ReactNode;
}

/**
 * devand-ui PrettyDetails native CSS accordion (comp.pretty-details):
 * Uses ::details-content + interpolate-size: allow-keywords + contain: layout
 * for zero-jitter smooth height interpolation.
 */
export function PrettyAccordion({
  title,
  icon,
  groupName,
  defaultOpen = false,
  badge,
  children,
}: PrettyAccordionProps) {
  return (
    <details
      className="pretty-details"
      {...(groupName ? { name: groupName } : {})}
      {...(defaultOpen ? { open: true } : {})}
    >
      <summary>
        {icon && <DevandIcon name={icon} size={17} />}
        <span>{title}</span>
        {badge}
        <span className="pretty-details__chevron" aria-hidden="true">
          <DevandIcon name="expand_more" size={16} />
        </span>
      </summary>
      <div className="pretty-details__panel">{children}</div>
    </details>
  );
}
