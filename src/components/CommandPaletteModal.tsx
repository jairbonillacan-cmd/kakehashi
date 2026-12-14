import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { closeModal, wireAccessibleDialog } from "devand-ui";
import type { BridgeMode, LessonId, StudyCard, StudyViewId, UiLocale } from "../domain/types.ts";
import { KANJI_ENTRIES } from "../data/kanji.ts";
import { GUIDED_LESSONS } from "../data/lessons.ts";
import { getMessages, pickText } from "../i18n/messages.ts";
import { DevandIcon, type IconName } from "./DevandIcon.tsx";

interface CommandEntry {
  readonly id: string;
  readonly label: string;
  readonly sublabel: string;
  readonly category: string;
  readonly icon: IconName;
  readonly keywords: string;
  readonly run: () => void;
}

interface CommandPaletteModalProps {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly locale: UiLocale;
  readonly cards: readonly StudyCard[];
  readonly bridgeMode: BridgeMode;
  readonly motionScale: 1 | 2 | 4;
  readonly onNavigate: (view: StudyViewId, instant?: boolean) => void;
  readonly onOpenLesson: (lessonId: LessonId) => void;
  readonly onToggleLocale: () => void;
  readonly onCycleBridgeMode: () => void;
  readonly onCycleMotionScale: () => void;
  readonly onToggleFurigana: () => void;
  readonly onOpenStudio: () => void;
  readonly onOpenCreateCard: () => void;
  readonly onOpenReferenceSheet: () => void;
  readonly onInspectCard: (card: StudyCard) => void;
  readonly onInspectKanji: (kanjiId: string) => void;
}

const DIALOG_LIGHT_DISMISS = { closedby: "any" } as Record<string, string>;

export function CommandPaletteModal({
  dialogRef,
  locale,
  cards,
  bridgeMode,
  motionScale,
  onNavigate,
  onOpenLesson,
  onToggleLocale,
  onCycleBridgeMode,
  onCycleMotionScale,
  onToggleFurigana,
  onOpenStudio,
  onOpenCreateCard,
  onOpenReferenceSheet,
  onInspectCard,
  onInspectKanji,
}: CommandPaletteModalProps) {
  const t = getMessages(locale);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const stopDialog = wireAccessibleDialog(dialog);

    const handleClose = () => {
      setQuery("");
      setSelectedIndex(0);
    };
    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("close", handleClose);
      stopDialog();
    };
  }, [dialogRef]);

  const baseCommands: CommandEntry[] = [
    {
      id: "nav-overview",
      label: t.nav.overview.title,
      sublabel: t.nav.overview.subtitle,
      category: t.cmdk.catNavigate,
      icon: "home",
      keywords: "home dashboard overview inicio stats",
      run: () => onNavigate("overview", true),
    },
    {
      id: "nav-lessons",
      label: t.nav.lessons.title,
      sublabel: t.nav.lessons.subtitle,
      category: t.cmdk.catNavigate,
      icon: "school",
      keywords: "lessons lecciones course curso guide aprender",
      run: () => onNavigate("lessons", true),
    },
    {
      id: "nav-flashcards",
      label: t.nav.flashcards.title,
      sublabel: t.nav.flashcards.subtitle,
      category: t.cmdk.catNavigate,
      icon: "layers",
      keywords: "flashcards srs fsrs deck review swipe tarjetas",
      run: () => onNavigate("flashcards", true),
    },
    {
      id: "nav-kana",
      label: t.nav.kana.title,
      sublabel: t.nav.kana.subtitle,
      category: t.cmdk.catNavigate,
      icon: "bolt",
      keywords: "kana hiragana katakana blitz typing speed dojo",
      run: () => onNavigate("kana", true),
    },
    {
      id: "nav-kanji",
      label: t.nav.kanji.title,
      sublabel: t.nav.kanji.subtitle,
      category: t.cmdk.catNavigate,
      icon: "widgets",
      keywords: "kanji radicals decomposition strokes compounds radicales",
      run: () => onNavigate("kanji", true),
    },
    {
      id: "nav-sentences",
      label: t.nav.sentences.title,
      sublabel: t.nav.sentences.subtitle,
      category: t.cmdk.catNavigate,
      icon: "code",
      keywords: "sentence particles grammar sov builder frases oraciones",
      run: () => onNavigate("sentences", true),
    },
    {
      id: "nav-immersion",
      label: t.nav.immersion.title,
      sublabel: t.nav.immersion.subtitle,
      category: t.cmdk.catNavigate,
      icon: "chat_bubble",
      keywords: "dialogue immersion konbini ramen meetup listening dialogos inmersion",
      run: () => onNavigate("immersion", true),
    },
    {
      id: "act-locale",
      label: t.cmdk.actSwitchLanguage,
      sublabel: t.cmdk.actSwitchLanguageSub,
      category: t.cmdk.catAction,
      icon: "translate",
      keywords: "language idioma spanish english español ingles locale translate",
      run: onToggleLocale,
    },
    {
      id: "act-bridge",
      label: `${t.cmdk.actCycleBridge} (${bridgeMode})`,
      sublabel: t.cmdk.actCycleBridgeSub,
      category: t.cmdk.catAction,
      icon: "bridge",
      keywords: "bridge puente spanish english es-mx en toggle",
      run: onCycleBridgeMode,
    },
    {
      id: "act-furigana",
      label: t.cmdk.actToggleFurigana,
      sublabel: t.cmdk.actToggleFuriganaSub,
      category: t.cmdk.catAction,
      icon: "tune",
      keywords: "furigana ruby reading toggle",
      run: onToggleFurigana,
    },
    {
      id: "act-new-card",
      label: t.cmdk.actNewCard,
      sublabel: t.cmdk.actNewCardSub,
      category: t.cmdk.catAction,
      icon: "add",
      keywords: "create add custom card flashcard crear tarjeta",
      run: onOpenCreateCard,
    },
    {
      id: "act-reference",
      label: t.cmdk.actReference,
      sublabel: t.cmdk.actReferenceSub,
      category: t.cmdk.catAction,
      icon: "bottom_sheets",
      keywords: "reference sheet dakuten yoon shortcuts guia rapida",
      run: onOpenReferenceSheet,
    },
    {
      id: "act-motion",
      label: `${t.cmdk.actMotion} (${motionScale === 1 ? "1×" : motionScale === 2 ? "0.5×" : "0.25×"})`,
      sublabel: t.cmdk.actMotionSub,
      category: t.cmdk.catAction,
      icon: "animation",
      keywords: "motion speed slow inspect spring animation velocidad animacion",
      run: onCycleMotionScale,
    },
    {
      id: "act-studio",
      label: t.cmdk.actStudio,
      sublabel: t.cmdk.actStudioSub,
      category: t.cmdk.catAction,
      icon: "settings",
      keywords: "theme dark light nav layout devand-ui studio settings tema",
      run: onOpenStudio,
    },
  ];

  const normalized = query.trim().toLowerCase();
  const dynamicCommands: CommandEntry[] = [];

  if (normalized.length > 0) {
    for (const lesson of GUIDED_LESSONS) {
      const hay = `${lesson.title.en} ${lesson.title.esMx} ${lesson.summary.en} ${lesson.summary.esMx} ${lesson.heroGlyph}`.toLowerCase();
      if (hay.includes(normalized)) {
        dynamicCommands.push({
          id: `lesson-${lesson.id}`,
          label: `${lesson.order}. ${pickText(lesson.title, locale)}`,
          sublabel: pickText(lesson.summary, locale),
          category: t.cmdk.catLesson,
          icon: "school",
          keywords: hay,
          run: () => onOpenLesson(lesson.id),
        });
      }
    }
    for (const card of cards) {
      const haystack =
        `${card.jp} ${card.reading} ${card.romaji} ${card.en} ${card.esMx}`.toLowerCase();
      if (haystack.includes(normalized)) {
        dynamicCommands.push({
          id: `card-${card.id}`,
          label: `${card.jp} (${card.romaji})`,
          sublabel: `${card.esMx} · ${card.en}`,
          category: t.cmdk.catCard,
          icon: "layers",
          keywords: haystack,
          run: () => onInspectCard(card),
        });
      }
    }
    for (const kanji of KANJI_ENTRIES) {
      const haystack =
        `${kanji.char} ${kanji.meaningEn} ${kanji.meaningEsMx} ${kanji.onyomi.join(" ")} ${kanji.kunyomi.join(" ")}`.toLowerCase();
      if (haystack.includes(normalized)) {
        dynamicCommands.push({
          id: `kanji-${kanji.id}`,
          label: `${kanji.char} — ${locale === "es-MX" ? kanji.meaningEsMx : kanji.meaningEn}`,
          sublabel: `${locale === "es-MX" ? kanji.meaningEn : kanji.meaningEsMx} · ${kanji.jlpt}`,
          category: t.cmdk.catKanji,
          icon: "widgets",
          keywords: haystack,
          run: () => onInspectKanji(kanji.id),
        });
      }
    }
  }

  const filteredBase = normalized
    ? baseCommands.filter((cmd) =>
        `${cmd.label} ${cmd.sublabel} ${cmd.keywords}`.toLowerCase().includes(normalized)
      )
    : baseCommands;

  const visibleCommands = [...filteredBase, ...dynamicCommands].slice(0, 14);
  const clampedIndex = Math.min(selectedIndex, Math.max(0, visibleCommands.length - 1));

  const handleSelectCommand = (entry: CommandEntry | undefined) => {
    if (!entry) return;
    const dialog = dialogRef.current;
    if (dialog) {
      void closeModal(dialog);
    }
    entry.run();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, visibleCommands.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + Math.max(1, visibleCommands.length)) % Math.max(1, visibleCommands.length)
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      handleSelectCommand(visibleCommands[clampedIndex]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="kakehashi-cmdk-dialog"
      className="sb-dialog sb-cmdk"
      aria-labelledby="cmdk-title"
      {...DIALOG_LIGHT_DISMISS}
    >
      <div className="cmdk-panel">
        <h1 id="cmdk-title" className="visually-hidden">
          {t.cmdk.title}
        </h1>
        <div className="cmdk-header">
          <DevandIcon name="search" size={18} />
          <input
            ref={inputRef}
            type="search"
            className="cmdk-input"
            placeholder={t.cmdk.placeholder}
            aria-label={t.cmdk.placeholder}
            value={query}
            autoFocus
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <kbd className="cmdk-kbd">Esc</kbd>
        </div>

        <div className="cmdk-list" role="listbox" aria-label="Command results">
          {visibleCommands.length === 0 ? (
            <div className="padding-16 body-medium kh-muted">{t.cmdk.empty}</div>
          ) : (
            visibleCommands.map((entry, idx) => (
              <button
                key={entry.id}
                type="button"
                role="option"
                aria-selected={idx === clampedIndex}
                className="cmdk-item"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => {
                  const dialog = dialogRef.current;
                  if (dialog) {
                    void closeModal(dialog);
                  }
                  entry.run();
                }}
              >
                <span className="simple-container align-center gap-12">
                  <DevandIcon name={entry.icon} size={16} />
                  <span className="simple-container direction-column gap-0">
                    <span className="body-medium weight-500">{entry.label}</span>
                    <span className="body-small kh-muted">{entry.sublabel}</span>
                  </span>
                </span>
                <span className="cmdk-kbd">{entry.category}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
}
