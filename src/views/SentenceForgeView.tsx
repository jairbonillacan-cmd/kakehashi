import { useState } from "react";
import { SENTENCE_CHALLENGES } from "../data/sentences.ts";
import type {
  BridgeMode,
  SentenceChallenge,
  SentenceId,
  SentenceToken,
  UiLocale,
} from "../domain/types.ts";
import { getMessages } from "../i18n/messages.ts";
import { BridgeGloss } from "../components/BridgeGloss.tsx";
import { DevandIcon } from "../components/DevandIcon.tsx";
import { CelebrationBurst } from "../components/devand/CelebrationBurst.tsx";
import { LearnMoreChevron } from "../components/devand/LearnMoreChevron.tsx";
import { PrettyTabs, type PrettyTabOption } from "../components/devand/PrettyTabs.tsx";
import { SuccessCheckMark } from "../components/devand/SuccessCheckMark.tsx";

interface SentenceForgeViewProps {
  readonly locale: UiLocale;
  readonly bridgeMode: BridgeMode;
  readonly showRomaji: boolean;
  readonly solvedIds: readonly SentenceId[];
  readonly onSolveSentence: (sentenceId: SentenceId) => void;
  readonly onSpeak: (text: string) => void;
}

/** Deterministic token order so puzzle layout stays pure and predictable */
function getDeterministicPool(challenge: SentenceChallenge): readonly SentenceToken[] {
  const all = [...challenge.tokens, ...challenge.distractorTokens];
  return all.slice().sort((a, b) => a.id.localeCompare(b.id));
}

export function SentenceForgeView({
  locale,
  bridgeMode,
  showRomaji,
  solvedIds,
  onSolveSentence,
  onSpeak,
}: SentenceForgeViewProps) {
  const t = getMessages(locale);
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [checkState, setCheckState] = useState<"idle" | "correct" | "wrong">("idle");
  const [inspectedParticleId, setInspectedParticleId] = useState<string | null>(null);
  const [burstTick, setBurstTick] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);

  const challenge = SENTENCE_CHALLENGES[challengeIndex] ?? SENTENCE_CHALLENGES[0]!;
  const pool = getDeterministicPool(challenge);

  const tokenById = new Map<string, SentenceToken>(pool.map((tok) => [tok.id, tok]));
  const pickedTokens = pickedIds
    .map((id) => tokenById.get(id))
    .filter((tok): tok is SentenceToken => tok !== undefined);
  const availableTokens = pool.filter((tok) => !pickedIds.includes(tok.id));

  const switchChallenge = (nextIndex: number) => {
    setChallengeIndex(nextIndex);
    setPickedIds([]);
    setCheckState("idle");
    setInspectedParticleId(null);
  };

  const addToken = (id: string) => {
    setPickedIds((prev) => [...prev, id]);
    setCheckState("idle");
  };

  const removeToken = (id: string) => {
    setPickedIds((prev) => prev.filter((item) => item !== id));
    setCheckState("idle");
  };

  const handleVerify = () => {
    const isExact =
      pickedIds.length === challenge.solutionIds.length &&
      pickedIds.every((id, idx) => id === challenge.solutionIds[idx]);

    if (isExact) {
      setCheckState("correct");
      setBurstTick((prev) => prev + 1);
      onSolveSentence(challenge.id);
      const readingText = challenge.tokens.map((tok) => tok.reading).join("");
      onSpeak(readingText);
    } else {
      setCheckState("wrong");
      setShakeTick((prev) => prev + 1);
    }
  };

  const particleTokens = pool.filter((tok) => tok.particleTip !== undefined);
  const inspectedParticle =
    particleTokens.find((tok) => tok.id === inspectedParticleId) ?? particleTokens[0];
  const particleTabs: readonly PrettyTabOption<string>[] = particleTokens.map((p) => ({
    value: p.id,
    label: `${p.jp} (${p.romaji})`,
  }));

  const solvedPct = Math.round((solvedIds.length / Math.max(1, SENTENCE_CHALLENGES.length)) * 100);

  return (
    <div className="simple-container direction-column gap-20">
      {/* devand-ui Stepper + Linear Progress Bar */}
      <div className="kh-panel gap-12">
        <div className="simple-container justify-between align-center gap-12 wrap">
          <div className="sb-stepper kh-stepper-wrap" role="group" aria-label="Sentence challenges">
            {SENTENCE_CHALLENGES.map((item, idx) => {
              const isSolved = solvedIds.includes(item.id);
              const isCurrent = idx === challengeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sb-step ${isCurrent ? "is-current" : isSolved ? "is-done" : ""}`}
                  aria-current={isCurrent ? "step" : undefined}
                  aria-pressed={isCurrent}
                  onClick={() => switchChallenge(idx)}
                >
                  {isSolved ? (
                    <DevandIcon name="check" size={14} />
                  ) : (
                    <span className="kh-mono">{idx + 1}</span>
                  )}
                  <span>{item.title}</span>
                </button>
              );
            })}
          </div>
          <span className="sb-badge">
            {solvedIds.length}/{SENTENCE_CHALLENGES.length}
          </span>
        </div>

        <div
          className="sb-linear-progress"
          role="progressbar"
          aria-label="Sentence Forge completion"
          aria-valuenow={solvedIds.length}
          aria-valuemin={0}
          aria-valuemax={SENTENCE_CHALLENGES.length}
        >
          <div className="sb-linear-progress__bar" style={{ inlineSize: `${solvedPct}%` }} />
        </div>
      </div>

      <div className="kh-kana-layout">
        {/* Main Assembly Board */}
        <section className="kh-panel kh-panel--raised gap-16" aria-label="Sentence assembly board">
          <div className="kh-section-head">
            <div>
              <span className="status-chip" data-tone="primary">
                JLPT {challenge.difficulty} · SOV Particle LEGO
              </span>
              <h2 className="headline-small" style={{ marginBlockStart: "6px" }}>
                {challenge.title}
              </h2>
            </div>
            <button
              type="button"
              className="style-7 slim rounded variant-glass anim-ripple"
              onClick={() => {
                setPickedIds([...challenge.solutionIds]);
                setCheckState("idle");
              }}
            >
              {t.sentences.showSolution}
            </button>
          </div>

          <BridgeGloss
            en={challenge.targetEn}
            esMx={challenge.targetEsMx}
            mode={bridgeMode}
            hero
          />

          <div className="kh-bridge-callout">
            <span className="label-small kh-muted">{t.sentences.blueprintLabel}</span>
            {(bridgeMode === "both" || bridgeMode === "es-MX") && (
              <div lang="es-MX" className="body-small kh-mono">
                {challenge.literalOrderEsMx}
              </div>
            )}
            {(bridgeMode === "both" || bridgeMode === "en") && (
              <div className="body-small kh-mono kh-muted">
                {challenge.literalOrderEn}
              </div>
            )}
          </div>

          {/* Drop Tray with spring tile pop-ins */}
          <div
            key={shakeTick}
            className={`kh-sentence-tray ${checkState === "wrong" ? "anim-error-shake" : ""}`}
            data-status={checkState}
            aria-live="polite"
          >
            {pickedTokens.length === 0 ? (
              <span className="body-medium kh-muted">{t.sentences.dropHint}</span>
            ) : (
              pickedTokens.map((token) => (
                <button
                  key={token.id}
                  type="button"
                  className="kh-token-tile kh-tile-pop anim-ripple"
                  data-role={token.role}
                  aria-label={`Remove ${token.jp}`}
                  onClick={() => removeToken(token.id)}
                >
                  <span lang="ja" className="title-medium">
                    {token.jp}
                  </span>
                  {showRomaji && (
                    <span className="label-small kh-mono kh-muted">{token.romaji}</span>
                  )}
                </button>
              ))
            )}
          </div>

          {/* Tile Bank */}
          <div className="simple-container direction-column gap-8">
            <span className="label-small kh-muted">{t.sentences.tileBankHint}</span>
            <div className="simple-container wrap gap-8">
              {availableTokens.map((token) => (
                <button
                  key={token.id}
                  type="button"
                  className="kh-token-tile anim-ripple"
                  data-role={token.role}
                  onClick={() => addToken(token.id)}
                >
                  <span lang="ja" className="title-medium">
                    {token.jp}
                  </span>
                  <span className="label-small kh-muted">
                    {bridgeMode === "es-MX" || (bridgeMode === "both" && locale === "es-MX")
                      ? token.glossEsMx
                      : token.glossEn}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Action Row using devand-ui style-3 elastic button */}
          <div className="simple-container justify-between align-center wrap gap-12">
            <div className="simple-container gap-8">
              <button
                type="button"
                className="style-3 primary-container on-primary-container-text variant-bright anim-ripple"
                disabled={pickedIds.length === 0}
                onClick={handleVerify}
              >
                <DevandIcon name="check" size={16} />
                <span>{t.sentences.verifySentence}</span>
              </button>
              <button
                type="button"
                className="style-7 rounded anim-ripple"
                disabled={pickedIds.length === 0}
                onClick={() => {
                  setPickedIds([]);
                  setCheckState("idle");
                }}
              >
                {t.common.clear}
              </button>
            </div>

            {checkState === "correct" && (
              <div className="simple-container align-center gap-10">
                <div className="kh-celebration-anchor">
                  <CelebrationBurst burstKey={burstTick} />
                  <SuccessCheckMark size={28} active />
                </div>
                <span className="status-chip animation-spring-pop" data-tone="success">
                  <span>{t.sentences.exactNaturalJp}</span>
                </span>
                {challengeIndex < SENTENCE_CHALLENGES.length - 1 && (
                  <button
                    type="button"
                    className="style-7 slim rounded anim-ripple kh-learn-btn"
                    onClick={() => switchChallenge(challengeIndex + 1)}
                  >
                    <span>{t.common.next}</span>
                    <LearnMoreChevron size={14} />
                  </button>
                )}
              </div>
            )}

            {checkState === "wrong" && (
              <span className="status-chip" data-tone="alert">
                <DevandIcon name="warning" size={14} />
                <span>{t.sentences.checkOrderHint}</span>
              </span>
            )}
          </div>
        </section>

        {/* Right Grammar Bridge & Particle Inspector */}
        <aside className="kh-panel gap-16" aria-label="Grammar bridge and particle tips">
          <div className="kh-bridge-callout">
            <span className="status-chip" data-tone="success">{t.sentences.esGrammarBridge}</span>
            <p className="body-small" style={{ margin: 0 }}>
              {challenge.esGrammarBridge}
            </p>
          </div>

          {particleTokens.length > 0 && inspectedParticle && (
            <div className="simple-container direction-column gap-10">
              <h2 className="title-small" style={{ margin: 0 }}>
                {t.sentences.particleInspector}
              </h2>

              <PrettyTabs
                options={particleTabs}
                value={inspectedParticle.id}
                onChange={setInspectedParticleId}
                ariaLabel={t.sentences.particleInspector}
                size="sm"
              />

              {inspectedParticle.particleTip && (
                <div className="kh-bridge-callout">
                  <strong className="body-medium">{inspectedParticle.particleTip.title}</strong>
                  {(bridgeMode === "both" || bridgeMode === "es-MX") && (
                    <p lang="es-MX" className="body-small" style={{ margin: 0 }}>
                      {inspectedParticle.particleTip.esMx}
                    </p>
                  )}
                  {(bridgeMode === "both" || bridgeMode === "en") && (
                    <p className="body-small kh-muted" style={{ margin: 0 }}>
                      {inspectedParticle.particleTip.en}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
