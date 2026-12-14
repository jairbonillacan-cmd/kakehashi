/* ==========================================================================
   devand-ui · index.js
   Entrypoint ESM principal de la librería personal Devand UI
   ========================================================================== */

export { initTheme, getAntiFoucSnippet } from "./theme.js";
export { THEMES, NAV_STYLES } from "./themes-data.js";
export { renderIcon, hydrateIcons } from "./icons.js";

export {
  isReducedMotion,
  getMotionScale,
  setModalSpeedOverride,
  getSignatureEasing,
  normalizeModalAnimation,
  ensureLiquidGooFilter,
  runViewTransition,
  installInvokerCommandsFallback,
  initDetailsNameFallback,
  initScrollProgressFallback,
  positionPopoverFallback,
  flowIn,
  revealFromOrigin,
  openNavMenu,
  openModal,
  closeModal,
  wireAccessibleDialog,
  createToastHost,
  initPrettyTabs,
  initPrettyChoice,
  initPrettySelect,
  initAnchoredPickers,
  setSlotText,
  setRollingNumber,
  initKanbanDrag,
  initAgentLens,
  initStickyDemo,
} from "./motion-engine.js";

export {
  initFocusgroupMenuFallback,
  initCommandPalette,
  initTooltipsAndToggletips,
  initNewButtons,
  initSwitchesAndSliders,
  initSkeletonBadgesStepper,
  initSortableTable,
  initContextMenu,
  initTiltCard,
  initAiStreamingDemo,
  initBottomSheet,
  initBannerStack,
  initAccessibleForms,
} from "./components-new.js";

export {
  DevandUI,
  DevandUI2,
  MODAL_ANIMATIONS,
  MODAL_PRESETS,
  SAMPLE_SELECT_OPTIONS,
  mountPrettyCalendar,
  mountPrettyTime,
  mountSelectMenu,
  formatReadableDate,
  formatReadableTime,
} from "./stepbro-modals.js";

import {
  installInvokerCommandsFallback,
  initDetailsNameFallback,
  initScrollProgressFallback,
  initPrettyTabs,
  initPrettyChoice,
  initPrettySelect,
} from "./motion-engine.js";
import {
  initFocusgroupMenuFallback,
  initTooltipsAndToggletips,
  initNewButtons,
  initSwitchesAndSliders,
  initTiltCard,
} from "./components-new.js";
import { hydrateIcons } from "./icons.js";

/**
 * Inicializa los fallbacks progresivos y componentes interactivos base dentro de `rootEl`
 * y devuelve una única función `cleanup()` (con alias `.destroy()`) para desmontar todo.
 */
export function initAll(rootEl = typeof document !== "undefined" ? document : null, opts = {}) {
  if (!rootEl) {
    const noop = () => {};
    noop.destroy = noop;
    return noop;
  }
  if (opts.hydrateIcons !== false) hydrateIcons(rootEl);

  const cleanups = [
    installInvokerCommandsFallback(rootEl),
    initDetailsNameFallback(rootEl),
    initScrollProgressFallback(rootEl),
    initFocusgroupMenuFallback(rootEl),
    initTooltipsAndToggletips(rootEl),
    initPrettyTabs(rootEl, opts.tabs),
    initPrettyChoice(rootEl, opts.choice),
    initPrettySelect(rootEl, opts.select),
    initNewButtons(rootEl, { onToast: opts.onToast }),
    initSwitchesAndSliders(rootEl, opts.sliders),
    initTiltCard(rootEl),
  ];

  const cleanup = () => {
    for (const fn of cleanups) {
      try { fn?.(); } catch {}
    }
  };
  cleanup.destroy = cleanup;
  return cleanup;
}
