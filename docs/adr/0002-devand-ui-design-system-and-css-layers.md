# ADR-0002: `devand-ui` Atomic Design System & CSS Cascade Layers

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Design & Frontend Architecture

## Context

The user maintains a personal design system and motion engine at `C:\Users\jairb\Desktop\Scripping\Task\devand-ui` (`github:jairbonillacan-cmd/devand-ui`) containing:
- Deterministic CSS `@layer` cascade (`reset, tokens, themes, atomic, presets, motion, nav, components, showcase, utilities`),
- 19 complete light/dark themes using native CSS `light-dark()`,
- 7 `:has()` navigation shell architectures (`style-1`..`style-7`) + mobile bottom dock (`mobile-style-1`),
- Atomic utilities, buttons (`style-1`..`style-8`), inputs (`style-1`..`style-6`), customizable `<select>`, top-layer `<dialog class="sb-dialog">`, Stepbro-inspired modal physics (`liquid-goo`, `radial-origin`, `flip-morph`, `fade-scale`, `instant-kbd`), `PrettyTabs`, `ToastHost`, `CommandPalette`, `TiltCard`, `RollingNumber`, `SlotText`, and offline-safe vector SVG icons.

Two integration questions arise:
1. How should `devand-ui` be consumed so local development, CI, and Cloudflare Workers Builds work hermetically without breaking if the host machine path changes?
2. Should Tailwind CSS be added alongside `devand-ui`?

## Decision

1. **Self-Contained Local Package Mirror (`packages/devand-ui`):**
   - Copy the exact local `devand-ui` package artifacts (`package.json`, `src/`, `dist/`, `README.md`) into `packages/devand-ui` inside the repository and depend on `"devand-ui": "file:./packages/devand-ui"`.
   - This guarantees zero path-coupling to `C:\Users\jairb\Desktop\Scripping\Task\devand-ui` during remote Cloudflare Workers deployments while keeping 100% parity with the local library and trivial switching to `github:jairbonillacan-cmd/devand-ui` whenever desired.
2. **Pure `devand-ui` Cascade (No Tailwind CSS):**
   - Do **not** install Tailwind CSS. Import `devand-ui/reset.css` followed by `devand-ui/styles.css` so all `devand-ui` tokens, atomic utilities, buttons, inputs, themes, nav styles, and animations operate natively without Preflight conflicts or duplicate utility weight.
   - Author all Kakehashi-specific styles inside `@layer showcase { ... }` in `src/styles/app.css`, referencing `devand-ui`'s `--md-sys-color-*`, `--ease-*`, `--duration-*`, and `--motion-scale` tokens exclusively.
3. **Strict SPA Cleanup Contract & Reusable Atomic Wrappers (`src/components/devand/`):**
   - Wrap every imperative `devand-ui` API (`initTheme`, `createToastHost`, `wireAccessibleDialog`, `initPrettyTabs`, `initTiltCard`, `installInvokerCommandsFallback`, `initTooltipsAndToggletips`, `initBottomSheet`, `initDetailsNameFallback`, `initFocusgroupMenuFallback`) inside dedicated React Compiler-pure primitives (`PrettyTabs`, `RollingStat`, `SlotHeadline`, `TiltSurface`, `HoldConfirmButton`, `CopySwapButton`, `SplitActionButton`, `TooltipHintButton`, `ToggletipButton`, `MasteryRing`, `PrettyAccordion`, `ReferenceBottomSheet`) that deterministically invoke `cleanup()` on unmount — mechanically enforced by `scripts/verify-guardrails.mjs`.
   - Use `devand-ui`'s 1:1 Stepbro 3-tab settings architecture (`modal.settings-tabs` with vertical `PrettyTabs`) for the Studio dialog and `sheet.bottom-snap` (`<dialog class="sb-sheet">`) for the draggable Pocket Reference sheet.
4. **Anti-FOUC Theme Bootstrapping:**
   - Include `devand-ui`'s synchronous anti-FOUC inline `<script>` in `index.html` before stylesheets to set `data-theme` and `data-scheme` before first paint (CLS = 0, flash = 0).

## Consequences

- **Positive:** Zero CSS specificity wars, instant access to all 19 themes and 7 navigation shells, tiny CSS footprint, full offline SVG icons with zero CDN dependency, and reproducible Cloudflare builds.
- **Negative:** Upgrading `devand-ui` later requires either syncing `packages/devand-ui` or changing the dependency specifier to `github:jairbonillacan-cmd/devand-ui#vX.Y.Z`.
