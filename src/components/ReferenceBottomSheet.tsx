import { useEffect, useState, type RefObject } from "react";
import { closeModal, initBottomSheet } from "devand-ui";
import type { UiLocale } from "../domain/types.ts";
import { getMessages } from "../i18n/messages.ts";
import { DevandIcon } from "./DevandIcon.tsx";
import { PrettyTabs, type PrettyTabOption } from "./devand/PrettyTabs.tsx";

interface ReferenceBottomSheetProps {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly locale: UiLocale;
}

type SheetTab = "sounds" | "shortcuts";

const DIALOG_LIGHT_DISMISS = { closedby: "any" } as Record<string, string>;

const DAKUTEN_ROWS: readonly {
  readonly base: string;
  readonly voiced: string;
  readonly romaji: string;
  readonly enAnchor: string;
  readonly esAnchor: string;
}[] = [
  {
    base: "か き く け こ",
    voiced: "が ぎ ぐ げ ご",
    romaji: "ga gi gu ge go",
    enAnchor: "Same soft 'g' as gato, guitarra (never 'j').",
    esAnchor: "Misma 'g' suave de gato, guitarra (nunca como 'j').",
  },
  {
    base: "さ し す せ そ",
    voiced: "ざ じ ず ぜ ぞ",
    romaji: "za ji zu ze zo",
    enAnchor: "Buzzed English 'z'; じ sounds like soft 'dji'.",
    esAnchor: "'z' vibrante del inglés; じ suena como una 'y/ll' suave.",
  },
  {
    base: "た ち つ て と",
    voiced: "だ ぢ づ で ど",
    romaji: "da ji zu de do",
    enAnchor: "Clean Spanish 'd' in dado, dedo, doce.",
    esAnchor: "'d' limpia del español en dado, dedo, doce.",
  },
  {
    base: "は ひ ふ へ ほ",
    voiced: "ば び ぶ べ ぼ",
    romaji: "ba bi bu be bo",
    enAnchor: "Crisp Spanish 'b' in barco, bola.",
    esAnchor: "'b' limpia del español en barco, bola.",
  },
  {
    base: "は ひ ふ へ ほ",
    voiced: "ぱ ぴ ぷ ぺ ぽ",
    romaji: "pa pi pu pe po",
    enAnchor: "Unaspirated Spanish 'p' in pan, papá (handakuten ゜).",
    esAnchor: "'p' limpia sin aire del español en pan, papá (handakuten ゜).",
  },
];

const YOON_EXAMPLES: readonly {
  readonly kana: string;
  readonly romaji: string;
  readonly example: string;
  readonly glossEn: string;
  readonly glossEs: string;
}[] = [
  { kana: "きゃ きゅ きょ", romaji: "kya kyu kyo", example: "東京 (とうきょう)", glossEn: "Tokyo · 1 smooth mora", glossEs: "Tokio · 1 mora fluida" },
  { kana: "しゃ しゅ しょ", romaji: "sha shu sho", example: "写真 (しゃしん)", glossEn: "photo · English 'sh'", glossEs: "foto · como 'sh' en inglés" },
  { kana: "ちゃ ちゅ ちょ", romaji: "cha chu cho", example: "お茶 (おちゃ)", glossEn: "tea · MX 'ch' in chile", glossEs: "té · 'ch' exacta de chile" },
  { kana: "にゃ にゅ にょ", romaji: "nya nyu nyo", example: "牛乳 (ぎゅうにゅう)", glossEn: "milk · exact Spanish 'ñ'!", glossEs: "leche · ¡idéntica a la 'ñ'!" },
];

export function ReferenceBottomSheet({ dialogRef, locale }: ReferenceBottomSheetProps) {
  const t = getMessages(locale);
  const [activeTab, setActiveTab] = useState<SheetTab>("sounds");

  const sheetTabs: readonly PrettyTabOption<SheetTab>[] = [
    { value: "sounds", label: t.sheet.tabSounds, icon: "bolt" },
    { value: "shortcuts", label: t.sheet.tabShortcuts, icon: "keyboard_command_key" },
  ];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const cleanup = initBottomSheet(dialog);
    return () => {
      cleanup();
    };
  }, [dialogRef]);

  const handleClose = () => {
    if (dialogRef.current) {
      void closeModal(dialogRef.current);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="kakehashi-reference-sheet"
      className="sb-sheet"
      aria-labelledby="reference-sheet-title"
      {...DIALOG_LIGHT_DISMISS}
    >
      <div className="sb-sheet__card">
        <div className="sb-sheet__handle" aria-hidden="true" title={t.sheet.subtitle} />

        <div className="kh-modal-header" style={{ marginBlockEnd: "12px" }}>
          <div>
            <h1 id="reference-sheet-title">{t.sheet.title}</h1>
            <p className="body-small kh-muted" style={{ margin: 0 }}>
              {t.sheet.subtitle}
            </p>
          </div>
          <button
            type="button"
            className="style-7 for-icon small rounded"
            aria-label={t.common.close}
            onClick={handleClose}
          >
            <DevandIcon name="close" size={18} />
          </button>
        </div>

        <div style={{ marginBlockEnd: "16px" }}>
          <PrettyTabs
            options={sheetTabs}
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Quick reference sections"
            size="sm"
          />
        </div>

        {activeTab === "sounds" ? (
          <div className="simple-container direction-column gap-14 kh-sheet-scroll">
            <div className="simple-container direction-column gap-8">
              <span className="status-chip" data-tone="primary">
                {t.sheet.dakutenHeading}
              </span>
              {DAKUTEN_ROWS.map((row) => (
                <div key={row.romaji} className="kh-bridge-callout">
                  <div className="simple-container justify-between align-center gap-8 wrap">
                    <span lang="ja" className="title-small">
                      {row.base} → <strong>{row.voiced}</strong>
                    </span>
                    <span className="label-small kh-mono kh-muted">{row.romaji}</span>
                  </div>
                  <span className="body-small kh-muted">
                    {locale === "es-MX" ? row.esAnchor : row.enAnchor}
                  </span>
                </div>
              ))}
            </div>

            <div className="simple-container direction-column gap-8">
              <span className="status-chip" data-tone="success">
                {t.sheet.yoonHeading}
              </span>
              <div className="kh-yoon-grid">
                {YOON_EXAMPLES.map((item) => (
                  <div key={item.romaji} className="kh-bridge-callout">
                    <span lang="ja" className="title-small">
                      {item.kana}
                    </span>
                    <span className="label-small kh-mono kh-muted">{item.romaji}</span>
                    <span className="body-small">
                      <span lang="ja">{item.example}</span> ·{" "}
                      {locale === "es-MX" ? item.glossEs : item.glossEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="simple-container direction-column gap-12 kh-sheet-scroll">
            <div className="kh-bridge-callout">
              <strong className="title-small">{t.sheet.keyboardHeading}</strong>
              <div className="simple-container direction-column gap-8 body-small kh-muted">
                <div className="simple-container justify-between align-center">
                  <span>{t.sheet.kbdCmdk}</span>
                  <kbd className="kh-kbd">⌘ / Ctrl + K</kbd>
                </div>
                <div className="simple-container justify-between align-center">
                  <span>{t.sheet.kbdFlip}</span>
                  <kbd className="kh-kbd">Space</kbd>
                </div>
                <div className="simple-container justify-between align-center">
                  <span>{t.sheet.kbdGrade}</span>
                  <kbd className="kh-kbd">1 · 2 · 3 · 4</kbd>
                </div>
                <div className="simple-container justify-between align-center">
                  <span>{t.sheet.kbdAudio}</span>
                  <kbd className="kh-kbd">A</kbd>
                </div>
                <div className="simple-container justify-between align-center">
                  <span>{t.sheet.kbdBlitzSkip}</span>
                  <kbd className="kh-kbd">Enter</kbd>
                </div>
              </div>
            </div>

            <div className="kh-bridge-callout">
              <strong className="title-small">{t.sheet.gesturesHeading}</strong>
              <div className="simple-container direction-column gap-6 body-small kh-muted">
                <div className="simple-container justify-between">
                  <span>{t.sheet.gestureLeft}</span>
                  <span className="status-chip" data-tone="error">
                    {t.flashcards.ratingAgain} (1)
                  </span>
                </div>
                <div className="simple-container justify-between">
                  <span>{t.sheet.gestureRight}</span>
                  <span className="status-chip" data-tone="success">
                    {t.flashcards.ratingGood} (3)
                  </span>
                </div>
                <div className="simple-container justify-between">
                  <span>{t.sheet.gestureUp}</span>
                  <span className="status-chip" data-tone="primary">
                    {t.flashcards.ratingEasy} (4)
                  </span>
                </div>
                <div className="simple-container justify-between">
                  <span>{t.sheet.gestureToast}</span>
                  <span className="kh-mono">{t.sheet.velocityDismiss}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
