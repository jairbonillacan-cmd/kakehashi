# ADR-0003: Cloudflare Workers + Static Assets + D1 Offline-First Sync

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Infrastructure & Backend Architecture

## Context

Kakehashi needs ultra-fast global delivery for the React SPA plus lightweight persistence for FSRS review states, custom user flashcards, Kana mastery statistics, and daily study streaks. Cloudflare recommends **Workers + Workers Static Assets** over legacy Cloudflare Pages for all new applications.

## Decision

1. **Unified Cloudflare Workers Deployment via `@cloudflare/vite-plugin` v2 & `cloudflare.config.ts`:**
   - Use `@cloudflare/vite-plugin` v2 + Cloudflare's typed `cloudflare.config.ts` (`cf/config`) and the `cf` CLI as the single build, local `workerd` dev runtime, and production deployment surface.
   - Serve the Vite React SPA via Workers Static Assets with `notFoundHandling: "single-page-application"` and `runWorkerFirst: ["/api/*"]` so API requests always hit `src/worker/index.ts` before asset fallback.
2. **Cloudflare D1 Relational Persistence:**
   - Store learner profiles, FSRS card progress, custom Tri-Bridge flashcards, Kana accuracy stats, and daily review logs in a Cloudflare **D1** SQLite database bound as `DB` (`env.DB: { type: "d1", name: "kakehashi-db" }`).
   - Manage schema evolution via versioned SQL migrations in `migrations/0001_init.sql`.
   - Use parameterized prepared statements (`env.DB.prepare(...).bind(...)`) exclusively — zero string interpolation in SQL.
3. **Offline-First Client with Background Edge Sync:**
   - All learning actions write immediately to client `localStorage` for 0ms perceived latency and full offline usability (e.g., studying on a flight or subway).
   - A lightweight sync client reconciles state with `GET /api/state`, `PUT /api/sync`, `POST /api/cards`, and `DELETE /api/cards/:id` using last-write-wins timestamps per item, degrading gracefully when offline.
4. **Workers Production Best Practices:**
   - Set `compatibilityDate: "2026-12-13"` and `compatibilityFlags: ["nodejs_compat"]`.
   - Enable structured observability: `observability: { enabled: true, logs: { enabled: true, headSamplingRate: 1 }, traces: { enabled: true, headSamplingRate: 0.1 } }`.
   - Let `@cloudflare/vite-plugin` auto-generate `.cloudflare/types/index.d.ts` directly from `cloudflare.config.ts`; never hand-author `interface Env`.
   - Use Zod `>= 4.5.0` for request body validation (minimizing Worker heap overhead), `crypto.randomUUID()` for generated IDs, structured JSON logs (`console.log(JSON.stringify(...))`), explicit `try/catch` error responses (no `passThroughOnException`), and zero mutable module-level request state.

## Consequences

- **Positive:** Single command local dev inside real `workerd` + simulated D1 (`npm run dev`), zero cold-start pain, sub-50ms edge API responses, seamless offline mode, and zero legacy Pages tech debt.
- **Negative:** Requires running `wrangler d1 migrations apply` locally and remotely before first production deploy; single-learner anonymous workspace token (`X-Kakehashi-Profile`) is used initially rather than full OAuth accounts (extensible later via Cloudflare Access or Passkeys).
