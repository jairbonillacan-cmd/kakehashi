# ADR-0005: Frequency-Gated Motion & 1:1 Pointer Gesture Architecture

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Design Engineering

## Context

Language-learning apps live or die by rhythm. Flashcard drills, Kana sprints, and dictionary lookups happen hundreds of times per session. Over-animating frequent actions makes a study tool feel sluggish and exhausting, while dead static UI feels uninspired.

We apply **Emil Kowalski's design engineering philosophy** (`emil-design-eng`, `animate`, `choreograph`, `gestures`) directly atop `devand-ui`'s motion engine.

## Decision

1. **Frequency-Gated Animation Budget:**
   - **100+ times/day (0ms — zero animation):** Command Palette (`Cmd/Ctrl+K`) when keyboard-triggered (`data-trigger="keyboard"`), keyboard flashcard grading (`1`–`4`), Kana Blitz romaji match acceptance, and tab switches inside study workspaces.
   - **Tens of times/day (fast & subtle, `100–160ms`):** Button `:active` press feedback (`transform: scale(0.97)` using `var(--ease-out)`), subtle hover surface shifts gated behind `@media (hover: hover) and (pointer: fine)`.
   - **Occasional (`150–340ms`, asymmetric enter/exit):** Native `<dialog>` modals (enter `240ms`, exit `150ms`), `devand-ui` Stepbro modal openings (`liquid-goo` for Theme Studio, `radial-origin` for Create Card modal, `fade-scale` for shortcuts sheet), tooltips (`140ms` enter / `90ms` exit, `0ms` on consecutive hovers), and toasts.
   - **Rare / First-Run (Delight Budget):** Non-uniform initial entrance wave on the Overview view (total `< 300ms`), rolling number telemetry updates (`setRollingNumber`), grapheme slot swaps (`setSlotText`), subtle 3D specular glare (`sb-tilt-card` mouse-only), tactile elastic CTAs (`style-2 playful`, `style-3`), micro-blur pointer answer reveal (0ms on keyboard `Space`), hold-to-confirm destructive guards (`btn-hold-confirm`, linear fill / `200ms ease-out` cancel), and celebration badges (`animation-spring-pop`).
   - **Live Motion Speed Inspector (`--motion-scale`):** Every CSS transition, keyframe delay, and `devand-ui` WAAPI/spring animation scales off `--motion-scale` (`1` = Real, `2` = `0.5×` Slow, `4` = `0.25×` Frame inspect) configurable inside the Studio modal so motion choreography can be audited live.
2. **Strict Two-Phase Gesture Split for Flashcards (`Track` vs `Release`):**
   - **Track Phase (pointer down):** Card tracks finger/pointer 1:1 using direct `element.style.transform` mutation (zero React re-renders per `pointermove`, zero CSS variable mutations on ancestors, pointer capture via `setPointerCapture`, and active-pointer-ID multi-touch protection). Live swipe-intent indicators (`Again` left, `Good` right, `Easy` up) update opacity smoothly along the same gesture progress.
   - **Release Phase (pointer up):** Dismisses on **distance OR velocity** (`|dx| >= 110px` OR `velocityX >= 0.45 px/ms`; upward `dy <= -95px` OR `velocityY >= 0.45 px/ms`). If below threshold, snaps back quickly via WAAPI/CSS transition with zero sluggishness.
3. **Hard Motion Invariants (Mechanically Checked):**
   - Never use `transition: all`; name exact properties (`transform`, `opacity`, `background-color`, `color`, `clip-path`).
   - Never animate from `scale(0)`; enter from `scale(0.95)` + `opacity: 0`.
   - Never use `ease-in` for UI interactions; use `devand-ui`'s `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-signature`, and `--ease-drawer`.
   - Never animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`) during interactive transitions.
   - Under `prefers-reduced-motion: reduce`, collapse 3D card flips, swipes, and view transitions to gentle `120ms` opacity crossfades while keeping direct 1:1 pointer tracking functional without fling bounce.

## Consequences

- **Positive:** Keyboard power users get Raycast-grade instantaneous speed; touch/pointer users get tactile physical card manipulation; zero dropped frames on 120Hz displays.
- **Negative:** Requires writing a dedicated imperative pointer gesture controller hook (`useSwipeCard`) rather than naive React `useState` drag handlers.
