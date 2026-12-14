# Kakehashi (`架け橋`) — Japanese through English & Mexican Spanish

**Kakehashi** (*"bridge"*) is an interactive Japanese learning studio designed for native Mexican Spanish (`es-MX`) speakers fluent in English (`en`). All source code, architecture, tests, and documentation are written in English, while the runtime interface supports instant 1-click switching between **English (`en`)** and **Mexican Spanish (`es-MX`)** alongside parallel **English + Mexican Spanish phonetic, grammatical, and cultural bridges**.

## Documentation & Decisions

- **Product Requirements Document:** [docs/PRD.md](docs/PRD.md)
- **Architecture Decision Records (ADR-0001 to ADR-0009):** [docs/adr/README.md](docs/adr/README.md)
- **Engineering Guardrails (Michelin Kitchen):** [AGENTS.md](AGENTS.md)

## Core Learning Modules

1. **Overview Studio:** Daily Tri-Bridge spotlight with animated Tokyo pitch-accent rail, FSRS readiness KPIs, Guided Path quick-continue card, and sortable study decks.
2. **Interactive Guided Lessons:** 6 bilingual step-by-step lessons across 3 units (Acoustic Foundation, Grammar Twins & Katakana, Tokyo Survival) featuring Tri-Bridge concept cards, minimal-pair audio comparisons, quick checkpoints, inline SOV builders, XP tracking, and 1-click pinning of reward phrases into FSRS flashcards.
3. **3D FSRS Flashcards Arena:** True 3D perspective flip deck (`rotateY(180deg)`) with physical stacked ghost cards, deterministic FSRS scheduling (`Stability`, `Difficulty`, `Retrievability`), 1:1 pointer/touch swipe gestures (`← Again`, `→ Good`, `↑ Easy`), 0ms keyboard review (`Space` / `1-4` / `A`), native `<ruby>` furigana, animated SVG pitch contours, false-friend radar, and custom card creation synced to Cloudflare D1.
4. **Kana Dojo & 60s Blitz:** Full 46 Hiragana + 46 Katakana matrix anchored to pure Spanish vowels and tapped `r` (`ら行`), mastery tracking, and a 60-second zero-latency typing sprint.
5. **Kanji X-Ray Lab:** Visual radical equations, On'yomi & Kun'yomi audio, bilingual mnemonics, Jukugo compounds, and 1-click pinning into flashcards.
6. **Sentence Forge:** Interactive SOV particle LEGO builder (`は / が / を / に / で / と`) with distractor traps, native `popover="hint"` nuance inspectors, and Spanish grammar parallels (pro-drop, *gustar* → `が`).
7. **Tokyo ↔ CDMX Immersion Dialogues:** Konbini checkout, ramen counter, and Tokyo tech meetup (`usted` → `tú / タメ口`) transcripts with shadowing blind mode and phrase X-Ray.
8. **Whole-App Language Switch (`EN` ↔ `ES-MX`), Command Palette (`Cmd/Ctrl+K`), Pocket Reference Sheet & `devand-ui` Theme/Nav Studio:** Live access to all **19 `devand-ui` light/dark palettes**, **7 `:has()` navigation shells**, and the real-time **Motion Speed Inspector**.

## Engineering Stack

- **Design System & Motion:** [`devand-ui`](packages/devand-ui/README.md) (`@layer` CSS cascade, 19 themes, 7 navigation styles, top-layer `<dialog>`, Stepbro modal physics) + Emil Kowalski motion & gesture discipline.
- **Frontend & Compiler:** React 19 + React Compiler (`babel-plugin-react-compiler` via `@rolldown/plugin-babel` on Vite 8) + strict TypeScript + Google Modern Web Guidance platform APIs.
- **Edge Runtime & Persistence:** Cloudflare Workers + Workers Static Assets (`@cloudflare/vite-plugin` v2, `cloudflare.config.ts`, `cf` CLI) + Cloudflare D1 SQLite (`migrations/0001_init.sql`) + Zod v4.6 validation + offline-first local storage sync.

## Local Development & Verification

```bash
# Install dependencies
npm install

# Apply local Cloudflare D1 schema migrations
npm run db:migrate:local

# Run full Michelin Kitchen verification pipeline
# (typecheck -> eslint -> guardrails -> vitest -> production build)
npm run check

# Start local Cloudflare workerd + Vite dev server
npm run dev

# Deploy to Cloudflare Workers
npm run deploy
```
