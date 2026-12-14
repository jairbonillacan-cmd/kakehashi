import { useEffect, useRef, useState } from "react";
import {
  ALL_KANA,
  HIRAGANA_LIST,
  KANA_ROW_LABELS,
  KANA_VOWEL_HEADERS,
  KATAKANA_LIST,
} from "../data/kana.ts";
import type { KanaId, KanaItem, KanaScript, KanaStat, UiLocale } from "../domain/types.ts";
import { getMessages } from "../i18n/messages.ts";
import { DevandIcon } from "../components/DevandIcon.tsx";
import { AudioWaveButton } from "../components/devand/AudioWaveButton.tsx";
import { CelebrationBurst } from "../components/devand/CelebrationBurst.tsx";
import { CopySwapButton } from "../components/devand/CopySwapButton.tsx";
import { PrettyAccordion } from "../components/devand/PrettyAccordion.tsx";
import { PrettyTabs, type PrettyTabOption } from "../components/devand/PrettyTabs.tsx";
import { RollingStat } from "../components/devand/RollingStat.tsx";
import { SlotHeadline } from "../components/devand/SlotHeadline.tsx";
import { SuccessCheckMark } from "../components/devand/SuccessCheckMark.tsx";

interface KanaDojoViewProps {
  readonly locale: UiLocale;
  readonly kanaStats: Readonly<Record<string, KanaStat>>;
  readonly bestBlitzScore: number;
  readonly onRecordKanaAttempt: (kanaId: KanaId, correct: boolean, elapsedMs: number) => void;
  readonly onFinishBlitz: (score: number) => void;
  readonly onSpeak: (text: string) => void;
  readonly onCopied: (text: string) => void;
}

type DojoTab = "matrix" | "blitz";
type BlitzPoolMode = "hiragana" | "katakana" | "mixed";

const KANA_ROWS: readonly KanaItem["row"][] = [
  "a",
  "k",
  "s",
  "t",
  "n",
  "h",
  "m",
  "y",
  "r",
  "w",
  "n-solo",
];

function pickNextKana(pool: readonly KanaItem[], previousId?: KanaId): KanaItem {
  if (pool.length === 0) return HIRAGANA_LIST[0]!;
  if (pool.length === 1) return pool[0]!;
  const candidates = previousId ? pool.filter((k) => k.id !== previousId) : pool;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx] ?? pool[0]!;
}

export function KanaDojoView({
  locale,
  kanaStats,
  bestBlitzScore,
  onRecordKanaAttempt,
  onFinishBlitz,
  onSpeak,
  onCopied,
}: KanaDojoViewProps) {
  const t = getMessages(locale);
  const [tab, setTab] = useState<DojoTab>("matrix");
  const [script, setScript] = useState<KanaScript>("hiragana");
  const [selectedKana, setSelectedKana] = useState<KanaItem>(HIRAGANA_LIST[0]!);

  // 60-Second Blitz state
  const [blitzPoolMode, setBlitzPoolMode] = useState<BlitzPoolMode>("hiragana");
  const [blitzPhase, setBlitzPhase] = useState<"idle" | "running" | "done">("idle");
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [currentKana, setCurrentKana] = useState<KanaItem>(HIRAGANA_LIST[0]!);
  const [typed, setTyped] = useState("");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [misses, setMisses] = useState<KanaItem[]>([]);
  const [shakeFlag, setShakeFlag] = useState(false);
  const [streakBurstKey, setStreakBurstKey] = useState(0);

  const promptStartedRef = useRef<number>(0);
  const blitzInputRef = useRef<HTMLInputElement>(null);
  const scoreRef = useRef(0);

  const dojoTabs: readonly PrettyTabOption<DojoTab>[] = [
    { value: "matrix", label: t.kana.tabMatrix, icon: "widgets" },
    { value: "blitz", label: t.kana.tabBlitz, icon: "bolt" },
  ];

  const scriptTabs: readonly PrettyTabOption<KanaScript>[] = [
    { value: "hiragana", label: t.kana.hiraganaLabel },
    { value: "katakana", label: t.kana.katakanaLabel },
  ];

  const blitzPoolTabs: readonly PrettyTabOption<BlitzPoolMode>[] = [
    { value: "hiragana", label: t.kana.hiraganaLabel },
    { value: "katakana", label: t.kana.katakanaLabel },
    { value: "mixed", label: t.kana.mixedLabel },
  ];

  const activeList = script === "hiragana" ? HIRAGANA_LIST : KATAKANA_LIST;

  const getBlitzPool = (mode: BlitzPoolMode): readonly KanaItem[] =>
    mode === "hiragana" ? HIRAGANA_LIST : mode === "katakana" ? KATAKANA_LIST : ALL_KANA;

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    if (blitzPhase !== "running") return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setBlitzPhase("done");
          setStreakBurstKey((k) => k + 1);
          onFinishBlitz(scoreRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [blitzPhase, onFinishBlitz]);

  const startBlitz = () => {
    const pool = getBlitzPool(blitzPoolMode);
    const first = pickNextKana(pool);
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    setMisses([]);
    setTyped("");
    setSecondsLeft(60);
    setCurrentKana(first);
    promptStartedRef.current = Date.now();
    setBlitzPhase("running");
    window.setTimeout(() => blitzInputRef.current?.focus(), 0);
  };

  const handleBlitzInputChange = (raw: string) => {
    const clean = raw.trim().toLowerCase();
    setTyped(clean);
    if (blitzPhase !== "running") return;

    if (currentKana.acceptedRomaji.includes(clean)) {
      const elapsed = Date.now() - promptStartedRef.current;
      onRecordKanaAttempt(currentKana.id, true, elapsed);
      const nextCombo = combo + 1;
      setScore((prev) => prev + 1);
      setCombo(nextCombo);
      if (nextCombo > 0 && nextCombo % 5 === 0) {
        setStreakBurstKey((prev) => prev + 1);
      }
      setTyped("");
      const next = pickNextKana(getBlitzPool(blitzPoolMode), currentKana.id);
      setCurrentKana(next);
      promptStartedRef.current = Date.now();
    }
  };

  const handleSkipKana = () => {
    if (blitzPhase !== "running") return;
    const elapsed = Date.now() - promptStartedRef.current;
    onRecordKanaAttempt(currentKana.id, false, elapsed);
    setCombo(0);
    setMisses((prev) => [...prev, currentKana]);
    setTyped("");
    setShakeFlag(true);
    window.setTimeout(() => setShakeFlag(false), 320);
    const next = pickNextKana(getBlitzPool(blitzPoolMode), currentKana.id);
    setCurrentKana(next);
    promptStartedRef.current = Date.now();
    blitzInputRef.current?.focus();
  };

  const getMasteryStatus = (kanaId: KanaId): "mastered" | "shaky" | "new" => {
    const stat = kanaStats[kanaId];
    if (!stat) return "new";
    if (stat.correctCount >= 3 && stat.correctCount >= stat.missCount * 2) return "mastered";
    if (stat.missCount > 0) return "shaky";
    return "new";
  };

  return (
    <div className="simple-container direction-column gap-20">
      {/* Mode & Script Switchers using devand-ui PrettyTabs */}
      <div className="simple-container justify-between align-center gap-12 wrap">
        <PrettyTabs
          options={dojoTabs}
          value={tab}
          onChange={setTab}
          ariaLabel="Kana Dojo mode"
        />

        {tab === "matrix" && (
          <PrettyTabs
            options={scriptTabs}
            value={script}
            onChange={(nextScript) => {
              setScript(nextScript);
              setSelectedKana(nextScript === "hiragana" ? HIRAGANA_LIST[0]! : KATAKANA_LIST[0]!);
            }}
            ariaLabel="Kana script"
            size="sm"
          />
        )}
      </div>

      {tab === "matrix" ? (
        <div className="kh-kana-layout">
          <div className="simple-container direction-column gap-16">
            <section className="kh-panel" aria-label={`${script} matrix`}>
              <div className="kh-section-head">
                <h2>
                  {script === "hiragana" ? "Hiragana · ひらがな" : "Katakana · カタカナ"}
                </h2>
                <span className="body-small kh-muted">{t.kana.vowelParityHint}</span>
              </div>

              <div className="kh-kana-matrix">
                <div />
                {KANA_VOWEL_HEADERS.map((vowel) => (
                  <div key={vowel} className="kh-kana-col-head">
                    -{vowel}
                  </div>
                ))}

                {KANA_ROWS.map((rowKey) => {
                  const rowItems = activeList.filter((item) => item.row === rowKey);
                  return [
                    <div key={`lbl-${rowKey}`} className="kh-kana-row-label">
                      {KANA_ROW_LABELS[rowKey]}
                    </div>,
                    ...[0, 1, 2, 3, 4].map((colIdx) => {
                      const item = rowItems.find((k) => k.col === colIdx);
                      if (!item) {
                        return <div key={`empty-${rowKey}-${colIdx}`} aria-hidden="true" />;
                      }
                      const mastery = getMasteryStatus(item.id);
                      const isSelected = selectedKana.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className="kh-kana-cell anim-ripple"
                          data-mastery={mastery}
                          aria-pressed={isSelected}
                          aria-label={`${item.char}, romaji ${item.romaji}, status ${mastery}`}
                          onClick={() => {
                            setSelectedKana(item);
                            onSpeak(item.char);
                          }}
                        >
                          {mastery === "mastered" && (
                            <span className="kh-kana-status-glyph" aria-hidden="true">
                              ✓
                            </span>
                          )}
                          {mastery === "shaky" && (
                            <span className="kh-kana-status-glyph" aria-hidden="true">
                              !
                            </span>
                          )}
                          <span className="kh-kana-char" lang="ja">
                            {item.char}
                          </span>
                          <span className="kh-kana-romaji">{item.romaji}</span>
                        </button>
                      );
                    }),
                  ];
                })}
              </div>
            </section>

            {/* Smooth Native CSS PrettyDetails Accordions */}
            <div className="simple-container direction-column gap-8">
              <PrettyAccordion
                title={t.kana.accordionVowelsTitle}
                icon="bridge"
                groupName="kana-guides"
              >
                {locale === "es-MX" ? (
                  <>
                    Las vocales <span lang="ja">あ い う え お</span> son monoptongos puros e
                    idénticos a <span lang="es-MX">a, i, u, e, o</span> del español — sin arrastres
                    del inglés. La fila <span lang="ja">ら り る れ ろ</span> usa la misma{" "}
                    <span lang="es-MX">r</span> suave de <span lang="es-MX">cara</span> y{" "}
                    <span lang="es-MX">pero</span>.
                  </>
                ) : (
                  <>
                    Japanese vowels <span lang="ja">あ い う え お</span> are crisp, pure monophthongs
                    identical to Spanish <span lang="es-MX">a, i, u, e, o</span> — zero English glide
                    drift. The <span lang="ja">ら り る れ ろ</span> row uses the exact single alveolar
                    tap <span lang="es-MX">r</span> from <span lang="es-MX">cara</span> and{" "}
                    <span lang="es-MX">pero</span>.
                  </>
                )}
              </PrettyAccordion>

              <PrettyAccordion
                title={t.kana.accordionDakutenTitle}
                icon="auto_awesome"
                groupName="kana-guides"
              >
                {locale === "es-MX" ? (
                  <>
                    Dos comillas (<span lang="ja">゛</span>) sonorizan una fila:{" "}
                    <span lang="ja">か→が</span>, <span lang="ja">さ→ざ</span>,{" "}
                    <span lang="ja">た→だ</span>, <span lang="ja">は→ば</span>. El círculo (
                    <span lang="ja">゜</span>) cambia <span lang="ja">は→ぱ</span>. La{" "}
                    <span lang="ja">っ</span> pequeña marca 1 tiempo de silencio antes de la
                    consonante siguiente (<span lang="ja">きって</span> ={" "}
                    <span className="kh-mono">kit·te</span>, estampilla).
                  </>
                ) : (
                  <>
                    Adding two marks (<span lang="ja">゛</span>) voices a row:{" "}
                    <span lang="ja">か→が</span>, <span lang="ja">さ→ざ</span>,{" "}
                    <span lang="ja">た→だ</span>, <span lang="ja">は→ば</span>. Adding a small circle (
                    <span lang="ja">゜</span>) turns <span lang="ja">は→ぱ</span>. A small{" "}
                    <span lang="ja">っ</span> holds a 1-mora silence before the next consonant (
                    <span lang="ja">きって</span> = <span className="kh-mono">kit·te</span>, stamp).
                  </>
                )}
              </PrettyAccordion>
            </div>
          </div>

          {/* Acoustic & Mnemonic Inspector with Spring-Pop Glyph + SlotHeadline */}
          <aside className="kh-panel kh-panel--raised gap-16" aria-label="Selected kana details">
            <div className="simple-container justify-between align-center">
              <div className="simple-container align-center gap-16">
                <span key={selectedKana.id} className="display-large kh-glyph-pop" lang="ja">
                  {selectedKana.char}
                </span>
                <div>
                  <div className="headline-small kh-mono">
                    <SlotHeadline text={selectedKana.romaji} />
                  </div>
                  <span className="body-small kh-muted">
                    {selectedKana.script === "hiragana" ? "Hiragana" : "Katakana"} ·{" "}
                    {KANA_ROW_LABELS[selectedKana.row]}
                  </span>
                </div>
              </div>
              <div className="simple-container gap-6 align-center">
                <CopySwapButton
                  textToCopy={selectedKana.char}
                  idleLabel={t.common.copy}
                  copiedLabel={t.common.copied}
                  iconOnly
                  ariaLabel={`${t.common.copy} ${selectedKana.char}`}
                  onCopied={onCopied}
                />
                <AudioWaveButton
                  textToSpeak={selectedKana.char}
                  iconOnly
                  ariaLabel={`${t.common.listen} ${selectedKana.char}`}
                  className="style-7 primary-container on-primary-container-text for-icon rounded anim-ripple"
                  onSpeak={onSpeak}
                />
              </div>
            </div>

            <div className="kh-bridge-callout">
              <span className="status-chip" data-tone="success">
                {t.kana.esPhoneticAnchor}
              </span>
              <p className="body-medium" style={{ margin: 0 }}>
                {selectedKana.esAnchor}
              </p>
            </div>

            <div className="kh-bridge-callout">
              <span className="status-chip" data-tone="primary">
                {t.kana.enContrast}
              </span>
              <p className="body-small kh-muted" style={{ margin: 0 }}>
                {selectedKana.enContrast}
              </p>
            </div>

            <div className="kh-bridge-callout">
              <span className="kh-tag">{t.kana.visualMnemonic}</span>
              <p className="body-small" style={{ margin: 0 }}>
                {selectedKana.mnemonic}
              </p>
            </div>

            <div className="kh-bridge-callout">
              <div className="simple-container justify-between align-center">
                <span lang="ja" className="title-medium">
                  {selectedKana.sampleWord.jp}
                </span>
                <div className="simple-container gap-6 align-center">
                  <CopySwapButton
                    textToCopy={selectedKana.sampleWord.jp}
                    idleLabel={t.common.copy}
                    copiedLabel={t.common.copied}
                    iconOnly
                    ariaLabel={`${t.common.copy} ${selectedKana.sampleWord.jp}`}
                    onCopied={onCopied}
                  />
                  <AudioWaveButton
                    textToSpeak={selectedKana.sampleWord.reading}
                    label={t.kana.sampleWordBtn}
                    speakingLabel={t.common.speaking}
                    ariaLabel={`${t.common.listen} ${selectedKana.sampleWord.jp}`}
                    onSpeak={onSpeak}
                  />
                </div>
              </div>
              <div className="body-small kh-muted">
                <span lang="es-MX">{selectedKana.sampleWord.esMx}</span> ·{" "}
                <span lang="en">{selectedKana.sampleWord.en}</span>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        /* 60-Second Kana Blitz Arena */
        <section className="kh-panel gap-20" aria-label={t.kana.blitzTitle}>
          <div className="simple-container justify-between align-center gap-12 wrap">
            {blitzPhase !== "running" ? (
              <PrettyTabs
                options={blitzPoolTabs}
                value={blitzPoolMode}
                onChange={setBlitzPoolMode}
                ariaLabel="Blitz character pool"
                size="sm"
              />
            ) : (
              <span className="status-chip" data-tone="primary">
                {blitzPoolMode}
              </span>
            )}

            <div className="simple-container gap-16 align-center kh-mono">
              <span>
                {t.kana.timeLabel}: <strong>{secondsLeft}s</strong>
              </span>
              <span>
                {t.kana.scoreLabel}: <strong><RollingStat value={score} /></strong>
              </span>
              <span className="kh-celebration-anchor">
                <CelebrationBurst burstKey={streakBurstKey} />
                {t.kana.comboLabel}: <strong><RollingStat value={combo} />x</strong>
              </span>
              <span className="kh-muted">
                {t.kana.bestLabel}: {Math.max(bestBlitzScore, score)}
              </span>
            </div>
          </div>

          {blitzPhase === "idle" && (
            <div className="kh-blitz-stage kh-hero-ambient">
              <h2 className="headline-medium">{t.kana.blitzTitle}</h2>
              <p className="body-medium kh-muted" style={{ maxWidth: "460px", margin: 0 }}>
                {t.kana.blitzDesc}
              </p>
              <button
                type="button"
                className="style-3 primary-container on-primary-container-text variant-bright anim-ripple"
                onClick={startBlitz}
              >
                <DevandIcon name="play_arrow" size={20} />
                <span>{t.kana.startSprint}</span>
              </button>
            </div>
          )}

          {blitzPhase === "running" && (
            <div className="kh-blitz-stage">
              <span className="status-chip" data-tone="primary">
                {currentKana.script === "hiragana" ? "Hiragana" : "Katakana"}
              </span>
              <div
                className={`kh-blitz-char ${shakeFlag ? "anim-error-shake" : ""}`}
                lang="ja"
                aria-live="polite"
              >
                {currentKana.char}
              </div>

              <input
                ref={blitzInputRef}
                type="text"
                className="style-2 kh-blitz-input"
                aria-label="Type romaji for shown kana"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={typed}
                placeholder="romaji"
                onChange={(e) => handleBlitzInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSkipKana();
                  }
                }}
              />

              <div className="simple-container gap-8 align-center">
                <AudioWaveButton
                  textToSpeak={currentKana.char}
                  label={t.kana.hearBtn}
                  speakingLabel={t.common.speaking}
                  ariaLabel={`${t.kana.hearBtn} ${currentKana.char}`}
                  onSpeak={onSpeak}
                />
                <button
                  type="button"
                  className="style-7 slim rounded anim-ripple"
                  onClick={handleSkipKana}
                >
                  <span>{t.kana.revealSkip}</span>
                  <kbd className="kh-kbd">Enter</kbd>
                </button>
              </div>
            </div>
          )}

          {blitzPhase === "done" && (
            <div className="kh-blitz-stage kh-hero-ambient">
              <div className="kh-celebration-anchor">
                <CelebrationBurst burstKey={streakBurstKey} />
                <SuccessCheckMark size={52} active />
              </div>
              <span className="status-chip animation-spring-pop" data-tone="success">
                {t.kana.sprintComplete}
              </span>
              <div className="display-medium kh-mono">{score} kana / min</div>
              <p className="body-medium kh-muted" style={{ margin: 0 }}>
                {misses.length === 0
                  ? t.kana.cleanSprintMsg
                  : `${t.kana.missedPrefix} ${misses.length}`}
              </p>

              {misses.length > 0 && (
                <div className="simple-container wrap justify-center gap-8">
                  {misses.map((item, idx) => (
                    <button
                      key={`${item.id}-${idx}`}
                      type="button"
                      className="kh-kana-cell"
                      style={{ minInlineSize: "68px" }}
                      onClick={() => onSpeak(item.char)}
                    >
                      <span className="kh-kana-char" lang="ja">
                        {item.char}
                      </span>
                      <span className="kh-kana-romaji">{item.romaji}</span>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="style-3 primary-container on-primary-container-text variant-bright anim-ripple"
                onClick={startBlitz}
              >
                <DevandIcon name="refresh" size={16} />
                <span>{t.kana.runAgain}</span>
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
