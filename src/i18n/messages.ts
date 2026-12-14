import type { StudyViewId, UiLocale } from "../domain/types.ts";

export interface LocalizedText {
  readonly en: string;
  readonly esMx: string;
}

export function pickText(text: LocalizedText, locale: UiLocale): string {
  return locale === "es-MX" ? text.esMx : text.en;
}

export interface NavLocaleMeta {
  readonly label: string;
  readonly title: string;
  readonly subtitle: string;
}

export interface AppMessages {
  readonly common: {
    readonly skipToContent: string;
    readonly listen: string;
    readonly speaking: string;
    readonly copy: string;
    readonly copied: string;
    readonly close: string;
    readonly cancel: string;
    readonly clear: string;
    readonly next: string;
    readonly back: string;
    readonly study: string;
    readonly openArena: string;
    readonly syncedD1: string;
    readonly syncing: string;
    readonly localMode: string;
    readonly savedLocally: string;
    readonly searchKbd: string;
    readonly cheatSheet: string;
    readonly themeAndNav: string;
    readonly studio: string;
    readonly uiLanguageLabel: string;
    readonly bridgeLanguageLabel: string;
    readonly tipReferenceSheet: string;
    readonly tipCommandPalette: string;
    readonly tipStudio: string;
    readonly tipLanguage: string;
    readonly ariaReferenceSheet: string;
    readonly ariaCommandPalette: string;
    readonly ariaStudio: string;
    readonly slowMotionActive: string;
  };
  readonly nav: Record<StudyViewId, NavLocaleMeta>;
  readonly toasts: {
    readonly copiedPrefix: string;
    readonly languageSwitched: string;
    readonly bridgeModePrefix: string;
    readonly bridgeBoth: string;
    readonly bridgeEsMx: string;
    readonly bridgeEn: string;
    readonly motionSpeedPrefix: string;
    readonly progressReset: string;
    readonly addedCard: string;
    readonly removedCard: string;
    readonly blitzFinished: string;
    readonly lessonCompleted: string;
  };
  readonly overview: {
    readonly dueForReview: string;
    readonly cardsAcrossDecks: string;
    readonly reviewsToday: string;
    readonly estimatedRetention: string;
    readonly lessonsProgress: string;
    readonly xpEarned: string;
    readonly kanaMastery: string;
    readonly bestBlitzPrefix: string;
    readonly runBlitzPrompt: string;
    readonly sentencesForged: string;
    readonly sovParticleMastery: string;
    readonly triBridgeTag: string;
    readonly fsrsRetention: string;
    readonly matureSuffix: string;
    readonly heroHeadline: string;
    readonly heroBody: string;
    readonly startFsrsReview: string;
    readonly continueLesson: string;
    readonly chooseQuickTrack: string;
    readonly launchKanaBlitz: string;
    readonly bridgeSpotlight: string;
    readonly pitchGuideTitle: string;
    readonly pitchGuideBody: string;
    readonly advantagesHeading: string;
    readonly advantagesSub: string;
    readonly adv1Tag: string;
    readonly adv1Title: string;
    readonly adv2Tag: string;
    readonly adv2Title: string;
    readonly adv3Tag: string;
    readonly adv3Title: string;
    readonly decksHeading: string;
    readonly decksCaption: string;
    readonly colDeck: string;
    readonly colBridgeFocus: string;
    readonly colLevel: string;
    readonly colDueTotal: string;
    readonly colAction: string;
    readonly nextLessonCardTag: string;
    readonly allLessonsDone: string;
    readonly openLessonsPath: string;
  };
  readonly lessons: {
    readonly courseProgress: string;
    readonly lessonsDoneLabel: string;
    readonly totalXpLabel: string;
    readonly continueTrackCta: string;
    readonly reviewLessonCta: string;
    readonly startLessonCta: string;
    readonly statusCompleted: string;
    readonly statusUpNext: string;
    readonly statusReady: string;
    readonly stepsSuffix: string;
    readonly minSuffix: string;
    readonly backToPath: string;
    readonly stepProgress: string;
    readonly checkAnswer: string;
    readonly tryAgain: string;
    readonly correctFeedback: string;
    readonly wrongFeedback: string;
    readonly continueStep: string;
    readonly finishLesson: string;
    readonly tapToCompare: string;
    readonly tapWordsInOrder: string;
    readonly lessonCompleteTitle: string;
    readonly lessonCompleteSub: string;
    readonly pinVocabToFsrs: string;
    readonly vocabPinned: string;
    readonly nextLessonCta: string;
    readonly backToCurriculum: string;
    readonly unitPrefix: string;
    readonly esMxNote: string;
    readonly enNote: string;
    readonly pitchLabel: string;
  };
  readonly flashcards: {
    readonly allDecks: string;
    readonly newCard: string;
    readonly queueClearTitle: string;
    readonly queueClearBody: string;
    readonly cramAllPrefix: string;
    readonly cramAllSuffix: string;
    readonly createCard: string;
    readonly audioLabel: string;
    readonly holdToDelete: string;
    readonly deletedLabel: string;
    readonly flipToAnswer: string;
    readonly flipToFront: string;
    readonly flipHint: string;
    readonly registerCasual: string;
    readonly registerPolite: string;
    readonly registerKeigo: string;
    readonly bridgeEsPhonetic: string;
    readonly bridgeEsGrammar: string;
    readonly bridgeEsCognate: string;
    readonly bridgeEnKatakana: string;
    readonly bridgeCultural: string;
    readonly bridgeFalseFriend: string;
    readonly ratingAgain: string;
    readonly ratingHard: string;
    readonly ratingGood: string;
    readonly ratingEasy: string;
    readonly telemetryHeading: string;
    readonly dueSuffix: string;
    readonly sessionReadiness: string;
    readonly clearedOf: string;
    readonly cardState: string;
    readonly stability: string;
    readonly difficulty: string;
    readonly reviewsLapses: string;
    readonly shortcutsHeading: string;
    readonly shortcutFlip: string;
    readonly shortcutGrade: string;
    readonly shortcutAudio: string;
    readonly shortcutSwipe: string;
    readonly returnDueQueue: string;
    readonly pitchExplainLabel: string;
  };
  readonly kana: {
    readonly tabMatrix: string;
    readonly tabBlitz: string;
    readonly hiraganaLabel: string;
    readonly katakanaLabel: string;
    readonly mixedLabel: string;
    readonly vowelParityHint: string;
    readonly accordionVowelsTitle: string;
    readonly accordionDakutenTitle: string;
    readonly esPhoneticAnchor: string;
    readonly enContrast: string;
    readonly visualMnemonic: string;
    readonly sampleWordBtn: string;
    readonly timeLabel: string;
    readonly scoreLabel: string;
    readonly comboLabel: string;
    readonly bestLabel: string;
    readonly blitzTitle: string;
    readonly blitzDesc: string;
    readonly startSprint: string;
    readonly hearBtn: string;
    readonly revealSkip: string;
    readonly sprintComplete: string;
    readonly cleanSprintMsg: string;
    readonly missedPrefix: string;
    readonly runAgain: string;
  };
  readonly kanji: {
    readonly allLabel: string;
    readonly searchPlaceholder: string;
    readonly catalogHeading: string;
    readonly noMatch: string;
    readonly pinCard: string;
    readonly strokesLabel: string;
    readonly radicalDecomp: string;
    readonly onyomiLabel: string;
    readonly kunyomiLabel: string;
    readonly noneLabel: string;
    readonly compoundsOnly: string;
    readonly memoryStory: string;
    readonly compoundsLabel: string;
  };
  readonly sentences: {
    readonly showSolution: string;
    readonly blueprintLabel: string;
    readonly dropHint: string;
    readonly tileBankHint: string;
    readonly verifySentence: string;
    readonly exactNaturalJp: string;
    readonly checkOrderHint: string;
    readonly esGrammarBridge: string;
    readonly particleInspector: string;
  };
  readonly immersion: {
    readonly shadowingMode: string;
    readonly playFullScene: string;
    readonly registerMap: string;
    readonly cdmxParallel: string;
    readonly culturalNoteAccordion: string;
    readonly phraseXRay: string;
    readonly tapPhraseHint: string;
    readonly selectTokenHint: string;
  };
  readonly studio: {
    readonly title: string;
    readonly tabAppearance: string;
    readonly tabNavigation: string;
    readonly tabStudyMotion: string;
    readonly colorScheme: string;
    readonly colorSchemeDesc: string;
    readonly schemeSystem: string;
    readonly schemeLight: string;
    readonly schemeDark: string;
    readonly paletteTitle: string;
    readonly navTitle: string;
    readonly navDesc: string;
    readonly languageCardTitle: string;
    readonly languageCardDesc: string;
    readonly scaffoldsTitle: string;
    readonly furiganaSwitch: string;
    readonly romajiSwitch: string;
    readonly pitchSwitch: string;
    readonly audioMotionTitle: string;
    readonly ttsSpeedLabel: string;
    readonly motionSpeedLabel: string;
    readonly reducedMotionSwitch: string;
    readonly resetTitle: string;
    readonly resetDesc: string;
    readonly holdResetLabel: string;
    readonly resetDoneLabel: string;
    readonly speedSlow: string;
    readonly speedNatural: string;
    readonly speedFast: string;
    readonly motionReal: string;
    readonly motionHalf: string;
    readonly motionQuarter: string;
  };
  readonly createCard: {
    readonly title: string;
    readonly subtitle: string;
    readonly jpTerm: string;
    readonly jpHint: string;
    readonly kanaReading: string;
    readonly kanaHint: string;
    readonly romaji: string;
    readonly bridgeCategory: string;
    readonly esMxLabel: string;
    readonly enLabel: string;
    readonly esNoteLabel: string;
    readonly enNoteLabel: string;
    readonly pitchPattern: string;
    readonly pitchDrop: string;
    readonly exampleLabel: string;
    readonly saveFlashcard: string;
  };
  readonly cmdk: {
    readonly title: string;
    readonly placeholder: string;
    readonly empty: string;
    readonly catNavigate: string;
    readonly catAction: string;
    readonly catLesson: string;
    readonly catCard: string;
    readonly catKanji: string;
    readonly actSwitchLanguage: string;
    readonly actSwitchLanguageSub: string;
    readonly actCycleBridge: string;
    readonly actCycleBridgeSub: string;
    readonly actToggleFurigana: string;
    readonly actToggleFuriganaSub: string;
    readonly actNewCard: string;
    readonly actNewCardSub: string;
    readonly actReference: string;
    readonly actReferenceSub: string;
    readonly actMotion: string;
    readonly actMotionSub: string;
    readonly actStudio: string;
    readonly actStudioSub: string;
  };
  readonly sheet: {
    readonly title: string;
    readonly subtitle: string;
    readonly tabSounds: string;
    readonly tabShortcuts: string;
    readonly dakutenHeading: string;
    readonly yoonHeading: string;
    readonly keyboardHeading: string;
    readonly gesturesHeading: string;
    readonly kbdCmdk: string;
    readonly kbdFlip: string;
    readonly kbdGrade: string;
    readonly kbdAudio: string;
    readonly kbdBlitzSkip: string;
    readonly gestureLeft: string;
    readonly gestureRight: string;
    readonly gestureUp: string;
    readonly gestureToast: string;
    readonly velocityDismiss: string;
  };
}

export const MESSAGES: Record<UiLocale, AppMessages> = {
  en: {
    common: {
      skipToContent: "Skip to study studio",
      listen: "Listen",
      speaking: "Playing",
      copy: "Copy",
      copied: "Copied",
      close: "Close",
      cancel: "Cancel",
      clear: "Clear",
      next: "Next",
      back: "Back",
      study: "Study",
      openArena: "Open arena",
      syncedD1: "D1 Synced",
      syncing: "Syncing",
      localMode: "Local",
      savedLocally: "Saved locally",
      searchKbd: "Search · ⌘K",
      cheatSheet: "Cheat Sheet",
      themeAndNav: "Theme & Nav",
      studio: "Studio",
      uiLanguageLabel: "Interface language",
      bridgeLanguageLabel: "Bridge gloss language",
      tipReferenceSheet: "Dakuten, Yōon glides & shortcut sheet",
      tipCommandPalette: "Instant search & jumps (0ms with ⌘K)",
      tipStudio: "19 themes, 7 nav shells & motion speed inspector",
      tipLanguage: "Switch entire interface between English and Español (MX)",
      ariaReferenceSheet: "Open Japanese pocket reference sheet",
      ariaCommandPalette: "Search commands and cards (Control K)",
      ariaStudio: "Customize theme, navigation, and motion",
      slowMotionActive: "Slow-motion inspector active — click to reset to 1x",
    },
    nav: {
      overview: {
        label: "Overview",
        title: "Kakehashi Studio",
        subtitle: "Japanese accelerated through Mexican Spanish and English bridges",
      },
      lessons: {
        label: "Lessons",
        title: "Guided Lessons",
        subtitle: "Step-by-step interactive Japanese path built for ES-MX + EN speakers",
      },
      flashcards: {
        label: "Flashcards",
        title: "FSRS Flashcards",
        subtitle: "Spaced repetition with 3D flip deck, 1:1 swipe gestures, and pitch rails",
      },
      kana: {
        label: "Kana Dojo",
        title: "Kana Dojo & 60s Blitz",
        subtitle: "46 Hiragana + 46 Katakana anchored to pure Spanish vowels and tapped R",
      },
      kanji: {
        label: "Kanji X-Ray",
        title: "Kanji X-Ray Lab",
        subtitle: "Decompose high-frequency Kanji into radicals, readings, and compounds",
      },
      sentences: {
        label: "Sentence Forge",
        title: "Sentence Forge",
        subtitle: "Snap Japanese words and particles into natural SOV word order",
      },
      immersion: {
        label: "Immersion",
        title: "Tokyo ↔ CDMX Dialogues",
        subtitle: "Real conversations with register tags, shadowing mode, and phrase X-Ray",
      },
    },
    toasts: {
      copiedPrefix: "Copied",
      languageSwitched: "Interface switched to English",
      bridgeModePrefix: "Bridge mode",
      bridgeBoth: "Both (ES-MX + EN)",
      bridgeEsMx: "Mexican Spanish (ES-MX)",
      bridgeEn: "English (EN)",
      motionSpeedPrefix: "Motion speed",
      progressReset: "Study progress reset cleanly",
      addedCard: "Added to flashcards",
      removedCard: "Removed custom card",
      blitzFinished: "Kana Blitz finished",
      lessonCompleted: "Lesson completed",
    },
    overview: {
      dueForReview: "Due for review",
      cardsAcrossDecks: "cards across 5 decks",
      reviewsToday: "Reviews today",
      estimatedRetention: "estimated retention",
      lessonsProgress: "Lessons completed",
      xpEarned: "XP earned",
      kanaMastery: "Kana mastery",
      bestBlitzPrefix: "Best 60s blitz:",
      runBlitzPrompt: "Run a 60s Kana Blitz",
      sentencesForged: "Sentences forged",
      sovParticleMastery: "SOV particle mastery",
      triBridgeTag: "Tri-Bridge Method · JP ↔ ES-MX ↔ EN",
      fsrsRetention: "FSRS retention",
      matureSuffix: "mature",
      heroHeadline: "Learn Japanese through Mexican Spanish instincts and English katakana",
      heroBody:
        "Follow interactive lessons from pure Spanish vowels to Tokyo konbini survival, then lock every phrase into long-term memory with 3D FSRS flashcards and pitch contours.",
      startFsrsReview: "Start FSRS review",
      continueLesson: "Continue lesson",
      chooseQuickTrack: "Choose quick study track",
      launchKanaBlitz: "Launch 60s Kana Blitz",
      bridgeSpotlight: "Bridge spotlight",
      pitchGuideTitle: "Tokyo Pitch-Accent Rail",
      pitchGuideBody:
        "Japanese uses high/low pitch rather than Spanish stress. The red contour shows where pitch rises and drops across each mora (拍), including the trailing particle circle.",
      advantagesHeading: "Your bilingual speed advantages",
      advantagesSub: "Built for native ES-MX + fluent EN",
      adv1Tag: "Phonetic parity",
      adv1Title: "5 pure vowels + tapped R",
      adv2Tag: "Grammar twin",
      adv2Title: "Pro-drop, tú/usted & gustar",
      adv3Tag: "English katakana turbo",
      adv3Title: "Instant loanwords + trap radar",
      decksHeading: "FSRS study decks",
      decksCaption: "Sortable Japanese flashcard decks and due review counts",
      colDeck: "Deck",
      colBridgeFocus: "Bridge focus",
      colLevel: "Level",
      colDueTotal: "Due / Total",
      colAction: "Action",
      nextLessonCardTag: "Guided Path · Next Lesson",
      allLessonsDone: "All 6 guided lessons completed — replay any lesson to sharpen recall",
      openLessonsPath: "Open curriculum",
    },
    lessons: {
      courseProgress: "Course mastery",
      lessonsDoneLabel: "lessons completed",
      totalXpLabel: "Total XP",
      continueTrackCta: "Continue next lesson",
      reviewLessonCta: "Replay lesson",
      startLessonCta: "Start lesson",
      statusCompleted: "Completed",
      statusUpNext: "Up next",
      statusReady: "Ready",
      stepsSuffix: "steps",
      minSuffix: "min",
      backToPath: "All lessons",
      stepProgress: "Step",
      checkAnswer: "Check answer",
      tryAgain: "Try again",
      correctFeedback: "Spot on! That instinct carries directly into Japanese.",
      wrongFeedback: "Not quite — check the Tri-Bridge hint below and retry.",
      continueStep: "Continue",
      finishLesson: "Complete lesson",
      tapToCompare: "Tap either card to hear the Japanese audio contrast",
      tapWordsInOrder: "Tap the tiles below to assemble natural Japanese SOV order",
      lessonCompleteTitle: "Lesson mastered!",
      lessonCompleteSub: "You earned XP and unlocked this pattern for daily FSRS recall.",
      pinVocabToFsrs: "Add key phrase to Flashcards",
      vocabPinned: "Added to FSRS deck",
      nextLessonCta: "Next lesson",
      backToCurriculum: "Back to curriculum",
      unitPrefix: "Unit",
      esMxNote: "ES-MX Shortcut",
      enNote: "EN Nuance",
      pitchLabel: "Tokyo pitch contour",
    },
    flashcards: {
      allDecks: "All decks",
      newCard: "New card",
      queueClearTitle: "Queue clear for this deck",
      queueClearBody:
        "All due cards have been scheduled by FSRS. Practice ahead across the deck or add custom cards.",
      cramAllPrefix: "Cram all",
      cramAllSuffix: "cards",
      createCard: "Create card",
      audioLabel: "Audio",
      holdToDelete: "Hold to delete",
      deletedLabel: "Deleted",
      flipToAnswer: "Flip card (Tri-Bridge answer)",
      flipToFront: "Flip to front",
      flipHint: "Click or press Space to flip — swipe left / right / up to grade",
      registerCasual: "Casual · Tú",
      registerPolite: "Polite · Usted",
      registerKeigo: "Keigo · Honorific",
      bridgeEsPhonetic: "ES-MX Phonetic Twin",
      bridgeEsGrammar: "ES-MX Grammar Twin",
      bridgeEsCognate: "ES-MX Cognate",
      bridgeEnKatakana: "EN Katakana Turbo",
      bridgeCultural: "Register · Tú / Usted",
      bridgeFalseFriend: "False Friend Radar",
      ratingAgain: "Again",
      ratingHard: "Hard",
      ratingGood: "Good",
      ratingEasy: "Easy",
      telemetryHeading: "FSRS telemetry",
      dueSuffix: "due",
      sessionReadiness: "Session readiness",
      clearedOf: "cleared of",
      cardState: "Card state",
      stability: "Stability (S)",
      difficulty: "Difficulty (D)",
      reviewsLapses: "Reviews / Lapses",
      shortcutsHeading: "Zero-latency shortcuts",
      shortcutFlip: "Flip card (0ms)",
      shortcutGrade: "Grade Again / Hard / Good / Easy",
      shortcutAudio: "Play ja-JP audio",
      shortcutSwipe: "Pointer / touch swipe",
      returnDueQueue: "Return to due-only FSRS queue",
      pitchExplainLabel: "Pitch accent guide",
    },
    kana: {
      tabMatrix: "92-Kana Acoustic Matrix",
      tabBlitz: "60s Kana Blitz",
      hiraganaLabel: "Hiragana (46)",
      katakanaLabel: "Katakana (46)",
      mixedLabel: "Mixed (92)",
      vowelParityHint: "Spanish 5 pure vowels map 1:1 across columns",
      accordionVowelsTitle: "Why Mexican Spanish gives you a phonetic head start",
      accordionDakutenTitle: "Dakuten (゛), Handakuten (゜), and Small っ (sokuon)",
      esPhoneticAnchor: "ES-MX phonetic anchor",
      enContrast: "English contrast",
      visualMnemonic: "Visual mnemonic",
      sampleWordBtn: "Word",
      timeLabel: "Time",
      scoreLabel: "Score",
      comboLabel: "Combo",
      bestLabel: "Best",
      blitzTitle: "60-Second Kana Blitz",
      blitzDesc:
        "Type the romaji as fast as you recognize each character. Matches register instantly with zero Enter press and zero animation delay.",
      startSprint: "Start 60s sprint",
      hearBtn: "Hear",
      revealSkip: "Reveal & skip",
      sprintComplete: "Sprint complete",
      cleanSprintMsg: "100% clean sprint with zero skipped characters.",
      missedPrefix: "Missed",
      runAgain: "Run again",
    },
    kanji: {
      allLabel: "All",
      searchPlaceholder: "Search kanji, EN, ES-MX...",
      catalogHeading: "High-frequency Kanji",
      noMatch: "No kanji match that filter.",
      pinCard: "Pin card",
      strokesLabel: "strokes",
      radicalDecomp: "Radical decomposition",
      onyomiLabel: "On'yomi (compound reading)",
      kunyomiLabel: "Kun'yomi (native reading)",
      noneLabel: "None",
      compoundsOnly: "Compounds only",
      memoryStory: "Memory story",
      compoundsLabel: "Real compounds (Jukugo)",
    },
    sentences: {
      showSolution: "Show solution",
      blueprintLabel: "Japanese word-order blueprint",
      dropHint: "Click tiles below in Subject → Place/Object → Particle → Verb order",
      tileBankHint: "Available word & particle tiles (includes 1 distractor particle)",
      verifySentence: "Verify sentence",
      exactNaturalJp: "Exact natural Japanese",
      checkOrderHint: "Check particle choice or verb-final order",
      esGrammarBridge: "ES-MX Grammar Bridge",
      particleInspector: "Particle nuance inspector",
    },
    immersion: {
      shadowingMode: "Shadowing blind mode",
      playFullScene: "Play full scene",
      registerMap: "Register map",
      cdmxParallel: "CDMX ↔ Tokyo parallel",
      culturalNoteAccordion: "Cultural & register note",
      phraseXRay: "Phrase X-Ray",
      tapPhraseHint: "Tap any phrase pill",
      selectTokenHint: "Select a Japanese token to inspect it.",
    },
    studio: {
      title: "Studio",
      tabAppearance: "Appearance",
      tabNavigation: "Navigation",
      tabStudyMotion: "Study & Motion",
      colorScheme: "Color scheme",
      colorSchemeDesc: "Switch smoothly with View Transitions across all light and dark Material tokens.",
      schemeSystem: "System",
      schemeLight: "Light",
      schemeDark: "Dark",
      paletteTitle: "Palette (19 devand-ui themes)",
      navTitle: "7 Adaptive Navigation Shells",
      navDesc: "Powered by pure CSS :has() layout composition and scoped sb-shell-nav View Transitions.",
      languageCardTitle: "App interface language",
      languageCardDesc: "Translates every screen, lesson, modal, and control immediately across the studio.",
      scaffoldsTitle: "Japanese reading scaffolds",
      furiganaSwitch: "Furigana ruby annotations",
      romajiSwitch: "Romaji helper text",
      pitchSwitch: "Tokyo pitch-accent rail",
      audioMotionTitle: "Audio & Motion Speed Inspector",
      ttsSpeedLabel: "Japanese TTS playback speed",
      motionSpeedLabel: "devand-ui Motion Speed (slow down to inspect springs, 3D flips & liquid modals)",
      reducedMotionSwitch: "Force reduced motion (prefers-reduced-motion)",
      resetTitle: "Reset local FSRS, Lessons & Kana progress",
      resetDesc: "Hold to confirm so you never wipe streaks by accident.",
      holdResetLabel: "Hold to reset progress",
      resetDoneLabel: "Progress reset",
      speedSlow: "0.75× Slow",
      speedNatural: "1.0× Natural",
      speedFast: "1.15× Fast",
      motionReal: "1× Real",
      motionHalf: "0.5× Slow",
      motionQuarter: "0.25× Inspect",
    },
    createCard: {
      title: "New Tri-Bridge flashcard",
      subtitle: "Saved immediately to local storage and synced to Cloudflare D1",
      jpTerm: "Japanese term",
      jpHint: "Kanji, hiragana, or katakana",
      kanaReading: "Kana reading",
      kanaHint: "Used for furigana and pitch morae",
      romaji: "Romaji",
      bridgeCategory: "Bridge category",
      esMxLabel: "Mexican Spanish (ES-MX)",
      enLabel: "English (EN)",
      esNoteLabel: "ES-MX Bridge shortcut",
      enNoteLabel: "EN Bridge note",
      pitchPattern: "Pitch pattern",
      pitchDrop: "Pitch drop mora (0 for flat)",
      exampleLabel: "Optional example sentence (Japanese / EN / ES-MX)",
      saveFlashcard: "Save flashcard",
    },
    cmdk: {
      title: "Command palette",
      placeholder: "Jump to lessons, search JP / EN / ES-MX cards or kanji",
      empty: "No matching commands or study items.",
      catNavigate: "Navigate",
      catAction: "Action",
      catLesson: "Lesson",
      catCard: "Card",
      catKanji: "Kanji",
      actSwitchLanguage: "Switch App Language to Español (MX)",
      actSwitchLanguageSub: "Translate the entire web interface into Mexican Spanish",
      actCycleBridge: "Cycle Bridge Mode",
      actCycleBridgeSub: "Switch between Both, ES-MX only, or EN only",
      actToggleFurigana: "Toggle Furigana ruby readings",
      actToggleFuriganaSub: "Show or hide kana hints above kanji",
      actNewCard: "Create Custom Tri-Bridge Flashcard",
      actNewCardSub: "Add your own JP + EN + ES-MX card to D1",
      actReference: "Open Japanese Pocket Reference Sheet",
      actReferenceSub: "Draggable bottom sheet: Dakuten, Yōon glides, and shortcuts",
      actMotion: "Cycle Motion Speed",
      actMotionSub: "Slow down devand-ui springs & transitions to inspect choreography",
      actStudio: "Open Theme & Navigation Studio",
      actStudioSub: "19 devand-ui themes, 7 navigation shells, and motion inspector",
    },
    sheet: {
      title: "Japanese Pocket Reference",
      subtitle: "Drag the handle down or press Escape to dismiss",
      tabSounds: "Dakuten & Yōon",
      tabShortcuts: "Shortcuts & Swipes",
      dakutenHeading: "Dakuten (゛) & Handakuten (゜)",
      yoonHeading: "Yōon Glides (small ゃ / ゅ / ょ)",
      keyboardHeading: "0ms Keyboard-first Controls",
      gesturesHeading: "1:1 Pointer & Touch Gestures",
      kbdCmdk: "Open instant Command Palette",
      kbdFlip: "Flip active FSRS flashcard",
      kbdGrade: "Grade Again / Hard / Good / Easy",
      kbdAudio: "Play native ja-JP pronunciation",
      kbdBlitzSkip: "Reveal & skip during 60s Kana Blitz",
      gestureLeft: "Swipe card left (after reveal)",
      gestureRight: "Swipe card right (after reveal)",
      gestureUp: "Flick card upward (after reveal)",
      gestureToast: "Swipe toast notification right",
      velocityDismiss: "Velocity dismiss",
    },
  },
  "es-MX": {
    common: {
      skipToContent: "Saltar al estudio",
      listen: "Escuchar",
      speaking: "Reproduciendo",
      copy: "Copiar",
      copied: "Copiado",
      close: "Cerrar",
      cancel: "Cancelar",
      clear: "Limpiar",
      next: "Siguiente",
      back: "Atrás",
      study: "Estudiar",
      openArena: "Abrir arena",
      syncedD1: "Sincronizado D1",
      syncing: "Sincronizando",
      localMode: "Local",
      savedLocally: "Guardado local",
      searchKbd: "Buscar · ⌘K",
      cheatSheet: "Guía rápida",
      themeAndNav: "Tema y Nav",
      studio: "Estudio",
      uiLanguageLabel: "Idioma de la interfaz",
      bridgeLanguageLabel: "Idioma del puente de estudio",
      tipReferenceSheet: "Guía rápida: Dakuten, Yōon y atajos",
      tipCommandPalette: "Búsqueda instantánea (0ms con ⌘K)",
      tipStudio: "19 temas, 7 navegaciones e inspector de animación",
      tipLanguage: "Cambiar toda la web entre Español (MX) e Inglés",
      ariaReferenceSheet: "Abrir guía rápida de bolsillo de japonés",
      ariaCommandPalette: "Buscar comandos y tarjetas (Control K)",
      ariaStudio: "Personalizar tema, navegación y movimiento",
      slowMotionActive: "Modo cámara lenta activo — clic para volver a 1x",
    },
    nav: {
      overview: {
        label: "Inicio",
        title: "Estudio Kakehashi",
        subtitle: "Japonés acelerado con puentes de español mexicano e inglés",
      },
      lessons: {
        label: "Lecciones",
        title: "Lecciones Guiadas",
        subtitle: "Ruta interactiva paso a paso diseñada para hispanohablantes bilingües",
      },
      flashcards: {
        label: "Tarjetas",
        title: "Tarjetas FSRS",
        subtitle: "Repaso espaciado con giro 3D, gestos 1:1 y rieles de acento tonal",
      },
      kana: {
        label: "Dojo Kana",
        title: "Dojo Kana y Blitz 60s",
        subtitle: "46 Hiragana + 46 Katakana anclados a las 5 vocales puras y la R suave",
      },
      kanji: {
        label: "Rayos X Kanji",
        title: "Laboratorio Rayos X Kanji",
        subtitle: "Descompón kanji clave en radicales, lecturas y palabras compuestas",
      },
      sentences: {
        label: "Frases SOV",
        title: "Forja de Oraciones",
        subtitle: "Arma oraciones en japonés dominando partículas y orden verbo-al-final",
      },
      immersion: {
        label: "Inmersión",
        title: "Diálogos Tokio ↔ CDMX",
        subtitle: "Conversaciones reales con registro tú/usted, shadowing y frase X-Ray",
      },
    },
    toasts: {
      copiedPrefix: "Copiado",
      languageSwitched: "Interfaz cambiada a Español (MX)",
      bridgeModePrefix: "Modo puente",
      bridgeBoth: "Ambos (ES-MX + EN)",
      bridgeEsMx: "Español mexicano (ES-MX)",
      bridgeEn: "Inglés (EN)",
      motionSpeedPrefix: "Velocidad de animación",
      progressReset: "Progreso de estudio reiniciado",
      addedCard: "Agregada a tus flashcards",
      removedCard: "Tarjeta personalizada eliminada",
      blitzFinished: "Blitz de Kana completado",
      lessonCompleted: "Lección completada",
    },
    overview: {
      dueForReview: "Pendientes hoy",
      cardsAcrossDecks: "tarjetas en 5 mazos",
      reviewsToday: "Repasos hoy",
      estimatedRetention: "retención estimada",
      lessonsProgress: "Lecciones listas",
      xpEarned: "XP acumulados",
      kanaMastery: "Dominio de Kana",
      bestBlitzPrefix: "Mejor blitz 60s:",
      runBlitzPrompt: "Corre un Blitz de 60s",
      sentencesForged: "Frases armadas",
      sovParticleMastery: "Dominio de partículas SOV",
      triBridgeTag: "Método Tri-Puente · JP ↔ ES-MX ↔ EN",
      fsrsRetention: "Retención FSRS",
      matureSuffix: "maduras",
      heroHeadline: "Aprende japonés usando tus reflejos del español mexicano y el katakana del inglés",
      heroBody:
        "Avanza con lecciones interactivas desde las 5 vocales puras hasta sobrevivir en un konbini de Tokio, y fija cada frase en memoria a largo plazo con flashcards 3D FSRS.",
      startFsrsReview: "Iniciar repaso FSRS",
      continueLesson: "Continuar lección",
      chooseQuickTrack: "Elegir ruta rápida",
      launchKanaBlitz: "Lanzar Blitz Kana 60s",
      bridgeSpotlight: "Destacado del día",
      pitchGuideTitle: "Riel de acento tonal (Tokio)",
      pitchGuideBody:
        "El japonés usa tono alto/bajo en vez de acento de intensidad como el español. La línea roja marca dónde sube y baja el tono en cada mora (拍), incluyendo el círculo de la partícula final.",
      advantagesHeading: "Tus ventajas bilingües de velocidad",
      advantagesSub: "Hecho para nativos ES-MX + inglés fluido",
      adv1Tag: "Paridad fonética",
      adv1Title: "5 vocales puras + R suave",
      adv2Tag: "Gemelo gramatical",
      adv2Title: "Sujeto oculto, tú/usted y «gustar»",
      adv3Tag: "Katakana turbo EN",
      adv3Title: "Préstamos al vuelo + radar de trampas",
      decksHeading: "Mazos de estudio FSRS",
      decksCaption: "Tabla ordenable de mazos de flashcards japonesas",
      colDeck: "Mazo",
      colBridgeFocus: "Enfoque puente",
      colLevel: "Nivel",
      colDueTotal: "Pendientes / Total",
      colAction: "Acción",
      nextLessonCardTag: "Ruta guiada · Siguiente lección",
      allLessonsDone: "Completaste las 6 lecciones guiadas — repasa cualquiera cuando quieras",
      openLessonsPath: "Ver lecciones",
    },
    lessons: {
      courseProgress: "Avance del curso",
      lessonsDoneLabel: "lecciones completadas",
      totalXpLabel: "XP totales",
      continueTrackCta: "Continuar siguiente lección",
      reviewLessonCta: "Repasar lección",
      startLessonCta: "Empezar lección",
      statusCompleted: "Completada",
      statusUpNext: "Siguiente",
      statusReady: "Disponible",
      stepsSuffix: "pasos",
      minSuffix: "min",
      backToPath: "Todas las lecciones",
      stepProgress: "Paso",
      checkAnswer: "Comprobar respuesta",
      tryAgain: "Intentar de nuevo",
      correctFeedback: "¡Exacto! Ese reflejo pasa directo al japonés natural.",
      wrongFeedback: "Casi — revisa la pista del Tri-Puente abajo e intenta otra vez.",
      continueStep: "Continuar",
      finishLesson: "Terminar lección",
      tapToCompare: "Toca cualquiera de las tarjetas para escuchar el contraste en japonés",
      tapWordsInOrder: "Toca las fichas abajo para armar el orden japonés natural (SOV)",
      lessonCompleteTitle: "¡Lección dominada!",
      lessonCompleteSub: "Sumaste XP y ya puedes fijar este patrón en tus flashcards FSRS.",
      pinVocabToFsrs: "Guardar frase clave en Flashcards",
      vocabPinned: "Guardada en tu mazo FSRS",
      nextLessonCta: "Siguiente lección",
      backToCurriculum: "Volver al plan de lecciones",
      unitPrefix: "Unidad",
      esMxNote: "Atajo ES-MX",
      enNote: "Matiz EN",
      pitchLabel: "Contorno tonal de Tokio",
    },
    flashcards: {
      allDecks: "Todos los mazos",
      newCard: "Nueva tarjeta",
      queueClearTitle: "Cola al día en este mazo",
      queueClearBody:
        "Todas tus tarjetas pendientes ya quedaron agendadas con FSRS. Puedes repasar todo el mazo o crear tarjetas propias.",
      cramAllPrefix: "Practicar las",
      cramAllSuffix: "tarjetas",
      createCard: "Crear tarjeta",
      audioLabel: "Audio",
      holdToDelete: "Mantén para borrar",
      deletedLabel: "Eliminada",
      flipToAnswer: "Girar tarjeta (respuesta Tri-Puente)",
      flipToFront: "Volver al frente",
      flipHint: "Haz clic o pulsa Espacio para girar — desliza ← / → / ↑ para calificar",
      registerCasual: "Casual · Tú",
      registerPolite: "Cortés · Usted",
      registerKeigo: "Keigo · Honorífico",
      bridgeEsPhonetic: "Gemelo Fonético ES-MX",
      bridgeEsGrammar: "Gemelo Gramatical ES-MX",
      bridgeEsCognate: "Cognado Histórico ES-MX",
      bridgeEnKatakana: "Katakana Turbo EN",
      bridgeCultural: "Registro · Tú / Usted",
      bridgeFalseFriend: "Radar Falso Amigo",
      ratingAgain: "Otra vez",
      ratingHard: "Difícil",
      ratingGood: "Bien",
      ratingEasy: "Fácil",
      telemetryHeading: "Telemetría FSRS",
      dueSuffix: "pend.",
      sessionReadiness: "Avance de sesión",
      clearedOf: "listas de",
      cardState: "Estado",
      stability: "Estabilidad (S)",
      difficulty: "Dificultad (D)",
      reviewsLapses: "Repasos / Fallos",
      shortcutsHeading: "Atajos sin latencia",
      shortcutFlip: "Girar tarjeta (0ms)",
      shortcutGrade: "Calificar Otra vez / Difícil / Bien / Fácil",
      shortcutAudio: "Reproducir audio ja-JP",
      shortcutSwipe: "Deslizar con mouse o dedo",
      returnDueQueue: "Volver a cola FSRS pendientes",
      pitchExplainLabel: "Guía de acento tonal",
    },
    kana: {
      tabMatrix: "Matriz Acústica 92 Kana",
      tabBlitz: "Blitz Kana 60s",
      hiraganaLabel: "Hiragana (46)",
      katakanaLabel: "Katakana (46)",
      mixedLabel: "Mixto (92)",
      vowelParityHint: "Las 5 vocales del español encajan 1:1 en las columnas",
      accordionVowelsTitle: "Por qué el español mexicano te da ventaja fonética inmediata",
      accordionDakutenTitle: "Dakuten (゛), Handakuten (゜) y っ pequeña (pausa doble)",
      esPhoneticAnchor: "Ancla fonética ES-MX",
      enContrast: "Contraste con inglés",
      visualMnemonic: "Mnemotecnia visual",
      sampleWordBtn: "Palabra",
      timeLabel: "Tiempo",
      scoreLabel: "Puntos",
      comboLabel: "Racha",
      bestLabel: "Récord",
      blitzTitle: "Blitz de Kana en 60 segundos",
      blitzDesc:
        "Escribe el romaji al vuelo apenas veas el carácter. Los aciertos entran al instante sin pulsar Enter y con 0ms de retraso.",
      startSprint: "Iniciar sprint de 60s",
      hearBtn: "Oír",
      revealSkip: "Revelar y saltar",
      sprintComplete: "Sprint terminado",
      cleanSprintMsg: "Sprint limpio al 100% sin ningún salto.",
      missedPrefix: "Saltaste",
      runAgain: "Repetir sprint",
    },
    kanji: {
      allLabel: "Todos",
      searchPlaceholder: "Buscar kanji, ES-MX, EN...",
      catalogHeading: "Kanji de alta frecuencia",
      noMatch: "Ningún kanji coincide con ese filtro.",
      pinCard: "Fijar tarjeta",
      strokesLabel: "trazos",
      radicalDecomp: "Descomposición en radicales",
      onyomiLabel: "On'yomi (lectura en compuestos)",
      kunyomiLabel: "Kun'yomi (lectura nativa)",
      noneLabel: "Ninguna",
      compoundsOnly: "Solo en compuestos",
      memoryStory: "Historia mnemotécnica",
      compoundsLabel: "Compuestos reales (Jukugo)",
    },
    sentences: {
      showSolution: "Ver solución",
      blueprintLabel: "Mapa del orden japonés",
      dropHint: "Toca las fichas abajo en orden Sujeto → Lugar/Objeto → Partícula → Verbo",
      tileBankHint: "Fichas disponibles (incluye 1 partícula distractora)",
      verifySentence: "Verificar oración",
      exactNaturalJp: "¡Japonés natural exacto!",
      checkOrderHint: "Revisa la partícula elegida o deja el verbo al final",
      esGrammarBridge: "Puente gramatical ES-MX",
      particleInspector: "Inspector de matices de partículas",
    },
    immersion: {
      shadowingMode: "Modo shadowing ciego",
      playFullScene: "Reproducir escena",
      registerMap: "Mapa de registro",
      cdmxParallel: "Paralelo CDMX ↔ Tokio",
      culturalNoteAccordion: "Nota cultural y de registro",
      phraseXRay: "Rayos X de frase",
      tapPhraseHint: "Toca cualquier ficha",
      selectTokenHint: "Selecciona una frase japonesa para inspeccionarla.",
    },
    studio: {
      title: "Estudio",
      tabAppearance: "Apariencia",
      tabNavigation: "Navegación",
      tabStudyMotion: "Estudio y Movimiento",
      colorScheme: "Esquema de color",
      colorSchemeDesc: "Cambia suavemente con View Transitions entre tokens claros y oscuros.",
      schemeSystem: "Sistema",
      schemeLight: "Claro",
      schemeDark: "Oscuro",
      paletteTitle: "Paleta (19 temas devand-ui)",
      navTitle: "7 Arquitecturas de Navegación",
      navDesc: "Impulsadas por CSS :has() puro y View Transitions aisladas en sb-shell-nav.",
      languageCardTitle: "Idioma de toda la aplicación",
      languageCardDesc: "Traduce al instante pantallas, lecciones, botones, modales y avisos.",
      scaffoldsTitle: "Ayudas de lectura en japonés",
      furiganaSwitch: "Anotaciones Furigana (ruby)",
      romajiSwitch: "Guía en romaji",
      pitchSwitch: "Riel de acento tonal (Tokio)",
      audioMotionTitle: "Audio e Inspector de Velocidad de Animación",
      ttsSpeedLabel: "Velocidad de voz japonesa (TTS)",
      motionSpeedLabel: "Velocidad devand-ui (ralentiza resortes, giros 3D y modales líquidos)",
      reducedMotionSwitch: "Forzar movimiento reducido (prefers-reduced-motion)",
      resetTitle: "Reiniciar progreso local (FSRS, Lecciones y Kana)",
      resetDesc: "Mantén presionado para confirmar sin borrar rachas por accidente.",
      holdResetLabel: "Mantén para reiniciar",
      resetDoneLabel: "Progreso reiniciado",
      speedSlow: "0.75× Lento",
      speedNatural: "1.0× Natural",
      speedFast: "1.15× Rápido",
      motionReal: "1× Real",
      motionHalf: "0.5× Lento",
      motionQuarter: "0.25× Inspección",
    },
    createCard: {
      title: "Nueva flashcard Tri-Puente",
      subtitle: "Guardada al instante en almacenamiento local y sincronizada con Cloudflare D1",
      jpTerm: "Término en japonés",
      jpHint: "Kanji, hiragana o katakana",
      kanaReading: "Lectura en kana",
      kanaHint: "Usada para furigana y moras tonales",
      romaji: "Romaji",
      bridgeCategory: "Categoría puente",
      esMxLabel: "Español mexicano (ES-MX)",
      enLabel: "Inglés (EN)",
      esNoteLabel: "Atajo puente ES-MX",
      enNoteLabel: "Nota puente EN",
      pitchPattern: "Patrón tonal",
      pitchDrop: "Mora de caída tonal (0 si es plano)",
      exampleLabel: "Oración de ejemplo opcional (Japonés / EN / ES-MX)",
      saveFlashcard: "Guardar flashcard",
    },
    cmdk: {
      title: "Paleta de comandos",
      placeholder: "Ir a lecciones, buscar tarjetas JP / ES-MX / EN o kanji",
      empty: "Sin comandos ni elementos que coincidan.",
      catNavigate: "Ir a",
      catAction: "Acción",
      catLesson: "Lección",
      catCard: "Tarjeta",
      catKanji: "Kanji",
      actSwitchLanguage: "Cambiar idioma de la app a Inglés (EN)",
      actSwitchLanguageSub: "Cambiar toda la interfaz de la app a inglés",
      actCycleBridge: "Cambiar modo puente",
      actCycleBridgeSub: "Alternar entre Ambos, solo ES-MX o solo EN",
      actToggleFurigana: "Alternar lecturas Furigana",
      actToggleFuriganaSub: "Mostrar u ocultar kana arriba del kanji",
      actNewCard: "Crear Flashcard Tri-Puente",
      actNewCardSub: "Agregar tu propia tarjeta JP + ES-MX + EN a D1",
      actReference: "Abrir Guía Rápida de Bolsillo",
      actReferenceSub: "Hoja deslizable: Dakuten, Yōon y atajos",
      actMotion: "Cambiar velocidad de animación",
      actMotionSub: "Ralentiza resortes y transiciones de devand-ui para inspeccionarlas",
      actStudio: "Abrir Estudio de Tema y Navegación",
      actStudioSub: "19 temas devand-ui, 7 navegaciones e inspector de movimiento",
    },
    sheet: {
      title: "Guía Rápida de Japonés",
      subtitle: "Arrastra la barra hacia abajo o pulsa Escape para cerrar",
      tabSounds: "Dakuten y Yōon",
      tabShortcuts: "Atajos y Gestos",
      dakutenHeading: "Dakuten (゛) y Handakuten (゜)",
      yoonHeading: "Combinaciones Yōon (ゃ / ゅ / ょ)",
      keyboardHeading: "Controles 0ms con teclado",
      gesturesHeading: "Gestos 1:1 con mouse y toque",
      kbdCmdk: "Abrir paleta de comandos instantánea",
      kbdFlip: "Girar flashcard FSRS activa",
      kbdGrade: "Calificar Otra vez / Difícil / Bien / Fácil",
      kbdAudio: "Escuchar pronunciación nativa ja-JP",
      kbdBlitzSkip: "Revelar y saltar en Blitz Kana 60s",
      gestureLeft: "Deslizar tarjeta a la izquierda (revelada)",
      gestureRight: "Deslizar tarjeta a la derecha (revelada)",
      gestureUp: "Lanzar tarjeta hacia arriba (revelada)",
      gestureToast: "Deslizar notificación a la derecha",
      velocityDismiss: "Cierre por velocidad",
    },
  },
};

export function getMessages(locale: UiLocale): AppMessages {
  return MESSAGES[locale];
}
