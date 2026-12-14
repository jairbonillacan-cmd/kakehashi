/* ==========================================================================
   devand-ui · theme.js
   Gestión reutilizable de los 19 temas Stepbro y esquema Claro/Oscuro/Sistema
   + Helper anti-FOUC opcional para <head>
   ========================================================================== */

import { THEMES } from "./themes-data.js";
import { runViewTransition } from "./motion-engine.js";

const VALID_THEMES = new Set(THEMES.map((t) => t.id));
const VALID_SCHEMES = new Set(["light", "dark", "system"]);

function readStoredState(storageKey, schemeStorageKey, defaultTheme, defaultScheme) {
  let theme = defaultTheme;
  let scheme = defaultScheme;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      if (raw.startsWith("{")) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.theme === "string" && VALID_THEMES.has(parsed.theme)) {
          theme = parsed.theme;
        }
        if (parsed && typeof parsed.scheme === "string" && VALID_SCHEMES.has(parsed.scheme)) {
          scheme = parsed.scheme;
        }
      } else if (VALID_THEMES.has(raw)) {
        theme = raw;
      }
    }
    if (schemeStorageKey) {
      const rawScheme = window.localStorage.getItem(schemeStorageKey);
      if (rawScheme && VALID_SCHEMES.has(rawScheme)) {
        scheme = rawScheme;
      }
    }
  } catch {
    // localStorage bloqueado (modo privado / sandbox)
  }
  return {
    theme: VALID_THEMES.has(theme) ? theme : "oled",
    scheme: VALID_SCHEMES.has(scheme) ? scheme : "system",
  };
}

function writeStoredState(storageKey, schemeStorageKey, theme, scheme) {
  try {
    if (schemeStorageKey) {
      window.localStorage.setItem(storageKey, theme);
      window.localStorage.setItem(schemeStorageKey, scheme);
    } else {
      window.localStorage.setItem(storageKey, JSON.stringify({ theme, scheme }));
    }
  } catch {
    // Ignorar errores de cuota / privacidad
  }
}

function syncDocumentMeta(themeObj, scheme) {
  if (typeof document === "undefined" || !document.head) return;

  let csMeta = document.querySelector('meta[name="color-scheme"]');
  if (!csMeta) {
    csMeta = document.createElement("meta");
    csMeta.name = "color-scheme";
    document.head.appendChild(csMeta);
  }
  csMeta.content = scheme === "system" ? "light dark" : scheme;

  if (!themeObj) return;
  const lightBg = themeObj.light?.["--md-sys-color-background"] || "#fbf9fc";
  const darkBg = themeObj.dark?.["--md-sys-color-background"] || "#000000";

  let lightMeta = document.querySelector('meta[name="theme-color"][media="(prefers-color-scheme: light)"]');
  let darkMeta = document.querySelector('meta[name="theme-color"][media="(prefers-color-scheme: dark)"]');

  if (!lightMeta) {
    lightMeta = document.createElement("meta");
    lightMeta.name = "theme-color";
    lightMeta.media = "(prefers-color-scheme: light)";
    document.head.appendChild(lightMeta);
  }
  if (!darkMeta) {
    darkMeta = document.createElement("meta");
    darkMeta.name = "theme-color";
    darkMeta.media = "(prefers-color-scheme: dark)";
    document.head.appendChild(darkMeta);
  }

  if (scheme === "light") {
    lightMeta.content = lightBg;
    darkMeta.content = lightBg;
  } else if (scheme === "dark") {
    lightMeta.content = darkBg;
    darkMeta.content = darkBg;
  } else {
    lightMeta.content = lightBg;
    darkMeta.content = darkBg;
  }
}

/**
 * Inicializa y sincroniza tema (19 paletas) y esquema (light | dark | system).
 * Devuelve un controlador con `cleanup()` / `destroy()` seguro para SPAs.
 */
export function initTheme(options = {}) {
  const {
    storageKey = "devand-ui-theme",
    schemeStorageKey = null,
    defaultTheme = "oled",
    defaultScheme = "system",
    root = typeof document !== "undefined" ? document.documentElement : null,
    syncMeta = true,
    onChange = null,
  } = options;

  const controller = new AbortController();
  const { signal } = controller;
  const media = typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

  let state = readStoredState(storageKey, schemeStorageKey, defaultTheme, defaultScheme);

  const getResolvedScheme = () => {
    if (state.scheme === "light" || state.scheme === "dark") return state.scheme;
    return media?.matches ? "dark" : "light";
  };

  const getThemeObject = (id = state.theme) => THEMES.find((t) => t.id === id) || THEMES[0];

  const applyDOM = () => {
    if (!root) return;
    root.dataset.theme = state.theme;
    root.dataset.scheme = state.scheme;
    const themeObj = getThemeObject(state.theme);
    if (syncMeta) syncDocumentMeta(themeObj, state.scheme);
  };

  const emitChange = (source = "api") => {
    onChange?.({
      theme: state.theme,
      scheme: state.scheme,
      resolvedScheme: getResolvedScheme(),
      source,
    });
  };

  applyDOM();

  const updateState = (next, { transition = false, persist = true, source = "api" } = {}) => {
    const nextTheme = next.theme && VALID_THEMES.has(next.theme) ? next.theme : state.theme;
    const nextScheme = next.scheme && VALID_SCHEMES.has(next.scheme) ? next.scheme : state.scheme;
    if (nextTheme === state.theme && nextScheme === state.scheme) return state;

    const commit = () => {
      state = { theme: nextTheme, scheme: nextScheme };
      applyDOM();
      if (persist) writeStoredState(storageKey, schemeStorageKey, state.theme, state.scheme);
      emitChange(source);
    };

    if (transition) runViewTransition(commit);
    else commit();

    return state;
  };

  media?.addEventListener(
    "change",
    () => {
      if (state.scheme === "system") {
        applyDOM();
        emitChange("system");
      }
    },
    { signal }
  );

  if (typeof window !== "undefined") {
    window.addEventListener(
      "storage",
      (event) => {
        if (event.key !== storageKey && event.key !== schemeStorageKey) return;
        const synced = readStoredState(storageKey, schemeStorageKey, defaultTheme, defaultScheme);
        updateState(synced, { persist: false, source: "storage" });
      },
      { signal }
    );
  }

  const cleanup = () => {
    controller.abort();
  };

  return {
    getTheme: () => state.theme,
    getScheme: () => state.scheme,
    getResolvedScheme,
    getTokens: (themeId = state.theme, mode = getResolvedScheme()) => {
      const obj = getThemeObject(themeId);
      return { ...(obj?.[mode === "dark" ? "dark" : "light"] || {}) };
    },
    setTheme: (themeId, opts = {}) => updateState({ theme: themeId }, opts),
    setScheme: (scheme, opts = {}) => updateState({ scheme }, opts),
    cleanup,
    destroy: cleanup,
  };
}

/**
 * Devuelve un mini-script síncrono (<250 bytes) para pegar en <head> antes del CSS
 * y evitar FOUC al cargar páginas SSR o estáticas.
 */
export function getAntiFoucSnippet({
  storageKey = "devand-ui-theme",
  defaultTheme = "oled",
  defaultScheme = "system",
} = {}) {
  const key = JSON.stringify(storageKey);
  const defT = JSON.stringify(defaultTheme);
  const defS = JSON.stringify(defaultScheme);
  return `<script>(function(){try{var r=localStorage.getItem(${key}),d=r&&r[0]==="{"?JSON.parse(r):{theme:r},t=d&&d.theme||${defT},s=d&&d.scheme||${defS};document.documentElement.dataset.theme=t;document.documentElement.dataset.scheme=s;}catch(e){document.documentElement.dataset.theme=${defT};document.documentElement.dataset.scheme=${defS};}})();</script>`;
}
