# ADR-0006: Modern Web Platform APIs, Semantic `<ruby>` & WCAG 2.2 AA

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Frontend & Accessibility Architecture

## Context

Modern browsers provide native primitives for dialogs, top-layer popovers, tooltips, view transitions, container queries, and East Asian ruby annotations that eliminate fragile JavaScript libraries and improve accessibility out of the box.

Following **Google Modern Web Guidance**, we adopt native web platform capabilities with explicit progressive enhancement fallbacks wherever a feature is not yet Baseline Widely Available.

## Decision

1. **Native Top-Layer Overlays (`<dialog>` & `[popover]`):**
   - All modal workflows (Theme & Nav Studio, Create Custom Card, Command Palette, Study Settings) use native `<dialog className="sb-dialog ..." closedby="any">` opened via `showModal()` / `devand-ui`'s `openModal()`.
   - Never add redundant `role="dialog"`, `aria-modal`, manual focus traps, or `body { overflow: hidden }` scroll locks; rely on `dialog:modal { overscroll-behavior: contain }` and `dialog::backdrop { overflow: hidden; overscroll-behavior: contain }` (already built into `devand-ui/motion.css`).
   - Wire `wireAccessibleDialog()` from `devand-ui` as a progressive light-dismiss fallback for browsers without native `closedBy` support.
   - Use native `popover="hint"` + `interestfor` + `popovertarget` (with `initTooltipsAndToggletips()` fallback) for Particle Nuance and Pitch-Accent toggletips so hovering never dismisses open menus.
2. **Same-Document View Transitions with Mandatory Focus Routing:**
   - Switching major studio views or navigation shell styles wraps DOM commits in `runViewTransition()` (feature-detected `document.startViewTransition`, skipped when `prefers-reduced-motion: reduce` or keyboard-triggered rapid action).
   - After `transition.finished`, programmatically route focus to the active view's `<h1 tabIndex={-1}>` and update `document.title` so keyboard and screen-reader users retain clear context.
3. **Multilingual Semantics & Native `<ruby>` Furigana:**
   - Document root declares `<html lang="en">`.
   - Every Japanese phrase, kana, and kanji block carries `lang="ja"` and renders furigana using semantic `<ruby>漢字<rp>(</rp><rt>かんじ</rt><rp>)</rp></ruby>` when enabled.
   - Every Mexican Spanish gloss and bridge note carries `lang="es-MX"` (WCAG 3.1.2 Language of Parts).
4. **Responsive Layout & High-Contrast Integrity:**
   - Use CSS `@container` queries for adaptive study cards, Kana grids, and data tables; use `100dvh` / `dvw` instead of `100vh`/`100vw`; use `clamp()` with font-relative bounds (max <= 2.5× min) so 200% browser zoom works seamlessly (WCAG 1.4.4).
   - Maintain a single `<main>`, semantic `<nav aria-label="Primary">`, a visible-on-focus Skip to Content link, centralized polite `aria-live` status announcements, >= 44×44px hit targets on coarse pointers, and `@media (forced-colors: active)` border/focus support.
   - Never rely on color alone for mastery status, ratings, or validation errors — always pair with icons, labels, or distinct glyphs.

## Consequences

- **Positive:** Zero external dialog/popover/tooltip runtime dependencies, native top-layer z-index immunity, superior screen-reader pronunciation across Japanese/Spanish/English, and full keyboard operability.
- **Negative:** TypeScript JSX requires small typed attribute spreads for newly shipped HTML attributes (`closedby`, `interestfor`, `popover`, `switch`) until `@types/react` adds them natively.
