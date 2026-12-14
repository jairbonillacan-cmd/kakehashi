import { useEffect, useRef, useState } from "react";
import { flowIn } from "devand-ui";
import { KANJI_ENTRIES } from "../data/kanji.ts";
import type { BridgeMode, JlptLevel, KanjiEntry, KanjiId, UiLocale } from "../domain/types.ts";
import { getMessages } from "../i18n/messages.ts";
import type { CustomCardInputDTO } from "../shared/schemas.ts";
import { BridgeGloss } from "../components/BridgeGloss.tsx";
import { DevandIcon } from "../components/DevandIcon.tsx";
import { AudioWaveButton } from "../components/devand/AudioWaveButton.tsx";
import { CopySwapButton } from "../components/devand/CopySwapButton.tsx";
import { SlotHeadline } from "../components/devand/SlotHeadline.tsx";
import { TiltSurface } from "../components/devand/TiltSurface.tsx";

interface KanjiXRayViewProps {
  readonly locale: UiLocale;
  readonly bridgeMode: BridgeMode;
  readonly initialKanjiId: KanjiId | null;
  readonly onPinToFlashcards: (card: CustomCardInputDTO) => void;
  readonly onSpeak: (text: string) => void;
  readonly onCopied: (text: string) => void;
}

export function KanjiXRayView({
  locale,
  bridgeMode,
  initialKanjiId,
  onPinToFlashcards,
  onSpeak,
  onCopied,
}: KanjiXRayViewProps) {
  const t = getMessages(locale);
  const [jlptFilter, setJlptFilter] = useState<"ALL" | JlptLevel>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<KanjiId>(
    initialKanjiId ?? KANJI_ENTRIES[0]!.id
  );
  const equationRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);

  const normalized = search.trim().toLowerCase();
  const filtered = KANJI_ENTRIES.filter((entry) => {
    if (jlptFilter !== "ALL" && entry.jlpt !== jlptFilter) return false;
    if (!normalized) return true;
    const hay = `${entry.char} ${entry.meaningEn} ${entry.meaningEsMx} ${entry.onyomi.join(" ")} ${entry.kunyomi.join(" ")}`.toLowerCase();
    return hay.includes(normalized);
  });

  const active: KanjiEntry =
    filtered.find((k) => k.id === selectedId) ?? filtered[0] ?? KANJI_ENTRIES[0]!;

  // Sequentially assemble the radical LEGO equation when inspecting a new Kanji
  useEffect(() => {
    const el = equationRef.current;
    if (!el) return;
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    flowIn(el, {
      target: "[data-rad-step]",
      animationStyle: 2,
      startScale: 0.92,
      duration: 240,
      stagger: 50,
      blur: 4,
      delay: 10,
    });
  }, [active.id]);

  const handlePinKanji = (entry: KanjiEntry) => {
    const primaryCompound = entry.compounds[0];
    onPinToFlashcards({
      deckId: "custom-deck",
      jp: primaryCompound ? primaryCompound.word : entry.char,
      reading: primaryCompound
        ? primaryCompound.reading
        : entry.kunyomi[0] ?? entry.onyomi[0] ?? entry.char,
      romaji: primaryCompound ? primaryCompound.romaji : entry.meaningEn,
      en: primaryCompound
        ? `${primaryCompound.en} (${entry.char}: ${entry.meaningEn})`
        : entry.meaningEn,
      esMx: primaryCompound
        ? `${primaryCompound.esMx} (${entry.char}: ${entry.meaningEsMx})`
        : entry.meaningEsMx,
      bridgeType: "es-grammar",
      esBridgeNote: entry.mnemonicEsMx,
      enBridgeNote: entry.mnemonicEn,
      pitchPattern: "heiban",
      pitchDrop: 0,
      exampleJp: entry.compounds.map((c) => c.word).join(" / "),
      exampleEn: entry.compounds.map((c) => c.en).join(" / "),
      exampleEsMx: entry.compounds.map((c) => c.esMx).join(" / "),
    });
  };

  return (
    <div className="simple-container direction-column gap-20">
      {/* Filter & Search Bar */}
      <div className="simple-container justify-between align-center gap-12 wrap">
        <div className="simple-container gap-8" role="group" aria-label="Filter kanji by JLPT">
          {(["ALL", "N5", "N4"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className="style-2 playful"
              aria-pressed={jlptFilter === lvl}
              {...(jlptFilter === lvl ? { active: "" } : {})}
              onClick={() => setJlptFilter(lvl)}
            >
              {lvl === "ALL" ? `${t.kanji.allLabel} (${KANJI_ENTRIES.length})` : `JLPT ${lvl}`}
            </button>
          ))}
        </div>

        <div style={{ minInlineSize: "240px", flex: "0 1 320px" }}>
          <label htmlFor="kanji-search" className="visually-hidden">
            {t.kanji.searchPlaceholder}
          </label>
          <input
            id="kanji-search"
            type="search"
            className="style-2"
            placeholder={t.kanji.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Main Split: Kanji Grid + Radical X-Ray Inspector */}
      <div className="kh-kana-layout">
        <section className="kh-panel" aria-label={t.kanji.catalogHeading}>
          <div className="kh-section-head">
            <h2>{t.kanji.catalogHeading}</h2>
            <span className="sb-badge">{filtered.length}</span>
          </div>

          {filtered.length === 0 ? (
            <p className="body-medium kh-muted">{t.kanji.noMatch}</p>
          ) : (
            <div className="kh-kanji-grid">
              {filtered.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="kh-kanji-tile anim-ripple"
                  aria-pressed={active.id === entry.id}
                  onClick={() => setSelectedId(entry.id)}
                >
                  <span className="kh-kanji-tile__glyph" lang="ja">
                    {entry.char}
                  </span>
                  <span className="body-small weight-500">
                    {bridgeMode === "es-MX" || (bridgeMode === "both" && locale === "es-MX")
                      ? entry.meaningEsMx
                      : entry.meaningEn}
                  </span>
                  <span className="label-small kh-mono kh-muted">
                    {entry.jlpt} · {entry.strokes}st
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <aside className="simple-container direction-column gap-16" aria-label="Kanji X-Ray breakdown">
          {/* 3D Tilt Specular Hero Card for active Kanji */}
          <TiltSurface className="kh-panel kh-panel--raised kh-tilt-panel gap-16">
            <div className="simple-container justify-between align-start gap-12 wrap">
              <div className="simple-container align-center gap-16">
                <span
                  key={active.id}
                  className="display-large kh-glyph-pop"
                  lang="ja"
                  style={{ fontSize: "64px", lineHeight: 1 }}
                >
                  {active.char}
                </span>
                <div className="simple-container direction-column gap-6">
                  <span className="status-chip" data-tone="primary">
                    <SlotHeadline
                      text={`JLPT ${active.jlpt} · ${active.strokes} ${t.kanji.strokesLabel} · ${active.category}`}
                    />
                  </span>
                  <BridgeGloss
                    en={active.meaningEn}
                    esMx={active.meaningEsMx}
                    mode={bridgeMode}
                    hero
                  />
                </div>
              </div>

              <div className="simple-container gap-6 align-center">
                <CopySwapButton
                  textToCopy={active.char}
                  idleLabel={t.common.copy}
                  copiedLabel={t.common.copied}
                  iconOnly
                  ariaLabel={`${t.common.copy} ${active.char}`}
                  onCopied={onCopied}
                />
                <button
                  type="button"
                  className="style-7 primary-container on-primary-container-text slim rounded style-cap variant-bright anim-ripple"
                  onClick={() => handlePinKanji(active)}
                >
                  <DevandIcon name="add" size={15} />
                  <span>{t.kanji.pinCard}</span>
                </button>
              </div>
            </div>

            {/* Sequentially Animated Radical LEGO Equation */}
            <div className="simple-container direction-column gap-8">
              <span className="label-medium kh-muted">{t.kanji.radicalDecomp}</span>
              <div ref={equationRef} className="kh-radical-equation">
                {active.radicals.map((rad, idx) => (
                  <div
                    key={`${active.id}-${rad.glyph}-${idx}`}
                    data-rad-step
                    className="simple-container align-center gap-8"
                  >
                    {idx > 0 && <span className="title-medium kh-muted">+</span>}
                    <div className="kh-radical-chip">
                      <span lang="ja" className="title-large">
                        {rad.glyph}
                      </span>
                      <div className="simple-container direction-column gap-0">
                        <span className="label-medium">{rad.nameEn}</span>
                        <span className="label-small kh-muted">
                          {bridgeMode === "es-MX" || (bridgeMode === "both" && locale === "es-MX")
                            ? rad.meaningEsMx
                            : rad.meaningEn}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                <span data-rad-step className="title-medium kh-muted">=</span>
                <span data-rad-step lang="ja" className="headline-small">
                  {active.char}
                </span>
              </div>
            </div>
          </TiltSurface>

          <div className="kh-panel gap-16">
            {/* On'yomi & Kun'yomi Readings */}
            <div className="simple-container wrap gap-12">
              <div className="kh-bridge-callout flex-1">
                <span className="label-small kh-muted">{t.kanji.onyomiLabel}</span>
                <div className="simple-container wrap gap-6">
                  {active.onyomi.length > 0 ? (
                    active.onyomi.map((on) => (
                      <button
                        key={on}
                        type="button"
                        className="style-7 slim rounded anim-ripple"
                        onClick={() => onSpeak(on)}
                      >
                        <span lang="ja">{on}</span>
                      </button>
                    ))
                  ) : (
                    <span className="body-small kh-muted">{t.kanji.noneLabel}</span>
                  )}
                </div>
              </div>

              <div className="kh-bridge-callout flex-1">
                <span className="label-small kh-muted">{t.kanji.kunyomiLabel}</span>
                <div className="simple-container wrap gap-6">
                  {active.kunyomi.length > 0 ? (
                    active.kunyomi.map((kun) => (
                      <button
                        key={kun}
                        type="button"
                        className="style-7 slim rounded anim-ripple"
                        onClick={() => onSpeak(kun.replace(".", ""))}
                      >
                        <span lang="ja">{kun}</span>
                      </button>
                    ))
                  ) : (
                    <span className="body-small kh-muted">{t.kanji.compoundsOnly}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Bilingual Mnemonic Story */}
            <div className="kh-bridge-callout">
              <span className="status-chip" data-tone="success">{t.kanji.memoryStory}</span>
              {(bridgeMode === "both" || bridgeMode === "es-MX") && (
                <p lang="es-MX" className="body-medium" style={{ margin: 0 }}>
                  {active.mnemonicEsMx}
                </p>
              )}
              {(bridgeMode === "both" || bridgeMode === "en") && (
                <p className="body-small kh-muted" style={{ margin: 0 }}>
                  {active.mnemonicEn}
                </p>
              )}
            </div>

            {/* Jukugo Compounds */}
            <div className="simple-container direction-column gap-8">
              <span className="label-medium kh-muted">{t.kanji.compoundsLabel}</span>
              <div className="simple-container direction-column gap-8">
                {active.compounds.map((comp) => (
                  <div
                    key={comp.word}
                    className="kh-bridge-callout simple-container direction-row justify-between align-center gap-12"
                  >
                    <div>
                      <div className="simple-container align-center gap-8 wrap">
                        <span lang="ja" className="title-medium">
                          {comp.word}
                        </span>
                        <span lang="ja" className="body-small kh-muted">
                          ({comp.reading})
                        </span>
                        <span className="label-small kh-mono kh-muted">{comp.romaji}</span>
                      </div>
                      <BridgeGloss en={comp.en} esMx={comp.esMx} mode={bridgeMode} />
                    </div>
                    <div className="simple-container gap-6 align-center">
                      <CopySwapButton
                        textToCopy={comp.word}
                        idleLabel={t.common.copy}
                        copiedLabel={t.common.copied}
                        iconOnly
                        ariaLabel={`${t.common.copy} ${comp.word}`}
                        onCopied={onCopied}
                      />
                      <AudioWaveButton
                        textToSpeak={comp.reading}
                        iconOnly
                        ariaLabel={`${t.common.listen} ${comp.word}`}
                        className="style-7 for-icon small rounded anim-ripple"
                        onSpeak={onSpeak}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
