import { useEffect, useState } from "react";
import {
  computeDeckSummary,
  createInitialProgress,
  isCardDue,
  previewIntervals,
} from "../domain/fsrs.ts";
import type {
  BridgeType,
  CardId,
  DeckId,
  FsrsCardProgress,
  FsrsRating,
  LearnerPreferences,
  StudyCard,
} from "../domain/types.ts";
import { STUDY_DECKS } from "../data/cards.ts";
import { getMessages } from "../i18n/messages.ts";
import { useSwipeCard, type SwipeDirection } from "../hooks/useSwipeCard.ts";
import { BridgeGloss } from "../components/BridgeGloss.tsx";
import { DevandIcon } from "../components/DevandIcon.tsx";
import { JapaneseRubyText, PitchAccentRail } from "../components/JapaneseText.tsx";
import { AudioWaveButton } from "../components/devand/AudioWaveButton.tsx";
import { CelebrationBurst } from "../components/devand/CelebrationBurst.tsx";
import { CopySwapButton } from "../components/devand/CopySwapButton.tsx";
import { HoldConfirmButton } from "../components/devand/HoldConfirmButton.tsx";
import { MasteryRing } from "../components/devand/MasteryRing.tsx";
import { SlotHeadline } from "../components/devand/SlotHeadline.tsx";
import { SuccessCheckMark } from "../components/devand/SuccessCheckMark.tsx";
import { ToggletipButton } from "../components/devand/TooltipHint.tsx";

interface FlashcardsViewProps {
  readonly allCards: readonly StudyCard[];
  readonly progressByCard: Readonly<Record<string, FsrsCardProgress>>;
  readonly preferences: LearnerPreferences;
  readonly selectedDeckId: DeckId | "all";
  readonly pinnedCardId: CardId | null;
  readonly nowMs: number;
  readonly onSelectDeck: (deckId: DeckId | "all") => void;
  readonly onGradeCard: (cardId: CardId, rating: FsrsRating) => void;
  readonly onDeleteCustomCard: (cardId: CardId) => void;
  readonly onOpenCreateCard: (originEl: HTMLElement | null) => void;
  readonly onSpeak: (text: string) => void;
  readonly onCopied: (text: string) => void;
}

export function FlashcardsView({
  allCards,
  progressByCard,
  preferences,
  selectedDeckId,
  pinnedCardId,
  nowMs,
  onSelectDeck,
  onGradeCard,
  onDeleteCustomCard,
  onOpenCreateCard,
  onSpeak,
  onCopied,
}: FlashcardsViewProps) {
  const t = getMessages(preferences.uiLocale);
  const [revealed, setRevealed] = useState(false);
  const [instantReveal, setInstantReveal] = useState(false);
  const [practiceAllMode, setPracticeAllMode] = useState(false);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [clearBurstKey, setClearBurstKey] = useState(0);

  const deckCards =
    selectedDeckId === "all"
      ? allCards
      : allCards.filter((card) => card.deckId === selectedDeckId);

  const dueCards = deckCards.filter((card) => isCardDue(progressByCard[card.id], nowMs));
  const activePool = practiceAllMode ? deckCards : dueCards;

  const pinnedCard = pinnedCardId ? deckCards.find((c) => c.id === pinnedCardId) : undefined;
  const activeCard =
    pinnedCard ??
    (activePool.length > 0 ? activePool[practiceIndex % activePool.length] : undefined);

  const activeProgress = activeCard
    ? progressByCard[activeCard.id] ?? createInitialProgress(activeCard.id, nowMs)
    : null;

  const intervals = activeProgress ? previewIntervals(activeProgress, nowMs) : null;
  const deckStats = computeDeckSummary(deckCards, progressByCard, nowMs);
  const deckClearPct =
    deckStats.total > 0
      ? Math.round(((deckStats.total - deckStats.dueCount) / deckStats.total) * 100)
      : 100;

  const bridgeLabel = (bridgeType: BridgeType): { label: string; tone: "primary" | "success" | "alert" } => {
    switch (bridgeType) {
      case "es-phonetic":
        return { label: t.flashcards.bridgeEsPhonetic, tone: "success" };
      case "es-grammar":
        return { label: t.flashcards.bridgeEsGrammar, tone: "success" };
      case "es-cognate":
        return { label: t.flashcards.bridgeEsCognate, tone: "success" };
      case "en-katakana":
        return { label: t.flashcards.bridgeEnKatakana, tone: "primary" };
      case "cultural-register":
        return { label: t.flashcards.bridgeCultural, tone: "primary" };
      case "false-friend":
        return { label: t.flashcards.bridgeFalseFriend, tone: "alert" };
    }
  };

  const ratingMeta: readonly { rating: FsrsRating; label: string; keycap: string }[] = [
    { rating: 1, label: t.flashcards.ratingAgain, keycap: "1" },
    { rating: 2, label: t.flashcards.ratingHard, keycap: "2" },
    { rating: 3, label: t.flashcards.ratingGood, keycap: "3" },
    { rating: 4, label: t.flashcards.ratingEasy, keycap: "4" },
  ];

  const commitGrade = (rating: FsrsRating) => {
    if (!activeCard) return;
    if (!practiceAllMode && dueCards.length === 1 && rating !== 1) {
      setClearBurstKey((prev) => prev + 1);
    }
    onGradeCard(activeCard.id, rating);
    setRevealed(false);
    setInstantReveal(false);
    if (practiceAllMode) {
      setPracticeIndex((prev) => prev + 1);
    }
  };

  const handleSwipeCommit = (direction: SwipeDirection) => {
    if (!activeCard) return;
    if (!revealed) {
      setInstantReveal(false);
      setRevealed(true);
      return;
    }
    if (direction === "left") commitGrade(1);
    else if (direction === "right") commitGrade(3);
    else commitGrade(4);
  };

  const {
    setShellEl,
    setLeftBadgeEl,
    setRightBadgeEl,
    setUpBadgeEl,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
  } = useSwipeCard({
    enabled: Boolean(activeCard),
    reducedMotion: preferences.reducedMotionOverride,
    onCommitSwipe: handleSwipeCommit,
    onTap: () => {
      setInstantReveal(false);
      setRevealed((prev) => !prev);
    },
  });

  // Keyboard shortcuts: 0ms instant response (Emil Kowalski high-frequency rule)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector("dialog[open]")) return;
      if (!activeCard) return;

      if (event.code === "Space") {
        event.preventDefault();
        setInstantReveal(true);
        setRevealed((prev) => !prev);
      } else if (event.key.toLowerCase() === "a") {
        event.preventDefault();
        onSpeak(activeCard.reading);
      } else if (
        revealed &&
        (event.key === "1" || event.key === "2" || event.key === "3" || event.key === "4")
      ) {
        event.preventDefault();
        const rating = Number(event.key) as FsrsRating;
        onGradeCard(activeCard.id, rating);
        setRevealed(false);
        setInstantReveal(true);
        if (practiceAllMode) {
          setPracticeIndex((prev) => prev + 1);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCard, revealed, practiceAllMode, onGradeCard, onSpeak]);

  return (
    <div className="simple-container direction-column gap-20">
      {/* Deck filter bar using devand-ui style-2 playful elastic pills */}
      <div className="simple-container justify-between align-center gap-12 wrap">
        <div className="kh-deck-strip" role="group" aria-label={t.flashcards.allDecks}>
          <button
            type="button"
            className="style-2 playful"
            aria-pressed={selectedDeckId === "all"}
            {...(selectedDeckId === "all" ? { active: "" } : {})}
            onClick={() => {
              onSelectDeck("all");
              setRevealed(false);
              setPracticeIndex(0);
            }}
          >
            <span>{t.flashcards.allDecks}</span>
            <span className="kh-mono">({allCards.length})</span>
          </button>

          {STUDY_DECKS.map((deck) => {
            const count = allCards.filter((c) => c.deckId === deck.id).length;
            const isSelected = selectedDeckId === deck.id;
            return (
              <button
                key={deck.id}
                type="button"
                className="style-2 playful"
                aria-pressed={isSelected}
                {...(isSelected ? { active: "" } : {})}
                onClick={() => {
                  onSelectDeck(deck.id);
                  setRevealed(false);
                  setPracticeIndex(0);
                }}
              >
                <span>{deck.title}</span>
                <span className="kh-mono">({count})</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="style-7 primary-container on-primary-container-text slim rounded style-cap variant-bright anim-ripple"
          onClick={(e) => onOpenCreateCard(e.currentTarget)}
        >
          <DevandIcon name="add" size={16} />
          <span>{t.flashcards.newCard}</span>
        </button>
      </div>

      {/* Main 3D Flip Arena + FSRS Telemetry Rail */}
      <div className="kh-flashcard-layout">
        <section className="kh-panel" aria-label="Flashcard review stage">
          {!activeCard ? (
            <div className="simple-container direction-column align-center justify-center gap-16 padding-32">
              <div className="kh-celebration-anchor">
                <CelebrationBurst burstKey={Math.max(1, clearBurstKey)} />
                <SuccessCheckMark size={56} active />
              </div>
              <h2 className="headline-small">{t.flashcards.queueClearTitle}</h2>
              <p
                className="body-medium kh-muted"
                style={{ textAlign: "center", maxWidth: "420px", margin: 0 }}
              >
                {t.flashcards.queueClearBody}
              </p>
              <div className="simple-container gap-8 wrap justify-center">
                {deckCards.length > 0 && (
                  <button
                    type="button"
                    className="style-7 primary-container on-primary-container-text rounded style-cap variant-bright anim-ripple"
                    onClick={() => {
                      setPracticeAllMode(true);
                      setPracticeIndex(0);
                      setRevealed(false);
                    }}
                  >
                    <DevandIcon name="refresh" size={16} />
                    <span>
                      {t.flashcards.cramAllPrefix} {deckCards.length} {t.flashcards.cramAllSuffix}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  className="style-7 rounded variant-glass anim-ripple"
                  onClick={(e) => onOpenCreateCard(e.currentTarget)}
                >
                  <DevandIcon name="add" size={16} />
                  <span>{t.flashcards.createCard}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="kh-card-stage">
                {/* Physical Deck Depth Stack Layers behind active card */}
                {activePool.length > 2 && <div className="kh-deck-ghost kh-deck-ghost--2" aria-hidden="true" />}
                {activePool.length > 1 && <div className="kh-deck-ghost kh-deck-ghost--1" aria-hidden="true" />}

                <div
                  key={activeCard.id}
                  ref={setShellEl}
                  className="kh-swipe-shell kh-card-deal"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerCancel}
                >
                  <div
                    ref={setLeftBadgeEl}
                    className="kh-swipe-badge kh-swipe-badge--left"
                    aria-hidden="true"
                  >
                    {t.flashcards.ratingAgain}
                  </div>
                  <div
                    ref={setRightBadgeEl}
                    className="kh-swipe-badge kh-swipe-badge--right"
                    aria-hidden="true"
                  >
                    {t.flashcards.ratingGood}
                  </div>
                  <div
                    ref={setUpBadgeEl}
                    className="kh-swipe-badge kh-swipe-badge--up"
                    aria-hidden="true"
                  >
                    {t.flashcards.ratingEasy}
                  </div>

                  {/* True 3D Perspective Card Flip Stage */}
                  <div
                    className="kh-flip-card"
                    data-flipped={revealed ? "true" : "false"}
                    data-instant={instantReveal ? "true" : "false"}
                  >
                    {/* FRONT FACE — Japanese Sculptural Prompt */}
                    <article
                      className="kh-flashcard-surface kh-flip-face kh-flip-face--front"
                      aria-hidden={revealed}
                    >
                      <div className="kh-card-meta-bar">
                        <div className="simple-container gap-8 align-center wrap">
                          <span
                            className="status-chip"
                            data-tone={bridgeLabel(activeCard.bridgeType).tone}
                          >
                            {bridgeLabel(activeCard.bridgeType).label}
                          </span>
                          <span className="kh-tag">
                            {activeCard.register === "casual"
                              ? t.flashcards.registerCasual
                              : activeCard.register === "polite"
                                ? t.flashcards.registerPolite
                                : t.flashcards.registerKeigo}
                          </span>
                        </div>

                        <div className="simple-container gap-8 align-center wrap">
                          <CopySwapButton
                            textToCopy={activeCard.jp}
                            idleLabel={t.common.copy}
                            copiedLabel={t.common.copied}
                            iconOnly
                            ariaLabel={`${t.common.copy} ${activeCard.jp}`}
                            onCopied={onCopied}
                          />
                          <AudioWaveButton
                            textToSpeak={activeCard.reading}
                            label={t.flashcards.audioLabel}
                            speakingLabel={t.common.speaking}
                            ariaLabel={`${t.common.listen} ${activeCard.jp}`}
                            kbd="A"
                            onSpeak={onSpeak}
                          />
                          {activeCard.isCustom && (
                            <HoldConfirmButton
                              label={t.flashcards.holdToDelete}
                              confirmedLabel={t.flashcards.deletedLabel}
                              icon="delete"
                              compact
                              holdDurationMs={750}
                              ariaLabel={`${t.flashcards.holdToDelete} ${activeCard.jp}`}
                              onConfirm={() => onDeleteCustomCard(activeCard.id)}
                            />
                          )}
                        </div>
                      </div>

                      <div className="simple-container direction-column align-center gap-14">
                        <div className="kh-card-jp-hero">
                          <JapaneseRubyText
                            segments={activeCard.rubySegments}
                            showFurigana={preferences.showFurigana}
                          />
                        </div>

                        {preferences.showRomaji && (
                          <div className="kh-card-romaji">{activeCard.romaji}</div>
                        )}

                        {preferences.showPitchAccent && (
                          <div className="simple-container align-center gap-6">
                            <PitchAccentRail pitch={activeCard.pitch} locale={preferences.uiLocale} />
                            <ToggletipButton
                              label={t.flashcards.pitchExplainLabel}
                              title={`${t.overview.pitchGuideTitle} (${activeCard.pitch.pattern})`}
                            >
                              {t.overview.pitchGuideBody}
                            </ToggletipButton>
                          </div>
                        )}
                      </div>

                      <div className="simple-container direction-column align-center gap-8">
                        <button
                          type="button"
                          className="style-3 primary-container on-primary-container-text variant-bright anim-ripple"
                          tabIndex={revealed ? -1 : 0}
                          onClick={() => {
                            setInstantReveal(false);
                            setRevealed(true);
                          }}
                        >
                          <span>{t.flashcards.flipToAnswer}</span>
                          <kbd className="kh-kbd">Space</kbd>
                        </button>
                        <span className="body-small kh-muted">{t.flashcards.flipHint}</span>
                      </div>
                    </article>

                    {/* BACK FACE — Tri-Bridge Answer, Pitch, & Example */}
                    <article
                      className="kh-flashcard-surface kh-flip-face kh-flip-face--back"
                      aria-hidden={!revealed}
                      aria-live="polite"
                    >
                      <div className="kh-card-meta-bar">
                        <div className="simple-container align-center gap-10 wrap">
                          <span className="title-large">
                            <JapaneseRubyText segments={activeCard.rubySegments} showFurigana />
                          </span>
                          <span className="body-small kh-mono kh-muted">{activeCard.romaji}</span>
                        </div>

                        <div className="simple-container gap-6 align-center wrap">
                          <AudioWaveButton
                            textToSpeak={activeCard.reading}
                            label={t.flashcards.audioLabel}
                            speakingLabel={t.common.speaking}
                            ariaLabel={`${t.common.listen} ${activeCard.jp}`}
                            onSpeak={onSpeak}
                          />
                          <button
                            type="button"
                            className="style-7 slim rounded anim-ripple"
                            tabIndex={revealed ? 0 : -1}
                            onClick={() => {
                              setInstantReveal(false);
                              setRevealed(false);
                            }}
                          >
                            <DevandIcon name="refresh" size={14} />
                            <span>{t.flashcards.flipToFront}</span>
                          </button>
                        </div>
                      </div>

                      <div className="simple-container direction-column gap-14">
                        <BridgeGloss
                          en={activeCard.en}
                          esMx={activeCard.esMx}
                          mode={preferences.bridgeMode}
                          hero
                        />

                        <div className="kh-bridge-callout">
                          {(preferences.bridgeMode === "both" ||
                            preferences.bridgeMode === "es-MX") && (
                            <div className="body-small">
                              <strong className="kh-mono">ES-MX Bridge:</strong>{" "}
                              <span lang="es-MX">{activeCard.esBridgeNote}</span>
                            </div>
                          )}
                          {(preferences.bridgeMode === "both" ||
                            preferences.bridgeMode === "en") && (
                            <div className="body-small kh-muted">
                              <strong className="kh-mono">EN Bridge:</strong>{" "}
                              {activeCard.enBridgeNote}
                            </div>
                          )}
                        </div>

                        {activeCard.trapWarning && (
                          <div className="kh-trap-callout">
                            <DevandIcon name="warning" size={16} />
                            <span>{activeCard.trapWarning}</span>
                          </div>
                        )}

                        <div className="kh-bridge-callout">
                          <div className="simple-container justify-between align-center gap-8">
                            <span lang="ja" className="body-medium weight-500">
                              {activeCard.example.jp}
                            </span>
                            <div className="simple-container gap-6 align-center wrap">
                              <CopySwapButton
                                textToCopy={activeCard.example.jp}
                                idleLabel={t.common.copy}
                                copiedLabel={t.common.copied}
                                iconOnly
                                ariaLabel={`${t.common.copy} ${activeCard.example.jp}`}
                                onCopied={onCopied}
                              />
                              <AudioWaveButton
                                textToSpeak={activeCard.example.reading}
                                iconOnly
                                ariaLabel={`${t.common.listen} ${activeCard.example.jp}`}
                                className="style-7 for-icon small rounded anim-ripple"
                                onSpeak={onSpeak}
                              />
                            </div>
                          </div>
                          <BridgeGloss
                            en={activeCard.example.en}
                            esMx={activeCard.example.esMx}
                            mode={preferences.bridgeMode}
                          />
                        </div>
                      </div>
                    </article>
                  </div>
                </div>
              </div>

              {/* FSRS 4-Point Rating Dock */}
              {revealed && intervals && (
                <div
                  className="kh-rating-dock kh-rating-dock--enter"
                  role="group"
                  aria-label="Rate recall difficulty"
                >
                  {ratingMeta.map((item) => (
                    <button
                      key={item.rating}
                      type="button"
                      className="kh-rating-btn anim-ripple"
                      data-rating={item.rating}
                      onClick={() => commitGrade(item.rating)}
                    >
                      <span className="simple-container align-center gap-6">
                        <span className="body-medium weight-500">{item.label}</span>
                        <kbd className="kh-kbd">{item.keycap}</kbd>
                      </span>
                      <span className="body-small kh-mono kh-muted">{intervals[item.rating]}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        {/* Right Telemetry & Controls Sidebar */}
        <aside className="kh-panel gap-16" aria-label={t.flashcards.telemetryHeading}>
          <div className="kh-section-head">
            <h2>{t.flashcards.telemetryHeading}</h2>
            <span className="sb-badge">
              {dueCards.length} {t.flashcards.dueSuffix}
            </span>
          </div>

          <MasteryRing
            percent={deckClearPct}
            label={t.flashcards.sessionReadiness}
            sublabel={`${deckStats.total - deckStats.dueCount} ${t.flashcards.clearedOf} ${deckStats.total}`}
          />

          <div
            className="sb-linear-progress"
            role="progressbar"
            aria-label={t.flashcards.sessionReadiness}
            aria-valuenow={deckStats.masteredCount}
            aria-valuemin={0}
            aria-valuemax={Math.max(1, deckStats.total)}
          >
            <div
              className="sb-linear-progress__bar"
              style={{ inlineSize: `${deckClearPct}%` }}
            />
          </div>

          {activeProgress && (
            <div className="simple-container direction-column gap-8">
              <div className="simple-container justify-between body-small">
                <span className="kh-muted">{t.flashcards.cardState}</span>
                <SlotHeadline text={activeProgress.state} className="kh-mono" />
              </div>
              <div className="simple-container justify-between body-small">
                <span className="kh-muted">{t.flashcards.stability}</span>
                <span className="kh-mono">{activeProgress.stability.toFixed(2)} d</span>
              </div>
              <div className="simple-container justify-between body-small">
                <span className="kh-muted">{t.flashcards.difficulty}</span>
                <span className="kh-mono">{activeProgress.difficulty.toFixed(2)} / 10</span>
              </div>
              <div className="simple-container justify-between body-small">
                <span className="kh-muted">{t.flashcards.reviewsLapses}</span>
                <span className="kh-mono">
                  {activeProgress.reps} / {activeProgress.lapses}
                </span>
              </div>
            </div>
          )}

          <div className="kh-bridge-callout">
            <h3 className="title-small" style={{ margin: 0 }}>
              {t.flashcards.shortcutsHeading}
            </h3>
            <div className="simple-container direction-column gap-6 body-small kh-muted">
              <div className="simple-container justify-between">
                <span>{t.flashcards.shortcutFlip}</span>
                <kbd className="kh-kbd">Space</kbd>
              </div>
              <div className="simple-container justify-between">
                <span>{t.flashcards.shortcutGrade}</span>
                <kbd className="kh-kbd">1–4</kbd>
              </div>
              <div className="simple-container justify-between">
                <span>{t.flashcards.shortcutAudio}</span>
                <kbd className="kh-kbd">A</kbd>
              </div>
              <div className="simple-container justify-between">
                <span>{t.flashcards.shortcutSwipe}</span>
                <span className="kh-mono">← / → / ↑</span>
              </div>
            </div>
          </div>

          {practiceAllMode && (
            <button
              type="button"
              className="style-6"
              onClick={() => {
                setPracticeAllMode(false);
                setPracticeIndex(0);
              }}
            >
              {t.flashcards.returnDueQueue}
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
