import { describe, expect, it } from "vitest";
import { CORE_STUDY_CARDS, STUDY_DECKS } from "../src/data/cards.ts";
import { DIALOGUE_SCENARIOS } from "../src/data/dialogues.ts";
import { ALL_KANA, HIRAGANA_LIST, KATAKANA_LIST } from "../src/data/kana.ts";
import { asDeckId } from "../src/domain/types.ts";
import { KANJI_ENTRIES } from "../src/data/kanji.ts";
import { GUIDED_LESSONS } from "../src/data/lessons.ts";
import { SENTENCE_CHALLENGES } from "../src/data/sentences.ts";
import { MESSAGES } from "../src/i18n/messages.ts";

describe("Tri-Bridge curriculum integrity contracts (ADR-0007)", () => {
  it("contains complete 46 Hiragana + 46 Katakana = 92 unique Gojuon characters", () => {
    expect(HIRAGANA_LIST).toHaveLength(46);
    expect(KATAKANA_LIST).toHaveLength(46);
    expect(ALL_KANA).toHaveLength(92);

    const ids = new Set(ALL_KANA.map((k) => k.id));
    expect(ids.size).toBe(92);

    for (const item of ALL_KANA) {
      expect(item.char.trim().length).toBeGreaterThan(0);
      expect(item.romaji.trim().length).toBeGreaterThan(0);
      expect(item.acceptedRomaji).toContain(item.romaji);
      expect(item.esAnchor.trim().length).toBeGreaterThan(10);
      expect(item.enContrast.trim().length).toBeGreaterThan(10);
      expect(item.sampleWord.jp.length).toBeGreaterThan(0);
      expect(item.sampleWord.esMx.length).toBeGreaterThan(0);
      expect(item.sampleWord.en.length).toBeGreaterThan(0);
    }
  });

  it("ensures every core flashcard has valid deck references, Tri-Bridge notes, and pitch bounds", () => {
    const deckIds = new Set(STUDY_DECKS.map((d) => d.id));
    const cardIds = new Set(CORE_STUDY_CARDS.map((c) => c.id));
    expect(cardIds.size).toBe(CORE_STUDY_CARDS.length);
    expect(CORE_STUDY_CARDS.length).toBeGreaterThanOrEqual(20);

    for (const card of CORE_STUDY_CARDS) {
      expect(deckIds.has(card.deckId)).toBe(true);
      expect(card.jp.trim().length).toBeGreaterThan(0);
      expect(card.reading.trim().length).toBeGreaterThan(0);
      expect(card.en.trim().length).toBeGreaterThan(0);
      expect(card.esMx.trim().length).toBeGreaterThan(0);
      expect(card.esBridgeNote.trim().length).toBeGreaterThan(10);
      expect(card.enBridgeNote.trim().length).toBeGreaterThan(10);
      expect(card.pitch.morae.length).toBeGreaterThan(0);
      expect(card.pitch.dropMora).toBeGreaterThanOrEqual(0);
      expect(card.pitch.dropMora).toBeLessThanOrEqual(card.pitch.morae.length);
    }
  });

  it("validates Kanji X-Ray radical decomposition and bilingual compounds", () => {
    const ids = new Set(KANJI_ENTRIES.map((k) => k.id));
    expect(ids.size).toBe(KANJI_ENTRIES.length);

    for (const entry of KANJI_ENTRIES) {
      expect(entry.char).toHaveLength(1);
      expect(entry.radicals.length).toBeGreaterThan(0);
      expect(entry.compounds.length).toBeGreaterThan(0);
      expect(entry.meaningEn.trim().length).toBeGreaterThan(0);
      expect(entry.meaningEsMx.trim().length).toBeGreaterThan(0);
      expect(entry.mnemonicEn.trim().length).toBeGreaterThan(10);
      expect(entry.mnemonicEsMx.trim().length).toBeGreaterThan(10);
    }
  });

  it("verifies every Sentence Forge solution maps cleanly to its tokens without distractor collisions", () => {
    for (const challenge of SENTENCE_CHALLENGES) {
      const tokenIds = new Set(challenge.tokens.map((t) => t.id));
      const distractorIds = new Set(challenge.distractorTokens.map((t) => t.id));

      expect(challenge.solutionIds.length).toBe(challenge.tokens.length);
      for (const id of challenge.solutionIds) {
        expect(tokenIds.has(id)).toBe(true);
        expect(distractorIds.has(id)).toBe(false);
      }
      expect(challenge.esGrammarBridge.trim().length).toBeGreaterThan(15);
    }
  });

  it("verifies Immersion dialogues include tokens, ES-MX & EN translations, and CDMX parallels", () => {
    expect(DIALOGUE_SCENARIOS.length).toBeGreaterThanOrEqual(3);
    for (const scenario of DIALOGUE_SCENARIOS) {
      expect(scenario.cdmxParallel.trim().length).toBeGreaterThan(15);
      expect(scenario.lines.length).toBeGreaterThanOrEqual(3);
      for (const line of scenario.lines) {
        expect(line.tokens.length).toBeGreaterThan(0);
        expect(line.en.trim().length).toBeGreaterThan(0);
        expect(line.esMx.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("validates Guided Lessons curriculum structure, quiz/assemble integrity, and reward cards (ADR-0009)", () => {
    expect(GUIDED_LESSONS.length).toBeGreaterThanOrEqual(6);
    const lessonIds = new Set(GUIDED_LESSONS.map((lesson) => lesson.id));
    expect(lessonIds.size).toBe(GUIDED_LESSONS.length);

    const deckIds = new Set(STUDY_DECKS.map((d) => d.id));

    for (const lesson of GUIDED_LESSONS) {
      expect(lesson.title.en.trim().length).toBeGreaterThan(0);
      expect(lesson.title.esMx.trim().length).toBeGreaterThan(0);
      expect(lesson.summary.en.trim().length).toBeGreaterThan(10);
      expect(lesson.summary.esMx.trim().length).toBeGreaterThan(10);
      expect(lesson.xpReward).toBeGreaterThan(0);
      expect(lesson.steps.length).toBeGreaterThanOrEqual(3);
      expect(deckIds.has(asDeckId(lesson.rewardCard.deckId))).toBe(true);
      expect(lesson.rewardCard.jp.trim().length).toBeGreaterThan(0);
      expect(lesson.rewardCard.en.trim().length).toBeGreaterThan(0);
      expect(lesson.rewardCard.esMx.trim().length).toBeGreaterThan(0);

      for (const step of lesson.steps) {
        if (step.kind === "concept") {
          expect(step.jp.trim().length).toBeGreaterThan(0);
          expect(step.pitch.morae.length).toBeGreaterThan(0);
          expect(step.body.en.trim().length).toBeGreaterThan(10);
          expect(step.body.esMx.trim().length).toBeGreaterThan(10);
        } else if (step.kind === "compare") {
          expect(step.left.jp.trim().length).toBeGreaterThan(0);
          expect(step.right.jp.trim().length).toBeGreaterThan(0);
          expect(step.takeaway.en.trim().length).toBeGreaterThan(10);
          expect(step.takeaway.esMx.trim().length).toBeGreaterThan(10);
        } else if (step.kind === "quiz") {
          const optionIds = new Set(step.options.map((o) => o.id));
          expect(step.options.length).toBeGreaterThanOrEqual(3);
          expect(optionIds.has(step.correctOptionId)).toBe(true);
        } else {
          const tileIds = new Set(step.tiles.map((t) => t.id));
          expect(step.solutionIds.length).toBeGreaterThanOrEqual(3);
          for (const id of step.solutionIds) {
            expect(tileIds.has(id)).toBe(true);
          }
        }
      }
    }
  });

  it("guarantees EN and ES-MX UI localization dictionaries have complete parity (ADR-0009)", () => {
    expect(Object.keys(MESSAGES["es-MX"]).sort()).toEqual(Object.keys(MESSAGES.en).sort());
    expect(MESSAGES.en.nav.lessons).toBeTruthy();
    expect(MESSAGES["es-MX"].nav.lessons).toBeTruthy();
  });
});
