# devand-ui

Librería personal UX/UI reutilizable construida sobre `@layer` CSS, 19 temas claro/oscuro (`light-dark()`), 7 estilos de navegación `:has()`, modales y pickers 1:1 inspirados en Stepbro (`PrettyCalendar`, `PrettyTime`, `SelectMenu`, `Liquid Goo #liquidModalGoo`, `Radial Reveal`, `FLIP Morph`) y **Devand UI Studio** (selector visual + combinador en vivo + generador de recetas `[devand-ui]` para IA).

---

## Estructura del paquete

```text
devand-ui/
├── src/
│   ├── css/
│   │   ├── index.css                     # Importa capas 01..08 en orden (SIN reset obligatorio)
│   │   ├── reset.css                     # Reset opcional (solo para HTML puro sin Tailwind)
│   │   ├── 01-tokens.css                 # Tokens, curvas firma, escalas y tipografía
│   │   ├── 02-themes-19.css              # 19 paletas light-dark() exactas
│   │   ├── 03-atomic.css                 # Clases atómicas y utilidades de layout
│   │   ├── 04-presets-buttons-inputs.css # Botones style-1..8, nuevos botones, inputs, base-select
│   │   ├── 05-motion.css                 # Keyframes, @starting-style, View Transitions, anim.*
│   │   ├── 06-nav-styles-7.css           # 7 estilos de navegación :has() + dock móvil
│   │   ├── 07-components-audited.css     # PrettyTabs, PrettySelect, PrettyCalendar, PrettyTime, ModalHost, ToastHost
│   │   ├── 08-components-new.css         # Command Palette, Tooltips hint, Switch, Table, Sheet, AI Stream
│   │   └── components.css                # Barrel de 07 + 08
│   ├── js/
│   │   ├── index.js                      # Barrel ESM con toda la API pública + initAll()
│   │   ├── index.d.ts                    # Tipos TypeScript (19 temas, 7 navs, animaciones y helpers)
│   │   ├── theme.js                      # initTheme() + getAntiFoucSnippet()
│   │   ├── motion-engine.js              # openModal(), closeModal(), singleton #liquidModalGoo, ToastHost, init*
│   │   ├── components-new.js             # Helpers desacoplados con cleanup() / destroy()
│   │   ├── stepbro-modals.js             # DevandUI.openModal(), mountPrettyCalendar/Time/SelectMenu
│   │   ├── icons.js                      # renderIcon() + hydrateIcons() (SVG nítidos sin CDN)
│   │   └── themes-data.js                # THEMES (19) y NAV_STYLES (7)
│   └── catalog.json                      # Fuente única de verdad (126 IDs estables)
├── dist/
│   ├── devand-ui.min.css                 # Bundle CSS minificado (sin reset)
│   ├── devand-ui.reset.min.css           # Reset opcional minificado
│   ├── devand-ui.min.js                  # Bundle JS ESM minificado
│   └── devand-ui.iife.min.js             # Bundle JS global (window.DevandUI) para <script>
├── demo/                                 # Devand UI Studio (Combinador en Vivo + Prompt Builder)
├── skill/SKILL.md                        # Copia versionada de la skill global devand-ui
└── scripts/
    ├── generate-catalog.mjs              # Regenera src/catalog.json
    └── build.mjs                         # Compila dist/ con esbuild
```

---

## 1. Abrir Devand UI Studio en local

```bash
cd devand-ui
npm run dev
# Abre http://127.0.0.1:8765/demo/
```

Desde **Devand UI Studio** puedes:
- Probar los **19 temas** (Claro / Oscuro / Sistema), **7 estilos de navegación**, velocidades **`1×` / `0.5×` / `0.25×`** y **Reduced Motion**.
- Usar el **Combinador en Vivo** para elegir **Botón + Micro-animación + Acción al clic (Modal / Sheet / Menú / Toast) + Animación de apertura**, probarlo en vivo y copiar:
  - **Receta para IA** (`[devand-ui] ...`) lista para pegar en cualquier chat con la skill `devand-ui`.
  - **Código HTML + JS** listo para pegar en tu proyecto.
- Armar recetas multi-pieza con la barra flotante **Prompt Builder** o buscar cualquiera de las **126 piezas** del catálogo (`src/catalog.json`).

---

## 2. Instalar en otros proyectos

### Con bundler (Vite, Astro, React, Vue, Next.js)

```bash
npm install github:jairbonillacan-cmd/devand-ui
```

Para fijar una versión exacta:

```bash
npm install github:jairbonillacan-cmd/devand-ui#v1.0.0
```

Importación recomendada (compatible con Tailwind CSS sin pisar Preflight):

```js
// Opcional: solo si tu proyecto NO usa Tailwind ni reset propio
// import "devand-ui/reset.css";

import "devand-ui/styles.css";
import { initTheme, openModal, DevandUI, createToastHost } from "devand-ui";

const theme = initTheme({
  storageKey: "devand-ui-theme",
  defaultTheme: "oled",
  defaultScheme: "system",
});

const toasts = createToastHost();

// Abrir cualquier modal con animación líquida desde su botón origen
// (#liquidModalGoo se inyecta automáticamente una sola vez en document.body)
button.addEventListener("click", (e) => {
  openModal(dialogEl, { originEl: e.currentTarget, variant: "liquid-goo" });
});

// En React / Vue / SPAs llama siempre cleanup() al desmontar:
// theme.cleanup();
// toasts.cleanup();
```

### Exports granulares disponibles

| Subpath | Archivo |
| :--- | :--- |
| `devand-ui` | `src/js/index.js` (+ `src/js/index.d.ts`) |
| `devand-ui/styles.css` | `src/css/index.css` (capas 01–08 sin reset) |
| `devand-ui/reset.css` | `src/css/reset.css` (opcional) |
| `devand-ui/tokens.css` | `src/css/01-tokens.css` |
| `devand-ui/themes.css` | `src/css/02-themes-19.css` |
| `devand-ui/atomic.css` | `src/css/03-atomic.css` |
| `devand-ui/presets.css` | `src/css/04-presets-buttons-inputs.css` |
| `devand-ui/motion.css` | `src/css/05-motion.css` |
| `devand-ui/nav.css` | `src/css/06-nav-styles-7.css` |
| `devand-ui/components.css` | `src/css/components.css` (`07` + `08`) |
| `devand-ui/catalog.json` | `src/catalog.json` |

### En HTML / PHP puro (sin bundler o desde Cloudflare Pages)

```html
<head>
  <!-- Mini-script anti-FOUC opcional (antes del CSS) -->
  <script>(function(){try{var r=localStorage.getItem("devand-ui-theme"),d=r&&r[0]==="{"?JSON.parse(r):{theme:r},t=d&&d.theme||"oled",s=d&&d.scheme||"system";document.documentElement.dataset.theme=t;document.documentElement.dataset.scheme=s;}catch(e){document.documentElement.dataset.theme="oled";document.documentElement.dataset.scheme="system";}})();</script>

  <!-- Opcional: reset solo si la página no tiene uno propio -->
  <link rel="stylesheet" href="./dist/devand-ui.reset.min.css" />
  <link rel="stylesheet" href="./dist/devand-ui.min.css" />
</head>
<body>
  <button id="cta" class="style-7 primary-container on-primary-container-text rounded">Abrir</button>
  <script src="./dist/devand-ui.iife.min.js"></script>
  <script>
    DevandUI.initTheme({ defaultTheme: "oled", defaultScheme: "system" });
    document.getElementById("cta").addEventListener("click", (e) => {
      DevandUI.openModal({ preset: "buy-me-a-coffee", variant: "radial-origin", trigger: e.currentTarget });
    });
  </script>
</body>
```

---

## 3. Flujo con IA (Skill global `devand-ui`)

1. Abre **Devand UI Studio** (`demo/index.html`) y selecciona las piezas o arma una combinación en el **Combinador en Vivo**.
2. Pulsa **Copiar receta para IA** (o ármala en el **Prompt Builder** flotante).
3. Pega el bloque `[devand-ui]` en el chat de tu otro proyecto: la skill global `devand-ui` (`~/.agents/skills/devand-ui/SKILL.md`) resuelve los IDs exactos contra `src/catalog.json` y aplica las clases, tokens y helpers JS con su `cleanup()`.

---

## 4. Cómo actualizar `devand-ui`

Cuando modifiques estilos, helpers JS o entradas del catálogo:

```bash
cd devand-ui
npm run catalog   # Regenera src/catalog.json
npm run build     # Recompila dist/*.min.{css,js}
git add -A
git commit -m "feat: nueva pieza o ajuste"
git tag v1.1.0
git push origin main --tags
```

En los proyectos consumidores:

```bash
npm update devand-ui
# o si fijaste tag:
npm install github:jairbonillacan-cmd/devand-ui#v1.1.0
```
