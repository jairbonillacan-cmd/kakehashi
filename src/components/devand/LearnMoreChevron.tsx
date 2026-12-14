interface LearnMoreChevronProps {
  readonly size?: number;
}

/**
 * transitions.dev Learn-More Hover Chevron (24-learn-more-hover):
 * Shifts right 2px while spreading its two arms ±8deg on fine-pointer hover.
 */
export function LearnMoreChevron({ size = 16 }: LearnMoreChevronProps) {
  return (
    <span className="kh-learn-chevron" aria-hidden="true">
      <svg viewBox="0 0 16 16" width={size} height={size} fill="none">
        <path
          className="kh-learn-arm kh-learn-arm--top"
          d="M6 4L10 8"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          className="kh-learn-arm kh-learn-arm--bot"
          d="M10 8L6 12"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
