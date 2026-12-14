import { describe, expect, it } from "vitest";
import { handleApiRequest } from "../src/worker/index.ts";

interface MockStoredRow {
  [key: string]: unknown;
}

/**
 * Lightweight deterministic D1 mock exercising parameterized prepare/bind/batch/all/run/first
 * to validate Worker API routing, Zod v4.6 validation, and error handling without network.
 */
function createMockD1() {
  const cardProgress = new Map<string, MockStoredRow>();
  const customCards = new Map<string, MockStoredRow>();
  const kanaStats = new Map<string, MockStoredRow>();
  const dailyActivity = new Map<string, MockStoredRow>();

  function executeStatement(sql: string, params: unknown[]) {
    const normalized = sql.replace(/\s+/g, " ").trim();

    if (normalized.startsWith("SELECT 1")) {
      return { first: { ok: 1 }, results: [{ ok: 1 }] };
    }

    if (normalized.startsWith("INSERT INTO card_progress")) {
      const [profileId, cardId, state, stability, difficulty, reps, lapses, dueAt, lastReviewAt, updatedAt] = params;
      cardProgress.set(`${profileId}:${cardId}`, {
        card_id: cardId,
        state,
        stability,
        difficulty,
        reps,
        lapses,
        due_at: dueAt,
        last_review_at: lastReviewAt,
        updated_at: updatedAt,
      });
      return { first: null, results: [] };
    }

    if (normalized.startsWith("INSERT INTO custom_cards")) {
      const [
        profileId, cardId, deckId, jp, reading, romaji, en, esMx, bridgeType,
        esBridgeNote, enBridgeNote, pitchPattern, pitchDrop,
        exampleJp, exampleEn, exampleEsMx, createdAt, updatedAt,
      ] = params;
      customCards.set(`${profileId}:${cardId}`, {
        card_id: cardId,
        deck_id: deckId,
        jp,
        reading,
        romaji,
        en,
        es_mx: esMx,
        bridge_type: bridgeType,
        es_bridge_note: esBridgeNote,
        en_bridge_note: enBridgeNote,
        pitch_pattern: pitchPattern,
        pitch_drop: pitchDrop,
        example_jp: exampleJp,
        example_en: exampleEn,
        example_es_mx: exampleEsMx,
        created_at: createdAt,
        updated_at: updatedAt,
      });
      return { first: null, results: [] };
    }

    if (normalized.startsWith("INSERT INTO kana_stats")) {
      const [profileId, kanaId, correctCount, missCount, bestMs, updatedAt] = params;
      kanaStats.set(`${profileId}:${kanaId}`, {
        kana_id: kanaId,
        correct_count: correctCount,
        miss_count: missCount,
        best_ms: bestMs,
        updated_at: updatedAt,
      });
      return { first: null, results: [] };
    }

    if (normalized.startsWith("INSERT INTO daily_activity")) {
      const [profileId, studyDate, reviewsCount, kanaBlitzBest, sentencesBuilt, updatedAt] = params;
      dailyActivity.set(`${profileId}:${studyDate}`, {
        study_date: studyDate,
        reviews_count: reviewsCount,
        kana_blitz_best: kanaBlitzBest,
        sentences_built: sentencesBuilt,
        updated_at: updatedAt,
      });
      return { first: null, results: [] };
    }

    if (normalized.startsWith("DELETE FROM custom_cards")) {
      customCards.delete(`${params[0]}:${params[1]}`);
      return { first: null, results: [] };
    }

    if (normalized.startsWith("DELETE FROM card_progress")) {
      cardProgress.delete(`${params[0]}:${params[1]}`);
      return { first: null, results: [] };
    }

    if (normalized.includes("FROM card_progress")) {
      const prefix = `${params[0]}:`;
      const results = Array.from(cardProgress.entries())
        .filter(([k]) => k.startsWith(prefix))
        .map(([, v]) => v);
      return { first: results[0] ?? null, results };
    }

    if (normalized.includes("FROM custom_cards")) {
      const prefix = `${params[0]}:`;
      const results = Array.from(customCards.entries())
        .filter(([k]) => k.startsWith(prefix))
        .map(([, v]) => v);
      return { first: results[0] ?? null, results };
    }

    if (normalized.includes("FROM kana_stats")) {
      const prefix = `${params[0]}:`;
      const results = Array.from(kanaStats.entries())
        .filter(([k]) => k.startsWith(prefix))
        .map(([, v]) => v);
      return { first: results[0] ?? null, results };
    }

    if (normalized.includes("FROM daily_activity")) {
      const prefix = `${params[0]}:`;
      const results = Array.from(dailyActivity.entries())
        .filter(([k]) => k.startsWith(prefix))
        .map(([, v]) => v);
      return { first: results[0] ?? null, results };
    }

    return { first: null, results: [] };
  }

  const db = {
    prepare(sql: string) {
      let boundParams: unknown[] = [];
      const stmt = {
        bind(...params: unknown[]) {
          boundParams = params;
          return stmt;
        },
        async first<T>() {
          return executeStatement(sql, boundParams).first as T | null;
        },
        async all<T>() {
          return {
            success: true,
            results: executeStatement(sql, boundParams).results as T[],
          };
        },
        async run() {
          executeStatement(sql, boundParams);
          return { success: true };
        },
        _exec() {
          return executeStatement(sql, boundParams);
        },
      };
      return stmt;
    },
    async batch(statements: Array<{ _exec?: () => unknown }>) {
      return statements.map((s) => s._exec?.());
    },
  };

  return { DB: db as unknown as Env["DB"] } as Env;
}

describe("Cloudflare Worker API (/api/*)", () => {
  it("reports healthy D1 connectivity on GET /api/health", async () => {
    const env = createMockD1();
    const res = await handleApiRequest(new Request("https://kakehashi.local/api/health"), env);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; d1Ready: boolean; service: string };
    expect(body.ok).toBe(true);
    expect(body.d1Ready).toBe(true);
    expect(body.service).toBe("kakehashi-api");
  });

  it("rejects malformed profile headers and invalid Zod payloads with 400", async () => {
    const env = createMockD1();

    const badProfile = await handleApiRequest(
      new Request("https://kakehashi.local/api/state", {
        headers: { "x-kakehashi-profile": "bad profile!" },
      }),
      env
    );
    expect(badProfile.status).toBe(400);

    const badSync = await handleApiRequest(
      new Request("https://kakehashi.local/api/sync", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          "x-kakehashi-profile": "mx-tester-01",
        },
        body: JSON.stringify({
          progress: [{ cardId: "", state: "invalid-state", difficulty: 99 }],
        }),
      }),
      env
    );
    expect(badSync.status).toBe(400);
  });

  it("persists custom cards, sync batches, reads them back via GET /api/state, and deletes cards", async () => {
    const env = createMockD1();
    const headers = {
      "content-type": "application/json",
      "x-kakehashi-profile": "mx-learner-99",
    };

    const createRes = await handleApiRequest(
      new Request("https://kakehashi.local/api/cards", {
        method: "POST",
        headers,
        body: JSON.stringify({
          jp: "約束",
          reading: "やくそく",
          romaji: "yakusoku",
          en: "promise",
          esMx: "promesa",
          bridgeType: "es-phonetic",
          esBridgeNote: "Crisp pure vowels ya-ku-so-ku",
          enBridgeNote: "Used for both promises and appointments",
        }),
      }),
      env
    );
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as { ok: boolean; cardId: string };
    expect(created.cardId).toMatch(/^custom-/);

    const syncRes = await handleApiRequest(
      new Request("https://kakehashi.local/api/sync", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          progress: [
            {
              cardId: created.cardId,
              state: "review",
              stability: 4.2,
              difficulty: 4.8,
              reps: 2,
              lapses: 0,
              dueAt: 1_800_000_000_000,
              lastReviewAt: 1_797_000_000_000,
              updatedAt: 1_797_000_000_000,
            },
          ],
          kanaStats: [
            {
              kanaId: "h-a",
              correctCount: 5,
              missCount: 0,
              bestMs: 420,
              updatedAt: 1_797_000_000_000,
            },
          ],
          dailyActivity: [
            {
              studyDate: "2026-12-13",
              reviewsCount: 12,
              kanaBlitzBest: 38,
              sentencesBuilt: 3,
              updatedAt: 1_797_000_000_000,
            },
          ],
        }),
      }),
      env
    );
    expect(syncRes.status).toBe(200);

    const stateRes = await handleApiRequest(
      new Request("https://kakehashi.local/api/state", { headers }),
      env
    );
    expect(stateRes.status).toBe(200);
    const state = (await stateRes.json()) as {
      customCards: Array<{ cardId: string; esMx: string }>;
      progress: Array<{ cardId: string; reps: number }>;
      kanaStats: Array<{ kanaId: string; correctCount: number }>;
      dailyActivity: Array<{ studyDate: string; kanaBlitzBest: number }>;
    };

    expect(state.customCards).toHaveLength(1);
    expect(state.customCards[0]?.esMx).toBe("promesa");
    expect(state.progress[0]?.reps).toBe(2);
    expect(state.kanaStats[0]?.correctCount).toBe(5);
    expect(state.dailyActivity[0]?.kanaBlitzBest).toBe(38);

    const delRes = await handleApiRequest(
      new Request(`https://kakehashi.local/api/cards/${created.cardId}`, {
        method: "DELETE",
        headers,
      }),
      env
    );
    expect(delRes.status).toBe(200);

    const afterDel = (await (
      await handleApiRequest(new Request("https://kakehashi.local/api/state", { headers }), env)
    ).json()) as { customCards: unknown[] };
    expect(afterDel.customCards).toHaveLength(0);
  });
});
