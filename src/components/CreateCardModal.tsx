import { useEffect, useState, type FormEvent, type RefObject } from "react";
import { closeModal, wireAccessibleDialog } from "devand-ui";
import type { BridgeType, PitchAccentType, UiLocale } from "../domain/types.ts";
import { getMessages } from "../i18n/messages.ts";
import { CustomCardInputSchema, type CustomCardInputDTO } from "../shared/schemas.ts";
import { DevandIcon } from "./DevandIcon.tsx";

interface CreateCardModalProps {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly locale: UiLocale;
  readonly onCreateCard: (input: CustomCardInputDTO) => void;
}

const DIALOG_LIGHT_DISMISS = { closedby: "any" } as Record<string, string>;

export function CreateCardModal({ dialogRef, locale, onCreateCard }: CreateCardModalProps) {
  const t = getMessages(locale);
  const [jp, setJp] = useState("");
  const [reading, setReading] = useState("");
  const [romaji, setRomaji] = useState("");
  const [en, setEn] = useState("");
  const [esMx, setEsMx] = useState("");
  const [bridgeType, setBridgeType] = useState<BridgeType>("es-phonetic");
  const [esBridgeNote, setEsBridgeNote] = useState("");
  const [enBridgeNote, setEnBridgeNote] = useState("");
  const [pitchPattern, setPitchPattern] = useState<PitchAccentType>("heiban");
  const [pitchDrop, setPitchDrop] = useState(0);
  const [exampleJp, setExampleJp] = useState("");
  const [exampleEn, setExampleEn] = useState("");
  const [exampleEsMx, setExampleEsMx] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorShakeTick, setErrorShakeTick] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const stopDialog = wireAccessibleDialog(dialog);
    return () => {
      stopDialog();
    };
  }, [dialogRef]);

  const handleClose = () => {
    setErrorMessage(null);
    if (dialogRef.current) {
      void closeModal(dialogRef.current);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = CustomCardInputSchema.safeParse({
      deckId: "custom-deck",
      jp,
      reading: reading || jp,
      romaji,
      en,
      esMx,
      bridgeType,
      esBridgeNote: esBridgeNote || `Spanish anchor for ${esMx}`,
      enBridgeNote: enBridgeNote || `English meaning: ${en}`,
      pitchPattern,
      pitchDrop,
      exampleJp,
      exampleEn,
      exampleEsMx,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      setErrorMessage(
        firstIssue ? `${firstIssue.path.join(".")}: ${firstIssue.message}` : "Please fill required fields"
      );
      setErrorShakeTick((prev) => prev + 1);
      return;
    }

    onCreateCard(parsed.data);
    setJp("");
    setReading("");
    setRomaji("");
    setEn("");
    setEsMx("");
    setEsBridgeNote("");
    setEnBridgeNote("");
    setPitchDrop(0);
    setExampleJp("");
    setExampleEn("");
    setExampleEsMx("");
    setErrorMessage(null);
    handleClose();
  };

  return (
    <dialog
      ref={dialogRef}
      id="kakehashi-create-card-dialog"
      className="sb-dialog sb-dialog--stage"
      aria-labelledby="create-card-title"
      {...DIALOG_LIGHT_DISMISS}
    >
      <div className="modal-window-container">
        <div className="modal-window kh-modal-surface">
          <div className="kh-modal-header">
            <div>
              <h1 id="create-card-title">{t.createCard.title}</h1>
              <p className="body-small kh-muted" style={{ margin: 0 }}>
                {t.createCard.subtitle}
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

          <form className="sb-form-grid" onSubmit={handleSubmit} noValidate>
            <div className="sb-form-row">
              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-jp">
                  {t.createCard.jpTerm}
                </label>
                <span className="sb-field-hint">{t.createCard.jpHint}</span>
                <input
                  id="card-jp"
                  className="style-2"
                  lang="ja"
                  required
                  value={jp}
                  onChange={(e) => setJp(e.target.value)}
                  placeholder="例: 約束"
                />
              </div>

              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-reading">
                  {t.createCard.kanaReading}
                </label>
                <span className="sb-field-hint">{t.createCard.kanaHint}</span>
                <input
                  id="card-reading"
                  className="style-2"
                  lang="ja"
                  required
                  value={reading}
                  onChange={(e) => setReading(e.target.value)}
                  placeholder="やくそく"
                />
              </div>
            </div>

            <div className="sb-form-row">
              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-romaji">
                  {t.createCard.romaji}
                </label>
                <input
                  id="card-romaji"
                  className="style-2"
                  required
                  value={romaji}
                  onChange={(e) => setRomaji(e.target.value)}
                  placeholder="yakusoku"
                />
              </div>

              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-bridge-type">
                  {t.createCard.bridgeCategory}
                </label>
                <select
                  id="card-bridge-type"
                  className="sb-custom-select width-100"
                  value={bridgeType}
                  onChange={(e) => setBridgeType(e.target.value as BridgeType)}
                >
                  <option value="es-phonetic">{t.flashcards.bridgeEsPhonetic}</option>
                  <option value="es-grammar">{t.flashcards.bridgeEsGrammar}</option>
                  <option value="es-cognate">{t.flashcards.bridgeEsCognate}</option>
                  <option value="en-katakana">{t.flashcards.bridgeEnKatakana}</option>
                  <option value="cultural-register">{t.flashcards.bridgeCultural}</option>
                  <option value="false-friend">{t.flashcards.bridgeFalseFriend}</option>
                </select>
              </div>
            </div>

            <div className="sb-form-row">
              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-es">
                  {t.createCard.esMxLabel}
                </label>
                <input
                  id="card-es"
                  className="style-2"
                  lang="es-MX"
                  required
                  value={esMx}
                  onChange={(e) => setEsMx(e.target.value)}
                  placeholder="promesa / compromiso"
                />
              </div>

              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-en">
                  {t.createCard.enLabel}
                </label>
                <input
                  id="card-en"
                  className="style-2"
                  required
                  value={en}
                  onChange={(e) => setEn(e.target.value)}
                  placeholder="promise / appointment"
                />
              </div>
            </div>

            <div className="sb-form-row">
              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-es-note">
                  {t.createCard.esNoteLabel}
                </label>
                <div className="growable-textarea" data-replicated-value={esBridgeNote}>
                  <textarea
                    id="card-es-note"
                    className="style-2 sb-autogrow"
                    value={esBridgeNote}
                    onChange={(e) => setEsBridgeNote(e.target.value)}
                    placeholder="Vínculo fonético, gramatical o cultural"
                  />
                </div>
              </div>

              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-en-note">
                  {t.createCard.enNoteLabel}
                </label>
                <div className="growable-textarea" data-replicated-value={enBridgeNote}>
                  <textarea
                    id="card-en-note"
                    className="style-2 sb-autogrow"
                    value={enBridgeNote}
                    onChange={(e) => setEnBridgeNote(e.target.value)}
                    placeholder="Nuance or katakana breakdown in English"
                  />
                </div>
              </div>
            </div>

            <div className="sb-form-row">
              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-pitch">
                  {t.createCard.pitchPattern}
                </label>
                <select
                  id="card-pitch"
                  className="sb-custom-select width-100"
                  value={pitchPattern}
                  onChange={(e) => setPitchPattern(e.target.value as PitchAccentType)}
                >
                  <option value="heiban">Heiban (0 · flat)</option>
                  <option value="atamadaka">Atamadaka (1 · drop after 1st)</option>
                  <option value="nakadaka">Nakadaka (mid drop)</option>
                  <option value="odaka">Odaka (drop on particle)</option>
                </select>
              </div>

              <div className="sb-field-group">
                <label className="sb-field-label" htmlFor="card-drop">
                  {t.createCard.pitchDrop}
                </label>
                <input
                  id="card-drop"
                  type="number"
                  min={0}
                  max={12}
                  className="style-2"
                  value={pitchDrop}
                  onChange={(e) => setPitchDrop(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="sb-field-group">
              <label className="sb-field-label" htmlFor="card-example-jp">
                {t.createCard.exampleLabel}
              </label>
              <div className="simple-container direction-column gap-8">
                <input
                  id="card-example-jp"
                  className="style-2"
                  lang="ja"
                  value={exampleJp}
                  onChange={(e) => setExampleJp(e.target.value)}
                  placeholder="Japanese sentence"
                />
                <div className="sb-form-row">
                  <input
                    className="style-2"
                    aria-label="Example in English"
                    value={exampleEn}
                    onChange={(e) => setExampleEn(e.target.value)}
                    placeholder="English translation"
                  />
                  <input
                    className="style-2"
                    lang="es-MX"
                    aria-label="Example in Mexican Spanish"
                    value={exampleEsMx}
                    onChange={(e) => setExampleEsMx(e.target.value)}
                    placeholder="Traducción en español (MX)"
                  />
                </div>
              </div>
            </div>

            {errorMessage && (
              <div key={errorShakeTick} role="alert" className="kh-trap-callout anim-error-shake">
                <DevandIcon name="warning" size={16} />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="simple-container justify-right gap-8">
              <button type="button" className="style-7 rounded" onClick={handleClose}>
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="style-7 primary-container on-primary-container-text rounded style-cap variant-bright anim-ripple"
              >
                <DevandIcon name="add" size={16} />
                <span>{t.createCard.saveFlashcard}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </dialog>
  );
}
