import {
  CustomCardInputSchema,
  ProfileIdHeaderSchema,
  SyncBatchPayloadSchema,
} from "../shared/schemas.ts";

interface CardProgressRow {
  card_id: string;
  state: string;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  due_at: number;
  last_review_at: number | null;
  updated_at: number;
}

interface CustomCardRow {
  card_id: string;
  deck_id: string;
  jp: string;
  reading: string;
  romaji: string;
  en: string;
  es_mx: string;
  bridge_type: string;
  es_bridge_note: string;
  en_bridge_note: string;
  pitch_pattern: string;
  pitch_drop: number;
  example_jp: string;
  example_en: string;
  example_es_mx: string;
  created_at: number;
  updated_at: number;
}

interface KanaStatRow {
  kana_id: string;
  correct_count: number;
  miss_count: number;
  best_ms: number | null;
  updated_at: number;
}

interface DailyActivityRow {
  study_date: string;
  reviews_count: number;
  kana_blitz_best: number;
  sentences_built: number;
  updated_at: number;
}

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
} as const;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

function resolveProfileId(request: Request): string | null {
  const raw = request.headers.get("x-kakehashi-profile") ?? "local-learner";
  const parsed = ProfileIdHeaderSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS card_progress (
    profile_id TEXT NOT NULL,
    card_id TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('new', 'learning', 'review', 'relearning')),
    stability REAL NOT NULL DEFAULT 0,
    difficulty REAL NOT NULL DEFAULT 5,
    reps INTEGER NOT NULL DEFAULT 0,
    lapses INTEGER NOT NULL DEFAULT 0,
    due_at INTEGER NOT NULL,
    last_review_at INTEGER,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (profile_id, card_id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_card_progress_due ON card_progress (profile_id, due_at)`,
  `CREATE TABLE IF NOT EXISTS custom_cards (
    profile_id TEXT NOT NULL,
    card_id TEXT NOT NULL,
    deck_id TEXT NOT NULL,
    jp TEXT NOT NULL,
    reading TEXT NOT NULL,
    romaji TEXT NOT NULL,
    en TEXT NOT NULL,
    es_mx TEXT NOT NULL,
    bridge_type TEXT NOT NULL,
    es_bridge_note TEXT NOT NULL,
    en_bridge_note TEXT NOT NULL,
    pitch_pattern TEXT NOT NULL,
    pitch_drop INTEGER NOT NULL DEFAULT 0,
    example_jp TEXT NOT NULL DEFAULT '',
    example_en TEXT NOT NULL DEFAULT '',
    example_es_mx TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (profile_id, card_id)
  )`,
  `CREATE TABLE IF NOT EXISTS kana_stats (
    profile_id TEXT NOT NULL,
    kana_id TEXT NOT NULL,
    correct_count INTEGER NOT NULL DEFAULT 0,
    miss_count INTEGER NOT NULL DEFAULT 0,
    best_ms INTEGER,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (profile_id, kana_id)
  )`,
  `CREATE TABLE IF NOT EXISTS daily_activity (
    profile_id TEXT NOT NULL,
    study_date TEXT NOT NULL,
    reviews_count INTEGER NOT NULL DEFAULT 0,
    kana_blitz_best INTEGER NOT NULL DEFAULT 0,
    sentences_built INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (profile_id, study_date)
  )`,
] as const;

async function ensureLocalSchema(db: D1Database): Promise<void> {
  await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)));
}

async function handleHealth(env: Env): Promise<Response> {
  let d1Ready = false;
  try {
    await ensureLocalSchema(env.DB);
    const check = await env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
    d1Ready = check?.ok === 1;
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "health_d1_error",
        error: error instanceof Error ? error.message : String(error),
      })
    );
  }

  return jsonResponse(
    {
      ok: true,
      service: "kakehashi-api",
      d1Ready,
      timestamp: Date.now(),
    },
    200
  );
}

async function handleGetState(env: Env, profileId: string): Promise<Response> {
  await ensureLocalSchema(env.DB);
  const [progressResult, customCardsResult, kanaResult, dailyResult] = await Promise.all([
    env.DB.prepare(
      `SELECT card_id, state, stability, difficulty, reps, lapses, due_at, last_review_at, updated_at
       FROM card_progress WHERE profile_id = ?`
    )
      .bind(profileId)
      .all<CardProgressRow>(),
    env.DB.prepare(
      `SELECT card_id, deck_id, jp, reading, romaji, en, es_mx, bridge_type,
              es_bridge_note, en_bridge_note, pitch_pattern, pitch_drop,
              example_jp, example_en, example_es_mx, created_at, updated_at
       FROM custom_cards WHERE profile_id = ? ORDER BY created_at DESC`
    )
      .bind(profileId)
      .all<CustomCardRow>(),
    env.DB.prepare(
      `SELECT kana_id, correct_count, miss_count, best_ms, updated_at
       FROM kana_stats WHERE profile_id = ?`
    )
      .bind(profileId)
      .all<KanaStatRow>(),
    env.DB.prepare(
      `SELECT study_date, reviews_count, kana_blitz_best, sentences_built, updated_at
       FROM daily_activity WHERE profile_id = ? ORDER BY study_date DESC LIMIT 30`
    )
      .bind(profileId)
      .all<DailyActivityRow>(),
  ]);

  return jsonResponse({
    ok: true,
    profileId,
    progress: (progressResult.results ?? []).map((row) => ({
      cardId: row.card_id,
      state: row.state,
      stability: row.stability,
      difficulty: row.difficulty,
      reps: row.reps,
      lapses: row.lapses,
      dueAt: row.due_at,
      lastReviewAt: row.last_review_at,
      updatedAt: row.updated_at,
    })),
    customCards: (customCardsResult.results ?? []).map((row) => ({
      cardId: row.card_id,
      deckId: row.deck_id,
      jp: row.jp,
      reading: row.reading,
      romaji: row.romaji,
      en: row.en,
      esMx: row.es_mx,
      bridgeType: row.bridge_type,
      esBridgeNote: row.es_bridge_note,
      enBridgeNote: row.en_bridge_note,
      pitchPattern: row.pitch_pattern,
      pitchDrop: row.pitch_drop,
      exampleJp: row.example_jp,
      exampleEn: row.example_en,
      exampleEsMx: row.example_es_mx,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    kanaStats: (kanaResult.results ?? []).map((row) => ({
      kanaId: row.kana_id,
      correctCount: row.correct_count,
      missCount: row.miss_count,
      bestMs: row.best_ms,
      updatedAt: row.updated_at,
    })),
    dailyActivity: (dailyResult.results ?? []).map((row) => ({
      studyDate: row.study_date,
      reviewsCount: row.reviews_count,
      kanaBlitzBest: row.kana_blitz_best,
      sentencesBuilt: row.sentences_built,
      updatedAt: row.updated_at,
    })),
  });
}

async function handleSyncBatch(
  request: Request,
  env: Env,
  profileId: string
): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  const parsed = SyncBatchPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse(
      {
        ok: false,
        error: "Validation failed",
        issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      },
      400
    );
  }

  await ensureLocalSchema(env.DB);
  const statements: D1PreparedStatement[] = [];

  for (const item of parsed.data.progress) {
    statements.push(
      env.DB.prepare(
        `INSERT INTO card_progress
           (profile_id, card_id, state, stability, difficulty, reps, lapses, due_at, last_review_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(profile_id, card_id) DO UPDATE SET
           state = excluded.state,
           stability = excluded.stability,
           difficulty = excluded.difficulty,
           reps = excluded.reps,
           lapses = excluded.lapses,
           due_at = excluded.due_at,
           last_review_at = excluded.last_review_at,
           updated_at = excluded.updated_at
         WHERE excluded.updated_at >= card_progress.updated_at`
      ).bind(
        profileId,
        item.cardId,
        item.state,
        item.stability,
        item.difficulty,
        item.reps,
        item.lapses,
        item.dueAt,
        item.lastReviewAt,
        item.updatedAt
      )
    );
  }

  for (const stat of parsed.data.kanaStats) {
    statements.push(
      env.DB.prepare(
        `INSERT INTO kana_stats
           (profile_id, kana_id, correct_count, miss_count, best_ms, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(profile_id, kana_id) DO UPDATE SET
           correct_count = MAX(kana_stats.correct_count, excluded.correct_count),
           miss_count = MAX(kana_stats.miss_count, excluded.miss_count),
           best_ms = CASE
             WHEN kana_stats.best_ms IS NULL THEN excluded.best_ms
             WHEN excluded.best_ms IS NULL THEN kana_stats.best_ms
             ELSE MIN(kana_stats.best_ms, excluded.best_ms)
           END,
           updated_at = MAX(kana_stats.updated_at, excluded.updated_at)`
      ).bind(
        profileId,
        stat.kanaId,
        stat.correctCount,
        stat.missCount,
        stat.bestMs,
        stat.updatedAt
      )
    );
  }

  for (const day of parsed.data.dailyActivity) {
    statements.push(
      env.DB.prepare(
        `INSERT INTO daily_activity
           (profile_id, study_date, reviews_count, kana_blitz_best, sentences_built, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(profile_id, study_date) DO UPDATE SET
           reviews_count = MAX(daily_activity.reviews_count, excluded.reviews_count),
           kana_blitz_best = MAX(daily_activity.kana_blitz_best, excluded.kana_blitz_best),
           sentences_built = MAX(daily_activity.sentences_built, excluded.sentences_built),
           updated_at = MAX(daily_activity.updated_at, excluded.updated_at)`
      ).bind(
        profileId,
        day.studyDate,
        day.reviewsCount,
        day.kanaBlitzBest,
        day.sentencesBuilt,
        day.updatedAt
      )
    );
  }

  if (statements.length > 0) {
    await env.DB.batch(statements);
  }

  return jsonResponse({
    ok: true,
    syncedStatements: statements.length,
    syncedAt: Date.now(),
  });
}

async function handleCreateCard(
  request: Request,
  env: Env,
  profileId: string
): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  const parsed = CustomCardInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse(
      {
        ok: false,
        error: "Validation failed",
        issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      },
      400
    );
  }

  const now = Date.now();
  const cardId = parsed.data.cardId ?? `custom-${crypto.randomUUID()}`;
  await ensureLocalSchema(env.DB);

  await env.DB.prepare(
    `INSERT INTO custom_cards
       (profile_id, card_id, deck_id, jp, reading, romaji, en, es_mx, bridge_type,
        es_bridge_note, en_bridge_note, pitch_pattern, pitch_drop,
        example_jp, example_en, example_es_mx, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(profile_id, card_id) DO UPDATE SET
       jp = excluded.jp,
       reading = excluded.reading,
       romaji = excluded.romaji,
       en = excluded.en,
       es_mx = excluded.es_mx,
       bridge_type = excluded.bridge_type,
       es_bridge_note = excluded.es_bridge_note,
       en_bridge_note = excluded.en_bridge_note,
       pitch_pattern = excluded.pitch_pattern,
       pitch_drop = excluded.pitch_drop,
       example_jp = excluded.example_jp,
       example_en = excluded.example_en,
       example_es_mx = excluded.example_es_mx,
       updated_at = excluded.updated_at`
  )
    .bind(
      profileId,
      cardId,
      parsed.data.deckId,
      parsed.data.jp,
      parsed.data.reading,
      parsed.data.romaji,
      parsed.data.en,
      parsed.data.esMx,
      parsed.data.bridgeType,
      parsed.data.esBridgeNote,
      parsed.data.enBridgeNote,
      parsed.data.pitchPattern,
      parsed.data.pitchDrop,
      parsed.data.exampleJp,
      parsed.data.exampleEn,
      parsed.data.exampleEsMx,
      now,
      now
    )
    .run();

  return jsonResponse({ ok: true, cardId, updatedAt: now }, 201);
}

async function handleDeleteCard(
  env: Env,
  profileId: string,
  cardId: string
): Promise<Response> {
  if (!cardId || cardId.length > 120) {
    return jsonResponse({ ok: false, error: "Invalid card ID" }, 400);
  }

  await ensureLocalSchema(env.DB);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM custom_cards WHERE profile_id = ? AND card_id = ?").bind(
      profileId,
      cardId
    ),
    env.DB.prepare("DELETE FROM card_progress WHERE profile_id = ? AND card_id = ?").bind(
      profileId,
      cardId
    ),
  ]);

  return jsonResponse({ ok: true, deletedCardId: cardId });
}

export async function handleApiRequest(
  request: Request,
  env: Env
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  console.log(
    JSON.stringify({
      event: "api_request",
      method,
      path,
    })
  );

  if (path === "/api/health" && method === "GET") {
    return handleHealth(env);
  }

  const profileId = resolveProfileId(request);
  if (!profileId) {
    return jsonResponse(
      { ok: false, error: "Invalid X-Kakehashi-Profile header format" },
      400
    );
  }

  if (path === "/api/state" && method === "GET") {
    return handleGetState(env, profileId);
  }

  if (path === "/api/sync" && method === "PUT") {
    return handleSyncBatch(request, env, profileId);
  }

  if (path === "/api/cards" && method === "POST") {
    return handleCreateCard(request, env, profileId);
  }

  if (path.startsWith("/api/cards/") && method === "DELETE") {
    const cardId = decodeURIComponent(path.slice("/api/cards/".length));
    return handleDeleteCard(env, profileId, cardId);
  }

  return jsonResponse({ ok: false, error: "Not found" }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await handleApiRequest(request, env);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown worker error";
      console.error(
        JSON.stringify({
          event: "api_unhandled_error",
          path: new URL(request.url).pathname,
          method: request.method,
          error: message,
        })
      );
      return jsonResponse({ ok: false, error: "Internal server error" }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
