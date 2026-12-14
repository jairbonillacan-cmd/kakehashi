# ADR-0007: Branded Curriculum Graph & Zod v4.5+ Runtime Boundaries

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Data & Type Engineering

## Context

Language-learning apps easily suffer from broken cross-references (e.g., a flashcard pointing to a non-existent deck, missing furigana/romaji, malformed pitch contours, or unchecked API payloads corrupting D1 progress state).

Combining Lauren Tan's static-invariant philosophy with Cloudflare's runtime guidance (`zod >= 4.5.0` for lower Worker heap retention), we enforce strict contracts both at compile time and at every runtime serialization boundary.

## Decision

1. **Typed Immutable Curriculum Modules (`src/data/`):**
   - Organize curated learning content into modular TypeScript files (`kana.ts`, `cards.ts`, `kanji.ts`, `sentences.ts`, `dialogues.ts`) validated against strict readonly interfaces using branded IDs (`CardId`, `KanaId`, `KanjiId`, `SentenceId`, `DialogueId`).
   - Include a dedicated automated curriculum integrity test suite (`tests/curriculum.test.ts`) verifying:
     - 46 Hiragana + 46 Katakana = 92 complete core Gojūon characters with unique IDs and non-empty ES-MX phonetic anchors.
     - Unique IDs across every flashcard, kanji, sentence, and dialogue.
     - Valid pitch-accent drop positions (`0 <= dropMora <= morae.length`).
     - Every sentence's solution tokens match its tile pool with zero orphan tokens.
2. **Zod v4.5+ Runtime Schemas (`src/shared/schemas.ts`):**
   - Share a single set of Zod (`>= 4.5.0`) schemas between the React client sync layer and the Cloudflare Worker API (`src/worker/index.ts`) for:
     - `FSRSProgressSchema`
     - `CustomCardInputSchema`
     - `KanaStatSchema`
     - `SyncBatchPayloadSchema`
     - `LearnerPreferencesSchema`
   - Reject malformed payloads at the Worker boundary with deterministic `400 Bad Request` JSON error envelopes before touching D1.

## Consequences

- **Positive:** Zero drift between client sync payloads and Worker handlers; content bugs are caught in milliseconds by Vitest; low Worker memory footprint with Zod 4.5+.
- **Negative:** Adding a new curriculum field requires updating the domain type, Zod schema, and seed data together — which is intentionally desirable under the Inverse Pyramid of Trust.
