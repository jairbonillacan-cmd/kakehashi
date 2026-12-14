import { describe, expect, it } from "vitest";
import {
  computeDeckSummary,
  computePitchContour,
  computeRetrievability,
  createInitialProgress,
  formatIntervalMs,
  previewIntervals,
  scheduleCard,
} from "../src/domain/fsrs.ts";
import { asCardId } from "../src/domain/types.ts";
import { CORE_STUDY_CARDS } from "../src/data/cards.ts";

describe("FSRS scheduler & pitch contour engine", () => {
  const BASE_NOW = Date.UTC(2026, 11, 13, 12, 0, 0);

  it("produces strictly monotonic intervals across Again < Hard < Good < Easy on first review", () => {
    const initial = createInitialProgress(asCardId("card-test"), BASE_NOW);
    const again = scheduleCard(initial, 1, BASE_NOW);
    const hard = scheduleCard(initial, 2, BASE_NOW);
    const good = scheduleCard(initial, 3, BASE_NOW);
    const easy = scheduleCard(initial, 4, BASE_NOW);

    expect(again.intervalMs).toBeLessThan(hard.intervalMs);
    expect(hard.intervalMs).toBeLessThan(good.intervalMs);
    expect(good.intervalMs).toBeLessThan(easy.intervalMs);

    expect(again.next.state).toBe("learning");
    expect(again.next.lapses).toBe(1);
    expect(good.next.state).toBe("review");
    expect(easy.next.stability).toBeGreaterThan(good.next.stability);
  });

  it("grows stability on consecutive Good reviews and drops stability on a lapse", () => {
    const initial = createInitialProgress(asCardId("card-grow"), BASE_NOW);
    const r1 = scheduleCard(initial, 3, BASE_NOW);
    const r2 = scheduleCard(r1.next, 3, r1.next.dueAt);
    const r3 = scheduleCard(r2.next, 4, r2.next.dueAt);

    expect(r2.next.stability).toBeGreaterThan(r1.next.stability);
    expect(r3.next.stability).toBeGreaterThan(r2.next.stability);
    expect(r3.next.difficulty).toBeGreaterThanOrEqual(1);
    expect(r3.next.difficulty).toBeLessThanOrEqual(10);

    const lapsed = scheduleCard(r3.next, 1, r3.next.dueAt);
    expect(lapsed.next.state).toBe("relearning");
    expect(lapsed.next.lapses).toBe(1);
    expect(lapsed.next.stability).toBeLessThan(r3.next.stability);
  });

  it("computes valid retrievability on the FSRS forgetting curve", () => {
    expect(computeRetrievability(0, 5)).toBe(1);
    // At t = S, R = (1 + 1/9)^-1 = 0.90
    expect(computeRetrievability(5, 5)).toBeCloseTo(0.9, 5);
    expect(computeRetrievability(50, 5)).toBeLessThan(0.5);
    expect(computeRetrievability(5, 0)).toBe(0);
  });

  it("formats intervals cleanly and previews all 4 ratings", () => {
    expect(formatIntervalMs(60_000)).toBe("1m");
    expect(formatIntervalMs(3 * 60 * 60 * 1000)).toBe("3h");
    expect(formatIntervalMs(5 * 24 * 60 * 60 * 1000)).toBe("5d");

    const previews = previewIntervals(createInitialProgress(asCardId("c1"), BASE_NOW), BASE_NOW);
    expect(previews[1]).toBe("1m");
    expect(previews[2]).toBe("10m");
    expect(previews[3].endsWith("d")).toBe(true);
    expect(previews[4].endsWith("d")).toBe(true);
  });

  it("computes accurate deck summaries", () => {
    const sampleCards = CORE_STUDY_CARDS.slice(0, 4);
    const rEasy = scheduleCard(createInitialProgress(sampleCards[0]!.id, BASE_NOW), 4, BASE_NOW);
    const summary = computeDeckSummary(
      sampleCards,
      { [sampleCards[0]!.id]: rEasy.next },
      BASE_NOW
    );

    expect(summary.total).toBe(4);
    expect(summary.masteredCount).toBe(1);
    expect(summary.dueCount).toBe(3);
    expect(summary.newCount).toBe(3);
  });

  it("computes standard Tokyo pitch accent contours for all 4 accent types", () => {
    const heiban = computePitchContour({
      pattern: "heiban",
      dropMora: 0,
      morae: ["コ", "ン", "ビ", "ニ"],
    });
    expect(heiban.levels).toEqual(["L", "H", "H", "H"]);
    expect(heiban.particleLevel).toBe("H");

    const atamadaka = computePitchContour({
      pattern: "atamadaka",
      dropMora: 1,
      morae: ["パ", "ン"],
    });
    expect(atamadaka.levels).toEqual(["H", "L"]);
    expect(atamadaka.particleLevel).toBe("L");

    const nakadaka = computePitchContour({
      pattern: "nakadaka",
      dropMora: 2,
      morae: ["た", "べ", "る"],
    });
    expect(nakadaka.levels).toEqual(["L", "H", "L"]);
    expect(nakadaka.particleLevel).toBe("L");

    const odaka = computePitchContour({
      pattern: "odaka",
      dropMora: 2,
      morae: ["は", "し"],
    });
    expect(odaka.levels).toEqual(["L", "H"]);
    expect(odaka.particleLevel).toBe("L");
  });
});
