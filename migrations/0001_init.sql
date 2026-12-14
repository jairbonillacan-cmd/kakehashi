-- Kakehashi D1 SQLite Schema — Migration 0001
-- Stores FSRS card progress, custom Tri-Bridge flashcards, Kana mastery stats, and daily study telemetry.

CREATE TABLE IF NOT EXISTS card_progress (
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
);

CREATE INDEX IF NOT EXISTS idx_card_progress_due
  ON card_progress (profile_id, due_at);

CREATE TABLE IF NOT EXISTS custom_cards (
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
);

CREATE TABLE IF NOT EXISTS kana_stats (
  profile_id TEXT NOT NULL,
  kana_id TEXT NOT NULL,
  correct_count INTEGER NOT NULL DEFAULT 0,
  miss_count INTEGER NOT NULL DEFAULT 0,
  best_ms INTEGER,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (profile_id, kana_id)
);

CREATE TABLE IF NOT EXISTS daily_activity (
  profile_id TEXT NOT NULL,
  study_date TEXT NOT NULL,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  kana_blitz_best INTEGER NOT NULL DEFAULT 0,
  sentences_built INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (profile_id, study_date)
);
