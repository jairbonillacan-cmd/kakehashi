# ADR-0004: Tri-Bridge (`JP ↔ ES-MX ↔ EN`) Pedagogy & FSRS Scheduling

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Learning Science & Product Architecture

## Context

The learner is a native Mexican Spanish speaker fluent in English who wants to learn Japanese significantly faster without boring textbook drills. Two core pedagogical decisions drive retention velocity:
1. How should translations and linguistic explanations be structured?
2. Which spaced-repetition algorithm should govern flashcard scheduling?

## Decision

1. **Tri-Bridge Cognitive Architecture (`JP ↔ ES-MX ↔ EN`):**
   - Every lexical item, kana, kanji, sentence, and dialogue line stores parallel **English (`en`)** and **Mexican Spanish (`esMx`)** glosses plus a typed **Bridge Insight** (`bridgeType`: `'es-phonetic' | 'es-grammar' | 'es-cognate' | 'en-katakana' | 'false-friend' | 'cultural-register'`).
   - Specifically leverage Spanish's **5 pure vowels (`a, e, i, o, u`)**, tapped `r` (`ら行`), **pro-drop subject omission**, **tú vs usted** politeness symmetry, and **intransitive/transitive verb pairs** (`開く/開ける` ≈ *abrirse/abrir*), while leveraging English for rapid **katakana loanword decoding**.
   - Explicitly flag **false friends & interference traps** (e.g., Japanese `h` is aspirated like soft Mexican `j`, `は/が` is not `ser/estar`, *wasei-eigo* like `マンション` means apartment building, not mansion).
2. **FSRS-Inspired Memory Scheduler (`src/domain/fsrs.ts`):**
   - Replace naive fixed-box Leitner or legacy SM-2 scheduling with a deterministic **FSRS (Free Spaced Repetition Scheduler)** model tracking per-card **Stability (`S`, in days)**, **Difficulty (`D`, clamped `[1, 10]`)**, **Retrievability (`R = (1 + t / (9 * S))^-1`)**, **Reps**, **Lapses**, and **State (`new | learning | review | relearning`)**.
   - Target retention is configurable (default `0.90`), and every review button (`Again`, `Hard`, `Good`, `Easy`) computes and displays its exact projected interval before the user clicks.
   - All scheduler functions are pure, deterministic (taking an explicit `nowMs: number`), and exhaustively unit-tested.
3. **First-Class Pitch Accent Notation:**
   - Every Japanese vocabulary entry stores a typed pitch pattern (`heiban | atamadaka | nakadaka | odaka`, plus `dropMora: number` and `morae: readonly string[]`) rendered as a geometric inline SVG contour rail so learners internalize Japanese prosody from Day 1.

## Consequences

- **Positive:** Faster phonetic acquisition, dramatically fewer English-induced accent errors, ~20–30% fewer wasted reviews compared to SM-2, and transparent scheduling math.
- **Negative:** Authoring curated Tri-Bridge content requires richer structured metadata per item than scraping a single-language dictionary.
