import { useRef, useState } from "react";
import { runViewTransition } from "devand-ui";
import { computeDeckSummary } from "../domain/fsrs.ts";
import {
  asDeckId,
  type AppPersistedState,
  type DeckId,
  type LessonId,
  type StudyCard,
  type StudyViewId,
} from "../domain/types.ts";
import { STUDY_DECKS } from "../data/cards.ts";
import { ALL_KANA } from "../data/kana.ts";
import { GUIDED_LESSONS } from "../data/lessons.ts";
import { getMessages, pickText } from "../i18n/messages.ts";
import { getTodayIsoDate } from "../lib/storage.ts";
import { BridgeGloss } from "../components/BridgeGloss.tsx";
import { DevandIcon } from "../components/DevandIcon.tsx";
import { JapaneseRubyText, PitchAccentRail } from "../components/JapaneseText.tsx";
import { AudioWaveButton } from "../components/devand/AudioWaveButton.tsx";
import { CopySwapButton } from "../components/devand/CopySwapButton.tsx";
import { LearnMoreChevron } from "../components/devand/LearnMoreChevron.tsx";
import { MasteryRing } from "../components/devand/MasteryRing.tsx";
import { RollingStat } from "../components/devand/RollingStat.tsx";
import { SplitActionButton, type SplitActionOption } from "../components/devand/SplitActionButton.tsx";
import { TiltSurface } from "../components/devand/TiltSurface.tsx";
import { ToggletipButton } from "../components/devand/TooltipHint.tsx";

interface OverviewViewProps {
  readonly state: AppPersistedState;
  readonly allCards: readonly StudyCard[];
  readonly nowMs: number;
  readonly onNavigate: (view: StudyViewId) => void;
  readonly onStartDeck: (deckId: DeckId) => void;
  readonly onOpenLesson: (lessonId: LessonId) => void;
  readonly onSpeak: (text: string) => void;
  readonly onCopied: (text: string) => void;
}

type SortKey = "title" | "jlpt" | "due";
type SortDir = "ascending" | "descending";

export function OverviewView({
  state,
  allCards,
  nowMs,
  onNavigate,
  onStartDeck,
  onOpenLesson,
  onSpeak,
  onCopied,
}: OverviewViewProps) {
  const locale = state.preferences.uiLocale;
  const t = getMessages(locale);

  const [sortKey, setSortKey] = useState<SortKey>("due");
  const [sortDir, setSortDir] = useState<SortDir>("descending");
  const [sortAnnouncement, setSortAnnouncement] = useState("");
  const tableRef = useRef<HTMLTableElement>(null);

  const summary = computeDeckSummary(allCards, state.progressByCard, nowMs);
  const today = getTodayIsoDate(new Date(nowMs));
  const todayActivity = state.dailyActivity[today];
  const reviewsToday = todayActivity?.reviewsCount ?? 0;

  const masteredKanaCount = ALL_KANA.filter((k) => {
    const stat = state.kanaStats[k.id];
    return stat !== undefined && stat.correctCount >= 3 && stat.correctCount >= stat.missCount * 2;
  }).length;

  const bestBlitz = Object.values(state.dailyActivity).reduce(
    (max, day) => Math.max(max, day.kanaBlitzBest),
    0
  );

  const nextLesson =
    GUIDED_LESSONS.find((l) => !state.completedLessonIds.includes(l.id)) ?? GUIDED_LESSONS[0]!;
  const allLessonsComplete = state.completedLessonIds.length >= GUIDED_LESSONS.length;
  const lessonsPct = Math.round(
    (state.completedLessonIds.length / Math.max(1, GUIDED_LESSONS.length)) * 100
  );

  // Pick a deterministic spotlight card for the day (cycles through core bridge twins)
  const dayIndex = Math.floor(nowMs / (24 * 60 * 60 * 1000)) % Math.max(1, allCards.length);
  const spotlightCard = allCards[dayIndex] ?? allCards[0];

  const deckRows = STUDY_DECKS.map((deck) => {
    const deckCards = allCards.filter((c) => c.deckId === deck.id);
    const stats = computeDeckSummary(deckCards, state.progressByCard, nowMs);
    return { deck, stats };
  });

  const sortedDeckRows = deckRows.slice().sort((a, b) => {
    const factor = sortDir === "ascending" ? 1 : -1;
    if (sortKey === "due") {
      return factor * (a.stats.dueCount - b.stats.dueCount || a.deck.title.localeCompare(b.deck.title));
    }
    if (sortKey === "jlpt") {
      return factor * a.deck.jlpt.localeCompare(b.deck.jlpt);
    }
    return factor * a.deck.title.localeCompare(b.deck.title);
  });

  const handleSort = (key: SortKey, label: string) => {
    const nextDir: SortDir =
      sortKey === key && sortDir === "ascending" ? "descending" : "ascending";
    runViewTransition(
      () => {
        setSortKey(key);
        setSortDir(nextDir);
        setSortAnnouncement(`${label}: ${nextDir} (${deckRows.length})`);
      },
      { scopeEl: tableRef.current }
    );
  };

  const quickLaunchOptions: readonly SplitActionOption[] = [
    {
      id: "continue-guided-lesson",
      label: `${t.overview.continueLesson}: #${nextLesson.order}`,
      hint: `${nextLesson.minutes}m`,
      icon: "school",
      onSelect: () => onOpenLesson(nextLesson.id),
    },
    {
      id: "deck-es-twins",
      label: "ES-MX Phonetic Twins",
      hint: "Vowels + R",
      icon: "bridge",
      onSelect: () => onStartDeck(asDeckId("es-phonetic-twins")),
    },
    {
      id: "deck-en-katakana",
      label: "EN Katakana Turbo",
      hint: "Loanwords",
      icon: "auto_awesome",
      onSelect: () => onStartDeck(asDeckId("en-katakana-turbo")),
    },
    {
      id: "launch-blitz",
      label: t.overview.launchKanaBlitz,
      hint: "0ms",
      icon: "bolt",
      onSelect: () => onNavigate("kana"),
    },
  ];

  return (
    <div className="simple-container direction-column gap-24">
      {/* Compact 4-metric KPI Row with devand-ui RollingNumber odometers */}
      <section className="kh-stats-row kh-enter-lead" aria-label="Study metrics">
        <div className="kh-stat-card">
          <span className="kh-stat-label">{t.overview.lessonsProgress}</span>
          <span className="kh-stat-value">
            <RollingStat value={state.completedLessonIds.length} />
            <span className="body-medium kh-muted">/{GUIDED_LESSONS.length}</span>
          </span>
          <span className="kh-stat-delta">
            {state.lessonXp} {t.overview.xpEarned}
          </span>
        </div>

        <div className="kh-stat-card">
          <span className="kh-stat-label">{t.overview.dueForReview}</span>
          <span className="kh-stat-value">
            <RollingStat value={summary.dueCount} />
          </span>
          <span className="kh-stat-delta">
            {summary.total} {t.overview.cardsAcrossDecks}
          </span>
        </div>

        <div className="kh-stat-card">
          <span className="kh-stat-label">{t.overview.reviewsToday}</span>
          <span className="kh-stat-value">
            <RollingStat value={reviewsToday} />
          </span>
          <span className="kh-stat-delta">
            {summary.averageRetention}% {t.overview.estimatedRetention}
          </span>
        </div>

        <div className="kh-stat-card">
          <span className="kh-stat-label">{t.overview.kanaMastery}</span>
          <span className="kh-stat-value">
            <RollingStat value={masteredKanaCount} />
            <span className="body-medium kh-muted">/{ALL_KANA.length}</span>
          </span>
          <span className="kh-stat-delta">
            {bestBlitz > 0
              ? `${t.overview.bestBlitzPrefix} ${bestBlitz}`
              : t.overview.runBlitzPrompt}
          </span>
        </div>
      </section>

      {/* Asymmetric Hero Split: Primary Session Launcher + 3D Tilt Spotlight */}
      <section className="kh-overview-hero kh-enter-support-1" aria-label="Quick launch and spotlight">
        <div className="kh-panel kh-panel--raised kh-hero-ambient justify-between gap-20">
          <div className="simple-container direction-column gap-12">
            <div className="simple-container justify-between align-center gap-12 wrap">
              <span className="status-chip" data-tone="success">
                {t.overview.triBridgeTag}
              </span>
              <MasteryRing
                percent={summary.averageRetention}
                label={t.overview.fsrsRetention}
                sublabel={`${summary.masteredCount} ${t.overview.matureSuffix}`}
                size={46}
              />
            </div>

            <h2 className="headline-small" style={{ margin: 0 }}>
              {t.overview.heroHeadline}
            </h2>
            <p className="body-medium kh-muted" style={{ margin: 0 }}>
              {t.overview.heroBody}
            </p>
          </div>

          <div className="simple-container wrap gap-10 align-center">
            <SplitActionButton
              primaryLabel={`${t.overview.startFsrsReview} (${summary.dueCount})`}
              primaryIcon="layers"
              menuAriaLabel={t.overview.chooseQuickTrack}
              options={quickLaunchOptions}
              onPrimaryClick={() => onNavigate("flashcards")}
            />
            <button
              type="button"
              className="style-7 rounded variant-glass anim-ripple kh-learn-btn"
              onClick={() => onOpenLesson(nextLesson.id)}
            >
              <DevandIcon name="school" size={16} />
              <span>{t.overview.continueLesson}</span>
              <LearnMoreChevron size={15} />
            </button>
          </div>
        </div>

        {spotlightCard && (
          <TiltSurface
            className="kh-panel kh-tilt-panel gap-12"
            ariaLabel={t.overview.bridgeSpotlight}
          >
            <div className="kh-section-head">
              <div className="simple-container align-center gap-6">
                <span className="status-chip" data-tone="primary">
                  {t.overview.bridgeSpotlight}
                </span>
                <ToggletipButton
                  label={t.overview.pitchGuideTitle}
                  title={t.overview.pitchGuideTitle}
                >
                  {t.overview.pitchGuideBody}
                </ToggletipButton>
              </div>
              <div className="simple-container align-center gap-6">
                <CopySwapButton
                  textToCopy={spotlightCard.jp}
                  idleLabel={t.common.copy}
                  copiedLabel={t.common.copied}
                  iconOnly
                  ariaLabel={`${t.common.copy} ${spotlightCard.jp}`}
                  onCopied={onCopied}
                />
                <AudioWaveButton
                  textToSpeak={spotlightCard.reading}
                  label={t.common.listen}
                  speakingLabel={t.common.speaking}
                  ariaLabel={`${t.common.listen} ${spotlightCard.jp}`}
                  onSpeak={onSpeak}
                />
              </div>
            </div>

            <div className="simple-container align-center justify-between gap-12 wrap">
              <div>
                <div className="headline-large">
                  <JapaneseRubyText
                    segments={spotlightCard.rubySegments}
                    showFurigana={state.preferences.showFurigana}
                  />
                </div>
                {state.preferences.showRomaji && (
                  <div className="body-small kh-mono kh-muted">{spotlightCard.romaji}</div>
                )}
              </div>
              {state.preferences.showPitchAccent && (
                <PitchAccentRail pitch={spotlightCard.pitch} locale={locale} />
              )}
            </div>

            <BridgeGloss
              en={spotlightCard.en}
              esMx={spotlightCard.esMx}
              mode={state.preferences.bridgeMode}
            />

            <p className="body-small kh-muted" style={{ margin: 0 }}>
              {state.preferences.bridgeMode === "en"
                ? spotlightCard.enBridgeNote
                : spotlightCard.esBridgeNote}
            </p>
          </TiltSurface>
        )}
      </section>

      {/* Guided Lessons Quick-Continue Strip */}
      <section className="kh-panel kh-enter-support-2" aria-label={t.overview.nextLessonCardTag}>
        <div className="simple-container justify-between align-center gap-16 wrap">
          <div className="simple-container align-center gap-16 wrap">
            <span className="kh-lesson-glyph" lang="ja" aria-hidden="true">
              {nextLesson.heroGlyph}
            </span>
            <div className="simple-container direction-column gap-4">
              <div className="simple-container align-center gap-8 wrap">
                <span className="status-chip" data-tone={allLessonsComplete ? "success" : "primary"}>
                  {t.overview.nextLessonCardTag}
                </span>
                <span className="label-small kh-mono kh-muted">
                  {t.lessons.unitPrefix} {nextLesson.unitNumber} · {nextLesson.minutes}{" "}
                  {t.lessons.minSuffix} · +{nextLesson.xpReward} XP
                </span>
              </div>
              <h2 className="title-large" style={{ margin: 0 }}>
                {nextLesson.order}. {pickText(nextLesson.title, locale)}
              </h2>
              <p className="body-small kh-muted" style={{ margin: 0 }}>
                {allLessonsComplete
                  ? t.overview.allLessonsDone
                  : pickText(nextLesson.summary, locale)}
              </p>
            </div>
          </div>

          <div className="simple-container align-center gap-20 wrap">
            <MasteryRing
              percent={lessonsPct}
              label={t.lessons.courseProgress}
              sublabel={`${state.completedLessonIds.length}/${GUIDED_LESSONS.length}`}
              size={48}
            />
            <div className="simple-container gap-8 wrap">
              <button
                type="button"
                className="style-7 primary-container on-primary-container-text rounded style-cap variant-bright anim-ripple kh-learn-btn"
                onClick={() => onOpenLesson(nextLesson.id)}
              >
                <DevandIcon name="play_arrow" size={15} />
                <span>{t.overview.continueLesson}</span>
                <LearnMoreChevron size={14} />
              </button>
              <button
                type="button"
                className="style-6"
                onClick={() => onNavigate("lessons")}
              >
                {t.overview.openLessonsPath}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Why Spanish + English Accelerates Japanese */}
      <section className="kh-panel kh-enter-support-2" aria-labelledby="shortcuts-heading">
        <div className="kh-section-head">
          <h2 id="shortcuts-heading">{t.overview.advantagesHeading}</h2>
          <span className="body-small kh-muted">{t.overview.advantagesSub}</span>
        </div>

        <div className="kh-bridge-grid">
          <article className="kh-shortcut-card">
            <span className="status-chip" data-tone="success">{t.overview.adv1Tag}</span>
            <h3 className="title-small">{t.overview.adv1Title}</h3>
            <p className="body-small kh-muted" style={{ margin: 0 }}>
              {locale === "es-MX" ? (
                <>
                  Las vocales <span lang="ja">あ い う え お</span> coinciden con las del español sin
                  diptongos del inglés, y <span lang="ja">ら り る れ ろ</span> usan la misma{" "}
                  <span lang="es-MX">r</span> suave de <span lang="es-MX">cara</span>.
                </>
              ) : (
                <>
                  Japanese <span lang="ja">あ い う え お</span> match Spanish vowels without English
                  diphthongs, and <span lang="ja">ら り る れ ろ</span> use the exact single{" "}
                  <span lang="es-MX">r</span> in <span lang="es-MX">cara</span>.
                </>
              )}
            </p>
          </article>

          <article className="kh-shortcut-card">
            <span className="status-chip" data-tone="primary">{t.overview.adv2Tag}</span>
            <h3 className="title-small">{t.overview.adv2Title}</h3>
            <p className="body-small kh-muted" style={{ margin: 0 }}>
              {locale === "es-MX" ? (
                <>
                  Omite pronombres al natural (<span lang="ja">食べた</span> ={" "}
                  <span lang="es-MX">comí</span>), conecta casual/cortés con{" "}
                  <span lang="es-MX">tú / usted</span> y reconoce{" "}
                  <span lang="ja">ラーメンが好き</span> como{" "}
                  <span lang="es-MX">me gusta el ramen</span>.
                </>
              ) : (
                <>
                  Drop pronouns naturally (<span lang="ja">食べた</span> ={" "}
                  <span lang="es-MX">comí</span>), map casual/polite directly to{" "}
                  <span lang="es-MX">tú / usted</span>, and recognize{" "}
                  <span lang="ja">ラーメンが好き</span> as{" "}
                  <span lang="es-MX">me gusta el ramen</span>.
                </>
              )}
            </p>
          </article>

          <article className="kh-shortcut-card">
            <span className="status-chip" data-tone="alert">{t.overview.adv3Tag}</span>
            <h3 className="title-small">{t.overview.adv3Title}</h3>
            <p className="body-small kh-muted" style={{ margin: 0 }}>
              {locale === "es-MX" ? (
                <>
                  Domina el katakana una vez y desbloquea cientos de palabras diarias (
                  <span lang="ja">コンビニ, スマホ, コーヒー</span>) detectando falsos amigos como{" "}
                  <span lang="ja">マンション</span> (departamento, no mansión).
                </>
              ) : (
                <>
                  Crack katakana rules once to unlock hundreds of everyday words (
                  <span lang="ja">コンビニ, スマホ, コーヒー</span>) while flagging false friends
                  like <span lang="ja">マンション</span> (apartment building, not mansion).
                </>
              )}
            </p>
          </article>
        </div>
      </section>

      {/* Sortable Responsive FSRS Study Decks Table */}
      <section className="kh-panel kh-enter-support-3" aria-labelledby="decks-heading">
        <div className="kh-section-head">
          <div className="simple-container align-center gap-8">
            <h2 id="decks-heading">{t.overview.decksHeading}</h2>
            <span className="sb-badge">{STUDY_DECKS.length}</span>
          </div>
          <button
            type="button"
            className="style-6"
            onClick={() => onNavigate("flashcards")}
          >
            {t.common.openArena}
          </button>
        </div>

        <div className="sb-table-wrap">
          <div className="visually-hidden" role="status" aria-live="polite">
            {sortAnnouncement}
          </div>
          <table
            ref={tableRef}
            className="sb-table kh-decks-table"
            style={
              {
                "--label-1": `"${t.overview.colBridgeFocus}"`,
                "--label-2": `"${t.overview.colDeck}"`,
                "--label-3": `"${t.overview.colLevel}"`,
                "--label-4": `"${t.overview.colDueTotal}"`,
              } as Record<string, string>
            }
          >
            <caption className="visually-hidden">{t.overview.decksCaption}</caption>
            <thead>
              <tr>
                <th scope="col" aria-sort={sortKey === "title" ? sortDir : "none"}>
                  <button
                    type="button"
                    className="sb-sort-btn"
                    onClick={() => handleSort("title", t.overview.colDeck)}
                  >
                    <span className="sb-sort-label">{t.overview.colDeck}</span>
                    <span className="sb-sort-arrow" aria-hidden="true">↑</span>
                  </button>
                </th>
                <th scope="col">{t.overview.colBridgeFocus}</th>
                <th scope="col" aria-sort={sortKey === "jlpt" ? sortDir : "none"}>
                  <button
                    type="button"
                    className="sb-sort-btn"
                    onClick={() => handleSort("jlpt", t.overview.colLevel)}
                  >
                    <span className="sb-sort-label">{t.overview.colLevel}</span>
                    <span className="sb-sort-arrow" aria-hidden="true">↑</span>
                  </button>
                </th>
                <th scope="col" aria-sort={sortKey === "due" ? sortDir : "none"}>
                  <button
                    type="button"
                    className="sb-sort-btn"
                    onClick={() => handleSort("due", t.overview.colDueTotal)}
                  >
                    <span className="sb-sort-label">{t.overview.colDueTotal}</span>
                    <span className="sb-sort-arrow" aria-hidden="true">↑</span>
                  </button>
                </th>
                <th scope="col">{t.overview.colAction}</th>
              </tr>
            </thead>
            <tbody>
              {sortedDeckRows.map(({ deck, stats }) => (
                <tr key={deck.id}>
                  <th scope="row">
                    <div className="simple-container direction-column gap-0">
                      <span>{deck.title}</span>
                      <span className="body-small kh-muted">{deck.subtitle}</span>
                    </div>
                  </th>
                  <td>{deck.bridgeFocus}</td>
                  <td>
                    <span className="status-chip" data-tone="primary">
                      {deck.jlpt}
                    </span>
                  </td>
                  <td className="kh-mono">
                    <span className="simple-container align-center gap-6">
                      <span className="sb-badge">{stats.dueCount}</span>
                      <span className="kh-muted">/ {stats.total}</span>
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="style-7 slim rounded anim-ripple kh-learn-btn"
                      onClick={() => onStartDeck(deck.id)}
                    >
                      <span>{t.common.study}</span>
                      <LearnMoreChevron size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
