import { useEffect, useRef, useState, type RefObject } from "react";
import {
  NAV_STYLES,
  THEMES,
  closeModal,
  flowIn,
  wireAccessibleDialog,
  type ColorScheme,
  type NavStyleId,
  type ThemeId,
} from "devand-ui";
import type {
  LearnerPreferences,
  MotionScaleFactor,
  SpeechSpeed,
  UiLocale,
} from "../domain/types.ts";
import { getMessages } from "../i18n/messages.ts";
import { DevandIcon } from "./DevandIcon.tsx";
import { HoldConfirmButton } from "./devand/HoldConfirmButton.tsx";
import { PrettyTabs, type PrettyTabOption } from "./devand/PrettyTabs.tsx";

interface ThemeNavStudioModalProps {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly activeTheme: ThemeId;
  readonly activeScheme: ColorScheme;
  readonly preferences: LearnerPreferences;
  readonly profileId: string;
  readonly onSelectTheme: (themeId: ThemeId) => void;
  readonly onSelectScheme: (scheme: ColorScheme) => void;
  readonly onSelectNavStyle: (navStyle: NavStyleId) => void;
  readonly onSelectLocale: (locale: UiLocale) => void;
  readonly onUpdatePrefs: (patch: Partial<LearnerPreferences>) => void;
  readonly onResetProgress: () => void;
}

type StudioTab = "appearance" | "navigation" | "study";

const DIALOG_LIGHT_DISMISS = { closedby: "any" } as Record<string, string>;
const SWITCH_ATTR = { switch: "" } as Record<string, string>;

const LOCALE_TABS: readonly PrettyTabOption<UiLocale>[] = [
  { value: "en", label: "English (EN)" },
  { value: "es-MX", label: "Español (MX)" },
];

/**
 * devand-ui Stepbro 3-Tab Settings Modal Architecture (modal.settings-tabs):
 * .settings-modal-container + .settings-modal + .settings-panel +
 * .settings-sidebar with vertical PrettyTabs + .settings-content cards.
 */
export function ThemeNavStudioModal({
  dialogRef,
  activeTheme,
  activeScheme,
  preferences,
  profileId,
  onSelectTheme,
  onSelectScheme,
  onSelectNavStyle,
  onSelectLocale,
  onUpdatePrefs,
  onResetProgress,
}: ThemeNavStudioModalProps) {
  const t = getMessages(preferences.uiLocale);
  const [activeTab, setActiveTab] = useState<StudioTab>("appearance");
  const contentRef = useRef<HTMLDivElement>(null);

  const studioTabs: readonly PrettyTabOption<StudioTab>[] = [
    { value: "appearance", label: t.studio.tabAppearance, icon: "palette" },
    { value: "navigation", label: t.studio.tabNavigation, icon: "view_sidebar" },
    { value: "study", label: t.studio.tabStudyMotion, icon: "animation" },
  ];

  const schemeTabs: readonly PrettyTabOption<ColorScheme>[] = [
    { value: "system", label: t.studio.schemeSystem },
    { value: "light", label: t.studio.schemeLight },
    { value: "dark", label: t.studio.schemeDark },
  ];

  const speedTabs: readonly PrettyTabOption<string>[] = [
    { value: "0.75", label: t.studio.speedSlow },
    { value: "1", label: t.studio.speedNatural },
    { value: "1.15", label: t.studio.speedFast },
  ];

  const motionTabs: readonly PrettyTabOption<string>[] = [
    { value: "1", label: t.studio.motionReal },
    { value: "2", label: t.studio.motionHalf },
    { value: "4", label: t.studio.motionQuarter },
  ];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const stopDialog = wireAccessibleDialog(dialog);
    return () => {
      stopDialog();
    };
  }, [dialogRef]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el || !dialogRef.current?.open) return;
    flowIn(el, {
      target: "[data-flow-item]",
      animationStyle: 2,
      startScale: 0.96,
      duration: 240,
      stagger: 32,
      blur: 4,
      delay: 20,
    });
  }, [activeTab, dialogRef]);

  const handleClose = () => {
    if (dialogRef.current) {
      void closeModal(dialogRef.current);
    }
  };

  const activeThemeDef = THEMES.find((theme) => theme.id === activeTheme) ?? THEMES[0];

  return (
    <dialog
      ref={dialogRef}
      id="kakehashi-studio-dialog"
      className="sb-dialog sb-dialog--stage sb-dialog--settings-stage"
      aria-labelledby="studio-modal-title"
      {...DIALOG_LIGHT_DISMISS}
    >
      <div className="modal-window-container settings-modal-container">
        <div className="modal-window settings-modal">
          <div className="settings-panel">
            {/* Stepbro Left Navigation Sidebar */}
            <aside className="settings-sidebar" aria-label="Studio sections">
              <div className="settings-sidebar__head">
                <h1 id="studio-modal-title" className="settings-sidebar__title">
                  {t.studio.title}
                </h1>
                <button
                  type="button"
                  className="style-7 for-icon small rounded"
                  aria-label="Close appearance studio"
                  onClick={handleClose}
                >
                  <DevandIcon name="close" size={18} />
                </button>
              </div>

              <PrettyTabs
                options={studioTabs}
                value={activeTab}
                onChange={setActiveTab}
                ariaLabel="Studio configuration tabs"
                orientation="vertical"
                className="settings-tabs"
              />

              <div className="kh-studio-sidebar-foot">
                <span className="status-chip" data-tone="primary">
                  devand-ui 1:1
                </span>
                <span className="label-small kh-mono kh-muted">
                  {activeThemeDef?.label ?? activeTheme} · {preferences.navStyle}
                </span>
                <span className="label-small kh-mono kh-muted">
                  {profileId}
                </span>
              </div>
            </aside>

            {/* Right Pane Content */}
            <div ref={contentRef} className="settings-content">
              {activeTab === "appearance" && (
                <div className="settings-tab-pane" role="tabpanel" aria-label={t.studio.tabAppearance}>
                  <section className="settings-agent-card" data-flow-item>
                    <div className="kh-section-head">
                      <h2 className="title-small">{t.studio.colorScheme}</h2>
                      <span className="status-chip" data-tone="primary">
                        {activeScheme}
                      </span>
                    </div>
                    <p className="body-small kh-muted" style={{ margin: 0 }}>
                      {t.studio.colorSchemeDesc}
                    </p>
                    <PrettyTabs
                      options={schemeTabs}
                      value={activeScheme}
                      onChange={onSelectScheme}
                      ariaLabel={t.studio.colorScheme}
                      size="sm"
                    />
                  </section>

                  <section className="settings-agent-card settings-agent-card--outlined" data-flow-item>
                    <div className="kh-section-head">
                      <h2 className="title-small">{t.studio.paletteTitle}</h2>
                      <span className="body-small kh-muted kh-mono">{activeTheme}</span>
                    </div>
                    <div className="theme-picker-grid" role="group" aria-label="Theme palette">
                      {THEMES.map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          className={`color-ball ${activeTheme === theme.id ? "active" : ""}`}
                          style={{ background: theme.swatch }}
                          aria-label={`${theme.label} theme`}
                          aria-pressed={activeTheme === theme.id}
                          title={theme.label}
                          onClick={() => onSelectTheme(theme.id)}
                        >
                          <span className="color-ball__dot-check" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {activeTab === "navigation" && (
                <div className="settings-tab-pane" role="tabpanel" aria-label={t.studio.tabNavigation}>
                  <section className="settings-agent-card" data-flow-item>
                    <div className="kh-section-head">
                      <h2 className="title-small">{t.studio.navTitle}</h2>
                      <span className="status-chip" data-tone="primary">
                        {preferences.navStyle}
                      </span>
                    </div>
                    <p className="body-small kh-muted" style={{ margin: 0 }}>
                      {t.studio.navDesc}
                    </p>
                    <div className="simple-container wrap gap-8" role="group" aria-label="Navigation layout">
                      {NAV_STYLES.map((nav) => (
                        <button
                          key={nav.id}
                          type="button"
                          className={`nav-picker ${preferences.navStyle === nav.id ? "active" : ""}`}
                          aria-pressed={preferences.navStyle === nav.id}
                          onClick={() => onSelectNavStyle(nav.id)}
                        >
                          <span>{nav.label}</span>
                          <span className="body-small outline-text kh-mono">{nav.id}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {activeTab === "study" && (
                <div className="settings-tab-pane" role="tabpanel" aria-label={t.studio.tabStudyMotion}>
                  <section className="settings-agent-card" data-flow-item>
                    <div className="kh-section-head">
                      <h2 className="title-small">{t.studio.languageCardTitle}</h2>
                      <span className="status-chip" data-tone="success">
                        {preferences.uiLocale === "es-MX" ? "Español (MX)" : "English"}
                      </span>
                    </div>
                    <p className="body-small kh-muted" style={{ margin: 0 }}>
                      {t.studio.languageCardDesc}
                    </p>
                    <PrettyTabs
                      options={LOCALE_TABS}
                      value={preferences.uiLocale}
                      onChange={onSelectLocale}
                      ariaLabel={t.common.uiLanguageLabel}
                      size="sm"
                    />
                  </section>

                  <section className="settings-agent-card" data-flow-item>
                    <h2 className="title-small">{t.studio.scaffoldsTitle}</h2>
                    <div className="simple-container direction-column gap-12">
                      <label className="sb-switch">
                        <input
                          type="checkbox"
                          className="sb-switch__input sb-switch-fallback"
                          checked={preferences.showFurigana}
                          onChange={(e) => onUpdatePrefs({ showFurigana: e.target.checked })}
                          {...SWITCH_ATTR}
                        />
                        <span className="body-medium">{t.studio.furiganaSwitch}</span>
                      </label>

                      <label className="sb-switch">
                        <input
                          type="checkbox"
                          className="sb-switch__input sb-switch-fallback"
                          checked={preferences.showRomaji}
                          onChange={(e) => onUpdatePrefs({ showRomaji: e.target.checked })}
                          {...SWITCH_ATTR}
                        />
                        <span className="body-medium">{t.studio.romajiSwitch}</span>
                      </label>

                      <label className="sb-switch">
                        <input
                          type="checkbox"
                          className="sb-switch__input sb-switch-fallback"
                          checked={preferences.showPitchAccent}
                          onChange={(e) => onUpdatePrefs({ showPitchAccent: e.target.checked })}
                          {...SWITCH_ATTR}
                        />
                        <span className="body-medium">{t.studio.pitchSwitch}</span>
                      </label>
                    </div>
                  </section>

                  <section className="settings-agent-card settings-agent-card--outlined" data-flow-item>
                    <div className="kh-section-head">
                      <h2 className="title-small">{t.studio.audioMotionTitle}</h2>
                      <span className="status-chip" data-tone="primary">
                        --motion-scale: {preferences.motionScale}
                      </span>
                    </div>

                    <div className="simple-container direction-column gap-8">
                      <span className="label-small kh-muted">{t.studio.ttsSpeedLabel}</span>
                      <PrettyTabs
                        options={speedTabs}
                        value={String(preferences.speechSpeed)}
                        onChange={(val) => onUpdatePrefs({ speechSpeed: Number(val) as SpeechSpeed })}
                        ariaLabel={t.studio.ttsSpeedLabel}
                        size="sm"
                      />
                    </div>

                    <div className="simple-container direction-column gap-8">
                      <span className="label-small kh-muted">{t.studio.motionSpeedLabel}</span>
                      <PrettyTabs
                        options={motionTabs}
                        value={String(preferences.motionScale)}
                        onChange={(val) =>
                          onUpdatePrefs({ motionScale: Number(val) as MotionScaleFactor })
                        }
                        ariaLabel="Motion speed scale"
                        size="sm"
                      />
                    </div>

                    <label className="sb-switch" style={{ marginBlockStart: "4px" }}>
                      <input
                        type="checkbox"
                        className="sb-switch__input sb-switch-fallback"
                        checked={preferences.reducedMotionOverride}
                        onChange={(e) => onUpdatePrefs({ reducedMotionOverride: e.target.checked })}
                        {...SWITCH_ATTR}
                      />
                      <span className="body-medium">{t.studio.reducedMotionSwitch}</span>
                    </label>
                  </section>

                  <section className="settings-agent-card settings-agent-card--outlined" data-flow-item>
                    <div className="simple-container justify-between align-center gap-12 wrap">
                      <div className="simple-container direction-column gap-2">
                        <h2 className="title-small" style={{ margin: 0 }}>
                          {t.studio.resetTitle}
                        </h2>
                        <span className="body-small kh-muted">{t.studio.resetDesc}</span>
                      </div>
                      <HoldConfirmButton
                        label={t.studio.holdResetLabel}
                        confirmedLabel={t.studio.resetDoneLabel}
                        icon="restart_alt"
                        holdDurationMs={900}
                        onConfirm={onResetProgress}
                      />
                    </div>
                  </section>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
