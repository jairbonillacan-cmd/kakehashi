# ADR-0009: Runtime Bilingual UI Localization (`en` ↔ `es-MX`), Interactive Guided Lessons & Signature Motion Primitives

**Status:** Accepted (Supersedes the UI-chrome English-only clause of ADR-0001 / `AGENTS.md` while keeping all repository code, types, comments, documentation, and ADRs strictly in English)  
**Date:** 2026-12-13  
**Pillar:** Pedagogy, i18n, Motion Craft

---

## Context

Kakehashi was initially engineered with an English-only UI chrome and 6 practice modules (Overview, Flashcards, Kana Dojo, Kanji X-Ray, Sentence Forge, and Immersion). While experienced learners can drill immediately in those studios, two major product opportunities emerged during live review:

1. **Structured Guided Progression (`Lecciones` / `Guided Lessons`):** New and returning learners benefit from a short, zero-boredom guided curriculum path that explicitly teaches *why* Mexican Spanish and English accelerate Japanese acquisition before dropping into spaced-repetition flashcards or SOV drills — and lets them pin each lesson's key phrase directly into their FSRS deck upon completion.
2. **Whole-App Runtime Bilingual Localization (`en` ↔ `es-MX`):** A native Mexican Spanish speaker fluent in English often prefers switching the entire application interface between English and Mexican Spanish on the fly (independent of the study card Tri-Bridge gloss selector), while maintaining an English-only source codebase for maintainability and open-source clarity.
3. **Elevated Tactile & Signature Motion:** Flashcards previously cross-faded between front and back rather than flipping physically in 3D deck space, pitch-accent contours rendered statically without progressive stroke drawing, buttons lacked pointer-origin ripple physics, audio playback lacked an acoustic visualizer, and correct checkpoints lacked choreographed completion micro-interactions.

---

## Decision

### 1. Type-Safe Zero-Dependency Bilingual Dictionary (`src/i18n/messages.ts`)
- Introduce `UiLocale = "en" | "es-MX"` in `src/domain/types.ts`, persisted in `LearnerPreferences` (`localStorage` + anti-FOUC hydration).
- All UI strings live in a strictly typed `AppMessages` interface (`MESSAGES["en"]` and `MESSAGES["es-MX"]`) so TypeScript guarantees 100% key parity across both locales at compile time without runtime i18n bundle overhead.
- Switching `uiLocale` (via the 1-click topbar toggle, Theme & Navigation Studio, or Command Palette `⌘K`) updates `document.documentElement.lang` and `document.title` inside a same-document View Transition (`runViewTransition`).
- **Repository boundary:** All TypeScript identifiers, comments, CSS classes, tests, commit messages, PRD, and ADRs remain strictly in **English**.

### 2. Interactive Guided Lessons Curriculum (`src/data/lessons.ts`, `src/views/LessonsView.tsx`)
- Add branded `LessonId` (`asLessonId`) and a discriminated union `LessonStep`:
  - `concept`: Tri-Bridge visual spotlight with `<JapaneseText>`, animated `<PitchAccentRail>`, `<AudioWaveButton>`, ES-MX shortcut, and EN nuance.
  - `compare`: Side-by-side minimal-pair acoustic comparison (e.g., `いえ` vs `いいえ`, `きて` vs `きって`, `だ` vs `です`) with independent audio controls.
  - `quiz`: Interactive checkpoint with audio prompt, immediate `SuccessCheckMark` + `CelebrationBurst` on pass, or `anim-error-shake` on miss.
  - `assemble`: Inline SOV sentence-order builder with tap-to-assemble tiles (`kh-tile-pop`), instant verification, and grammar takeaway.
- Persist `completedLessonIds` and `lessonXp` in `AppPersistedState`, and provide a 1-click **"Add key phrase to Flashcards"** reward action at lesson completion.

### 3. Signature Motion Primitives (`@layer showcase` + `transitions-dev` + Emil Kowalski)
- **3D Perspective Flashcard Deck (`FlashcardsView.tsx`):** True `rotateY(180deg)` front/back card stage with `backface-visibility: hidden`, two stacked physical ghost cards beneath the active card (`.kh-deck-ghost--1/2`), and a crisp card-deal entrance. Pointer/tap flips animate smoothly (`--dur-slow` / `--ease-signature`), while keyboard `Space` preserves **0ms instant** flip latency (`data-instant="true"`). Under `prefers-reduced-motion: reduce`, 3D rotation degrades to a clean opacity crossfade.
- **Calibrated SVG Stroke-Draw Primitives:**
  - `PitchAccentRail` (`JapaneseText.tsx`) measures `polyline.getTotalLength()` and draws the Tokyo pitch contour dynamically with staggered mora dots.
  - `SuccessCheckMark` (`transitions-dev` 10-success-check) measures `path.getTotalLength()` for a calibrated rotate + blur + Y-bob + stroke-draw milestone icon.
- **Composite-Only Celebration & Feedback:** `CelebrationBurst` (12 GPU-composited radial sparks), `LearnMoreChevron` (`transitions-dev` 24-learn-more-hover spreading chevron), `AudioWaveButton` (3-bar `scaleY` acoustic equalizer active while Japanese TTS plays), and `installPointerRipple(document)` (delegated `pointerdown` coordinate stamping `--rx`/`--ry` on `.anim-ripple` buttons, enforced for unmount cleanup in `scripts/verify-guardrails.mjs`).

---

## Consequences

- **Positive:** Learners get an opinionated on-ramp (6 lessons across 3 units), instant whole-app EN/ES-MX switching, and tactile, signature Japanese-studio motion craft without adding third-party animation or i18n bloat.
- **Trade-off:** Adding `"lessons"` brings primary navigation to 7 destinations; desktop rails and mobile bottom docks must remain verified for zero horizontal overflow across viewports.
- **Enforcement:** `scripts/verify-guardrails.mjs` verifies cleanup of `installPointerRipple()`, `tests/curriculum.test.ts` asserts structural integrity of all `GUIDED_LESSONS` and `MESSAGES` keys, and `tests/app.test.tsx` tests both live `EN → ES-MX` switching and full lesson completion.
