import { useEffect, useRef, useState } from "react";
import { flowIn } from "devand-ui";
import { DIALOGUE_SCENARIOS } from "../data/dialogues.ts";
import type { BridgeMode, DialogueToken, UiLocale } from "../domain/types.ts";
import { getMessages } from "../i18n/messages.ts";
import { BridgeGloss } from "../components/BridgeGloss.tsx";
import { AudioWaveButton } from "../components/devand/AudioWaveButton.tsx";
import { CopySwapButton } from "../components/devand/CopySwapButton.tsx";
import { PrettyAccordion } from "../components/devand/PrettyAccordion.tsx";
import { PrettyTabs, type PrettyTabOption } from "../components/devand/PrettyTabs.tsx";
import { SlotHeadline } from "../components/devand/SlotHeadline.tsx";

interface ImmersionViewProps {
  readonly locale: UiLocale;
  readonly bridgeMode: BridgeMode;
  readonly showRomaji: boolean;
  readonly onSpeak: (text: string) => void;
  readonly onCopied: (text: string) => void;
}

const SWITCH_ATTR = { switch: "" } as Record<string, string>;

const SCENARIO_TABS: readonly PrettyTabOption<string>[] = DIALOGUE_SCENARIOS.map((item, idx) => ({
  value: String(idx),
  label: item.title,
}));

export function ImmersionView({
  locale,
  bridgeMode,
  showRomaji,
  onSpeak,
  onCopied,
}: ImmersionViewProps) {
  const t = getMessages(locale);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [shadowingMode, setShadowingMode] = useState(false);
  const [activeToken, setActiveToken] = useState<DialogueToken | null>(null);
  const transcriptRef = useRef<HTMLElement>(null);
  const mountedRef = useRef(false);

  const scenario = DIALOGUE_SCENARIOS[scenarioIdx] ?? DIALOGUE_SCENARIOS[0]!;
  const selectedToken = activeToken ?? scenario.lines[0]?.tokens[0] ?? null;

  useEffect(() => {
    const el = transcriptRef.current;
    if (!el) return;
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    flowIn(el, {
      target: "[data-flow-item]",
      animationStyle: 2,
      startScale: 0.97,
      duration: 240,
      stagger: 36,
      blur: 4,
      delay: 15,
    });
  }, [scenarioIdx]);

  return (
    <div className="simple-container direction-column gap-20">
      {/* Scenario PrettyTabs + Shadowing Toggle */}
      <div className="simple-container justify-between align-center gap-12 wrap">
        <PrettyTabs
          options={SCENARIO_TABS}
          value={String(scenarioIdx)}
          onChange={(val) => {
            const idx = Number(val);
            setScenarioIdx(idx);
            const nextScenario = DIALOGUE_SCENARIOS[idx];
            setActiveToken(nextScenario?.lines[0]?.tokens[0] ?? null);
          }}
          ariaLabel="Immersion scenarios"
          size="sm"
        />

        <label className="sb-switch">
          <input
            type="checkbox"
            className="sb-switch__input sb-switch-fallback"
            checked={shadowingMode}
            onChange={(e) => setShadowingMode(e.target.checked)}
            {...SWITCH_ATTR}
          />
          <span className="body-small weight-500">{t.immersion.shadowingMode}</span>
        </label>
      </div>

      {/* Scenario Context Header */}
      <section className="kh-panel kh-hero-ambient">
        <div className="kh-section-head">
          <div>
            <span className="status-chip" data-tone="primary">
              {scenario.location}
            </span>
            <h2 className="headline-small" style={{ marginBlockStart: "6px" }}>
              {scenario.title}
            </h2>
          </div>
          <AudioWaveButton
            textToSpeak={scenario.lines.map((l) => l.reading).join("。 ")}
            label={t.immersion.playFullScene}
            speakingLabel={t.common.speaking}
            ariaLabel={t.immersion.playFullScene}
            className="style-7 primary-container on-primary-container-text slim rounded style-cap variant-bright anim-ripple"
            onSpeak={onSpeak}
          />
        </div>

        <p className="body-small kh-muted" style={{ margin: 0 }}>
          <strong>{t.immersion.registerMap}:</strong> {scenario.registerSummary}
        </p>
        <p className="body-small" style={{ margin: 0 }}>
          <strong>{t.immersion.cdmxParallel}:</strong> {scenario.cdmxParallel}
        </p>
      </section>

      {/* Transcript + Token X-Ray Inspector */}
      <div className="kh-kana-layout">
        <section ref={transcriptRef} className="kh-dialogue-list" aria-label="Dialogue transcript">
          {scenario.lines.map((line, idx) => (
            <article
              key={`${scenario.id}-line-${idx}`}
              className="kh-dialogue-line"
              data-role={line.speakerRole}
              data-flow-item
            >
              <div className="simple-container justify-between align-center gap-8 wrap">
                <div className="simple-container align-center gap-8">
                  <strong className="body-medium">{line.speaker}</strong>
                  <span
                    className="status-chip"
                    data-tone={
                      line.register === "casual"
                        ? "success"
                        : line.register === "polite"
                          ? "primary"
                          : "alert"
                    }
                  >
                    {line.register === "casual"
                      ? t.flashcards.registerCasual
                      : line.register === "polite"
                        ? t.flashcards.registerPolite
                        : t.flashcards.registerKeigo}
                  </span>
                </div>

                <div className="simple-container gap-6 align-center">
                  <CopySwapButton
                    textToCopy={line.jp}
                    idleLabel={t.common.copy}
                    copiedLabel={t.common.copied}
                    iconOnly
                    ariaLabel={`${t.common.copy} ${line.speaker}`}
                    onCopied={onCopied}
                  />
                  <AudioWaveButton
                    textToSpeak={line.reading}
                    label={t.common.listen}
                    speakingLabel={t.common.speaking}
                    ariaLabel={`${t.common.listen} ${line.speaker}`}
                    onSpeak={onSpeak}
                  />
                </div>
              </div>

              <div lang="ja" className="title-large">
                {line.jp}
              </div>

              {showRomaji && !shadowingMode && (
                <div className="body-small kh-mono kh-muted">{line.romaji}</div>
              )}

              {!shadowingMode && (
                <BridgeGloss en={line.en} esMx={line.esMx} mode={bridgeMode} />
              )}

              <div className="kh-token-pill-row" role="group" aria-label={t.immersion.tapPhraseHint}>
                {line.tokens.map((tok, tIdx) => (
                  <button
                    key={`${tok.surface}-${tIdx}`}
                    type="button"
                    className="kh-token-pill anim-ripple"
                    aria-pressed={
                      selectedToken?.surface === tok.surface && selectedToken?.romaji === tok.romaji
                    }
                    onClick={() => {
                      setActiveToken(tok);
                      onSpeak(tok.reading);
                    }}
                  >
                    <span lang="ja">{tok.surface}</span>
                  </button>
                ))}
              </div>

              {!shadowingMode && (
                <PrettyAccordion title={t.immersion.culturalNoteAccordion} icon="info">
                  {line.culturalNote}
                </PrettyAccordion>
              )}
            </article>
          ))}
        </section>

        <aside className="kh-panel kh-panel--raised gap-16" aria-label={t.immersion.phraseXRay}>
          <div className="kh-section-head">
            <h2>{t.immersion.phraseXRay}</h2>
            <span className="body-small kh-muted">{t.immersion.tapPhraseHint}</span>
          </div>

          {selectedToken ? (
            <>
              <div className="simple-container justify-between align-center gap-12">
                <div>
                  <div lang="ja" className="headline-medium">
                    <SlotHeadline text={selectedToken.surface} lang="ja" />
                  </div>
                  <div className="body-small kh-muted">
                    <span lang="ja">{selectedToken.reading}</span> ·{" "}
                    <span className="kh-mono">{selectedToken.romaji}</span>
                  </div>
                </div>
                <div className="simple-container gap-6 align-center">
                  <CopySwapButton
                    textToCopy={selectedToken.surface}
                    idleLabel={t.common.copy}
                    copiedLabel={t.common.copied}
                    iconOnly
                    ariaLabel={`${t.common.copy} ${selectedToken.surface}`}
                    onCopied={onCopied}
                  />
                  <AudioWaveButton
                    textToSpeak={selectedToken.reading}
                    iconOnly
                    ariaLabel={`${t.common.listen} ${selectedToken.surface}`}
                    className="style-7 primary-container on-primary-container-text for-icon rounded anim-ripple"
                    onSpeak={onSpeak}
                  />
                </div>
              </div>

              <span className="status-chip" data-tone="primary">
                {selectedToken.grammarTag}
              </span>

              <BridgeGloss
                en={selectedToken.en}
                esMx={selectedToken.esMx}
                mode={bridgeMode}
                hero
              />
            </>
          ) : (
            <p className="body-small kh-muted">{t.immersion.selectTokenHint}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
