# ADR-0008: Web Speech Synthesis, Pitch-Accent Rail & Offline Resilience

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Audio & Reliability Engineering

## Context

Pronunciation and listening exposure are critical for rapid Japanese acquisition, yet shipping hundreds of static MP3 files bloats bundles and creates maintenance friction, while relying on a paid external TTS API breaks offline studying and exposes API secrets.

## Decision

1. **Zero-Latency Browser Web Speech API (`src/lib/speech.ts`):**
   - Use the standard `window.speechSynthesis` API preferring native `ja-JP` voices (auto-selecting high-quality OS voices like Google 日本語, Kyoko, Otoya, or Haruka when available).
   - Provide learner-controlled playback speed (`0.75×`, `1.0×`, `1.15×`) and clean utterance cancellation before re-triggering so rapid clicks never queue stale speech.
   - Expose capability detection (`isSpeechSupported()`) so environments without `ja-JP` TTS voices inform the user clearly via polite toast feedback while keeping visual pitch contours and phonetic anchors front and center.
2. **Visual Pitch-Accent Rail (Always-Available Prosody):**
   - Render a deterministic SVG pitch-accent diagram (`PitchAccentRail`) directly from each word's `morae` and `dropMora` (computing Tokyo standard pitch height per mora: `Heiban` L-H-H..., `Atamadaka` H-L-L..., `Nakadaka` L-H...H-L, `Odaka` L-H...H-ꜜ).
   - Works 100% offline, in muted environments, and for deaf/hard-of-hearing learners.
3. **Offline-First Storage + Non-Blocking Edge Sync (`src/lib/storage.ts`):**
   - Hydrate initial state synchronously from `localStorage` under a versioned schema key (`kakehashi.state.v1`).
   - Persist every FSRS review, Kana Blitz result, custom card, and preference immediately locally, then fire debounced background sync calls to `/api/sync` when online.
   - Surface quiet sync status (`Local` / `Synced` / `Offline`) without intrusive blocking popups.

## Consequences

- **Positive:** Zero external API keys or recurring TTS costs, instant audio playback in Chrome/Edge/Safari, 100% offline study continuity, and universal pitch-accent accessibility.
- **Negative:** Voice naturalness depends on the user's installed OS/browser `ja-JP` voices; future iterations could optionally cache studio audio clips in Cloudflare R2 behind the same audio service interface.
