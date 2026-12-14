# Kakehashi (`架け橋`) — Product Requirements Document (PRD)

**Version:** 1.1.0  
**Date:** 2026-12-13  
**Author:** Product & Design Engineering  
**Status:** Approved & Implemented  
**Repository Language:** English only (code, comments, documentation, architecture, and ADRs)  
**Runtime UI Languages:** Instant 1-click toggle between English (`en`) and Mexican Spanish (`es-MX`) (see ADR-0009)  
**Target Learning Languages:** Japanese (`ja`) learned simultaneously from English (`en`) and Mexican Spanish (`es-MX`)

---

## 1. Executive Summary

**Kakehashi** (`架け橋`, *"bridge"*) is a fast, tactile, zero-boredom Japanese learning studio engineered specifically for a **native Mexican Spanish speaker who is fluent in English**.

Standard Japanese apps teach exclusively from English, forcing bilingual Spanish–English learners through artificial pronunciation approximations (e.g., teaching Japanese `あ/い/う/え/お` using English diphthongs or approximating Japanese `ら` with an English flap) while ignoring massive cognitive shortcuts native Spanish speakers already possess.

Kakehashi turns bilingualism into an **unfair speed advantage** through a **Tri-Bridge Learning System (`JP ↔ ES-MX ↔ EN`)**:

- **Mexican Spanish (`es-MX`) Phonetic & Structural Bridges:** Exact 5-vowel parity, tapped `r` equivalence (`ら` = single `r` in *caro*), pro-drop subject omission (`食べた` = *Comí*), natural *tú / usted* register mapping to casual vs polite (`だ / です・ます`), and historic Iberian loanwords (`パン`, `タバコ`, `テンプラ`).
- **English (`en`) Katakana & Lexical Bridges:** Rapid decoding of hundreds of everyday *gairaigo* loanwords (`コンビニ`, `エアコン`, `スマートフォン`, `パソコン`) plus contrasting English vs Spanish nuances when they diverge.
- **Anti-Slop Tactile Engineering:** Built on the user's personal [`devand-ui`](file:///c:/Users/jairb/Desktop/Proyectos/LearnJapanese/packages/devand-ui/README.md) atomic CSS layer system (19 themes, 7 `:has()` navigation shells, native top-layer dialogs, Stepbro-inspired physics), governed by **Emil Kowalski's** motion/gesture discipline, **Google Modern Web Guidance** platform APIs, **Cloudflare Workers + D1** edge architecture, and **Lauren Tan's** *Michelin Kitchen* engineering guardrails.

---

## 2. Target Persona & Problem Statement

### Primary User Persona
- **Profile:** Native Spanish speaker from Mexico (`es-MX`), fluent in English (`en`), software-literate, wants all project docs and interface chrome in English, has zero patience for childish gamification fluff, bloated mascots, or sluggish animations.
- **Pain Points with Existing Apps:**
  1. **Boring linear drills** that hide real Japanese behind endless romaji or repetitive multiple-choice taps.
  2. **English-only phonetic traps** that actively sabotage a Spanish speaker's natural Japanese accent.
  3. **Opaque Kanji & Particles** presented as memorization chores rather than composable visual systems.
  4. **Ignored Pitch Accent**, leaving learners sounding robotic even when vocabulary is right.
  5. **Sluggish UI & Keyboard Neglect** where animations block high-frequency flashcard reviews.

### Core Product Thesis
> *You learn Japanese dramatically faster when every new unit simultaneously hooks into your Spanish phonetic/grammatical instincts, your English katakana/technical vocabulary, visual pitch-accent contours, and an interruptible FSRS spaced-repetition loop with zero UI friction.*

---

## 3. Product Pillars & Functional Requirements

### Pillar 1 — Tri-Bridge Study Engine (`JP ↔ ES-MX ↔ EN`) & Whole-App Localization
- **FR-1.0 Whole-App Interface Language Switcher (`en` ↔ `es-MX`):** Learners can flip the entire application interface between English and Mexican Spanish instantaneously from the top header toggle, Theme & Navigation Studio, or Command Palette (`Cmd/Ctrl+K`), syncing `<html lang>` and `document.title` live while keeping the codebase in English.
- **FR-1.1 Bridge Mode Switcher:** Learners can toggle global gloss display between `Both (EN + ES-MX)` (default), `Spanish Bridge (ES-MX)`, and `English Bridge (EN)` at any moment via header controls or Command Palette (`Cmd/Ctrl+K`).
- **FR-1.2 Reading Scaffolds:** Instant toggles for **Furigana** (`<ruby><rt>`), **Romaji**, and **Pitch-Accent Contour** overlays so learners smoothly remove training wheels as mastery grows.
- **FR-1.3 Bridge Insights:** Every flashcard, kanji, kana, lesson, and dialogue item includes explicit **ES-MX Bridge** notes, **EN Bridge** notes, and **False-Friend / Trap** warnings where relevant.
- **FR-1.4 Native Audio Pronunciation:** Built-in Web Speech API (`ja-JP`) playback with live 3-bar acoustic equalizer feedback and selectable speed (`0.75× Slow`, `1.0× Natural`, `1.15× Fast`), plus graceful degradation and clear visual mora/pitch feedback when browser voices are unavailable.

### Pillar 1B — Interactive Guided Lessons Curriculum (`Lecciones`)
- **FR-1B.1 Structured Bilingual Curriculum Map:** 6 guided lessons grouped across 3 units (Acoustic Foundation, Core Sentence Architecture, Real-World Tokyo Bridge) displaying XP rewards, JLPT tags, mastery ring progress, and completion checks.
- **FR-1B.2 Multi-Step Interactive Player:** Discriminated-union slides (`concept` spotlights with animated Pitch-Accent draw, `compare` minimal-pair audio labs, `quiz` checkpoints with `SuccessCheckMark` + `CelebrationBurst`, and inline `assemble` SOV tile builders) featuring directional step transitions.
- **FR-1B.3 FSRS Deck Handoff:** Completing any lesson awards XP, persists completion state, and offers a 1-click **"Add key phrase to Flashcards"** action to inject the lesson's reward card into the FSRS queue.

### Pillar 2 — FSRS Flashcards Arena (High-Speed Spaced Repetition)
- **FR-2.1 Memory Scheduling:** Implements an FSRS-inspired algorithm tracking `stability` (days), `difficulty` (1–10), `retrievability`, `reps`, `lapses`, `state` (`new | learning | review | relearning`), and `dueAt` timestamp.
- **FR-2.2 4-Point Rating:** Cards are graded `Again (1)`, `Hard (2)`, `Good (3)`, or `Easy (4)` with projected next-interval previews directly on each button.
- **FR-2.3 Dual Interaction Ergonomics:**
  - **Keyboard-first (0ms latency):** `Space` flips card, `1–4` grades immediately, `A` plays audio, `B` cycles bridge language — zero blocking transitions per Emil Kowalski's frequency rule.
  - **Pointer/Touch Gesture:** 1:1 physical card swipe (`right` = Good, `left` = Again, `up` = Easy) with velocity + distance threshold dismissal, pointer capture, multi-touch protection, and spring snap-back on cancel.
- **FR-2.4 Deck Filtering & Custom Card Creation:** Filter by deck (`Survival Tokyo`, `ES-MX Phonetic Twins`, `EN Katakana Turbo`, `Core Verbs & Registers`, `Particles & Connectors`, `Custom Deck`) and create custom Tri-Bridge flashcards via a native top-layer `<dialog>` modal persisted to local storage and synced to Cloudflare D1.
- **FR-2.5 Pitch-Accent Rail:** Every Japanese term renders a crisp inline SVG pitch-accent line (High/Low mora steps + drop marker `ꜜ`) classified as `Heiban`, `Atamadaka`, `Nakadaka`, or `Odaka`.

### Pillar 3 — Kana Dojo & 60-Second Blitz Sprint
- **FR-3.1 Complete Interactive Matrix:** Full **46 Hiragana** + **46 Katakana** interactive charts (plus dakuten/yōon reference notes) with click-to-hear audio, ES-MX phonetic anchor (e.g., `ら` → *"like single r in cara"*), EN contrast note, and visual mnemonic cue.
- **FR-3.2 Mastery Heatmap:** Tracks per-kana recall accuracy and encodes status with both visual density and non-color indicators (dots/check icons) for WCAG 1.4.1 compliance.
- **FR-3.3 60-Second Kana Blitz:** High-intensity timed typing drill (choose Hiragana, Katakana, or Mixed) where learners type romaji directly with instant submission on match, live combo counter (`setRollingNumber`), accuracy percentage, and fastest-miss review list at session end.

### Pillar 4 — Kanji X-Ray Lab (Radical Decomposition)
- **FR-4.1 Visual Decomposition:** Curated high-frequency JLPT N5–N4 Kanji broken into clickable **radicals / components** with primitive meanings.
- **FR-4.2 Dual Readings & Compounds:** Displays **On'yomi** (katakana), **Kun'yomi** (hiragana), stroke count, JLPT badge, EN + ES-MX meanings, a memorable bilingual mnemonic story, and 2–3 real **Jukugo compounds** with pitch & audio.
- **FR-4.3 Filter & Search:** Instant filter by JLPT level, radical family, or semantic category, plus "Add to Flashcards" one-click pin.

### Pillar 5 — Sentence Forge (Interactive Particle & SOV Dojo)
- **FR-5.1 Tile Assembly:** Learners construct real Japanese sentences by snapping word & particle tiles (`は`, `が`, `を`, `に`, `で`, `へ`, `と`, `も`, `の`, `か`, `から`, `まで`) into natural Subject–Object–Verb order.
- **FR-5.2 Tri-Parallel Structural Map:** Displays literal Japanese word-order gloss alongside natural **English** and **Mexican Spanish** equivalents (highlighting where Spanish omits pronouns just like Japanese!).
- **FR-5.3 Particle Nuance Toggletips:** Native `popover="hint"` + `interestfor` particle explanations that show when hovering, focusing, or clicking any particle without losing page context.

### Pillar 6 — Immersion Micro-Dialogues (Tokyo ↔ CDMX Bridge)
- **FR-6.1 Real-World Scenarios:** Interactive transcripts for high-value everyday Japanese situations (Konbini checkout, Ramen shop order, Shinjuku Station directions, Izakaya casual vs polite switch, Tech/Design meetup intro).
- **FR-6.2 Tap-to-Inspect Tokens:** Clicking any phrase/token reveals word breakdown, register tag (`Casual / Tú` vs `Polite / Usted` vs `Keigo`), ES-MX cultural equivalent, EN translation, and individual audio playback.
- **FR-6.3 Full Dialogue Playback & Role Shadowing:** Play lines sequentially or hide Japanese/translations to shadow aloud.

### Pillar 7 — Studio Workspace, Personalization & Edge Persistence
- **FR-7.1 Command Palette (`Cmd/Ctrl + K`):** Instant 0ms keyboard palette to jump across modules, search vocabulary/kanji/kana in JP, EN, or ES-MX, switch themes, or toggle Furigana/Romaji/Bridge mode.
- **FR-7.2 Full `devand-ui` Theme & Navigation Studio:** Accessible via a `liquid-goo` top-layer modal, letting the user switch live across all **19 `devand-ui` palettes**, **Light / Dark / System** schemes, **7 `:has()` navigation shells** (`style-1`..`style-7`), and **Reduced Motion / Audio** preferences.
- **FR-7.3 Offline-First + Cloudflare D1 Sync:** All FSRS reviews, custom flashcards, Kana mastery, and daily streak logs persist instantaneously in `localStorage` and reconcile asynchronously with Cloudflare Workers `/api/*` backed by D1 SQLite (with full local runtime simulation via `@cloudflare/vite-plugin`).

---

## 4. Non-Functional Requirements & Quality Bars

| Category | Requirement | Verification Mechanism |
| :--- | :--- | :--- |
| **Performance & CWV** | Zero CLS on font/theme load (anti-FOUC inline script in `<head>`), compositor-only animations (`transform`, `opacity`, `clip-path`), initial bundle lean with zero UI bloat | Lighthouse / Browser check + Guardrail lint |
| **Motion Craft (Emil Kowalski)** | 0ms animation on keyboard shortcuts & rapid review actions; UI transitions `< 300ms`; asymmetric enter/exit; custom curves from `devand-ui` tokens; `@media (hover: hover) and (pointer: fine)` hover gating; nuanced `prefers-reduced-motion` | Custom CSS guardrail script + Browser verification |
| **Modern Web Platform** | Native `<dialog closedby="any">`, `popover="hint"`, `interestfor`, Same-Document View Transitions with focus routing, `<ruby><rt>`, `@container` queries, `100dvh`/`dvw`, `forced-colors` support | Modern Web Guidance compliance audit + Automated checks |
| **Accessibility** | WCAG 2.2 AA minimum; single `<main>`, valid heading hierarchy, skip link, BCP-47 `lang="ja"` / `lang="es-MX"` / `lang="en"`, >= 44px touch targets on coarse pointers, keyboard-operable every flow, no color-only state indicators | `eslint-plugin-jsx-a11y` + Keyboard/DOM audit |
| **Engineering Guardrails (Lauren Tan)** | Strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), React Compiler enabled, branded IDs, discriminated unions, Zod v4.5+ API boundaries, automated unit + Worker tests, zero-warning build | `npm run check` (`tsc`, `eslint`, `guardrails`, `vitest`, `build`) |
| **Edge Architecture (Cloudflare)** | Workers + Workers Static Assets (`wrangler.jsonc`), `compatibility_date: 2026-12-13`, `nodejs_compat`, `observability.enabled` + `traces.enabled`, generated `worker-configuration.d.ts`, parameterized D1 queries, structured JSON logs | `wrangler types`, Worker tests, local `workerd` runtime check |

---

## 5. Design Direction (`unslop` Specification)

- **Product:** A bilingual Japanese learning studio that leverages Mexican Spanish and English bridges to accelerate reading, listening, and recall.
- **Character:** Crisp, tactile, calm, playful when earned.
- **World:** Japanese archival paper & sumi ink paired with Tokyo transit precision signage — anchored by `devand-ui`'s monochrome OLED/neutral surface hierarchy and user-selectable 19-theme token system.
- **Moments:**
  1. **The Interactive FSRS Flashcard Stage** — large sculptural Japanese type with `<ruby>` furigana, a custom SVG pitch-accent contour rail, physical 1:1 pointer swipe tracking, and crisp bilingual EN / ES-MX bridge reveal.
  2. **The Kana Blitz & Mastery Matrix** — clean 5-vowel acoustic grid highlighting Spanish vowel equivalence with live rolling streak telemetry.
- **Signature Detail:** The **Pitch-Accent Contour Rail** (clean geometric high/low line with downstep drop dot `ꜜ`) paired with tactile monochrome **Keycap Badges** (`Space`, `1`–`4`, `⌘K`).
- **Explicit Anti-Slop Rules:** Zero emoji used as UI icons (100% vector SVG icons from `devand-ui` + consistent stroke icons), zero purple/rainbow gradients, zero neon glows, zero exclamation-mark hype copy, strict 4px spacing grid, `tabular-nums` on every metric.

---

## 6. Success Metrics & Definition of Done

1. **Complete Documentation:** `docs/PRD.md`, `docs/adr/README.md`, `docs/adr/0001`–`0009`, `AGENTS.md`, and `README.md` all written in clear English and aligned 1:1 with the implemented codebase.
2. **All 7 Core Learning Modules Working End-to-End:** Overview Dashboard, Interactive Guided Lessons, 3D FSRS Flashcards (swipe + 3D flip + keyboard + custom card modal), Kana Dojo + 60s Blitz, Kanji X-Ray Lab, Sentence Forge, and Immersion Micro-Dialogues, plus Command Palette, 1-click EN/ES-MX UI localization, and `devand-ui` Theme/Nav Studio.
3. **Cloudflare Full-Stack Runtime Verified:** Local D1 migrations applied, `/api/health`, `/api/sync`, `/api/cards` verified against `workerd` with Zod v4.5+ validation and generated Worker types.
4. **Zero-Defect Automated Gate (`npm run check`):** TypeScript strict passes, ESLint (including React Compiler & a11y rules) passes, custom guardrail checker passes, all Vitest unit + integration tests pass, and `vite build` succeeds cleanly.
5. **Empirical Browser Verification:** Live app opened in a real headless/webview browser at desktop and mobile viewports; all tabs, gestures/flips, modals, Kana Blitz, Kanji X-Ray, Sentence Forge, Dialogues, Command Palette, and Theme/Nav switches tested with zero runtime or console errors.
