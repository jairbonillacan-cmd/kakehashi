export type IconName =
  | "home"
  | "layers"
  | "bolt"
  | "widgets"
  | "code"
  | "chat_bubble"
  | "palette"
  | "search"
  | "add"
  | "close"
  | "check"
  | "check_circle"
  | "refresh"
  | "volume"
  | "bridge"
  | "tune"
  | "info"
  | "warning"
  | "delete"
  | "play_arrow"
  | "arrow_back"
  | "chevron_right"
  | "keyboard_command_key"
  | "dark_mode"
  | "view_sidebar"
  | "content_copy"
  | "expand_more"
  | "bottom_sheets"
  | "settings"
  | "animation"
  | "help"
  | "restart_alt"
  | "auto_awesome"
  | "more_horiz"
  | "school"
  | "translate";

interface DevandIconProps {
  readonly name: IconName;
  readonly size?: number;
  readonly filled?: boolean;
  readonly className?: string;
}

/**
 * Crisp 0ms offline-safe SVG icons matching devand-ui's .sb-icon stroke (1.85)
 * and .sb-fill active/hover transition system (no CDN icon font CLS).
 */
export function DevandIcon({ name, size = 18, filled = false, className = "" }: DevandIconProps) {
  const classes = ["sb-icon", filled ? "filled" : "", className].filter(Boolean).join(" ");

  return (
    <svg
      className={classes}
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ inlineSize: `${size}px`, blockSize: `${size}px`, minInlineSize: `${size}px` }}
    >
      {renderPaths(name)}
    </svg>
  );
}

function renderPaths(name: IconName) {
  switch (name) {
    case "home":
      return (
        <path
          className="sb-fill"
          d="M4 10.5L12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H14v-5.5h-4v5.5H5.5A1.5 1.5 0 0 1 4 19v-8.5z"
        />
      );
    case "layers":
      return (
        <>
          <path className="sb-fill" d="M12 3.5l8.5 4.8L12 13 3.5 8.3 12 3.5z" />
          <path d="M3.5 12.5L12 17.3l8.5-4.8M3.5 16.5L12 21l8.5-4.5" />
        </>
      );
    case "bolt":
      return <path className="sb-fill" d="M13 3L5.5 13H12l-1 8L18.5 11H12l1-8z" />;
    case "widgets":
      return (
        <>
          <rect className="sb-fill" x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect className="sb-fill" x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect className="sb-fill" x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <path className="sb-fill" d="M16.75 3.5l3.25 3.25-3.25 3.25-3.25-3.25z" />
        </>
      );
    case "code":
      return <path d="M8.5 8L4 12l4.5 4M15.5 8L20 12l-4.5 4M13.5 6.5l-3 11" />;
    case "chat_bubble":
      return (
        <path
          className="sb-fill"
          d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 17 17H9l-4.5 3.5v-14z"
        />
      );
    case "palette":
      return (
        <>
          <path
            className="sb-fill"
            d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.3-.3-.4-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4.1-4-7.3-9-7.3z"
          />
          <circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none" />
          <circle cx="10.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="8" r="1" fill="currentColor" stroke="none" />
        </>
      );
    case "search":
      return (
        <>
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </>
      );
    case "add":
      return <path d="M12 5v14M5 12h14" />;
    case "close":
      return <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />;
    case "check":
      return <path d="M5 12.5l4.5 4.5L19 7.5" />;
    case "check_circle":
      return (
        <>
          <circle className="sb-fill" cx="12" cy="12" r="9" />
          <path d="M8.5 12.5l2.5 2.5 4.8-5" />
        </>
      );
    case "refresh":
      return (
        <>
          <path d="M18.5 12a6.5 6.5 0 1 1-1.9-4.6L19 10" />
          <path d="M19 5.5V10h-4.5" />
        </>
      );
    case "volume":
      return (
        <>
          <path className="sb-fill" d="M4.5 9.5h3.5l4.5-4v13l-4.5-4H4.5z" />
          <path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
        </>
      );
    case "bridge":
      return (
        <>
          <path d="M3 16.5h18" />
          <path d="M5 16.5V11a7 7 0 0 1 14 0v5.5" />
          <path d="M9 16.5v-4.8M15 16.5v-4.8" />
        </>
      );
    case "tune":
      return (
        <>
          <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
          <circle className="sb-fill" cx="16" cy="7" r="2" />
          <circle className="sb-fill" cx="10" cy="17" r="2" />
        </>
      );
    case "info":
      return (
        <>
          <circle className="sb-fill" cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </>
      );
    case "warning":
      return (
        <>
          <path className="sb-fill" d="M12 4L3.2 19h17.6L12 4z" />
          <path d="M12 10v4M12 16.8h.01" />
        </>
      );
    case "delete":
      return (
        <>
          <path d="M5 7h14M9.5 7V4.5h5V7" />
          <path className="sb-fill" d="M7 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h5a1.5 1.5 0 0 0 1.5-1.5L17 7" />
        </>
      );
    case "play_arrow":
      return <path className="sb-fill" d="M7.5 5.5L18.5 12l-11 6.5V5.5z" />;
    case "arrow_back":
      return <path d="M19 12H5.5M11.5 6L5.5 12l6 6" />;
    case "chevron_right":
      return <path d="M9 6.5L14.5 12 9 17.5" />;
    case "keyboard_command_key":
      return <path d="M7 9a2 2 0 1 1 2-2v10a2 2 0 1 1-2-2h10a2 2 0 1 1-2 2V7a2 2 0 1 1 2 2H7z" />;
    case "dark_mode":
      return <path className="sb-fill" d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />;
    case "view_sidebar":
      return (
        <>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
          <path d="M9.5 4.5v15" />
        </>
      );
    case "content_copy":
      return (
        <>
          <rect className="sb-fill" x="9" y="8" width="10" height="12" rx="2" />
          <path d="M6 16H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v1" />
        </>
      );
    case "expand_more":
      return <path d="M6.5 9.5L12 15l5.5-5.5" />;
    case "bottom_sheets":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path className="sb-fill" d="M4 13h16v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4z" />
          <path d="M10 16h4" />
        </>
      );
    case "settings":
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <path
            className="sb-fill"
            d="M19.4 13.5a7.6 7.6 0 0 0 .05-3l1.75-1.36a.5.5 0 0 0 .12-.64l-1.66-2.88a.5.5 0 0 0-.6-.22l-2.06.83a7.4 7.4 0 0 0-2.6-1.5L14.1 2.5a.5.5 0 0 0-.5-.42h-3.2a.5.5 0 0 0-.5.42l-.3 2.23a7.4 7.4 0 0 0-2.6 1.5l-2.06-.83a.5.5 0 0 0-.6.22L2.68 8.5a.5.5 0 0 0 .12.64L4.55 10.5a7.6 7.6 0 0 0 0 3L2.8 14.86a.5.5 0 0 0-.12.64l1.66 2.88a.5.5 0 0 0 .6.22l2.06-.83a7.4 7.4 0 0 0 2.6 1.5l.3 2.23a.5.5 0 0 0 .5.42h3.2a.5.5 0 0 0 .5-.42l.3-2.23a7.4 7.4 0 0 0 2.6-1.5l2.06.83a.5.5 0 0 0 .6-.22l1.66-2.88a.5.5 0 0 0-.12-.64L19.4 13.5z"
          />
        </>
      );
    case "animation":
      return (
        <>
          <circle cx="7" cy="17" r="2.2" />
          <circle cx="11.5" cy="12.5" r="3" />
          <circle className="sb-fill" cx="16.5" cy="7.5" r="4" />
        </>
      );
    case "help":
      return (
        <>
          <circle className="sb-fill" cx="12" cy="12" r="9" />
          <path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.1-2.5 3.6M12 17h.01" />
        </>
      );
    case "restart_alt":
      return (
        <>
          <path d="M12 5a7 7 0 1 1-6.1 3.6" />
          <path d="M12 2.5V6h3.5" />
        </>
      );
    case "auto_awesome":
      return (
        <>
          <path className="sb-fill" d="M10 3l1.7 4.3L16 9l-4.3 1.7L10 15l-1.7-4.3L4 9l4.3-1.7L10 3z" />
          <path d="M18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9L18 14z" />
        </>
      );
    case "more_horiz":
      return (
        <>
          <circle cx="6.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="17.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      );
    case "school":
      return (
        <>
          <path className="sb-fill" d="M12 4L2.5 9 12 14l9.5-5L12 4z" />
          <path d="M6 11v5.2c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8V11" />
          <path d="M21 9.5v5.5" />
        </>
      );
    case "translate":
      return (
        <>
          <path d="M4 6h10M9 4v2m3 0c-.8 3.2-2.8 6-6.5 8M6.5 9c1.2 1.8 3 3.4 5.2 4.5" />
          <path d="M13.5 19.5l3.5-9 3.5 9M14.7 16.8h4.6" />
        </>
      );
  }
}
