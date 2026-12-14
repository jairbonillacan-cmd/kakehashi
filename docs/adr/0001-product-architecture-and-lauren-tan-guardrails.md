# ADR-0001: Michelin Kitchen Architecture, Strict Types & React Compiler

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Engineering Architecture

## Context

Frontend projects built rapidly often accumulate invisible technical debt: loose `any` types, manual `useMemo`/`useCallback` noise with stale dependency arrays, CSS specificity wars, unverified edge cases, and prose guidelines that contributors ignore.

We adopt **Lauren Tan's (`@poteto`) engineering philosophy** — specifically her *Michelin Kitchen* model, *Inverse Pyramid of Trust*, and *React Compiler* design principles — to ensure Kakehashi stays reliable, readable, and provably correct as features expand.

## Decision

1. **Strict TypeScript as Layer 1 Guardrails:**
   - Enable `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `noImplicitOverride: true`, and `noFallthroughCasesInSwitch: true` across client and worker `tsconfig` files.
   - Model entity identifiers with nominal **branded types** (`CardId`, `KanaId`, `KanjiId`, `SentenceId`, `DialogueId`) and state machines with **discriminated unions** so illegal states fail at compile time.
2. **React 19 + React Compiler (`babel-plugin-react-compiler`):**
   - Configure `babel-plugin-react-compiler` inside `@vitejs/plugin-react` and enforce React Compiler rules via `eslint-plugin-react-hooks`.
   - Write straightforward, pure render functions without defensive manual `useMemo`/`useCallback` clutter.
3. **Corrections as Code (`scripts/verify-guardrails.mjs` + ESLint):**
   - Encode architectural, motion, Cloudflare, and `devand-ui` invariants directly into deterministic automated checks rather than relying on documentation alone.
   - Provide a single unified gate command (`npm run check`) that executes typecheck, ESLint, custom guardrail checks, Vitest tests, and production build.
4. **Shift-Left Empirical Verification:**
   - Every core algorithm (FSRS scheduling, Kana Blitz scoring, Sentence validation, D1 Worker endpoints) has automated tests.
   - UI changes are empirically verified against the live `workerd` runtime in a real browser.

## Consequences

- **Positive:** Bugs surface immediately at compile/lint/test time; React components stay concise and fast without manual memoization boilerplate; refactoring curriculum or FSRS state is compiler-verified.
- **Negative:** Initial scaffolding takes slightly more configuration (`tsconfig.app.json`, `tsconfig.worker.json`, `eslint.config.js`, guardrail script), and every third-party DOM integration (`devand-ui`) must have clean effect boundaries so the React Compiler can optimize surrounding components safely.
