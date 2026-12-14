import { useEffect, useRef, useState } from "react";
import {
  createToastHost,
  initDetailsNameFallback,
  initFocusgroupMenuFallback,
  initTheme,
  installInvokerCommandsFallback,
  openModal,
  runViewTransition,
  type ColorScheme,
  type NavStyleId,
  type ThemeController,
  type ThemeId,
  type ToastHost,
} from "devand-ui";
import { CORE_STUDY_CARDS } from "./data/cards.ts";
import type { GuidedLesson } from "./data/lessons.ts";
import { createInitialProgress, scheduleCard } from "./domain/fsrs.ts";
import {
  asCardId,
  asKanjiId,
  type AppPersistedState,
  type BridgeMode,
  type CardId,
  type DeckId,
  type FsrsRating,
  type KanaId,
  type KanjiId,
  type LearnerPreferences,
  type LessonId,
  type MotionScaleFactor,
  type SentenceId,
  type StudyCard,
  type StudyViewId,
  type SyncStatus,
  type UiLocale,
} from "./domain/types.ts";
import { getMessages, pickText } from "./i18n/messages.ts";
import { installPointerRipple } from "./lib/ripple.ts";
import { speakJapanese, stopJapaneseSpeech } from "./lib/speech.ts";
import {
  customCardDtoToStudyCard,
  fetchRemoteState,
  getTodayIsoDate,
  loadLocalState,
  mergeRemoteIntoLocal,
  pushCustomCard,
  pushSyncBatch,
  removeCustomCardRemote,
  saveLocalState,
} from "./lib/storage.ts";
import type { CustomCardInputDTO } from "./shared/schemas.ts";
import { CommandPaletteModal } from "./components/CommandPaletteModal.tsx";
import { CreateCardModal } from "./components/CreateCardModal.tsx";
import { DevandIcon, type IconName } from "./components/DevandIcon.tsx";
import { ReferenceBottomSheet } from "./components/ReferenceBottomSheet.tsx";
import { ThemeNavStudioModal } from "./components/ThemeNavStudioModal.tsx";
import { PrettyTabs, type PrettyTabOption } from "./components/devand/PrettyTabs.tsx";
import { TooltipHintButton } from "./components/devand/TooltipHint.tsx";
import { FlashcardsView } from "./views/FlashcardsView.tsx";
import { ImmersionView } from "./views/ImmersionView.tsx";
import { KanaDojoView } from "./views/KanaDojoView.tsx";
import { KanjiXRayView } from "./views/KanjiXRayView.tsx";
import { LessonsView } from "./views/LessonsView.tsx";
import { OverviewView } from "./views/OverviewView.tsx";
import { SentenceForgeView } from "./views/SentenceForgeView.tsx";

const NAV_ORDER: readonly { readonly id: StudyViewId; readonly icon: IconName }[] = [
  { id: "overview", icon: "home" },
  { id: "lessons", icon: "school" },
  { id: "flashcards", icon: "layers" },
  { id: "kana", icon: "bolt" },
  { id: "kanji", icon: "widgets" },
  { id: "sentences", icon: "code" },
  { id: "immersion", icon: "chat_bubble" },
];

const BRIDGE_CYCLE: readonly BridgeMode[] = ["both", "es-MX", "en"];
const MOTION_CYCLE: readonly MotionScaleFactor[] = [1, 2, 4];

const BRIDGE_TABS: readonly PrettyTabOption<BridgeMode>[] = [
  { value: "both", label: "EN + ES-MX" },
  { value: "es-MX", label: "ES-MX" },
  { value: "en", label: "EN" },
];

function readStoredThemePair(): { theme: ThemeId; scheme: ColorScheme } {
  if (typeof window === "undefined") return { theme: "oled", scheme: "system" };
  try {
    const raw = window.localStorage.getItem("kakehashi-theme");
    if (!raw) return { theme: "oled", scheme: "system" };
    if (raw.startsWith("{")) {
      const parsed = JSON.parse(raw) as { theme?: ThemeId; scheme?: ColorScheme };
      return {
        theme: parsed.theme ?? "oled",
        scheme: parsed.scheme ?? "system",
      };
    }
    return { theme: raw as ThemeId, scheme: "system" };
  } catch {
    return { theme: "oled", scheme: "system" };
  }
}

export function App() {
  const [state, setState] = useState<AppPersistedState>(() => loadLocalState());
  const [activeView, setActiveView] = useState<StudyViewId>("overview");
  const [selectedDeckId, setSelectedDeckId] = useState<DeckId | "all">("all");
  const [pinnedCardId, setPinnedCardId] = useState<CardId | null>(null);
  const [selectedKanjiId, setSelectedKanjiId] = useState<KanjiId | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<LessonId | null>(null);
  const [activeTheme, setActiveTheme] = useState<ThemeId>(() => readStoredThemePair().theme);
  const [activeScheme, setActiveScheme] = useState<ColorScheme>(() => readStoredThemePair().scheme);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({ kind: "syncing" });
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());

  const themeCtrlRef = useRef<ThemeController | null>(null);
  const toastHostRef = useRef<ToastHost | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const studioDialogRef = useRef<HTMLDialogElement | null>(null);
  const cmdkDialogRef = useRef<HTMLDialogElement | null>(null);
  const createCardDialogRef = useRef<HTMLDialogElement | null>(null);
  const referenceSheetRef = useRef<HTMLDialogElement | null>(null);

  const locale = state.preferences.uiLocale;
  const t = getMessages(locale);
  const allCards: readonly StudyCard[] = [...CORE_STUDY_CARDS, ...state.customCards];

  const notify = (
    message: string,
    variant: "default" | "success" | "error" | "warning" | "info" = "default"
  ) => {
    setLiveAnnouncement(message);
    toastHostRef.current?.show({ message, variant, duration: 2800 });
  };

  // Mount devand-ui global controllers & pointer-coordinate ripple with mandatory cleanup()
  useEffect(() => {
    const themeCtrl = initTheme({
      storageKey: "kakehashi-theme",
      defaultTheme: "oled",
      defaultScheme: "system",
      onChange: (next) => {
        setActiveTheme(next.theme);
        setActiveScheme(next.scheme);
      },
    });
    themeCtrlRef.current = themeCtrl;

    const toastHost = createToastHost({ maxToasts: 3 });
    toastHostRef.current = toastHost;

    const stopInvokers = installInvokerCommandsFallback(document);
    const stopDetails = initDetailsNameFallback(document);
    const stopFocusgroup = initFocusgroupMenuFallback(document);
    const stopRipple = installPointerRipple(document);

    return () => {
      stopJapaneseSpeech();
      stopRipple();
      stopFocusgroup();
      stopDetails();
      stopInvokers();
      toastHost.cleanup();
      themeCtrl.cleanup();
    };
  }, []);

  // Sync reduced-motion override, --motion-scale token, and document lang attribute
  useEffect(() => {
    document.documentElement.lang = state.preferences.uiLocale;
    document.documentElement.dataset.reducedMotion = state.preferences.reducedMotionOverride
      ? "true"
      : "false";
    document.documentElement.style.setProperty(
      "--motion-scale",
      String(state.preferences.reducedMotionOverride ? 0 : state.preferences.motionScale)
    );
  }, [
    state.preferences.uiLocale,
    state.preferences.reducedMotionOverride,
    state.preferences.motionScale,
  ]);

  // Persist locally on every state transition
  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  // Initial non-blocking reconciliation with Cloudflare Worker D1 API
  useEffect(() => {
    let active = true;
    const profileId = state.profileId;

    void fetchRemoteState(profileId).then((remote) => {
      if (!active) return;
      if (!remote) {
        setSyncStatus({ kind: "offline", reason: "Local mode" });
        return;
      }
      setState((prev) => mergeRemoteIntoLocal(prev, remote));
      setSyncStatus({ kind: "synced", at: Date.now() });
    });

    return () => {
      active = false;
    };
    // Run once per profile session on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update localized document title on view or language switch (WCAG 2.4.2)
  const currentMeta = t.nav[activeView];
  useEffect(() => {
    document.title = `${currentMeta.title} | Kakehashi`;
  }, [currentMeta.title]);

  // Global Cmd/Ctrl + K instant keyboard Command Palette (0ms per Emil Kowalski)
  useEffect(() => {
    const onGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const dialog = cmdkDialogRef.current;
        if (!dialog) return;
        if (dialog.open) {
          dialog.close();
        } else {
          dialog.dataset.trigger = "keyboard";
          openModal(dialog, { variant: "instant-kbd", triggerSource: "keyboard" });
        }
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  const syncInBackground = (nextState: AppPersistedState) => {
    setSyncStatus({ kind: "syncing" });
    void pushSyncBatch(nextState).then((ok) => {
      setSyncStatus(
        ok
          ? { kind: "synced", at: Date.now() }
          : { kind: "offline", reason: t.common.savedLocally }
      );
    });
  };

  const navigateTo = (view: StudyViewId, instant = false) => {
    if (view === activeView) return;
    setPinnedCardId(null);
    if (view !== "lessons") setSelectedLessonId(null);
    setNowMs(Date.now());

    const commit = () => {
      setActiveView(view);
    };

    const routeFocus = () => {
      window.requestAnimationFrame(() => {
        headingRef.current?.focus();
      });
    };

    if (instant || state.preferences.reducedMotionOverride) {
      commit();
      routeFocus();
      return;
    }

    runViewTransition(commit, { onFinished: routeFocus });
  };

  const handleOpenLesson = (lessonId: LessonId) => {
    setSelectedLessonId(lessonId);
    if (activeView === "lessons") return;
    navigateTo("lessons");
  };

  const handleSpeak = (text: string) => {
    const result = speakJapanese(text, state.preferences.speechSpeed);
    if (!result.spoken && result.reason) {
      notify(result.reason, "info");
    }
  };

  const handleCopyNotify = (copiedText: string) => {
    notify(`${t.toasts.copiedPrefix} "${copiedText}"`, "success");
  };

  const handleUpdatePrefs = (patch: Partial<LearnerPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  };

  const handleSelectLocale = (nextLocale: UiLocale) => {
    if (nextLocale === locale) return;
    const nextMessages = getMessages(nextLocale);
    const apply = () => {
      handleUpdatePrefs({ uiLocale: nextLocale });
    };
    if (state.preferences.reducedMotionOverride) {
      apply();
    } else {
      runViewTransition(apply);
    }
    notify(nextMessages.toasts.languageSwitched, "info");
  };

  const handleToggleLocale = () => {
    handleSelectLocale(locale === "en" ? "es-MX" : "en");
  };

  const handleSelectNavStyle = (navStyle: NavStyleId) => {
    const navEl = navRef.current;
    if (navEl) navEl.classList.add("is-nav-transitioning");
    runViewTransition(
      () => {
        handleUpdatePrefs({ navStyle });
      },
      {
        onFinished: () => {
          navEl?.classList.remove("is-nav-transitioning");
        },
      }
    );
  };

  const handleResetProgress = () => {
    setNowMs(Date.now());
    setState((prev) => ({
      ...prev,
      progressByCard: {},
      kanaStats: {},
      solvedSentenceIds: [],
      completedLessonIds: [],
      lessonXp: 0,
      dailyActivity: {},
    }));
    notify(t.toasts.progressReset, "warning");
  };

  const handleCompleteLesson = (lesson: GuidedLesson) => {
    setState((prev) => {
      const alreadyDone = prev.completedLessonIds.includes(lesson.id);
      return {
        ...prev,
        completedLessonIds: alreadyDone
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lesson.id],
        lessonXp: prev.lessonXp + (alreadyDone ? Math.round(lesson.xpReward / 2) : lesson.xpReward),
      };
    });
    notify(`${t.toasts.lessonCompleted}: ${pickText(lesson.title, locale)} (+${lesson.xpReward} XP)`, "success");
  };

  const handleGradeCard = (cardId: CardId, rating: FsrsRating) => {
    const reviewNow = Date.now();
    setNowMs(reviewNow);
    setPinnedCardId(null);

    setState((prev) => {
      const current = prev.progressByCard[cardId] ?? createInitialProgress(cardId, reviewNow);
      const outcome = scheduleCard(current, rating, reviewNow);
      const today = getTodayIsoDate(new Date(reviewNow));
      const prevDay = prev.dailyActivity[today] ?? {
        studyDate: today,
        reviewsCount: 0,
        kanaBlitzBest: 0,
        sentencesBuilt: 0,
        updatedAt: reviewNow,
      };

      const nextState: AppPersistedState = {
        ...prev,
        progressByCard: {
          ...prev.progressByCard,
          [cardId]: outcome.next,
        },
        dailyActivity: {
          ...prev.dailyActivity,
          [today]: {
            ...prevDay,
            reviewsCount: prevDay.reviewsCount + 1,
            updatedAt: reviewNow,
          },
        },
      };

      syncInBackground(nextState);
      return nextState;
    });
  };

  const handleCreateCustomCard = (input: CustomCardInputDTO, navigateAfter = true) => {
    const cardId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `custom-${crypto.randomUUID().slice(0, 10)}`
        : `custom-${Date.now().toString(36)}`;
    const fullDto = { ...input, cardId };
    const newCard = customCardDtoToStudyCard(fullDto);

    setState((prev) => ({
      ...prev,
      customCards: [newCard, ...prev.customCards],
    }));

    if (navigateAfter) {
      setSelectedDeckId(newCard.deckId);
      setPinnedCardId(newCard.id);
      setActiveView("flashcards");
    }
    notify(`"${newCard.jp}" — ${t.toasts.addedCard}`, "success");

    void pushCustomCard(state.profileId, fullDto).then((ok) => {
      setSyncStatus(
        ok ? { kind: "synced", at: Date.now() } : { kind: "offline", reason: t.common.savedLocally }
      );
    });
  };

  const handleDeleteCustomCard = (cardId: CardId) => {
    setState((prev) => {
      const nextProgress = { ...prev.progressByCard };
      delete nextProgress[cardId];
      return {
        ...prev,
        customCards: prev.customCards.filter((c) => c.id !== cardId),
        progressByCard: nextProgress,
      };
    });
    setPinnedCardId(null);
    notify(t.toasts.removedCard, "info");
    void removeCustomCardRemote(state.profileId, cardId);
  };

  const handleRecordKanaAttempt = (kanaId: KanaId, correct: boolean, elapsedMs: number) => {
    const now = Date.now();
    setState((prev) => {
      const existing = prev.kanaStats[kanaId] ?? {
        kanaId,
        correctCount: 0,
        missCount: 0,
        bestMs: null,
        updatedAt: now,
      };
      const nextBest = correct
        ? existing.bestMs === null
          ? Math.round(elapsedMs)
          : Math.min(existing.bestMs, Math.round(elapsedMs))
        : existing.bestMs;

      return {
        ...prev,
        kanaStats: {
          ...prev.kanaStats,
          [kanaId]: {
            ...existing,
            correctCount: existing.correctCount + (correct ? 1 : 0),
            missCount: existing.missCount + (correct ? 0 : 1),
            bestMs: nextBest,
            updatedAt: now,
          },
        },
      };
    });
  };

  const handleFinishBlitz = (blitzScore: number) => {
    const now = Date.now();
    const today = getTodayIsoDate(new Date(now));
    setState((prev) => {
      const prevDay = prev.dailyActivity[today] ?? {
        studyDate: today,
        reviewsCount: 0,
        kanaBlitzBest: 0,
        sentencesBuilt: 0,
        updatedAt: now,
      };
      const nextState: AppPersistedState = {
        ...prev,
        dailyActivity: {
          ...prev.dailyActivity,
          [today]: {
            ...prevDay,
            kanaBlitzBest: Math.max(prevDay.kanaBlitzBest, blitzScore),
            updatedAt: now,
          },
        },
      };
      syncInBackground(nextState);
      return nextState;
    });
    notify(`${t.toasts.blitzFinished}: ${blitzScore} kana/min`, "success");
  };

  const handleSolveSentence = (sentenceId: SentenceId) => {
    const now = Date.now();
    const today = getTodayIsoDate(new Date(now));
    setState((prev) => {
      const alreadySolved = prev.solvedSentenceIds.includes(sentenceId);
      const prevDay = prev.dailyActivity[today] ?? {
        studyDate: today,
        reviewsCount: 0,
        kanaBlitzBest: 0,
        sentencesBuilt: 0,
        updatedAt: now,
      };
      const nextState: AppPersistedState = {
        ...prev,
        solvedSentenceIds: alreadySolved
          ? prev.solvedSentenceIds
          : [...prev.solvedSentenceIds, sentenceId],
        dailyActivity: {
          ...prev.dailyActivity,
          [today]: {
            ...prevDay,
            sentencesBuilt: prevDay.sentencesBuilt + 1,
            updatedAt: now,
          },
        },
      };
      syncInBackground(nextState);
      return nextState;
    });
  };

  const cycleBridgeMode = () => {
    const idx = BRIDGE_CYCLE.indexOf(state.preferences.bridgeMode);
    const next = BRIDGE_CYCLE[(idx + 1) % BRIDGE_CYCLE.length] ?? "both";
    handleUpdatePrefs({ bridgeMode: next });
    notify(
      `${t.toasts.bridgeModePrefix}: ${
        next === "both"
          ? t.toasts.bridgeBoth
          : next === "es-MX"
            ? t.toasts.bridgeEsMx
            : t.toasts.bridgeEn
      }`,
      "info"
    );
  };

  const cycleMotionScale = () => {
    const idx = MOTION_CYCLE.indexOf(state.preferences.motionScale);
    const next = MOTION_CYCLE[(idx + 1) % MOTION_CYCLE.length] ?? 1;
    handleUpdatePrefs({ motionScale: next, reducedMotionOverride: false });
    notify(
      `${t.toasts.motionSpeedPrefix}: ${
        next === 1 ? t.studio.motionReal : next === 2 ? t.studio.motionHalf : t.studio.motionQuarter
      }`,
      "info"
    );
  };

  const openStudioModal = (originEl: HTMLElement | null) => {
    const dialog = studioDialogRef.current;
    if (!dialog) return;
    openModal(dialog, { originEl, variant: "liquid-goo" });
  };

  const openCreateCardModal = (originEl: HTMLElement | null) => {
    const dialog = createCardDialogRef.current;
    if (!dialog) return;
    openModal(dialog, { originEl, variant: "radial-origin" });
  };

  const openCommandPalette = (originEl: HTMLElement | null) => {
    const dialog = cmdkDialogRef.current;
    if (!dialog) return;
    dialog.dataset.trigger = "pointer";
    openModal(dialog, { originEl, variant: "fade-scale" });
  };

  const openReferenceSheet = () => {
    const dialog = referenceSheetRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
    }
  };

  const bestBlitzScore = Object.values(state.dailyActivity).reduce(
    (max, day) => Math.max(max, day.kanaBlitzBest),
    0
  );

  return (
    <div className="app-main showcase-stage">
      <a href="#main-heading" className="kh-skip-link visually-hidden">
        {t.common.skipToContent}
      </a>

      {/* Centralized polite screen-reader live announcer (WCAG 4.1.3) */}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <div className="app-container">
        {/* devand-ui :has() Adaptive Navigation Shell (supports all 7 desktop styles + mobile dock) */}
        <nav
          ref={navRef}
          aria-label="Primary"
          className={`app-nav ${state.preferences.navStyle} mobile-style-1`}
        >
          <div className="nav-buttons-container">
            <button
              type="button"
              className="nav-button first-button"
              onClick={() => navigateTo("overview")}
              aria-label="Kakehashi Home"
            >
              <span className="kh-brand-glyph" lang="ja" aria-hidden="true">
                橋
              </span>
              <span className="brand-mark-mini" lang="ja" aria-hidden="true">
                橋
              </span>
              <span className="nav-name weight-600">Kakehashi</span>
            </button>

            {NAV_ORDER.map((item) => {
              const isActive = activeView === item.id;
              const label = t.nav[item.id].label;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="nav-button anim-icon-fill"
                  aria-current={isActive ? "page" : undefined}
                  aria-label={label}
                  {...(isActive ? { active: "true" } : {})}
                  onClick={() => navigateTo(item.id)}
                >
                  <DevandIcon name={item.icon} size={20} filled={isActive} />
                  <span className="nav-name">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="action-buttons-container">
            <button
              type="button"
              className="nav-button action-button"
              aria-label={t.common.searchKbd}
              onClick={(e) => openCommandPalette(e.currentTarget)}
            >
              <DevandIcon name="search" size={18} />
              <span className="nav-name">{t.common.searchKbd}</span>
            </button>
            <button
              type="button"
              className="nav-button action-button"
              aria-label={t.common.tipReferenceSheet}
              onClick={openReferenceSheet}
            >
              <DevandIcon name="bottom_sheets" size={18} />
              <span className="nav-name">{t.common.cheatSheet}</span>
            </button>
            <button
              type="button"
              className="nav-button action-button btn-settings-gear"
              aria-label={t.common.tipStudio}
              onClick={(e) => openStudioModal(e.currentTarget)}
            >
              <DevandIcon name="settings" size={18} />
              <span className="nav-name">{t.common.themeAndNav}</span>
            </button>
          </div>
        </nav>

        {/* Scrollable Primary Study Surface */}
        <main className="app-view">
          <div className="sb-scroll-progress" aria-hidden="true" />

          <header className="app-header">
            <div className="kh-header-bar width-100">
              <div className="kh-header-title-group">
                <h1 id="main-heading" ref={headingRef} tabIndex={-1} className="app-header-title">
                  {currentMeta.title}
                </h1>
                <p className="kh-header-subtitle">{currentMeta.subtitle}</p>
              </div>

              <div className="kh-header-actions">
                {/* 1-Click Whole-App Language Switcher (EN ↔ ES-MX) */}
                <TooltipHintButton
                  tip={t.common.tipLanguage}
                  className="style-7 slim rounded anim-ripple kh-locale-btn"
                  ariaLabel={t.common.uiLanguageLabel}
                  onClick={handleToggleLocale}
                >
                  <DevandIcon name="translate" size={15} />
                  <span className="kh-mono weight-600">{locale === "es-MX" ? "ES-MX" : "EN"}</span>
                </TooltipHintButton>

                {/* Tri-Bridge Mode Selector using devand-ui PrettyTabs sliding anchor pill */}
                <PrettyTabs
                  options={BRIDGE_TABS}
                  value={state.preferences.bridgeMode}
                  onChange={(mode) => handleUpdatePrefs({ bridgeMode: mode })}
                  ariaLabel={t.common.bridgeLanguageLabel}
                  size="sm"
                  className="kh-bridge-tabs"
                />

                <TooltipHintButton
                  tip={t.common.tipReferenceSheet}
                  className="style-7 for-icon small rounded anim-ripple"
                  ariaLabel={t.common.ariaReferenceSheet}
                  onClick={openReferenceSheet}
                >
                  <DevandIcon name="bottom_sheets" size={16} />
                </TooltipHintButton>

                <TooltipHintButton
                  tip={t.common.tipCommandPalette}
                  className="style-7 slim rounded anim-ripple"
                  ariaLabel={t.common.ariaCommandPalette}
                  onClick={(el) => openCommandPalette(el)}
                >
                  <DevandIcon name="search" size={15} />
                  <kbd className="kh-kbd">⌘K</kbd>
                </TooltipHintButton>

                <TooltipHintButton
                  tip={t.common.tipStudio}
                  className="style-7 slim rounded btn-settings-gear anim-ripple"
                  ariaLabel={t.common.ariaStudio}
                  onClick={(el) => openStudioModal(el)}
                >
                  <DevandIcon name="settings" size={15} />
                  <span>{t.common.studio}</span>
                </TooltipHintButton>

                {state.preferences.motionScale > 1 && !state.preferences.reducedMotionOverride && (
                  <button
                    type="button"
                    className="status-chip kh-motion-badge"
                    data-tone="alert"
                    title={t.common.slowMotionActive}
                    onClick={() => handleUpdatePrefs({ motionScale: 1 })}
                  >
                    <DevandIcon name="animation" size={13} />
                    <span>{state.preferences.motionScale === 2 ? "0.5×" : "0.25×"}</span>
                  </button>
                )}

                <span className="kh-sync-pill" title={`Profile ${state.profileId}`}>
                  <span
                    className="kh-sync-dot"
                    data-state={syncStatus.kind}
                    aria-hidden="true"
                  />
                  <span>
                    {syncStatus.kind === "synced"
                      ? t.common.syncedD1
                      : syncStatus.kind === "syncing"
                        ? t.common.syncing
                        : t.common.localMode}
                  </span>
                </span>
              </div>
            </div>
          </header>

          <div className="app-view-content">
            <div key={activeView} className="kh-main-wrap kh-view-enter">
              {activeView === "overview" && (
                <OverviewView
                  state={state}
                  allCards={allCards}
                  nowMs={nowMs}
                  onNavigate={(view) => navigateTo(view)}
                  onStartDeck={(deckId) => {
                    setSelectedDeckId(deckId);
                    navigateTo("flashcards");
                  }}
                  onOpenLesson={handleOpenLesson}
                  onSpeak={handleSpeak}
                  onCopied={handleCopyNotify}
                />
              )}

              {activeView === "lessons" && (
                <LessonsView
                  key={selectedLessonId ?? "curriculum-map"}
                  locale={locale}
                  bridgeMode={state.preferences.bridgeMode}
                  showFurigana={state.preferences.showFurigana}
                  showRomaji={state.preferences.showRomaji}
                  showPitchAccent={state.preferences.showPitchAccent}
                  completedLessonIds={state.completedLessonIds}
                  lessonXp={state.lessonXp}
                  initialLessonId={selectedLessonId}
                  onCompleteLesson={handleCompleteLesson}
                  onPinRewardCard={(card) => handleCreateCustomCard(card, false)}
                  onSpeak={handleSpeak}
                  onCopied={handleCopyNotify}
                />
              )}

              {activeView === "flashcards" && (
                <FlashcardsView
                  allCards={allCards}
                  progressByCard={state.progressByCard}
                  preferences={state.preferences}
                  selectedDeckId={selectedDeckId}
                  pinnedCardId={pinnedCardId}
                  nowMs={nowMs}
                  onSelectDeck={(deck) => {
                    setSelectedDeckId(deck);
                    setPinnedCardId(null);
                  }}
                  onGradeCard={handleGradeCard}
                  onDeleteCustomCard={handleDeleteCustomCard}
                  onOpenCreateCard={openCreateCardModal}
                  onSpeak={handleSpeak}
                  onCopied={handleCopyNotify}
                />
              )}

              {activeView === "kana" && (
                <KanaDojoView
                  locale={locale}
                  kanaStats={state.kanaStats}
                  bestBlitzScore={bestBlitzScore}
                  onRecordKanaAttempt={handleRecordKanaAttempt}
                  onFinishBlitz={handleFinishBlitz}
                  onSpeak={handleSpeak}
                  onCopied={handleCopyNotify}
                />
              )}

              {activeView === "kanji" && (
                <KanjiXRayView
                  locale={locale}
                  bridgeMode={state.preferences.bridgeMode}
                  initialKanjiId={selectedKanjiId}
                  onPinToFlashcards={(card) => handleCreateCustomCard(card, true)}
                  onSpeak={handleSpeak}
                  onCopied={handleCopyNotify}
                />
              )}

              {activeView === "sentences" && (
                <SentenceForgeView
                  locale={locale}
                  bridgeMode={state.preferences.bridgeMode}
                  showRomaji={state.preferences.showRomaji}
                  solvedIds={state.solvedSentenceIds}
                  onSolveSentence={handleSolveSentence}
                  onSpeak={handleSpeak}
                />
              )}

              {activeView === "immersion" && (
                <ImmersionView
                  locale={locale}
                  bridgeMode={state.preferences.bridgeMode}
                  showRomaji={state.preferences.showRomaji}
                  onSpeak={handleSpeak}
                  onCopied={handleCopyNotify}
                />
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Native Top-Layer Modals & Draggable Bottom Sheet wired with devand-ui physics */}
      <ThemeNavStudioModal
        dialogRef={studioDialogRef}
        activeTheme={activeTheme}
        activeScheme={activeScheme}
        preferences={state.preferences}
        profileId={state.profileId}
        onSelectTheme={(id) =>
          themeCtrlRef.current?.setTheme(id, { transition: !state.preferences.reducedMotionOverride })
        }
        onSelectScheme={(scheme) =>
          themeCtrlRef.current?.setScheme(scheme, {
            transition: !state.preferences.reducedMotionOverride,
          })
        }
        onSelectNavStyle={handleSelectNavStyle}
        onSelectLocale={handleSelectLocale}
        onUpdatePrefs={handleUpdatePrefs}
        onResetProgress={handleResetProgress}
      />

      <CommandPaletteModal
        dialogRef={cmdkDialogRef}
        locale={locale}
        cards={allCards}
        bridgeMode={state.preferences.bridgeMode}
        motionScale={state.preferences.motionScale}
        onNavigate={navigateTo}
        onOpenLesson={handleOpenLesson}
        onToggleLocale={handleToggleLocale}
        onCycleBridgeMode={cycleBridgeMode}
        onCycleMotionScale={cycleMotionScale}
        onToggleFurigana={() => handleUpdatePrefs({ showFurigana: !state.preferences.showFurigana })}
        onOpenStudio={() => openStudioModal(null)}
        onOpenCreateCard={() => openCreateCardModal(null)}
        onOpenReferenceSheet={openReferenceSheet}
        onInspectCard={(card) => {
          setSelectedDeckId(card.deckId);
          setPinnedCardId(asCardId(card.id));
          navigateTo("flashcards", true);
        }}
        onInspectKanji={(kanjiId) => {
          setSelectedKanjiId(asKanjiId(kanjiId));
          navigateTo("kanji", true);
        }}
      />

      <CreateCardModal
        dialogRef={createCardDialogRef}
        locale={locale}
        onCreateCard={(card) => handleCreateCustomCard(card, true)}
      />

      <ReferenceBottomSheet dialogRef={referenceSheetRef} locale={locale} />
    </div>
  );
}
