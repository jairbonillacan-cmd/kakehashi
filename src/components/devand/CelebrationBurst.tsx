interface CelebrationBurstProps {
  /** Incrementing key replays the radial spark burst on milestone events */
  readonly burstKey: number;
}

const SPARK_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as const;

/**
 * Composite-only celebratory spark burst (transform + opacity).
 * Used exclusively for rare/earned milestones (Lesson complete, Sentence solved,
 * Deck cleared, 5x/10x Blitz streak). Skipped under prefers-reduced-motion.
 */
export function CelebrationBurst({ burstKey }: CelebrationBurstProps) {
  if (burstKey <= 0) return null;

  return (
    <span key={burstKey} className="kh-burst" aria-hidden="true">
      {SPARK_ANGLES.map((angle, idx) => (
        <span
          key={angle}
          className="kh-burst__ray"
          data-tone={idx % 3}
          style={{
            transform: `rotate(${angle}deg)`,
          }}
        >
          <span className="kh-burst__dot" />
        </span>
      ))}
    </span>
  );
}
