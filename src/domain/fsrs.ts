import type {
  CardId,
  FsrsCardProgress,
  FsrsRating,
  FsrsState,
  PitchAccent,
  StudyCard,
} from "./types.ts";

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Deterministic FSRS-4.5-inspired scheduling parameters (ADR-0004).
 * Target retention defaults to 90% (R = 0.90).
 */
const INITIAL_STABILITY: Record<FsrsRating, number> = {
  1: 0.25, // Again -> 6h baseline stability, immediate 1m relearn step
  2: 0.9,  // Hard -> ~22h
  3: 2.4,  // Good -> ~2.4 days
  4: 5.5,  // Easy -> ~5.5 days
};

const INITIAL_DIFFICULTY: Record<FsrsRating, number> = {
  1: 7.4,
  2: 6.2,
  3: 4.9,
  4: 3.4,
};

const TARGET_RETENTION = 0.9;
const MAX_INTERVAL_DAYS = 365;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function createInitialProgress(cardId: CardId, nowMs: number): FsrsCardProgress {
  return {
    cardId,
    state: "new",
    stability: 0,
    difficulty: 5,
    reps: 0,
    lapses: 0,
    dueAt: nowMs,
    lastReviewAt: null,
    updatedAt: nowMs,
  };
}

/**
 * FSRS forgetting curve: R(t, S) = (1 + t / (9 * S))^-1
 */
export function computeRetrievability(elapsedDays: number, stabilityDays: number): number {
  if (stabilityDays <= 0) return 0;
  if (elapsedDays <= 0) return 1;
  return 1 / (1 + elapsedDays / (9 * stabilityDays));
}

/**
 * Next interval in days for desired retention R:
 * I(R, S) = 9 * S * (1 / R - 1). For R = 0.90, 9 * (1/0.9 - 1) = 1.0 * S.
 */
function intervalDaysFromStability(stabilityDays: number, targetRetention = TARGET_RETENTION): number {
  const rawDays = 9 * stabilityDays * (1 / targetRetention - 1);
  return clamp(rawDays, 0.5, MAX_INTERVAL_DAYS);
}

export interface ScheduleOutcome {
  readonly next: FsrsCardProgress;
  readonly intervalMs: number;
  readonly intervalLabel: string;
}

export function formatIntervalMs(ms: number): string {
  if (ms < 60 * MINUTE_MS) {
    const mins = Math.max(1, Math.round(ms / MINUTE_MS));
    return `${mins}m`;
  }
  const hours = ms / (60 * MINUTE_MS);
  if (hours < 24) {
    return `${Math.round(hours)}h`;
  }
  const days = ms / DAY_MS;
  if (days < 14) {
    const rounded = days < 2 ? Math.round(days * 10) / 10 : Math.round(days);
    return `${rounded}d`;
  }
  if (days < 60) {
    const weeks = Math.round((days / 7) * 10) / 10;
    return `${weeks}w`;
  }
  const months = Math.round((days / 30) * 10) / 10;
  return `${months}mo`;
}

export function scheduleCard(
  current: FsrsCardProgress,
  rating: FsrsRating,
  nowMs: number
): ScheduleOutcome {
  const isFirstReview = current.state === "new" || current.reps === 0;

  let nextState: FsrsState;
  let nextStability: number;
  let nextDifficulty: number;
  let nextLapses = current.lapses;
  let intervalMs: number;

  if (isFirstReview) {
    nextDifficulty = INITIAL_DIFFICULTY[rating];
    nextStability = INITIAL_STABILITY[rating];

    if (rating === 1) {
      nextState = "learning";
      nextLapses += 1;
      intervalMs = 1 * MINUTE_MS;
    } else if (rating === 2) {
      nextState = "learning";
      intervalMs = 10 * MINUTE_MS;
    } else if (rating === 3) {
      nextState = "review";
      intervalMs = Math.round(intervalDaysFromStability(nextStability) * DAY_MS);
    } else {
      nextState = "review";
      intervalMs = Math.round(intervalDaysFromStability(nextStability) * DAY_MS);
    }
  } else {
    const elapsedDays =
      current.lastReviewAt !== null ? Math.max(0, (nowMs - current.lastReviewAt) / DAY_MS) : 0;
    const retrievability = computeRetrievability(elapsedDays, Math.max(0.2, current.stability));

    // Mean-reversion difficulty update
    const difficultyDelta = rating === 1 ? 1.15 : rating === 2 ? 0.45 : rating === 3 ? -0.15 : -0.75;
    const rawDifficulty = current.difficulty + difficultyDelta;
    nextDifficulty = clamp(roundTo2(rawDifficulty * 0.92 + 5 * 0.08), 1, 10);

    if (rating === 1) {
      nextState = "relearning";
      nextLapses += 1;
      nextStability = roundTo2(clamp(current.stability * 0.32, 0.25, 14));
      intervalMs = 2 * MINUTE_MS;
    } else {
      nextState = "review";
      const difficultyFactor = Math.max(1.05, 11 - nextDifficulty);
      const retrievabilityBonus = Math.exp(1.05 * (1 - retrievability)) - 1;
      const ratingMultiplier = rating === 2 ? 0.78 : rating === 3 ? 1.0 : 1.38;
      const stabilityGrowth =
        1 +
        0.18 *
          difficultyFactor *
          Math.pow(Math.max(0.5, current.stability), -0.18) *
          (0.65 + retrievabilityBonus) *
          ratingMultiplier;

      nextStability = roundTo2(
        clamp(Math.max(0.5, current.stability) * Math.max(1.12, stabilityGrowth), 0.5, MAX_INTERVAL_DAYS)
      );

      if (rating === 2 && current.state !== "review") {
        intervalMs = 15 * MINUTE_MS;
      } else {
        intervalMs = Math.round(intervalDaysFromStability(nextStability) * DAY_MS);
      }
    }
  }

  const next: FsrsCardProgress = {
    cardId: current.cardId,
    state: nextState,
    stability: nextStability,
    difficulty: nextDifficulty,
    reps: current.reps + 1,
    lapses: nextLapses,
    dueAt: nowMs + intervalMs,
    lastReviewAt: nowMs,
    updatedAt: nowMs,
  };

  return {
    next,
    intervalMs,
    intervalLabel: formatIntervalMs(intervalMs),
  };
}

export function previewIntervals(
  current: FsrsCardProgress,
  nowMs: number
): Record<FsrsRating, string> {
  return {
    1: scheduleCard(current, 1, nowMs).intervalLabel,
    2: scheduleCard(current, 2, nowMs).intervalLabel,
    3: scheduleCard(current, 3, nowMs).intervalLabel,
    4: scheduleCard(current, 4, nowMs).intervalLabel,
  };
}

export function isCardDue(progress: FsrsCardProgress | undefined, nowMs: number): boolean {
  if (!progress) return true;
  return progress.dueAt <= nowMs;
}

export interface DeckStats {
  readonly total: number;
  readonly dueCount: number;
  readonly masteredCount: number;
  readonly learningCount: number;
  readonly newCount: number;
  readonly averageRetention: number;
}

export function computeDeckSummary(
  cards: readonly StudyCard[],
  progressByCard: Readonly<Record<string, FsrsCardProgress>>,
  nowMs: number
): DeckStats {
  let dueCount = 0;
  let masteredCount = 0;
  let learningCount = 0;
  let newCount = 0;
  let retentionSum = 0;
  let reviewedCount = 0;

  for (const card of cards) {
    const progress = progressByCard[card.id];
    if (!progress || progress.state === "new") {
      newCount += 1;
      dueCount += 1;
      continue;
    }

    if (progress.dueAt <= nowMs) {
      dueCount += 1;
    }
    if (progress.state === "review" && progress.stability >= 5) {
      masteredCount += 1;
    } else {
      learningCount += 1;
    }

    if (progress.lastReviewAt !== null && progress.stability > 0) {
      const elapsed = Math.max(0, (nowMs - progress.lastReviewAt) / DAY_MS);
      retentionSum += computeRetrievability(elapsed, progress.stability);
      reviewedCount += 1;
    }
  }

  return {
    total: cards.length,
    dueCount,
    masteredCount,
    learningCount,
    newCount,
    averageRetention: reviewedCount > 0 ? Math.round((retentionSum / reviewedCount) * 100) : 100,
  };
}

export interface PitchContourResult {
  readonly levels: readonly ("H" | "L")[];
  readonly particleLevel: "H" | "L";
  readonly dropAfterIndex: number | null;
}

/**
 * Standard Tokyo Japanese pitch accent rules:
 * - Mora 1 and Mora 2 ALWAYS differ in pitch.
 * - dropMora === 0 (Heiban): L-H-H-H... and following particle stays H.
 * - dropMora === 1 (Atamadaka): H-L-L-L... and following particle is L.
 * - 1 < dropMora < N (Nakadaka): L-H...H(at dropMora)-L... and particle is L.
 * - dropMora === N (Odaka): L-H...H and following particle drops to L.
 */
export function computePitchContour(pitch: PitchAccent): PitchContourResult {
  const n = pitch.morae.length;
  if (n === 0) {
    return { levels: [], particleLevel: "H", dropAfterIndex: null };
  }

  const levels: ("H" | "L")[] = [];
  if (pitch.dropMora === 1) {
    for (let i = 0; i < n; i += 1) {
      levels.push(i === 0 ? "H" : "L");
    }
    return { levels, particleLevel: "L", dropAfterIndex: 0 };
  }

  if (pitch.dropMora === 0) {
    for (let i = 0; i < n; i += 1) {
      levels.push(i === 0 ? "L" : "H");
    }
    return { levels, particleLevel: "H", dropAfterIndex: null };
  }

  const dropIdx = clamp(pitch.dropMora, 1, n) - 1;
  for (let i = 0; i < n; i += 1) {
    if (i === 0) {
      levels.push("L");
    } else if (i <= dropIdx) {
      levels.push("H");
    } else {
      levels.push("L");
    }
  }

  return {
    levels,
    particleLevel: "L",
    dropAfterIndex: dropIdx,
  };
}
