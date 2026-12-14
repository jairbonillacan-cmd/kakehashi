/* ==========================================================================
   devand-ui · stepbro-modals.js
   Sistema desacoplado y reutilizable de Modales, Pickers y Animaciones 1:1
   Exporta `DevandUI` (y alias `DevandUI2`) para usar en cualquier proyecto:
     DevandUI.openModal({ preset, variant, trigger, energy, speed, data, onConfirm })
   Incluye: PrettyCalendar (3 vistas + SharedAxis), PrettyTime (reloj analógico SVG),
   SelectMenu (secciones plegables + búsqueda + alignSelected), SupportModal
   ("Buy me a coffee"), Feedback + PostDetails + NoteFeedback, CreateTask,
   DeleteTask (ConfirmDialog), OptionsMenu y DefaultModal.
   ========================================================================== */

import { renderIcon } from "./icons.js";
import {
  openModal,
  closeModal,
  wireAccessibleDialog,
  flowIn,
  getMotionScale,
  normalizeModalAnimation,
} from "./motion-engine.js";

/* ---------- 1. SharedAxisTransition (Port 1:1 de Stepbro PrettyCalendarCore) ---------- */
function sampleCubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

const M3_EMPHASIZED_EASING = (() => {
  const segments = [
    [[0, 0], [0.05, 0], [0.133333, 0.06], [0.166666, 0.4]],
    [[0.166666, 0.4], [0.208333, 0.82], [0.25, 1], [1, 1]],
  ];
  const pts = [];
  for (const [a, b, c, d] of segments) {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      pts.push([sampleCubicBezier(a[0], b[0], c[0], d[0], t), sampleCubicBezier(a[1], b[1], c[1], d[1], t)]);
    }
  }
  const r = (v) => Math.round(v * 1e4) / 1e4;
  return `linear(${pts.map(([x, y]) => `${r(y)} ${r(x * 100)}%`).join(", ")})`;
})();

function animateSharedAxisSwap(stageEl, nextNode, direction = "forward") {
  const prevNode = stageEl.firstElementChild;
  const scale = getMotionScale();
  if (!prevNode || scale === 0) {
    stageEl.replaceChildren(nextNode);
    return;
  }

  const dx = direction === "back" ? -30 : 30;
  const dur = 450 * scale;

  const prevHeight = prevNode.offsetHeight;
  stageEl.style.minHeight = `${prevHeight}px`;

  Object.assign(prevNode.style, {
    position: "absolute",
    inset: "0 0 auto 0",
    pointerEvents: "none",
  });
  stageEl.appendChild(nextNode);

  const leave = prevNode.animate(
    [
      { opacity: 1, transform: "translateX(0)" },
      { opacity: 0, offset: 0.35 },
      { opacity: 0, transform: `translateX(${-dx}px)` },
    ],
    { duration: dur, easing: M3_EMPHASIZED_EASING, fill: "forwards" }
  );

  const enter = nextNode.animate(
    [
      { opacity: 0, transform: `translateX(${dx}px)` },
      { opacity: 0, offset: 0.35 },
      { opacity: 1, transform: "translateX(0)" },
    ],
    { duration: dur, easing: M3_EMPHASIZED_EASING, fill: "forwards" }
  );

  Promise.allSettled([leave.finished, enter.finished]).finally(() => {
    prevNode.remove();
    stageEl.style.minHeight = "";
  });
}

/* ---------- 2. PrettyCalendarCore (1:1 Stepbro: días / meses / años + SharedAxis) ---------- */
const MONTHS_LONG = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const MONTHS_SHORT = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
];
const WEEKDAYS_SHORT = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"];

function formatIso(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function formatReadableDate(iso) {
  if (!iso) return "";
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso);
  const year = +m[1];
  const monthIdx = +m[2] - 1;
  const day = +m[3];
  const today = new Date();
  const todayIso = formatIso(today.getFullYear(), today.getMonth(), today.getDate());
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const tomorrowIso = formatIso(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());
  if (iso === todayIso) return "Hoy";
  if (iso === tomorrowIso) return "Mañana";
  return `${day} ${MONTHS_SHORT[monthIdx] || ""} ${year}`.trim();
}

export function mountPrettyCalendar(containerEl, opts = {}) {
  const controller = new AbortController();
  const { signal } = controller;
  const today = new Date();
  const todayIso = formatIso(today.getFullYear(), today.getMonth(), today.getDate());

  let selected = opts.value || todayIso;
  const initMatch = String(selected || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  let viewYear = initMatch ? +initMatch[1] : today.getFullYear();
  let viewMonth = initMatch ? +initMatch[2] - 1 : today.getMonth();
  let mode = "days"; // 'days' | 'months' | 'years'
  let decadeStart = Math.floor(viewYear / 12) * 12;

  const root = document.createElement("div");
  root.className = "d2-cal";

  const header = document.createElement("div");
  header.className = "d2-cal-header";

  const labelWrap = document.createElement("div");
  labelWrap.className = "d2-cal-month-label";

  const navBtns = document.createElement("div");
  navBtns.className = "d2-cal-nav-buttons";
  navBtns.innerHTML = `
    <button type="button" class="d2-cal-nav-btn" data-cal-nav="prev" aria-label="Anterior">${renderIcon("chevron_left", { size: 18 })}</button>
    <button type="button" class="d2-cal-nav-btn" data-cal-nav="next" aria-label="Siguiente">${renderIcon("chevron_right", { size: 18 })}</button>
  `;

  header.append(labelWrap, navBtns);

  const stage = document.createElement("div");
  stage.className = "d2-cal-stage";

  root.append(header, stage);

  if (opts.clearable) {
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "style-7 small rounded surface-container-low outline-text with-icon-left d2-cal-clear";
    clearBtn.innerHTML = `${renderIcon("event_busy", { size: 16 })}<span>${opts.clearLabel || "Quitar fecha"}</span>`;
    clearBtn.addEventListener("click", () => {
      selected = "";
      opts.onSelect?.("");
      renderHeader();
      renderView("back", false);
    });
    root.appendChild(clearBtn);
  }

  function renderHeader() {
    if (mode === "days") {
      labelWrap.innerHTML = `
        <button type="button" class="d2-cal-title-btn" data-cal-mode="months" title="Elegir mes">${MONTHS_LONG[viewMonth]}</button>
        <button type="button" class="d2-cal-title-btn" data-cal-mode="years" title="Elegir año">${viewYear}</button>
      `;
    } else if (mode === "months") {
      labelWrap.innerHTML = `
        <button type="button" class="d2-cal-title-btn" data-cal-mode="years" title="Elegir año">${viewYear}</button>
      `;
    } else {
      labelWrap.innerHTML = `<span class="d2-cal-title-range">${decadeStart} – ${decadeStart + 11}</span>`;
    }
    labelWrap.querySelectorAll("[data-cal-mode]").forEach((b) => {
      b.addEventListener("click", () => {
        const nextMode = b.dataset.calMode;
        if (nextMode === "years") decadeStart = Math.floor(viewYear / 12) * 12;
        mode = nextMode;
        renderHeader();
        renderView("forward", true);
      });
    });
  }

  function buildDaysNode() {
    const grid = document.createElement("div");
    grid.className = "d2-cal-grid";
    WEEKDAYS_SHORT.forEach((wd) => {
      const cell = document.createElement("div");
      cell.className = "d2-cal-weekday";
      cell.textContent = wd;
      grid.appendChild(cell);
    });

    const first = new Date(viewYear, viewMonth, 1);
    const last = new Date(viewYear, viewMonth + 1, 0);
    const prevLast = new Date(viewYear, viewMonth, 0);
    // Semana inicia en Lunes (1)
    let lead = first.getDay() - 1;
    if (lead < 0) lead += 7;

    const cells = [];
    for (let i = lead - 1; i >= 0; i--) {
      const d = prevLast.getDate() - i;
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({ day: d, date: formatIso(py, pm, d), outside: true });
    }
    for (let d = 1; d <= last.getDate(); d++) {
      cells.push({ day: d, date: formatIso(viewYear, viewMonth, d), outside: false });
    }
    const rem = 7 - (cells.length % 7);
    if (rem < 7) {
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      for (let d = 1; d <= rem; d++) {
        cells.push({ day: d, date: formatIso(ny, nm, d), outside: true });
      }
    }

    cells.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "d2-cal-day";
      if (c.outside) btn.classList.add("outside");
      if (c.date === todayIso) btn.classList.add("today");
      if (c.date === selected && !c.outside) btn.classList.add("selected");
      btn.dataset.date = c.date;
      btn.textContent = String(c.day);
      if (c.outside) {
        btn.disabled = true;
      } else {
        btn.addEventListener("click", () => {
          selected = c.date;
          grid.querySelectorAll(".d2-cal-day.selected").forEach((n) => n.classList.remove("selected"));
          btn.classList.add("selected");
          opts.onSelect?.(c.date);
        });
      }
      grid.appendChild(btn);
    });
    return grid;
  }

  function buildMonthsNode() {
    const grid = document.createElement("div");
    grid.className = "d2-cal-picker-grid";
    const selMatch = String(selected || "").match(/^(\d{4})-(\d{2})/);
    const selY = selMatch ? +selMatch[1] : -1;
    const selM = selMatch ? +selMatch[2] - 1 : -1;

    MONTHS_SHORT.forEach((label, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "d2-cal-picker-cell";
      if (viewYear === today.getFullYear() && idx === today.getMonth()) btn.classList.add("current");
      if (viewYear === selY && idx === selM) btn.classList.add("selected");
      btn.textContent = label;
      btn.addEventListener("click", () => {
        viewMonth = idx;
        mode = "days";
        renderHeader();
        renderView("back", true);
      });
      grid.appendChild(btn);
    });
    return grid;
  }

  function buildYearsNode() {
    const grid = document.createElement("div");
    grid.className = "d2-cal-picker-grid";
    const selMatch = String(selected || "").match(/^(\d{4})-/);
    const selY = selMatch ? +selMatch[1] : -1;

    for (let i = 0; i < 12; i++) {
      const y = decadeStart + i;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "d2-cal-picker-cell";
      if (y === today.getFullYear()) btn.classList.add("current");
      if (y === selY) btn.classList.add("selected");
      btn.textContent = String(y);
      btn.addEventListener("click", () => {
        viewYear = y;
        mode = "months";
        renderHeader();
        renderView("back", true);
      });
      grid.appendChild(btn);
    }
    return grid;
  }

  function renderView(direction = "forward", animate = true) {
    const node = mode === "months" ? buildMonthsNode() : mode === "years" ? buildYearsNode() : buildDaysNode();
    if (animate && stage.firstElementChild) {
      animateSharedAxisSwap(stage, node, direction);
    } else {
      stage.replaceChildren(node);
    }
  }

  navBtns.querySelectorAll("[data-cal-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dir = btn.dataset.calNav === "prev" ? -1 : 1;
      const axis = dir < 0 ? "back" : "forward";
      if (mode === "years") {
        decadeStart += dir * 12;
      } else if (mode === "months") {
        viewYear += dir;
      } else {
        viewMonth += dir;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear -= 1;
        } else if (viewMonth > 11) {
          viewMonth = 0;
          viewYear += 1;
        }
      }
      renderHeader();
      renderView(axis, true);
    }, { signal });
  });

  renderHeader();
  renderView("forward", false);
  containerEl.replaceChildren(root);

  const cleanup = () => {
    controller.abort();
    root.remove();
  };

  return {
    getValue: () => selected,
    setValue: (iso) => {
      selected = iso || "";
      const m = String(selected).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) {
        viewYear = +m[1];
        viewMonth = +m[2] - 1;
        mode = "days";
      }
      renderHeader();
      renderView("forward", false);
    },
    cleanup,
    destroy: cleanup,
  };
}

/* ---------- 3. PrettyTimeCore (1:1 Stepbro: Reloj Analógico SVG 240x240 + Drag) ---------- */
export function formatReadableTime(hhmm, format = "12") {
  if (!hhmm) return "";
  const m = String(hhmm).match(/^(\d{1,2}):(\d{1,2})$/);
  if (!m) return String(hhmm);
  const h = Math.max(0, Math.min(23, +m[1]));
  const min = String(Math.max(0, Math.min(59, +m[2]))).padStart(2, "0");
  if (format === "24") return `${String(h).padStart(2, "0")}:${min}`;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${min} ${period}`;
}

export function mountPrettyTime(containerEl, opts = {}) {
  const controller = new AbortController();
  const { signal } = controller;
  const format = opts.format === "24" ? "24" : "12";
  const is24 = format === "24";
  const SIZE = 240;
  const CX = SIZE / 2;
  const R_OUTER = 96;
  const R_INNER = 60;
  const DRAG_THRESHOLD = 6;
  const SVG_NS = "http://www.w3.org/2000/svg";

  let hours = 14;
  let minutes = 15;
  if (opts.value) {
    const m = String(opts.value).match(/^(\d{1,2}):(\d{1,2})$/);
    if (m) {
      hours = Math.max(0, Math.min(23, +m[1]));
      minutes = Math.max(0, Math.min(59, +m[2]));
    }
  }
  let mode = "hour"; // 'hour' | 'minute'
  let handAngle = (hours % 12) * 30;
  let dragging = false;
  let movedPastThreshold = false;
  let downX = 0;
  let downY = 0;
  let autoAdvanceTimer = null;

  const currentValue = () => `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

  const polar = (deg, radius) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: CX + radius * Math.cos(rad), y: CX + radius * Math.sin(rad) };
  };

  const root = document.createElement("div");
  root.className = "d2-time";

  const header = document.createElement("div");
  header.className = "d2-time-header";
  const hourChip = document.createElement("button");
  hourChip.type = "button";
  hourChip.className = "d2-time-chip active";
  hourChip.setAttribute("aria-label", "Seleccionar hora");
  const colon = document.createElement("span");
  colon.className = "d2-time-colon";
  colon.textContent = ":";
  const minChip = document.createElement("button");
  minChip.type = "button";
  minChip.className = "d2-time-chip";
  minChip.setAttribute("aria-label", "Seleccionar minutos");
  header.append(hourChip, colon, minChip);

  const dialWrap = document.createElement("div");
  dialWrap.className = "d2-time-dial-wrap";

  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  };

  const svg = svgEl("svg", {
    class: "d2-time-dial",
    viewBox: `0 0 ${SIZE} ${SIZE}`,
    "data-no-drag": "",
    role: "application",
    "aria-label": "Reloj selector de horario",
  });

  svg.appendChild(svgEl("circle", { class: "d2-time-face", cx: CX, cy: CX, r: 112 }));

  const ticksG = svgEl("g", { class: "d2-time-ticks" });
  for (let i = 0; i < 60; i++) {
    const isHour = i % 5 === 0;
    const r1 = isHour ? 104 : 106;
    const r2 = 110;
    const a = ((i * 6 - 90) * Math.PI) / 180;
    ticksG.appendChild(
      svgEl("line", {
        x1: (CX + r1 * Math.cos(a)).toFixed(2),
        y1: (CX + r1 * Math.sin(a)).toFixed(2),
        x2: (CX + r2 * Math.cos(a)).toFixed(2),
        y2: (CX + r2 * Math.sin(a)).toFixed(2),
        class: isHour ? "d2-time-tick hour" : "d2-time-tick",
      })
    );
  }
  svg.appendChild(ticksG);

  const handGroup = svgEl("g", { class: "d2-time-hand-group" });
  const handLine = svgEl("line", { class: "d2-time-hand-line", x1: CX, y1: CX, x2: CX, y2: CX - R_OUTER });
  const handTip = svgEl("circle", { class: "d2-time-hand-tip", cx: CX, cy: CX - R_OUTER, r: 18 });
  const floatingMin = svgEl("text", { class: "d2-time-floating-min", x: CX, y: CX - R_INNER });
  handGroup.append(handLine, handTip, floatingMin);
  svg.appendChild(handGroup);

  svg.appendChild(svgEl("circle", { class: "d2-time-center-dot", cx: CX, cy: CX, r: 3.5 }));

  const outerRing = svgEl("g", { class: "d2-time-ring outer-ring active" });
  const hourNodes = [];
  for (let i = 0; i < 12; i++) {
    const display = is24 ? String(i).padStart(2, "0") : String(i === 0 ? 12 : i);
    const pos = polar(i * 30, R_OUTER);
    const cell = svgEl("g", { class: "d2-time-num-cell" });
    cell.appendChild(svgEl("circle", { cx: pos.x.toFixed(2), cy: pos.y.toFixed(2), r: 16, class: "d2-time-num-hit" }));
    const txt = svgEl("text", { x: pos.x.toFixed(2), y: pos.y.toFixed(2), class: "d2-time-num d2-time-num-hour" });
    txt.textContent = display;
    cell.appendChild(txt);
    outerRing.appendChild(cell);
    hourNodes.push({ value: i, txt });
  }
  svg.appendChild(outerRing);

  const innerRing = svgEl("g", { class: "d2-time-ring inner-ring" });
  const minNodes = [];
  for (let i = 0; i < 12; i++) {
    const val = i * 5;
    const pos = polar(i * 30, R_INNER);
    const cell = svgEl("g", { class: "d2-time-num-cell" });
    cell.appendChild(svgEl("circle", { cx: pos.x.toFixed(2), cy: pos.y.toFixed(2), r: 14, class: "d2-time-num-hit" }));
    const txt = svgEl("text", { x: pos.x.toFixed(2), y: pos.y.toFixed(2), class: "d2-time-num d2-time-num-min" });
    txt.textContent = String(val).padStart(2, "0");
    cell.appendChild(txt);
    innerRing.appendChild(cell);
    minNodes.push({ value: val, txt });
  }
  svg.appendChild(innerRing);

  dialWrap.appendChild(svg);

  let amBtn = null;
  let pmBtn = null;
  const periodRow = document.createElement("div");
  periodRow.className = "d2-time-period-row";
  if (!is24) {
    amBtn = document.createElement("button");
    amBtn.type = "button";
    amBtn.className = "d2-time-period-chip";
    amBtn.textContent = "AM";
    pmBtn = document.createElement("button");
    pmBtn.type = "button";
    pmBtn.className = "d2-time-period-chip";
    pmBtn.textContent = "PM";
    amBtn.addEventListener("click", () => {
      if (hours >= 12) hours -= 12;
      syncUI();
      opts.onChange?.(currentValue());
    });
    pmBtn.addEventListener("click", () => {
      if (hours < 12) hours += 12;
      syncUI();
      opts.onChange?.(currentValue());
    });
    periodRow.append(amBtn, pmBtn);
  }

  root.append(header, dialWrap);
  if (!is24) root.appendChild(periodRow);

  if (opts.clearable) {
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "style-7 small rounded surface-container-low outline-text with-icon-left d2-time-clear";
    clearBtn.innerHTML = `${renderIcon("schedule", { size: 16 })}<span>${opts.clearLabel || "Quitar hora"}</span>`;
    clearBtn.addEventListener("click", () => {
      opts.onCommit?.("");
    });
    root.appendChild(clearBtn);
  }

  function updateShortestAngle(targetDeg) {
    const norm = ((handAngle % 360) + 360) % 360;
    let delta = targetDeg - norm;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    handAngle += delta;
  }

  function syncUI() {
    const hDisplay = is24 ? String(hours).padStart(2, "0") : String(hours % 12 || 12).padStart(2, "0");
    const mDisplay = String(minutes).padStart(2, "0");
    hourChip.textContent = hDisplay;
    minChip.textContent = mDisplay;
    hourChip.classList.toggle("active", mode === "hour");
    minChip.classList.toggle("active", mode === "minute");

    if (amBtn && pmBtn) {
      amBtn.classList.toggle("active", hours < 12);
      pmBtn.classList.toggle("active", hours >= 12);
    }

    const targetDeg = mode === "hour" ? (hours % 12) * 30 : minutes * 6;
    updateShortestAngle(targetDeg);

    const len = mode === "hour" ? R_OUTER : R_INNER;
    handGroup.classList.toggle("dragging", dragging);
    svg.classList.toggle("dragging", dragging);
    handGroup.style.transform = `rotate(${handAngle}deg)`;
    handLine.setAttribute("y2", String(CX - len));
    handTip.setAttribute("cy", String(CX - len));
    handTip.setAttribute("r", mode === "hour" ? "18" : "15");

    const showFloating = mode === "minute" && minutes % 5 !== 0;
    floatingMin.textContent = showFloating ? mDisplay : "";
    floatingMin.setAttribute("y", String(CX - len));
    floatingMin.setAttribute("transform", `rotate(${-handAngle}, ${CX}, ${CX - len})`);
    floatingMin.style.opacity = showFloating ? "1" : "0";

    outerRing.classList.toggle("active", mode === "hour");
    innerRing.classList.toggle("active", mode === "minute");

    hourNodes.forEach(({ value, txt }) => {
      const sel = (is24 ? value === hours : value === hours % 12) && mode === "hour";
      txt.classList.toggle("selected", sel);
    });

    minNodes.forEach(({ value, txt }) => {
      const sel = value === minutes && mode === "minute";
      txt.classList.toggle("selected", sel);
      let occluded = false;
      if (mode === "minute" && !sel) {
        const stopDeg = (value / 5) * 30;
        const minDeg = minutes * 6;
        const diff = (((stopDeg - minDeg) % 360) + 540) % 360 - 180;
        occluded = Math.abs(diff) < 13;
      }
      txt.classList.toggle("occluded", occluded);
    });
  }

  function pointerToDeg(e) {
    const rect = svg.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    return deg;
  }

  function applyAngle(deg, fine) {
    if (mode === "hour") {
      const step = Math.round(deg / 30) % 12;
      const nextH = is24 ? (hours >= 12 ? step + 12 : step) : (hours >= 12 ? (step === 0 ? 12 : step + 12) : step === 0 ? 0 : step);
      if (nextH !== hours) {
        hours = nextH;
        syncUI();
        opts.onChange?.(currentValue());
      }
    } else {
      const nextM = fine ? Math.round(deg / 6) % 60 : (Math.round(deg / 30) * 5) % 60;
      if (nextM !== minutes) {
        minutes = nextM;
        syncUI();
        opts.onChange?.(currentValue());
      }
    }
  }

  svg.addEventListener("pointerdown", (e) => {
    dragging = true;
    movedPastThreshold = false;
    downX = e.clientX;
    downY = e.clientY;
    clearTimeout(autoAdvanceTimer);
    try {
      svg.setPointerCapture(e.pointerId);
    } catch {}
    applyAngle(pointerToDeg(e), false);
    syncUI();
  });

  svg.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    if (!movedPastThreshold) {
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (dx * dx + dy * dy > DRAG_THRESHOLD * DRAG_THRESHOLD) movedPastThreshold = true;
    }
    applyAngle(pointerToDeg(e), movedPastThreshold);
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    try {
      svg.releasePointerCapture(e.pointerId);
    } catch {}
    syncUI();
    clearTimeout(autoAdvanceTimer);
    if (mode === "hour") {
      autoAdvanceTimer = window.setTimeout(() => {
        if (mode === "hour") {
          mode = "minute";
          syncUI();
        }
      }, 520 * Math.max(0.2, getMotionScale() || 1));
    } else if (opts.autoCommit) {
      autoAdvanceTimer = window.setTimeout(() => {
        opts.onCommit?.(currentValue());
      }, 220 * Math.max(0.2, getMotionScale() || 1));
    }
  };

  svg.addEventListener("pointerup", endDrag, { signal });
  svg.addEventListener("pointercancel", endDrag, { signal });

  hourChip.addEventListener("click", () => {
    clearTimeout(autoAdvanceTimer);
    mode = "hour";
    syncUI();
  }, { signal });
  minChip.addEventListener("click", () => {
    clearTimeout(autoAdvanceTimer);
    mode = "minute";
    syncUI();
  }, { signal });

  syncUI();
  containerEl.replaceChildren(root);

  const cleanup = () => {
    clearTimeout(autoAdvanceTimer);
    controller.abort();
    root.remove();
  };

  return {
    getValue: currentValue,
    setMode: (next) => {
      mode = next === "minute" ? "minute" : "hour";
      syncUI();
    },
    cleanup,
    destroy: cleanup,
  };
}

/* ---------- 4. SelectMenu (1:1 Stepbro: búsqueda, secciones plegables, dots, multi) ---------- */
function foldAccents(str) {
  return String(str ?? "")
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function mountSelectMenu(containerEl, opts = {}) {
  const controller = new AbortController();
  const { signal } = controller;
  const options = opts.options || [];
  const multiple = !!opts.multiple;
  const searchable = opts.searchable !== false;
  let query = "";
  let selectedSet = new Set(
    multiple
      ? Array.isArray(opts.value)
        ? opts.value.map(String)
        : []
      : opts.value != null && opts.value !== ""
        ? [String(opts.value)]
        : []
  );

  const collapsedMap = {};
  if (opts.sections) {
    for (const [secName, cfg] of Object.entries(opts.sections)) {
      collapsedMap[secName] = !!cfg?.collapsed;
    }
  }

  const root = document.createElement("div");
  root.className = "d2-select-menu";

  let searchInput = null;
  if (searchable) {
    const searchWrap = document.createElement("div");
    searchWrap.className = "d2-select-search";
    searchWrap.innerHTML = `
      <input type="search" class="d2-select-search-input" placeholder="${opts.searchPlaceholder || "Busca una opción"}" aria-label="Buscar opciones" />
      <span class="d2-select-search-ico" aria-hidden="true">${renderIcon("search", { size: 18 })}</span>
    `;
    searchInput = searchWrap.querySelector("input");
    searchInput.addEventListener("input", () => {
      query = searchInput.value;
      renderOptions();
    });
    root.appendChild(searchWrap);
  }

  const listEl = document.createElement("div");
  listEl.className = "d2-select-options";
  listEl.setAttribute("role", "listbox");
  if (multiple) listEl.setAttribute("aria-multiselectable", "true");
  root.appendChild(listEl);

  if (multiple) {
    const footer = document.createElement("div");
    footer.className = "d2-select-footer";
    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "style-7 rounded primary-container on-primary-container-text variant-bright";
    doneBtn.innerHTML = `<span>Listo</span>`;
    doneBtn.addEventListener("click", () => opts.onDone?.([...selectedSet]));
    footer.appendChild(doneBtn);
    root.appendChild(footer);
  }

  function renderOptions() {
    const q = foldAccents(query);
    const filtered = q
      ? options.filter(
          (o) =>
            foldAccents(o.label).includes(q) ||
            foldAccents(o.value).includes(q) ||
            foldAccents(o.description || "").includes(q) ||
            foldAccents(o.section || "").includes(q)
        )
      : options;

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="d2-select-empty">
          ${renderIcon("search", { size: 28 })}
          <span>${opts.emptyText || "No se encontraron resultados"}</span>
        </div>
      `;
      return;
    }

    const sectionCounts = {};
    filtered.forEach((o) => {
      if (o.section) sectionCounts[o.section] = (sectionCounts[o.section] || 0) + 1;
    });

    const frag = document.createDocumentFragment();
    let currentSection = null;
    let sectionItemsWrap = null;

    filtered.forEach((opt) => {
      const sec = opt.section || null;
      if (sec !== currentSection) {
        currentSection = sec;
        sectionItemsWrap = null;
        if (sec) {
          const isCollapsible = Boolean(opts.sections && sec in opts.sections);
          const isCollapsed = isCollapsible && !q && !!collapsedMap[sec];
          if (isCollapsible && !q) {
            const headBtn = document.createElement("button");
            headBtn.type = "button";
            headBtn.className = "d2-section-heading collapsible";
            headBtn.setAttribute("aria-expanded", String(!isCollapsed));
            headBtn.innerHTML = `
              <span class="d2-section-heading-label">${sec}</span>
              ${isCollapsed ? `<span class="d2-section-count">${sectionCounts[sec]}</span>` : ""}
              <span class="d2-section-chevron ${isCollapsed ? "collapsed" : ""}">${renderIcon("expand_more", { size: 18 })}</span>
            `;
            headBtn.addEventListener("click", () => {
              collapsedMap[sec] = !collapsedMap[sec];
              renderOptions();
            });
            frag.appendChild(headBtn);

            sectionItemsWrap = document.createElement("div");
            sectionItemsWrap.className = `d2-section-group ${isCollapsed ? "is-collapsed" : ""}`;
            const inner = document.createElement("div");
            inner.className = "d2-section-group-inner";
            sectionItemsWrap.appendChild(inner);
            frag.appendChild(sectionItemsWrap);
          } else {
            const head = document.createElement("div");
            head.className = "d2-section-heading";
            head.textContent = sec;
            frag.appendChild(head);
          }
        }
      }

      const valStr = String(opt.value);
      const isSelected = selectedSet.has(valStr);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `d2-select-opt${isSelected ? " selected" : ""}${opt.disabled ? " disabled" : ""}`;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(isSelected));
      if (opt.disabled) btn.disabled = true;

      btn.innerHTML = `
        <span class="d2-select-opt-row">
          ${opt.icon ? `<span class="d2-select-opt-icon">${renderIcon(opt.icon, { size: 18 })}</span>` : ""}
          ${opt.color ? `<span class="d2-select-opt-dot" style="background:${opt.color}" aria-hidden="true"></span>` : ""}
          <span class="d2-select-opt-label">${opt.label}</span>
          ${opt.hint ? `<span class="d2-select-opt-hint">${opt.hint}</span>` : ""}
          ${multiple && isSelected ? `<span class="d2-select-opt-check">${renderIcon("check", { size: 18 })}</span>` : ""}
        </span>
        ${opt.description ? `<span class="d2-select-opt-desc">${opt.description}</span>` : ""}
      `;

      btn.addEventListener("click", () => {
        if (opt.disabled) return;
        if (multiple) {
          if (selectedSet.has(valStr)) selectedSet.delete(valStr);
          else selectedSet.add(valStr);
          renderOptions();
          opts.onSelect?.([...selectedSet], opt);
        } else {
          selectedSet = new Set([valStr]);
          renderOptions();
          opts.onSelect?.(opt.value, opt);
        }
      });

      const targetParent = sectionItemsWrap ? sectionItemsWrap.firstElementChild : frag;
      targetParent.appendChild(btn);
    });

    listEl.replaceChildren(frag);
  }

  renderOptions();
  containerEl.replaceChildren(root);
  const cleanup = () => {
    controller.abort();
    root.remove();
  };
  return {
    focusSearch: () => searchInput?.focus(),
    getSelected: () => (multiple ? [...selectedSet] : [...selectedSet][0] ?? null),
    cleanup,
    destroy: cleanup,
  };
}

/* ---------- 5. Registro de Animaciones & Blueprints de Modales ---------- */
export const MODAL_ANIMATIONS = [
  {
    id: "liquid-goo",
    name: "Liquid Goo (2-Blob)",
    stepbroUsage: "Configuración · Archivar · Eliminar",
    summary: "Metaball SVG #liquidModalGoo con resorte 60Hz (k=144, c=14, v0=2400) desde el botón.",
  },
  {
    id: "radial-reveal",
    name: "Radial Reveal (as)",
    stepbroUsage: "Buy me a coffee · Calendario · Horarios · Crear tarea",
    summary: "Morph desde origen + velo radial gradiente suave (`overshoot: 2`, `power2.out`).",
  },
  {
    id: "origin-morph",
    name: "Origin FLIP Morph",
    stepbroUsage: "Detalle de tarea · Ver Feedback · PostDetails",
    summary: "Expansión FLIP con curva firma Stepbro (620ms) y desenfoque de transición.",
  },
  {
    id: "list-unfold",
    name: "List Unfold (macOS)",
    stepbroUsage: "PrettySelect · Despliegue de listas",
    summary: "Ancla la opción activa sobre el trigger y despliega el contenedor sin desplazar filas.",
  },
  {
    id: "spring-pop",
    name: "Spring Pop",
    stepbroUsage: "Diálogos centrados rápidos",
    summary: "Escala elástica con `--spring-pop-easing` (280ms entrada / 150ms salida asimétrica).",
  },
  {
    id: "sheet-slide",
    name: "Sheet Slide (Drag)",
    stepbroUsage: "Hojas inferiores táctiles",
    summary: "Desliza desde abajo con arrastre 1:1, goma elástica hacia arriba y flick por velocidad.",
  },
  {
    id: "flow-blur",
    name: "Flow Blur Stagger",
    stepbroUsage: "Menú Opciones (NavMenu)",
    summary: "Entrada `flowSoft` con cascada `[data-flow-item]` escalonada (38ms por fila).",
  },
  {
    id: "danger-pop",
    name: "Danger Liquid (0.3)",
    stepbroUsage: "Eliminar tarea · ConfirmDialog destructivo",
    summary: "Liquid Goo de energía contenida (`energy: 0.3`) y énfasis cromático de error.",
  },
];

export const MODAL_PRESETS = [
  {
    id: "buy-me-a-coffee",
    name: "Buy me a coffee",
    defaultAnimation: "radial-reveal",
    size: "increased",
    icon: "heart_smile",
    tag: "SupportModal",
  },
  {
    id: "feedback",
    name: "Ver Feedback",
    defaultAnimation: "origin-morph",
    size: "increased",
    icon: "feedback",
    tag: "FeedbackView",
  },
  {
    id: "note-feedback",
    name: "Recado en nota",
    defaultAnimation: "origin-morph",
    size: "slim",
    icon: "comic_bubble",
    tag: "NoteFeedback",
  },
  {
    id: "create-task",
    name: "Agregar tarea",
    defaultAnimation: "radial-reveal",
    size: "slim",
    icon: "add",
    tag: "CreateTask",
  },
  {
    id: "delete-task",
    name: "Eliminar tarea",
    defaultAnimation: "danger-pop",
    size: "slim",
    icon: "delete",
    tag: "DeleteTask",
  },
  {
    id: "calendar",
    name: "Calendario",
    defaultAnimation: "radial-reveal",
    size: "mini",
    icon: "calendar_month",
    tag: "PrettyCalendar",
  },
  {
    id: "time-picker",
    name: "Horarios (Reloj)",
    defaultAnimation: "radial-reveal",
    size: "mini",
    icon: "schedule",
    tag: "PrettyTime",
  },
  {
    id: "list-deploy",
    name: "Desplegar lista",
    defaultAnimation: "list-unfold",
    size: "slim",
    icon: "view_list",
    tag: "SelectMenu",
  },
  {
    id: "options-menu",
    name: "Opciones (Menú)",
    defaultAnimation: "flow-blur",
    size: "mini",
    icon: "apps",
    tag: "NavMenu",
  },
  {
    id: "settings",
    name: "Configuración",
    defaultAnimation: "liquid-goo",
    size: "increased",
    icon: "settings",
    tag: "Settings",
  },
];

/* ---------- Datos de demostración vivos para Feedback, Select y Tareas ---------- */
const SAMPLE_FEEDBACK_POSTS = [
  {
    id: "fb-1",
    author: "Valeria M.",
    team: true,
    type: "Mejora",
    status: "En progreso",
    date: "Hace 2 días",
    title: "Selector de animación independiente para cada modal",
    body: "Poder combinar cualquier modal (calendario, horarios, confirmación) con Liquid Goo, Radial Reveal o Sheet Slide hace que reutilizar el sistema en otros proyectos sea inmediato.",
    likes: 28,
    liked: true,
    comments: [
      { author: "Alex Rivera", team: true, body: "Ya está integrado en el Motor Universal de devandUI2 con snippet listo para copiar." },
      { author: "Mateo S.", team: false, body: "El reloj analógico con arrastre táctil quedó clavado al original." },
    ],
  },
  {
    id: "fb-2",
    author: "Carlos G.",
    team: false,
    type: "Idea",
    status: "Planeado",
    date: "Hace 5 días",
    title: "Modo cámara lenta 0.5× en el estudio de modales",
    body: "Sería útil poder inspeccionar la física del resorte 60Hz y el velo radial cuadro por cuadro antes de integrarlo.",
    likes: 19,
    liked: false,
    comments: [
      { author: "Valeria M.", team: true, body: "Añadido el conmutador 1× / 0.5× directo en la barra del estudio." },
    ],
  },
  {
    id: "fb-3",
    author: "Sofía L.",
    team: false,
    type: "Bug",
    status: "Resuelto",
    date: "Hace 1 semana",
    title: "Evitar estados hover pegados al tocar en iOS",
    body: "Al cerrar un menú en pantalla táctil, el botón quedaba resaltado hasta tocar fuera.",
    likes: 14,
    liked: false,
    comments: [],
  },
];

export const SAMPLE_SELECT_OPTIONS = [
  { value: "design-system", label: "devand-ui Core", section: "Activos", color: "#5844ff", hint: "12 tareas", description: "Tokens, 19 temas y motor de modales reutilizables" },
  { value: "landing", label: "Landing & Showcase", section: "Activos", color: "#00875a", hint: "5 tareas", description: "Carrusel, Hero con SlotText y Studio interactivo" },
  { value: "mobile-qa", label: "Pulido Mobile Native", section: "Activos", color: "#e85d04", hint: "4 tareas" },
  { value: "docs", label: "Guía de replicación", section: "Documentación", icon: "page_info", hint: "v2.0" },
  { value: "tokens-json", label: "Exportación de tokens", section: "Documentación", icon: "palette", hint: "19 temas" },
  { value: "legacy-v1", label: "Prototipo v1 (archivado)", section: "Archivados", color: "#76767e", hint: "Solo lectura" },
  { value: "experiment-0", label: "Experimento filtros SVG", section: "Archivados", color: "#9c6ade", hint: "Referencia" },
];

/* ---------- 6. Host de Diálogos Reutilizable (soporta modales anidados) ---------- */
function ensureModalDialog(id, sizeClass, extraClass = "") {
  let dlg = document.getElementById(id);
  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.id = id;
    dlg.setAttribute("closedby", "any");
    dlg.innerHTML = `<div class="modal-window-container"><div class="modal-window"></div></div>`;
    document.body.appendChild(dlg);
    wireAccessibleDialog(dlg);
  }
  dlg.className = `sb-dialog sb-dialog--stage d2-universal-dialog ${extraClass}`.trim();
  const win = dlg.querySelector(".modal-window");
  win.className = `modal-window d2-modal-surface d2-modal--${sizeClass || "slim"}`;
  return { dlg, win };
}

/* ---------- 7. Constructores 1:1 de cada Modal ---------- */
function renderSupportModal(win, { dlg, data = {}, onConfirm, notify }) {
  const brand = data.brand || "devand-ui";
  const presets = data.presets || [200, 300, 500, 1000];
  const minCents = data.min ?? 200;
  const maxCents = data.max ?? 50000;
  let cents = data.defaultAmount ?? 300;

  const fmt = (c) => {
    const d = c / 100;
    return "$" + (Number.isInteger(d) ? d : d.toFixed(2));
  };

  win.innerHTML = `
    <div class="d2-support-wrap">
      <div class="d2-support-close-row">
        <button type="button" class="style-7 surface-container-low outline-text for-icon small rounded" data-d2-close aria-label="Cerrar">
          ${renderIcon("close", { size: 18 })}
        </button>
      </div>
      <div class="d2-support-body">
        <div class="d2-support-hero">
          <span class="d2-support-icon" aria-hidden="true">${renderIcon("volunteer_activism", { size: 44, filled: true })}</span>
          <h2 class="display-small weight-500 letter-spacing-tight">${brand} es gratis</h2>
          <p class="body-large outline-text d2-support-copy">
            Tu apoyo ayuda directamente a cubrir infraestructura e IA y a mantener disponible una opción abierta. Incluso el aporte mínimo representa una parte importante de esos costos.
          </p>
        </div>
        <div class="d2-support-controls">
          <div class="d2-support-presets" role="radiogroup" aria-label="Montos sugeridos">
            ${presets
              .map(
                (p) =>
                  `<button type="button" class="d2-support-pill${p === cents ? " active" : ""}" data-cents="${p}" role="radio" aria-checked="${p === cents}">${fmt(p)}</button>`
              )
              .join("")}
          </div>
          <div data-input-label="Monto en USD">
            <input type="text" inputmode="decimal" class="style-2" id="d2-support-amount" value="${cents / 100}" aria-label="Monto en dólares" />
          </div>
        </div>
        <button type="button" class="style-7 primary-container on-primary-container-text rounded big d2-support-cta" id="d2-support-submit">
          ${renderIcon("favorite", { size: 18, filled: true })}
          <span id="d2-support-cta-label">Aportar ${fmt(cents)}</span>
        </button>
        <p class="body-small outline-text d2-support-hint" id="d2-support-hint">
          Se abre el pago seguro de Polar, donde también puedes cambiar el monto. No necesitas cuenta.
        </p>
      </div>
    </div>
  `;

  const input = win.querySelector("#d2-support-amount");
  const cta = win.querySelector("#d2-support-submit");
  const ctaLabel = win.querySelector("#d2-support-cta-label");
  const hint = win.querySelector("#d2-support-hint");
  const pills = Array.from(win.querySelectorAll(".d2-support-pill"));

  const sync = () => {
    const valid = cents >= minCents && cents <= maxCents;
    cta.disabled = !valid;
    ctaLabel.textContent = valid ? `Aportar ${fmt(cents)}` : "Aportar";
    pills.forEach((p) => {
      const active = Number(p.dataset.cents) === cents;
      p.classList.toggle("active", active);
      p.setAttribute("aria-checked", String(active));
    });
    if (!valid) {
      hint.classList.add("is-warn");
      hint.textContent =
        cents < minCents
          ? `El mínimo es ${fmt(minCents)} por la pasarela de pagos.`
          : `El máximo permitido es ${fmt(maxCents)}.`;
    } else {
      hint.classList.remove("is-warn");
      hint.textContent = "Se abre el pago seguro de Polar, donde también puedes cambiar el monto. No necesitas cuenta.";
    }
  };

  pills.forEach((p) => {
    p.addEventListener("click", () => {
      cents = Number(p.dataset.cents);
      input.value = String(cents / 100);
      sync();
    });
  });

  input.addEventListener("input", () => {
    let clean = input.value.replace(",", ".").replace(/[^\d.]/g, "");
    const parts = clean.split(".");
    if (parts.length > 2) clean = parts[0] + "." + parts.slice(1).join("");
    if (parts[1] !== undefined) clean = parts[0] + "." + parts[1].slice(0, 2);
    input.value = clean;
    const parsed = Number.parseFloat(clean);
    cents = Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
    sync();
  });

  cta.addEventListener("click", () => {
    if (cents < minCents || cents > maxCents) return;
    onConfirm?.({ amountCents: cents, formatted: fmt(cents) });
    notify?.(`Checkout simulado listo por ${fmt(cents)} USD`, "success");
    closeModal(dlg);
  });

  win.querySelector("[data-d2-close]").addEventListener("click", () => closeModal(dlg));
}

function renderFeedbackModal(win, { dlg, data = {}, onConfirm, notify }) {
  const posts = data.posts || SAMPLE_FEEDBACK_POSTS;
  let activeFilter = "all";
  let activePost = null;

  function renderListView() {
    const visible =
      activeFilter === "all" ? posts : posts.filter((p) => p.status.toLowerCase() === activeFilter.toLowerCase());

    win.innerHTML = `
      <div class="d2-fb-wrap">
        <div class="d2-fb-head">
          <div class="d2-fb-head-left">
            <button type="button" class="style-7 surface-container-low outline-text for-icon small rounded" data-d2-close aria-label="Cerrar">
              ${renderIcon("close", { size: 18 })}
            </button>
            <div>
              <h2 class="headline-medium weight-600 letter-spacing-tight">Feedback</h2>
              <p class="body-small outline-text">Comparte tus ideas, vota mejoras y revisa el estado en vivo</p>
            </div>
          </div>
          <div class="d2-fb-filters" role="tablist" aria-label="Filtrar feedback">
            ${[
              ["all", "Todos"],
              ["En progreso", "En progreso"],
              ["Planeado", "Planeado"],
              ["Resuelto", "Resuelto"],
            ]
              .map(
                ([val, lbl]) =>
                  `<button type="button" class="d2-fb-filter-chip${activeFilter === val ? " active" : ""}" data-fb-filter="${val}">${lbl}</button>`
              )
              .join("")}
          </div>
        </div>

        <form class="d2-fb-composer" id="d2-fb-form" novalidate>
          <div class="d2-fb-composer-row">
            <div data-input-label="Título de tu sugerencia" style="flex:1">
              <input type="text" class="style-2" name="title" placeholder="Ej. Añadir presets de transición para tablas" required />
            </div>
            <div data-input-label="Tipo" style="inline-size:150px">
              <select class="style-2" name="type" aria-label="Tipo de feedback">
                <option value="Idea">Idea</option>
                <option value="Mejora">Mejora</option>
                <option value="Bug">Bug</option>
              </select>
            </div>
          </div>
          <div data-input-label="Cuéntanos más">
            <textarea class="style-2" name="body" rows="2" placeholder="Describe el caso de uso o el detalle que quieres pulir..."></textarea>
          </div>
          <div class="d2-fb-composer-actions">
            <span class="body-small outline-text">Publicación instantánea en la lista</span>
            <button type="submit" class="style-7 primary-container on-primary-container-text rounded">
              ${renderIcon("send", { size: 16, filled: true })}
              <span>Enviar feedback</span>
            </button>
          </div>
        </form>

        <div class="d2-fb-list" id="d2-fb-list">
          ${visible
            .map(
              (p) => `
            <article class="d2-fb-card" data-flow-item data-post-id="${p.id}">
              <div class="d2-fb-card-meta">
                <span class="d2-fb-author">${p.author}${p.team ? `<span class="d2-fb-team-tag">Equipo</span>` : ""}</span>
                <span class="d2-meta">${p.type} · ${p.status} · ${p.date}</span>
              </div>
              <button type="button" class="d2-fb-card-open" data-open-post="${p.id}">
                <span class="title-medium weight-600">${p.title}</span>
                <span class="body-medium outline-text">${p.body}</span>
              </button>
              <div class="d2-fb-card-actions">
                <button type="button" class="style-7 small rounded ${p.liked ? "primary-container on-primary-container-text" : "surface-container-low outline-text"}" data-like-post="${p.id}">
                  ${renderIcon("thumb_up", { size: 15, filled: p.liked })}
                  <span>${p.likes}</span>
                </button>
                <button type="button" class="style-7 small rounded surface-container-low outline-text" data-open-post="${p.id}">
                  ${renderIcon("chat_bubble", { size: 15, filled: true })}
                  <span>${p.comments.length} comentarios</span>
                </button>
              </div>
            </article>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    win.querySelector("[data-d2-close]").addEventListener("click", () => closeModal(dlg));

    win.querySelectorAll("[data-fb-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.fbFilter;
        renderListView();
      });
    });

    win.querySelectorAll("[data-like-post]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const post = posts.find((x) => x.id === btn.dataset.likePost);
        if (!post) return;
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
        renderListView();
      });
    });

    win.querySelectorAll("[data-open-post]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const post = posts.find((x) => x.id === btn.dataset.openPost);
        if (!post) return;
        activePost = post;
        renderDetailView(post);
      });
    });

    win.querySelector("#d2-fb-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const title = String(fd.get("title") || "").trim();
      const body = String(fd.get("body") || "").trim();
      const type = String(fd.get("type") || "Idea");
      if (!title) {
        notify?.("Escribe un título para tu sugerencia", "warning");
        e.currentTarget.querySelector('[name="title"]').focus();
        return;
      }
      const newPost = {
        id: `fb-${Date.now()}`,
        author: "Tú",
        team: false,
        type,
        status: "Planeado",
        date: "Ahora mismo",
        title,
        body: body || "Enviado desde el compositor interactivo de devandUI2.",
        likes: 1,
        liked: true,
        comments: [],
      };
      posts.unshift(newPost);
      onConfirm?.(newPost);
      notify?.("Feedback publicado", "success");
      renderListView();
      flowIn(win.querySelector("#d2-fb-list"), { target: "[data-flow-item]", duration: 320, stagger: 35, blur: 6 });
    });
  }

  function renderDetailView(post) {
    win.innerHTML = `
      <div class="d2-fb-wrap">
        <div class="d2-fb-head">
          <div class="d2-fb-head-left">
            <button type="button" class="style-7 rounded surface-container-low outline-text with-icon-left" id="d2-fb-back">
              ${renderIcon("arrow_back", { size: 17 })}
              <span>Volver a Feedback</span>
            </button>
          </div>
          <button type="button" class="style-7 surface-container-low outline-text for-icon small rounded" data-d2-close aria-label="Cerrar">
            ${renderIcon("close", { size: 18 })}
          </button>
        </div>

        <div class="d2-fb-detail">
          <div class="d2-fb-card-meta">
            <span class="d2-fb-author">${post.author}${post.team ? `<span class="d2-fb-team-tag">Equipo</span>` : ""}</span>
            <span class="d2-meta">${post.type} · ${post.status} · ${post.date}</span>
          </div>
          <h3 class="headline-small weight-600">${post.title}</h3>
          <p class="body-large outline-text">${post.body}</p>
          <div class="d2-fb-card-actions">
            <button type="button" class="style-7 rounded ${post.liked ? "primary-container on-primary-container-text" : "surface-container-low outline-text"}" id="d2-fb-detail-like">
              ${renderIcon("thumb_up", { size: 16, filled: post.liked })}
              <span>${post.likes} votos</span>
            </button>
          </div>
        </div>

        <form class="d2-fb-comment-form" id="d2-fb-comment-form">
          <input type="text" class="style-2" name="comment" placeholder="Estoy de acuerdo..." autocomplete="off" />
          <button type="submit" class="style-7 primary-container on-primary-container-text rounded for-icon" aria-label="Enviar comentario">
            ${renderIcon("send", { size: 17, filled: true })}
          </button>
        </form>

        <div class="d2-fb-comments">
          ${
            post.comments.length
              ? post.comments
                  .map(
                    (c) => `
              <div class="d2-fb-comment" data-flow-item>
                <span class="label-medium weight-600">${c.author}${c.team ? `<span class="d2-fb-team-tag">Equipo</span>` : ""}</span>
                <p class="body-medium outline-text">${c.body}</p>
              </div>
            `
                  )
                  .join("")
              : `<p class="body-small outline-text">Aún no hay comentarios. Sé el primero en opinar.</p>`
          }
        </div>
      </div>
    `;

    win.querySelector("[data-d2-close]").addEventListener("click", () => closeModal(dlg));
    win.querySelector("#d2-fb-back").addEventListener("click", () => {
      activePost = null;
      renderListView();
    });
    win.querySelector("#d2-fb-detail-like").addEventListener("click", () => {
      post.liked = !post.liked;
      post.likes += post.liked ? 1 : -1;
      renderDetailView(post);
    });
    win.querySelector("#d2-fb-comment-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = e.currentTarget.querySelector('[name="comment"]');
      const txt = inp.value.trim();
      if (!txt) return;
      post.comments.push({ author: "Tú", team: false, body: txt });
      notify?.("Comentario agregado", "success");
      renderDetailView(post);
    });
    flowIn(win, { target: ".d2-fb-detail, .d2-fb-comment", duration: 300, stagger: 35, blur: 5 });
  }

  if (data.initialPost) renderDetailView(data.initialPost);
  else renderListView();
}

function renderNoteFeedbackModal(win, { dlg, onConfirm, notify }) {
  win.innerHTML = `
    <form class="d2-note-feedback-pill" id="d2-note-fb-form" novalidate autocomplete="off">
      <span class="d2-note-fb-icon" aria-hidden="true">${renderIcon("comic_bubble", { size: 20, filled: true })}</span>
      <input type="text" class="d2-note-fb-input" name="message" maxlength="1000" placeholder="¿Qué quieres ajustar en esta nota?" />
      <button type="submit" class="style-7 for-icon small rounded primary-container on-primary-container-text" aria-label="Enviar recado">
        ${renderIcon("send", { size: 16, filled: true })}
      </button>
    </form>
  `;
  const inp = win.querySelector("input");
  requestAnimationFrame(() => inp.focus());
  win.querySelector("#d2-note-fb-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = inp.value.trim();
    if (!msg) return;
    onConfirm?.({ message: msg });
    notify?.(`Recado enviado al agente: "${msg.slice(0, 40)}"`, "success");
    closeModal(dlg);
  });
}

function renderCreateTaskModal(win, { dlg, data = {}, onConfirm, notify }) {
  const draft = {
    title: data.title || "",
    description: data.description || "",
    status: data.status || "Pendiente",
    priority: data.priority || "",
    friction: data.friction || "",
    startDate: data.startDate || "",
    startTime: data.startTime || "",
    dueDate: data.dueDate || "",
    dueTime: data.dueTime || "",
  };

  win.innerHTML = `
    <div class="d2-create-task">
      <div class="d2-create-task-head">
        <h2 class="display-small weight-500 letter-spacing-tight">${data.parentTask ? "Crear subtarea" : "Crear tarea"}</h2>
        <button type="button" class="style-7 surface-container-low outline-text for-icon small rounded" data-d2-close aria-label="Cerrar">
          ${renderIcon("close", { size: 18 })}
        </button>
      </div>
      <form class="d2-task-form" id="d2-create-task-form" novalidate autocomplete="off">
        <input type="text" name="title" class="style-2" placeholder="Título" value="${draft.title}" required maxlength="255" />
        <textarea name="description" class="style-2" rows="3" placeholder="Descripción">${draft.description}</textarea>

        <div class="d2-task-form-row">
          <button type="button" class="style-7 surface-container-low outline-text rounded flex-1" id="d2-tf-status">
            ${renderIcon("view_list", { size: 16 })}
            <span>${draft.status}</span>
          </button>
          <button type="button" class="style-7 surface-container-low outline-text rounded flex-1" id="d2-tf-priority">
            ${renderIcon("priority_high", { size: 16 })}
            <span>${draft.priority || "Prioridad"}</span>
          </button>
          <button type="button" class="style-7 surface-container-low outline-text rounded flex-1" id="d2-tf-friction">
            ${renderIcon("bolt", { size: 16 })}
            <span>${draft.friction || "Fricción"}</span>
          </button>
        </div>

        <div class="d2-task-form-group">
          <span class="label-large outline-text">Inicio</span>
          <div class="d2-task-form-row">
            <button type="button" class="style-7 surface-container-low outline-text rounded flex-1" id="d2-tf-start-date">
              ${renderIcon("calendar_month", { size: 16 })}
              <span>${formatReadableDate(draft.startDate) || "Fecha"}</span>
            </button>
            <button type="button" class="style-7 surface-container-low outline-text rounded flex-1" id="d2-tf-start-time">
              ${renderIcon("schedule", { size: 16 })}
              <span>${formatReadableTime(draft.startTime) || "Hora"}</span>
            </button>
          </div>
        </div>

        <div class="d2-task-form-group">
          <span class="label-large outline-text">Entrega</span>
          <div class="d2-task-form-row">
            <button type="button" class="style-7 surface-container-low outline-text rounded flex-1" id="d2-tf-due-date">
              ${renderIcon("calendar_month", { size: 16 })}
              <span>${formatReadableDate(draft.dueDate) || "Fecha"}</span>
            </button>
            <button type="button" class="style-7 surface-container-low outline-text rounded flex-1" id="d2-tf-due-time">
              ${renderIcon("schedule", { size: 16 })}
              <span>${formatReadableTime(draft.dueTime) || "Hora"}</span>
            </button>
          </div>
        </div>

        <div class="d2-task-form-footer">
          <button type="button" class="style-7 for-icon surface-container outline-text big rounded" data-d2-close aria-label="Cancelar">
            ${renderIcon("close", { size: 18 })}
          </button>
          <button type="submit" class="style-7 primary-container on-primary-container-text variant-bright flex-1 rounded big">
            <span>${data.submitLabel || "Crear"}</span>
          </button>
        </div>
      </form>
    </div>
  `;

  win.querySelectorAll("[data-d2-close]").forEach((b) => b.addEventListener("click", () => closeModal(dlg)));

  // Pickers anidados reales usando el propio motor DevandUI2 (modal stack nativo)
  const openNestedList = (btn, key, options, fallbackLabel) => {
    btn.addEventListener("click", () => {
      DevandUI2.openModal({
        preset: "list-deploy",
        animation: "list-unfold",
        trigger: btn,
        nested: true,
        data: { options, value: draft[key], searchable: false },
        onConfirm: (val) => {
          draft[key] = val;
          btn.querySelector("span").textContent = val || fallbackLabel;
        },
      });
    });
  };

  openNestedList(
    win.querySelector("#d2-tf-status"),
    "status",
    [
      { value: "Pendiente", label: "Pendiente", color: "#8c8c96" },
      { value: "En proceso", label: "En proceso", color: "#5844ff" },
      { value: "Hecha", label: "Hecha", color: "#00875a" },
    ],
    "Estado"
  );
  openNestedList(
    win.querySelector("#d2-tf-priority"),
    "priority",
    [
      { value: "", label: "Sin prioridad" },
      { value: "Baja", label: "Baja", color: "#4e9a6a" },
      { value: "Media", label: "Media", color: "#d97706" },
      { value: "Alta", label: "Alta", color: "#dc2626" },
    ],
    "Prioridad"
  );
  openNestedList(
    win.querySelector("#d2-tf-friction"),
    "friction",
    [
      { value: "", label: "Sin fricción" },
      { value: "Baja", label: "Baja" },
      { value: "Media", label: "Media" },
      { value: "Alta", label: "Alta" },
    ],
    "Fricción"
  );

  const wireDateBtn = (sel, key) => {
    const btn = win.querySelector(sel);
    btn.addEventListener("click", () => {
      DevandUI2.openModal({
        preset: "calendar",
        animation: "radial-reveal",
        trigger: btn,
        nested: true,
        data: { value: draft[key], clearable: true },
        onConfirm: (iso) => {
          draft[key] = iso;
          btn.querySelector("span").textContent = formatReadableDate(iso) || "Fecha";
        },
      });
    });
  };

  const wireTimeBtn = (sel, key) => {
    const btn = win.querySelector(sel);
    btn.addEventListener("click", () => {
      DevandUI2.openModal({
        preset: "time-picker",
        animation: "radial-reveal",
        trigger: btn,
        nested: true,
        data: { value: draft[key], clearable: true },
        onConfirm: (hhmm) => {
          draft[key] = hhmm;
          btn.querySelector("span").textContent = formatReadableTime(hhmm) || "Hora";
        },
      });
    });
  };

  wireDateBtn("#d2-tf-start-date", "startDate");
  wireDateBtn("#d2-tf-due-date", "dueDate");
  wireTimeBtn("#d2-tf-start-time", "startTime");
  wireTimeBtn("#d2-tf-due-time", "dueTime");

  const form = win.querySelector("#d2-create-task-form");
  const titleInput = form.querySelector('[name="title"]');
  requestAnimationFrame(() => titleInput.focus());

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    if (!title) {
      titleInput.setAttribute("error", "true");
      titleInput.focus();
      notify?.("Escribe un título para la tarea", "warning");
      return;
    }
    const payload = {
      ...draft,
      id: `task-${Date.now()}`,
      title,
      description: form.querySelector('[name="description"]').value.trim(),
      subtasks: [],
    };
    onConfirm?.(payload);
    notify?.(`Tarea creada: "${title}"`, "success");
    closeModal(dlg);
  });
}

function renderDeleteTaskModal(win, { dlg, data = {}, onConfirm, notify }) {
  const title = data.title || "Eliminar tarea";
  const taskName = data.taskTitle ? ` "${data.taskTitle}"` : "";
  const subtaskCount = Number(data.subtaskCount || 0);
  const message =
    data.message ||
    (subtaskCount > 0
      ? `¿Estás seguro(a) de eliminar${taskName}? Sus ${subtaskCount} subtarea${subtaskCount === 1 ? "" : "s"} y su nota también se eliminarán.`
      : `¿Estás seguro(a) de que deseas eliminar esta tarea${taskName}?`);

  win.innerHTML = `
    <div class="d2-confirm-dialog">
      <div class="d2-confirm-copy">
        <h2 class="display-small weight-600 line-height-1">${title}</h2>
        <p class="body-large outline-text">${message}</p>
      </div>
      <div class="d2-confirm-actions">
        <button type="button" class="style-7 rounded variant-glass outline-text" data-d2-close>
          <span>${data.cancelLabel || "Cancelar"}</span>
        </button>
        <button type="button" class="style-7 rounded d2-danger-btn error-container error-text with-icon-left" id="d2-confirm-danger">
          ${renderIcon("delete", { size: 18, filled: true })}
          <span>${data.confirmLabel || "Eliminar"}</span>
        </button>
      </div>
    </div>
  `;

  win.querySelector("[data-d2-close]").addEventListener("click", () => closeModal(dlg));
  win.querySelector("#d2-confirm-danger").addEventListener("click", () => {
    onConfirm?.({ confirmed: true, taskId: data.taskId });
    if (!data.silentToast) notify?.("Tarea eliminada", "error");
    closeModal(dlg);
  });
}

function renderCalendarModal(win, { dlg, data = {}, onConfirm, notify }) {
  const host = document.createElement("div");
  host.className = "d2-picker-modal-body";
  win.replaceChildren(host);
  mountPrettyCalendar(host, {
    value: data.value,
    clearable: data.clearable !== false,
    onSelect: (iso) => {
      onConfirm?.(iso);
      if (!data.silentToast) {
        notify?.(iso ? `Fecha elegida: ${formatReadableDate(iso)}` : "Fecha quitada", "info");
      }
      closeModal(dlg);
    },
  });
}

function renderTimeModal(win, { dlg, data = {}, onConfirm, notify }) {
  const host = document.createElement("div");
  host.className = "d2-picker-modal-body";
  win.replaceChildren(host);
  let lastVal = data.value || "14:15";
  mountPrettyTime(host, {
    value: lastVal,
    format: data.format || "12",
    clearable: data.clearable !== false,
    autoCommit: true,
    onChange: (hhmm) => {
      lastVal = hhmm;
    },
    onCommit: (hhmm) => {
      onConfirm?.(hhmm);
      if (!data.silentToast) {
        notify?.(hhmm ? `Horario elegido: ${formatReadableTime(hhmm, data.format || "12")}` : "Hora quitada", "info");
      }
      closeModal(dlg);
    },
  });
}

function renderListDeployModal(win, { dlg, data = {}, onConfirm, notify }) {
  const host = document.createElement("div");
  host.className = "d2-list-modal-body";
  win.replaceChildren(host);
  mountSelectMenu(host, {
    options: data.options || SAMPLE_SELECT_OPTIONS,
    value: data.value ?? "design-system",
    multiple: !!data.multiple,
    searchable: data.searchable !== false,
    sections: data.sections || { Archivados: { collapsed: true } },
    onSelect: (val, opt) => {
      if (!data.multiple) {
        onConfirm?.(val, opt);
        if (!data.silentToast) notify?.(`Seleccionado: ${opt?.label || val}`, "info");
        closeModal(dlg);
      }
    },
    onDone: (vals) => {
      onConfirm?.(vals);
      closeModal(dlg);
    },
  });
}

function renderOptionsMenuModal(win, { dlg, onConfirm, notify }) {
  const items = [
    { id: "settings", icon: "settings", label: "Configuración" },
    { id: "appearance", icon: "palette", label: "Apariencia" },
    { id: "feedback", icon: "feedback", label: "Dar Feedback" },
    { id: "coffee", icon: "heart_smile", label: "Buy me a coffee" },
    { id: "logout", icon: "logout", label: "Cerrar sesión" },
  ];
  win.innerHTML = `
    <div class="d2-options-menu-modal">
      <div class="d2-options-menu-head">
        <span class="headline-small weight-600 outline-text">Opciones</span>
        <button type="button" class="style-7 for-icon small transparent outline-text rounded" data-d2-close aria-label="Cerrar">
          ${renderIcon("close", { size: 17 })}
        </button>
      </div>
      <div class="d2-options-menu-list">
        ${items
          .map(
            (it) => `
          <button type="button" class="style-7 transparent justify-left outline-text big rounded nav-menu-item" data-flow-item data-opt-id="${it.id}">
            ${renderIcon(it.icon, { size: 19 })}
            <span>${it.label}</span>
          </button>
        `
          )
          .join("")}
      </div>
    </div>
  `;
  win.querySelector("[data-d2-close]").addEventListener("click", () => closeModal(dlg));
  win.querySelectorAll("[data-opt-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.optId;
      closeModal(dlg);
      onConfirm?.(id);
      if (id === "feedback") {
        DevandUI2.openModal({ preset: "feedback", animation: "origin-morph", trigger: btn });
      } else if (id === "coffee") {
        DevandUI2.openModal({ preset: "buy-me-a-coffee", animation: "radial-reveal", trigger: btn });
      } else if (id === "settings") {
        DevandUI2.openModal({ preset: "settings", animation: "liquid-goo", trigger: btn });
      } else {
        notify?.(`Acción seleccionada: ${btn.textContent.trim()}`, "info");
      }
    });
  });
}

/* ---------- 8. API Pública Universal: DevandUI (con alias DevandUI2) ---------- */
let globalNotifier = null;
let settingsOpener = null;

function renderDefaultModal(win, { dlg, data = {}, onConfirm, notify }) {
  const title = data.title || "Modal estándar Devand UI";
  const subtitle = data.subtitle || "Diálogo nativo <dialog> en top-layer con light-dismiss, curvas firma y cierre asimétrico.";
  const body = data.body || "Combina este modal con cualquier botón y animación desde Devand UI Studio o úsalo directamente con openModal().";
  win.innerHTML = `
    <div class="d2-confirm-dialog">
      <div class="d2-create-task-head">
        <h2 class="headline-medium weight-600 letter-spacing-tight">${title}</h2>
        <button type="button" class="style-7 surface-container-low outline-text for-icon small rounded" data-d2-close aria-label="Cerrar">
          ${renderIcon("close", { size: 18 })}
        </button>
      </div>
      <div class="d2-confirm-copy">
        <p class="body-medium outline-text">${subtitle}</p>
        <p class="body-medium">${body}</p>
      </div>
      <div class="d2-confirm-actions">
        <button type="button" class="style-7 rounded surface-container-low outline-text" data-d2-close>
          <span>${data.cancelLabel || "Cancelar"}</span>
        </button>
        <button type="button" class="style-7 rounded primary-container on-primary-container-text" id="d2-default-ok">
          <span>${data.confirmLabel || "Confirmar"}</span>
        </button>
      </div>
    </div>
  `;
  win.querySelectorAll("[data-d2-close]").forEach((b) => b.addEventListener("click", () => closeModal(dlg)));
  win.querySelector("#d2-default-ok").addEventListener("click", () => {
    onConfirm?.({ confirmed: true });
    notify?.("Acción confirmada", "success");
    closeModal(dlg);
  });
}

export const DevandUI = {
  version: "1.0.0",
  animations: MODAL_ANIMATIONS,
  presets: MODAL_PRESETS,

  configure({ notify, openSettings } = {}) {
    if (notify) globalNotifier = notify;
    if (openSettings) settingsOpener = openSettings;
  },

  mountPrettyCalendar,
  mountPrettyTime,
  mountSelectMenu,

  openModal(config = {}) {
    const {
      preset = "buy-me-a-coffee",
      animation,
      variant,
      trigger = null,
      originEl = null,
      energy,
      speed = 1,
      nested = false,
      size,
      data = {},
      content = null,
      onConfirm = null,
    } = config;

    const cleanPreset = String(preset || "default")
      .replace(/^(modal|menu|sheet)\./, "")
      .replace(/^settings-tabs$/, "settings")
      .replace(/^options-translucent$/, "options-menu")
      .replace(/^bottom-snap$/, "bottom-sheet");

    const triggerEl = trigger || originEl;
    const blueprint = MODAL_PRESETS.find((p) => p.id === cleanPreset);
    const chosenAnim =
      normalizeModalAnimation(variant || animation) ||
      blueprint?.defaultAnimation ||
      (cleanPreset === "bottom-sheet" ? "sheet-slide" : "spring-pop");
    const chosenSize = size || blueprint?.size || "slim";
    const speedMultiplier = speed > 0 ? 1 / speed : 1;

    if (cleanPreset === "settings" && settingsOpener && !nested && chosenAnim === "liquid-goo") {
      settingsOpener(triggerEl, data.tab || "account", { speedMultiplier, energy });
      return null;
    }

    if (cleanPreset === "command-palette") {
      const cmdk = document.getElementById("sb-cmdk-dialog");
      if (cmdk) {
        openModal(cmdk, { variant: chosenAnim, originEl: triggerEl, speedMultiplier });
        return cmdk;
      }
    }

    if (cleanPreset === "bottom-sheet") {
      const sheet = document.getElementById("sb-bottom-sheet");
      if (sheet) {
        openModal(sheet, { variant: chosenAnim === "spring-pop" ? "sheet-slide" : chosenAnim, originEl: triggerEl, speedMultiplier });
        return sheet;
      }
    }

    const dialogId = nested ? "d2-modal-nested" : "d2-modal-primary";
    const isSheet = chosenAnim === "sheet-slide";
    const { dlg, win } = ensureModalDialog(dialogId, chosenSize, isSheet ? "d2-dialog--sheet" : "");

    const ctx = { dlg, data, onConfirm, notify: globalNotifier };

    if (typeof content === "string") {
      win.innerHTML = content;
      win.querySelectorAll("[data-d2-close]").forEach((b) => b.addEventListener("click", () => closeModal(dlg)));
    } else if (content instanceof HTMLElement) {
      win.replaceChildren(content);
    } else if (cleanPreset === "default") {
      renderDefaultModal(win, ctx);
    } else if (cleanPreset === "buy-me-a-coffee") {
      renderSupportModal(win, ctx);
    } else if (cleanPreset === "feedback") {
      renderFeedbackModal(win, ctx);
    } else if (cleanPreset === "note-feedback") {
      renderNoteFeedbackModal(win, ctx);
    } else if (cleanPreset === "create-task") {
      renderCreateTaskModal(win, ctx);
    } else if (cleanPreset === "delete-task") {
      renderDeleteTaskModal(win, ctx);
    } else if (cleanPreset === "calendar") {
      renderCalendarModal(win, ctx);
    } else if (cleanPreset === "time-picker") {
      renderTimeModal(win, ctx);
    } else if (cleanPreset === "list-deploy") {
      renderListDeployModal(win, ctx);
    } else if (cleanPreset === "options-menu") {
      renderOptionsMenuModal(win, ctx);
    } else if (cleanPreset === "settings") {
      const settingsDlg = document.getElementById("sb-settings-dialog");
      if (settingsDlg) {
        openModal(settingsDlg, {
          variant: chosenAnim,
          originEl: triggerEl,
          energy: energy ?? (chosenAnim === "danger-pop" ? 0.3 : 1),
          speedMultiplier,
        });
        return settingsDlg;
      }
      renderDefaultModal(win, { ...ctx, data: { title: "Configuración", ...data } });
    } else {
      renderDefaultModal(win, ctx);
    }

    openModal(dlg, {
      variant: chosenAnim,
      originEl: triggerEl,
      energy: energy ?? (chosenAnim === "danger-pop" ? 0.3 : 1),
      speedMultiplier,
    });
    return dlg;
  },

  closeModal(dialogEl) {
    if (dialogEl instanceof HTMLDialogElement) {
      closeModal(dialogEl);
      return;
    }
    const nested = document.getElementById("d2-modal-nested");
    if (nested?.open) {
      closeModal(nested);
      return;
    }
    const primary = document.getElementById("d2-modal-primary");
    if (primary?.open) closeModal(primary);
  },

  getSnippet({ preset = "buy-me-a-coffee", animation = "radial-reveal", energy = 1, speed = 1 } = {}) {
    const lines = [
      `import { DevandUI } from 'devand-ui';`,
      ``,
      `button.addEventListener('click', (e) => {`,
      `  DevandUI.openModal({`,
      `    preset: '${preset}',`,
      `    variant: '${animation}',`,
      `    trigger: e.currentTarget,`,
    ];
    if (animation === "liquid-goo" || animation === "danger-pop") {
      lines.push(`    energy: ${energy},`);
    }
    if (speed !== 1) {
      lines.push(`    speed: ${speed},`);
    }
    lines.push(`    onConfirm: (result) => console.log('Resultado:', result),`);
    lines.push(`  });`);
    lines.push(`});`);
    return lines.join("\n");
  },
};

export const DevandUI2 = DevandUI;

if (typeof window !== "undefined") {
  window.DevandUI = DevandUI;
  window.DevandUI2 = DevandUI;
}
