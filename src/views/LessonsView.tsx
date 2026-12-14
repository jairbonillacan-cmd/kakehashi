import { useEffect, useRef, useState } from "react";
import { flowIn } from "devand-ui";
import {
  GUIDED_LESSONS,
  type GuidedLesson,
  type LessonAssembleStep,
  type LessonCompareStep,
  type LessonConceptStep,
  type LessonQuizStep,
  type LessonStep,
} from "../data/lessons.ts";
import type { BridgeMode, LessonId, UiLocale } from "../domain/types.ts";
import { getMessages, pickText } from "../i18n/messages.ts";
import type { CustomCardInputDTO } from "../shared/schemas.ts";
import { BridgeGloss } from "../components/BridgeGloss.tsx";
import { DevandIcon } from "../components/DevandIcon.tsx";
import { JapaneseRubyText, PitchAccentRail } from "../components/JapaneseText.tsx";
import { AudioWaveButton } from "../components/devand/AudioWaveButton.tsx";
import { CelebrationBurst } from "../components/devand/CelebrationBurst.tsx";
import { CopySwapButton } from "../components/devand/CopySwapButton.tsx";
import { LearnMoreChevron } from "../components/devand/LearnMoreChevron.tsx";
import { MasteryRing } from "../components/devand/MasteryRing.tsx";
import { RollingStat } from "../components/devand/RollingStat.tsx";
import { SuccessCheckMark } from "../components/devand/SuccessCheckMark.tsx";
import { TiltSurface } from "../components/devand/TiltSurface.tsx";

interface LessonsViewProps {
  readonly locale: UiLocale;
  readonly bridgeMode: BridgeMode;
  readonly showFurigana: boolean;
  readonly showRomaji: boolean;
  readonly showPitchAccent: boolean;
  readonly completedLessonIds: readonly LessonId[];
  readonly lessonXp: number;
  readonly initialLessonId: LessonId | null;
  readonly onCompleteLesson: (lesson: GuidedLesson) => void;
  readonly onPinRewardCard: (card: CustomCardInputDTO) => void;
  readonly onSpeak: (text: string) => void;
  readonly onCopied: (text: string) => void;
}

export function LessonsView({
  locale,
  bridgeMode,
  showFurigana,
  showRomaji,
  showPitchAccent,
  completedLessonIds,
  lessonXp,
  initialLessonId,
  onCompleteLesson,
  onPinRewardCard,
  onSpeak,
  onCopied,
}: LessonsViewProps) {
  const t = getMessages(locale);
  const [activeLessonId, setActiveLessonId] = useState<LessonId | null>(initialLessonId);
  const [stepIdx, setStepIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<"forward" | "backward">("forward");
  const [completedPlayer, setCompletedPlayer] = useState(false);
  const [pinnedReward, setPinnedReward] = useState(false);

  // Per-step interactive states
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [quizResult, setQuizResult] = useState<"idle" | "correct" | "wrong">("idle");
  const [shakeTick, setShakeTick] = useState(0);
  const [burstTick, setBurstTick] = useState(0);
  const [pickedTileIds, setPickedTileIds] = useState<string[]>([]);
  const [assembleResult, setAssembleResult] = useState<"idle" | "correct" | "wrong">("idle");
  const [comparedSide, setComparedSide] = useState<"left" | "right" | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);

  const activeLesson = activeLessonId
    ? GUIDED_LESSONS.find((l) => l.id === activeLessonId) ?? null
    : null;

  // Choreographed map card stagger on return to curriculum map
  useEffect(() => {
    if (activeLesson !== null) return;
    const el = mapRef.current;
    if (!el) return;
    flowIn(el, {
      target: "[data-lesson-card]",
      animationStyle: 2,
      startScale: 0.96,
      duration: 240,
      stagger: 38,
      blur: 4,
      delay: 15,
    });
  }, [activeLesson]);

  const resetStepInteraction = () => {
    setSelectedOptionId(null);
    setQuizResult("idle");
    setPickedTileIds([]);
    setAssembleResult("idle");
    setComparedSide(null);
  };

  const openLesson = (lessonId: LessonId) => {
    setActiveLessonId(lessonId);
    setStepIdx(0);
    setSlideDir("forward");
    setCompletedPlayer(false);
    setPinnedReward(false);
    resetStepInteraction();
  };

  const exitLesson = () => {
    setActiveLessonId(null);
    setCompletedPlayer(false);
    resetStepInteraction();
  };

  const goStep = (nextIdx: number) => {
    if (!activeLesson) return;
    setSlideDir(nextIdx >= stepIdx ? "forward" : "backward");
    if (nextIdx >= activeLesson.steps.length) {
      setCompletedPlayer(true);
      setBurstTick((prev) => prev + 1);
      onCompleteLesson(activeLesson);
      return;
    }
    setStepIdx(Math.max(0, nextIdx));
    resetStepInteraction();
  };

  const nextRecommendedLesson =
    GUIDED_LESSONS.find((l) => !completedLessonIds.includes(l.id)) ?? GUIDED_LESSONS[0]!;
  const coursePct = Math.round(
    (completedLessonIds.length / Math.max(1, GUIDED_LESSONS.length)) * 100
  );

  // =========================================================================
  // VIEW A: Guided Curriculum Map
  // =========================================================================
  if (!activeLesson) {
    const units = [1, 2, 3] as const;

    return (
      <div className="simple-container direction-column gap-24">
        {/* Curriculum Hero Banner with Ambient Theme Sheen */}
        <section className="kh-panel kh-panel--raised kh-hero-ambient kh-enter-lead">
          <div className="simple-container justify-between align-center gap-20 wrap">
            <div className="simple-container direction-column gap-10" style={{ maxWidth: "640px" }}>
              <div className="simple-container align-center gap-8 wrap">
                <span className="status-chip" data-tone="success">
                  {t.lessons.unitPrefix} {nextRecommendedLesson.unitNumber} ·{" "}
                  {pickText(nextRecommendedLesson.unitTitle, locale)}
                </span>
                <span className="status-chip" data-tone="primary">
                  {nextRecommendedLesson.jlpt} · {nextRecommendedLesson.minutes}{" "}
                  {t.lessons.minSuffix}
                </span>
              </div>

              <h2 className="headline-small" style={{ margin: 0 }}>
                {pickText(nextRecommendedLesson.title, locale)}
              </h2>
              <p className="body-medium kh-muted" style={{ margin: 0 }}>
                {pickText(nextRecommendedLesson.summary, locale)}
              </p>

              <div className="simple-container align-center gap-10 wrap" style={{ marginBlockStart: "4px" }}>
                <button
                  type="button"
                  className="style-3 primary-container on-primary-container-text variant-bright anim-ripple kh-learn-btn"
                  onClick={() => openLesson(nextRecommendedLesson.id)}
                >
                  <DevandIcon name="play_arrow" size={18} />
                  <span>
                    {completedLessonIds.includes(nextRecommendedLesson.id)
                      ? t.lessons.reviewLessonCta
                      : t.lessons.continueTrackCta}
                  </span>
                  <LearnMoreChevron />
                </button>
              </div>
            </div>

            <div className="kh-lesson-hero-stats">
              <MasteryRing
                percent={coursePct}
                label={t.lessons.courseProgress}
                sublabel={`${completedLessonIds.length}/${GUIDED_LESSONS.length} ${t.lessons.lessonsDoneLabel}`}
                size={64}
              />
              <div className="kh-bridge-callout" style={{ minInlineSize: "136px" }}>
                <span className="label-small kh-muted">{t.lessons.totalXpLabel}</span>
                <span className="headline-small kh-mono">
                  <RollingStat value={lessonXp} /> XP
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Unit Groups + Interactive Lesson Cards */}
        <div ref={mapRef} className="simple-container direction-column gap-24">
          {units.map((unitNum) => {
            const unitLessons = GUIDED_LESSONS.filter((l) => l.unitNumber === unitNum);
            const firstUnitLesson = unitLessons[0];
            if (!firstUnitLesson) return null;

            return (
              <section key={unitNum} className="simple-container direction-column gap-12">
                <div className="kh-section-head">
                  <div className="simple-container align-center gap-8">
                    <span className="sb-badge">U{unitNum}</span>
                    <h2>{pickText(firstUnitLesson.unitTitle, locale)}</h2>
                  </div>
                  <span className="body-small kh-muted kh-mono">
                    {unitLessons.filter((l) => completedLessonIds.includes(l.id)).length}/
                    {unitLessons.length}
                  </span>
                </div>

                <div className="kh-lessons-grid">
                  {unitLessons.map((lesson) => {
                    const isDone = completedLessonIds.includes(lesson.id);
                    const isNext = lesson.id === nextRecommendedLesson.id && !isDone;

                    return (
                      <article
                        key={lesson.id}
                        data-lesson-card
                        className={`kh-lesson-card ${isNext ? "kh-lesson-card--next" : ""}`}
                      >
                        <div className="simple-container justify-between align-start gap-12">
                          <span className="kh-lesson-glyph" lang="ja" aria-hidden="true">
                            {lesson.heroGlyph}
                          </span>
                          <div className="simple-container align-center gap-6">
                            <span
                              className="status-chip"
                              data-tone={isDone ? "success" : isNext ? "primary" : "alert"}
                            >
                              {isDone && <DevandIcon name="check" size={12} />}
                              <span>
                                {isDone
                                  ? t.lessons.statusCompleted
                                  : isNext
                                    ? t.lessons.statusUpNext
                                    : t.lessons.statusReady}
                              </span>
                            </span>
                            <span className="label-small kh-mono kh-muted">+{lesson.xpReward} XP</span>
                          </div>
                        </div>

                        <div className="simple-container direction-column gap-4">
                          <h3 className="title-medium" style={{ margin: 0 }}>
                            {lesson.order}. {pickText(lesson.title, locale)}
                          </h3>
                          <p className="body-small kh-muted" style={{ margin: 0 }}>
                            {pickText(lesson.summary, locale)}
                          </p>
                        </div>

                        <div className="simple-container justify-between align-center gap-8" style={{ marginBlockStart: "auto" }}>
                          <span className="label-small kh-mono kh-muted">
                            {lesson.steps.length} {t.lessons.stepsSuffix} · {lesson.minutes}{" "}
                            {t.lessons.minSuffix} · {lesson.jlpt}
                          </span>
                          <button
                            type="button"
                            className={`style-7 slim rounded anim-ripple kh-learn-btn ${
                              isNext ? "primary-container on-primary-container-text variant-bright" : ""
                            }`}
                            onClick={() => openLesson(lesson.id)}
                          >
                            <span>
                              {isDone ? t.lessons.reviewLessonCta : t.lessons.startLessonCta}
                            </span>
                            <LearnMoreChevron size={14} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW B: Lesson Complete Celebration Screen
  // =========================================================================
  if (completedPlayer) {
    const nextLesson = GUIDED_LESSONS.find((l) => l.order === activeLesson.order + 1) ?? null;

    return (
      <section className="kh-panel kh-panel--raised kh-hero-ambient kh-lesson-complete">
        <div className="kh-celebration-anchor">
          <CelebrationBurst burstKey={burstTick} />
          <SuccessCheckMark size={64} active />
        </div>

        <span className="status-chip animation-spring-pop" data-tone="success">
          +{activeLesson.xpReward} XP · {pickText(activeLesson.title, locale)}
        </span>

        <h2 className="headline-medium" style={{ margin: 0 }}>
          {t.lessons.lessonCompleteTitle}
        </h2>
        <p className="body-medium kh-muted" style={{ maxWidth: "480px", margin: 0 }}>
          {t.lessons.lessonCompleteSub}
        </p>

        {/* Key phrase takeaway card */}
        <div className="kh-bridge-callout" style={{ inlineSize: "100%", maxWidth: "460px", textAlign: "start" }}>
          <div className="simple-container justify-between align-center gap-8">
            <span lang="ja" className="title-large">
              {activeLesson.rewardCard.jp}
            </span>
            <AudioWaveButton
              textToSpeak={activeLesson.rewardCard.reading}
              label={t.common.listen}
              speakingLabel={t.common.speaking}
              ariaLabel={`${t.common.listen} ${activeLesson.rewardCard.jp}`}
              onSpeak={onSpeak}
            />
          </div>
          <BridgeGloss
            en={activeLesson.rewardCard.en}
            esMx={activeLesson.rewardCard.esMx}
            mode={bridgeMode}
          />
        </div>

        <div className="simple-container wrap justify-center gap-10">
          <button
            type="button"
            className="style-7 rounded variant-glass anim-ripple"
            disabled={pinnedReward}
            onClick={() => {
              setPinnedReward(true);
              onPinRewardCard(activeLesson.rewardCard);
            }}
          >
            <DevandIcon name={pinnedReward ? "check" : "add"} size={16} />
            <span>{pinnedReward ? t.lessons.vocabPinned : t.lessons.pinVocabToFsrs}</span>
          </button>

          {nextLesson && (
            <button
              type="button"
              className="style-3 primary-container on-primary-container-text variant-bright anim-ripple kh-learn-btn"
              onClick={() => openLesson(nextLesson.id)}
            >
              <span>
                {t.lessons.nextLessonCta}: {nextLesson.order}. {pickText(nextLesson.title, locale)}
              </span>
              <LearnMoreChevron />
            </button>
          )}

          <button type="button" className="style-7 rounded anim-ripple" onClick={exitLesson}>
            <span>{t.lessons.backToCurriculum}</span>
          </button>
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW C: Interactive Multi-Step Lesson Player
  // =========================================================================
  const currentStep: LessonStep = activeLesson.steps[stepIdx] ?? activeLesson.steps[0]!;
  const stepPct = Math.round(((stepIdx + 1) / Math.max(1, activeLesson.steps.length)) * 100);
  const isLastStep = stepIdx >= activeLesson.steps.length - 1;

  const canAdvance =
    currentStep.kind === "concept" ||
    currentStep.kind === "compare" ||
    (currentStep.kind === "quiz" && quizResult === "correct") ||
    (currentStep.kind === "assemble" && assembleResult === "correct");

  const renderConceptStep = (step: LessonConceptStep) => (
    <div className="simple-container direction-column gap-18">
      <div className="simple-container justify-between align-center gap-8 wrap">
        <span className="status-chip" data-tone="primary">
          {pickText(step.badge, locale)}
        </span>
        <div className="simple-container gap-6 align-center">
          <CopySwapButton
            textToCopy={step.jp}
            idleLabel={t.common.copy}
            copiedLabel={t.common.copied}
            iconOnly
            ariaLabel={`${t.common.copy} ${step.jp}`}
            onCopied={onCopied}
          />
          <AudioWaveButton
            textToSpeak={step.reading}
            label={t.common.listen}
            speakingLabel={t.common.speaking}
            ariaLabel={`${t.common.listen} ${step.jp}`}
            onSpeak={onSpeak}
          />
        </div>
      </div>

      <h2 className="headline-small" style={{ margin: 0 }}>
        {pickText(step.title, locale)}
      </h2>

      <TiltSurface className="kh-panel kh-tilt-panel gap-14">
        <div className="simple-container justify-between align-center gap-16 wrap">
          <div>
            <div className="kh-card-jp-hero" style={{ textAlign: "start" }}>
              <JapaneseRubyText segments={step.rubySegments} showFurigana={showFurigana} />
            </div>
            {showRomaji && <div className="body-small kh-mono kh-muted">{step.romaji}</div>}
          </div>
          {showPitchAccent && <PitchAccentRail pitch={step.pitch} locale={locale} />}
        </div>

        <BridgeGloss en={step.glossEn} esMx={step.glossEsMx} mode={bridgeMode} hero />
      </TiltSurface>

      <p className="body-medium" style={{ margin: 0, lineHeight: 1.6 }}>
        {pickText(step.body, locale)}
      </p>

      <div className="kh-lesson-notes-grid">
        <div className="kh-bridge-callout">
          <span className="status-chip" data-tone="success">
            {t.lessons.esMxNote}
          </span>
          <p className="body-small" style={{ margin: 0 }}>
            {pickText(step.esShortcut, locale)}
          </p>
        </div>
        <div className="kh-bridge-callout">
          <span className="status-chip" data-tone="primary">
            {t.lessons.enNote}
          </span>
          <p className="body-small kh-muted" style={{ margin: 0 }}>
            {pickText(step.enNuance, locale)}
          </p>
        </div>
      </div>
    </div>
  );

  const renderCompareStep = (step: LessonCompareStep) => (
    <div className="simple-container direction-column gap-18">
      <span className="status-chip" data-tone="alert">
        {pickText(step.badge, locale)}
      </span>
      <div className="simple-container direction-column gap-6">
        <h2 className="headline-small" style={{ margin: 0 }}>
          {pickText(step.title, locale)}
        </h2>
        <p className="body-medium kh-muted" style={{ margin: 0 }}>
          {pickText(step.prompt, locale)}
        </p>
      </div>

      <span className="label-small kh-muted">{t.lessons.tapToCompare}</span>

      <div className="kh-compare-grid">
        {(["left", "right"] as const).map((side) => {
          const item = step[side];
          const active = comparedSide === side;
          return (
            <button
              key={side}
              type="button"
              className={`kh-compare-card anim-ripple ${active ? "is-active" : ""}`}
              aria-pressed={active}
              onClick={() => {
                setComparedSide(side);
                onSpeak(item.reading);
              }}
            >
              <div className="simple-container justify-between align-center width-100">
                <span className="status-chip" data-tone={side === "left" ? "primary" : "success"}>
                  {pickText(item.tag, locale)}
                </span>
                <DevandIcon name="volume" size={16} filled={active} />
              </div>
              <span lang="ja" className="headline-medium">
                {item.jp}
              </span>
              <span className="body-small kh-mono kh-muted">{item.romaji}</span>
              <span className="body-medium weight-500">{pickText(item.gloss, locale)}</span>
            </button>
          );
        })}
      </div>

      <div className="kh-bridge-callout">
        <p className="body-small" style={{ margin: 0 }}>
          {pickText(step.takeaway, locale)}
        </p>
      </div>
    </div>
  );

  const renderQuizStep = (step: LessonQuizStep) => {
    const handleCheckQuiz = () => {
      if (!selectedOptionId) return;
      if (selectedOptionId === step.correctOptionId) {
        setQuizResult("correct");
        setBurstTick((prev) => prev + 1);
        if (step.audioReading) onSpeak(step.audioReading);
      } else {
        setQuizResult("wrong");
        setShakeTick((prev) => prev + 1);
      }
    };

    return (
      <div className="simple-container direction-column gap-18">
        <div className="simple-container justify-between align-center gap-8 wrap">
          <span className="status-chip" data-tone="primary">
            {pickText(step.badge, locale)}
          </span>
          {step.audioReading && (
            <AudioWaveButton
              textToSpeak={step.audioReading}
              label={t.common.listen}
              speakingLabel={t.common.speaking}
              ariaLabel={t.common.listen}
              onSpeak={onSpeak}
            />
          )}
        </div>

        <h2 className="headline-small" style={{ margin: 0 }}>
          {pickText(step.prompt, locale)}
        </h2>

        {step.jpPrompt && (
          <div className="kh-bridge-callout" style={{ alignItems: "center", padding: "20px" }}>
            <span lang="ja" className="headline-large">
              {step.jpPrompt}
            </span>
          </div>
        )}

        <div
          key={shakeTick}
          className={`kh-quiz-options ${quizResult === "wrong" ? "anim-error-shake" : ""}`}
          role="radiogroup"
          aria-label={pickText(step.prompt, locale)}
        >
          {step.options.map((opt, idx) => {
            const isSelected = selectedOptionId === opt.id;
            const isCorrectChoice = quizResult === "correct" && opt.id === step.correctOptionId;
            const isWrongChoice = quizResult === "wrong" && isSelected;

            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`kh-quiz-option anim-ripple ${
                  isCorrectChoice
                    ? "is-correct"
                    : isWrongChoice
                      ? "is-wrong"
                      : isSelected
                        ? "is-selected"
                        : ""
                }`}
                onClick={() => {
                  setSelectedOptionId(opt.id);
                  if (quizResult !== "idle") setQuizResult("idle");
                }}
              >
                <span className="kh-kbd">{String.fromCharCode(65 + idx)}</span>
                <span className="simple-container direction-column gap-0 flex-1" style={{ textAlign: "start" }}>
                  <span className="body-medium weight-500">{pickText(opt.label, locale)}</span>
                  {opt.sublabel && (
                    <span className="label-small kh-muted">{pickText(opt.sublabel, locale)}</span>
                  )}
                </span>
                {isCorrectChoice && <SuccessCheckMark size={26} active />}
              </button>
            );
          })}
        </div>

        {quizResult === "idle" && (
          <div>
            <button
              type="button"
              className="style-3 primary-container on-primary-container-text variant-bright anim-ripple"
              disabled={!selectedOptionId}
              onClick={handleCheckQuiz}
            >
              <DevandIcon name="check" size={16} />
              <span>{t.lessons.checkAnswer}</span>
            </button>
          </div>
        )}

        {quizResult === "correct" && (
          <div className="kh-lesson-feedback kh-lesson-feedback--ok animation-spring-pop" role="status">
            <div className="kh-celebration-anchor">
              <CelebrationBurst burstKey={burstTick} />
              <SuccessCheckMark size={30} active />
            </div>
            <div className="simple-container direction-column gap-2">
              <strong className="body-medium">{t.lessons.correctFeedback}</strong>
              <span className="body-small kh-muted">{pickText(step.explanation, locale)}</span>
            </div>
          </div>
        )}

        {quizResult === "wrong" && (
          <div className="kh-trap-callout" role="alert">
            <DevandIcon name="warning" size={16} />
            <span>{t.lessons.wrongFeedback}</span>
          </div>
        )}
      </div>
    );
  };

  const renderAssembleStep = (step: LessonAssembleStep) => {
    const picked = pickedTileIds
      .map((id) => step.tiles.find((tile) => tile.id === id))
      .filter((tile): tile is LessonAssembleStep["tiles"][number] => tile !== undefined);
    const remaining = step.tiles.filter((tile) => !pickedTileIds.includes(tile.id));

    const verifyAssemble = () => {
      const ok =
        pickedTileIds.length === step.solutionIds.length &&
        pickedTileIds.every((id, i) => id === step.solutionIds[i]);
      if (ok) {
        setAssembleResult("correct");
        setBurstTick((prev) => prev + 1);
        onSpeak(step.audioReading);
      } else {
        setAssembleResult("wrong");
        setShakeTick((prev) => prev + 1);
      }
    };

    return (
      <div className="simple-container direction-column gap-16">
        <span className="status-chip" data-tone="primary">
          {pickText(step.badge, locale)}
        </span>
        <h2 className="headline-small" style={{ margin: 0 }}>
          {pickText(step.prompt, locale)}
        </h2>
        <div className="kh-bridge-callout">
          <strong className="title-small">{pickText(step.targetMeaning, locale)}</strong>
        </div>

        <div
          key={shakeTick}
          className={`kh-sentence-tray ${assembleResult === "wrong" ? "anim-error-shake" : ""}`}
          data-status={assembleResult}
          aria-live="polite"
        >
          {picked.length === 0 ? (
            <span className="body-small kh-muted">{t.lessons.tapWordsInOrder}</span>
          ) : (
            picked.map((tile) => (
              <button
                key={tile.id}
                type="button"
                className="kh-token-tile kh-tile-pop anim-ripple"
                data-role={tile.role === "particle" ? "particle" : "word"}
                onClick={() => {
                  setPickedTileIds((prev) => prev.filter((id) => id !== tile.id));
                  setAssembleResult("idle");
                }}
              >
                <span lang="ja" className="title-medium">
                  {tile.jp}
                </span>
                {showRomaji && <span className="label-small kh-mono kh-muted">{tile.romaji}</span>}
              </button>
            ))
          )}
        </div>

        <div className="simple-container wrap gap-8">
          {remaining.map((tile) => (
            <button
              key={tile.id}
              type="button"
              className="kh-token-tile anim-ripple"
              data-role={tile.role === "particle" ? "particle" : "word"}
              onClick={() => {
                setPickedTileIds((prev) => [...prev, tile.id]);
                setAssembleResult("idle");
              }}
            >
              <span lang="ja" className="title-medium">
                {tile.jp}
              </span>
              {showRomaji && <span className="label-small kh-mono kh-muted">{tile.romaji}</span>}
            </button>
          ))}
        </div>

        {assembleResult !== "correct" && (
          <div className="simple-container gap-8 wrap">
            <button
              type="button"
              className="style-3 primary-container on-primary-container-text variant-bright anim-ripple"
              disabled={pickedTileIds.length === 0}
              onClick={verifyAssemble}
            >
              <DevandIcon name="check" size={16} />
              <span>{t.lessons.checkAnswer}</span>
            </button>
            <button
              type="button"
              className="style-7 rounded anim-ripple"
              disabled={pickedTileIds.length === 0}
              onClick={() => {
                setPickedTileIds([]);
                setAssembleResult("idle");
              }}
            >
              {t.common.clear}
            </button>
          </div>
        )}

        {assembleResult === "correct" && (
          <div className="kh-lesson-feedback kh-lesson-feedback--ok animation-spring-pop" role="status">
            <div className="kh-celebration-anchor">
              <CelebrationBurst burstKey={burstTick} />
              <SuccessCheckMark size={30} active />
            </div>
            <div className="simple-container direction-column gap-2">
              <strong className="body-medium">{t.lessons.correctFeedback}</strong>
              <span className="body-small kh-muted">{pickText(step.explanation, locale)}</span>
            </div>
          </div>
        )}

        {assembleResult === "wrong" && (
          <div className="kh-trap-callout" role="alert">
            <DevandIcon name="warning" size={16} />
            <span>{t.lessons.wrongFeedback}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="simple-container direction-column gap-20">
      {/* Lesson Player Progress Header */}
      <div className="kh-panel gap-12">
        <div className="simple-container justify-between align-center gap-12 wrap">
          <button
            type="button"
            className="style-7 slim rounded anim-ripple"
            onClick={exitLesson}
          >
            <DevandIcon name="arrow_back" size={15} />
            <span>{t.lessons.backToPath}</span>
          </button>

          <div className="simple-container align-center gap-8">
            <strong className="body-medium">
              {activeLesson.order}. {pickText(activeLesson.title, locale)}
            </strong>
            <span className="sb-badge">
              {t.lessons.stepProgress} {stepIdx + 1}/{activeLesson.steps.length}
            </span>
          </div>
        </div>

        <div
          className="sb-linear-progress"
          role="progressbar"
          aria-label={pickText(activeLesson.title, locale)}
          aria-valuenow={stepIdx + 1}
          aria-valuemin={1}
          aria-valuemax={activeLesson.steps.length}
        >
          <div className="sb-linear-progress__bar" style={{ inlineSize: `${stepPct}%` }} />
        </div>
      </div>

      {/* Directional Sliding Step Surface */}
      <section className="kh-panel kh-panel--raised kh-lesson-stage">
        <div
          key={`${activeLesson.id}-${currentStep.id}`}
          className="kh-step-slide"
          data-dir={slideDir}
        >
          {currentStep.kind === "concept" && renderConceptStep(currentStep)}
          {currentStep.kind === "compare" && renderCompareStep(currentStep)}
          {currentStep.kind === "quiz" && renderQuizStep(currentStep)}
          {currentStep.kind === "assemble" && renderAssembleStep(currentStep)}
        </div>

        {/* Step Navigation Footer */}
        <div className="kh-lesson-footer">
          <button
            type="button"
            className="style-7 rounded anim-ripple"
            disabled={stepIdx === 0}
            onClick={() => goStep(stepIdx - 1)}
          >
            <DevandIcon name="arrow_back" size={15} />
            <span>{t.common.back}</span>
          </button>

          <button
            type="button"
            className="style-7 primary-container on-primary-container-text rounded style-cap variant-bright anim-ripple kh-learn-btn"
            disabled={!canAdvance}
            onClick={() => goStep(stepIdx + 1)}
          >
            <span>{isLastStep ? t.lessons.finishLesson : t.lessons.continueStep}</span>
            <LearnMoreChevron />
          </button>
        </div>
      </section>
    </div>
  );
}
