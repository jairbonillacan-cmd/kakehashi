# AGENTS.md — Kakehashi Michelin Kitchen Guardrails

This repository follows **Lauren Tan's (`@poteto`) Inverse Pyramid of Trust**: throughput comes from deterministic guardrails, not hopeful prose. Make the right path the easiest path, and prove every change works empirically before calling it done.

---

## The Inverse Pyramid of Trust

1. **Layer 1 — Architecture & Types (Hardest Guardrails)**
   - TypeScript runs in maximum strictness (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`).
   - Use **branded IDs** (`CardId`, `KanjiId`, `KanaId`, `SentenceId`, `DialogueId`, `LessonId`) from `src/domain/types.ts` — never raw `string` where an entity ID is expected.
   - Use **discriminated unions** for FSRS states, drill phases, and API responses.
   - Write pure React components that follow the **Rules of React**; **React Compiler** (`babel-plugin-react-compiler`) handles memoization automatically. Do not add manual `useMemo`/`useCallback` unless profiling proves a non-compiler boundary requires it.
   - Never hand-write Cloudflare `Env` interfaces; `@cloudflare/vite-plugin` auto-generates `.cloudflare/types/index.d.ts` from `cloudflare.config.ts`.

2. **Layer 2 — Static Analysis & Corrections as Code**
   - Every rule that can be enforced mechanically lives in `eslint.config.js` or `scripts/verify-guardrails.mjs`:
     - No `transition: all` in app CSS (Emil Kowalski rule).
     - No `scale(0)` entry animations in app CSS (start at `scale(0.92..0.97)`).
     - No `Math.random()` inside `src/worker/` (Cloudflare security rule — use `crypto.randomUUID()` / `crypto.getRandomValues()`).
     - No `ctx.passThroughOnException()` or unstructured `console.log("..." + ...)` inside `src/worker/`.
     - Every `devand-ui` `init*()` / `createToastHost()` / `wireAccessibleDialog()` call in React `useEffect` must invoke its returned `cleanup()` on unmount.
     - Curriculum dataset integrity is asserted by unit tests (every card/kanji/kana/sentence has non-empty `jp`, `en`, `esMx`, valid pitch contour, and valid bridge metadata).

3. **Layer 3 — Documentation & ADRs**
   - Product scope lives in [docs/PRD.md](docs/PRD.md).
   - Architectural decisions live in [docs/adr/README.md](docs/adr/README.md). Any change that alters a recorded decision must add a new ADR superseding the old one.
   - Keep **all source code, identifiers, comments, docs, ADRs, and commit messages strictly in English**. Runtime UI chrome supports live bilingual switching between English (`en`) and Mexican Spanish (`es-MX`) via `src/i18n/messages.ts` (see [ADR-0009](docs/adr/0009-bilingual-ui-localization-and-guided-lessons.md)), alongside Japanese (`lang="ja"`) study content.

4. **Layer 4 — Empirical Verification ("Make It Prove It Works")**
   - Never rely on a passing build alone. Run the full verification pipeline:
     ```bash
     npm run check
     ```
   - `npm run check` runs in sequence:
     1. `npm run typecheck` (client + worker + node configs)
     2. `npm run lint` (ESLint flat config + React Compiler + JSX a11y)
     3. `npm run guardrails` (`scripts/verify-guardrails.mjs`)
     4. `npm run test` (Vitest unit, curriculum integrity, FSRS math, React UI, and Worker handler tests)
     5. `npm run build` (Vite + `@cloudflare/vite-plugin` production bundle)
   - For UI or Worker behavior changes, also verify against the running local `workerd` dev server (`npm run dev`) in a real browser.

---

## `devand-ui` Integration Rules

- `devand-ui` is vendored cleanly in `packages/devand-ui` from `C:\Users\jairb\Desktop\Scripping\Task\devand-ui` and installed via `"devand-ui": "file:./packages/devand-ui"`.
- Because Kakehashi does **not** use Tailwind CSS, import `devand-ui/reset.css` followed by `devand-ui/styles.css` in `src/main.tsx`.
- Wrap all application CSS inside `@layer showcase { ... }` so it composes cleanly with `devand-ui`'s `@layer reset, tokens, themes, atomic, presets, motion, nav, components, showcase, utilities` cascade without `!important` battles.
- Always pair `devand-ui` modal triggers with `<dialog className="sb-dialog sb-dialog--stage" closedby="any">` and `openModal(dialogEl, { originEl, variant })`.

## Motion & Platform Rules

- **Keyboard-triggered actions (`Cmd+K`, flashcard `Space` flip, `1-4` grading, Kana Blitz typing):** 0ms / instant state updates.
- **Hover transitions:** Always gate hover transforms behind `@media (hover: hover) and (pointer: fine)`.
- **Reduced motion:** Respect `prefers-reduced-motion: reduce` by removing translation/scale/3D flips while retaining short opacity transitions.
- **Language accessibility:** Tag Japanese text with `lang="ja"`, Mexican Spanish glosses with `lang="es-MX"`, and synchronize document-level `<html lang>` dynamically with the active `uiLocale` (`en` or `es-MX`).
