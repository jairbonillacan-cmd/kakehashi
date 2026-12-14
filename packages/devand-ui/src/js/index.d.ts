/* ==========================================================================
   devand-ui · TypeScript Definitions
   Autocompletado para 19 temas, 7 navegaciones, variantes de animación y API JS
   ========================================================================== */

export type ThemeId =
  | "gray"
  | "oled"
  | "red"
  | "brown"
  | "neogreen"
  | "blue"
  | "super-blue"
  | "purple"
  | "pink"
  | "pastel-pink"
  | "black"
  | "green"
  | "orange"
  | "cold-blue"
  | "modern-1"
  | "funny"
  | "new"
  | "new2"
  | "black-green";

export type ColorScheme = "light" | "dark" | "system";
export type ResolvedScheme = "light" | "dark";

export type NavStyleId =
  | "style-1"
  | "style-2"
  | "style-3"
  | "style-4"
  | "style-5"
  | "style-6"
  | "style-7";

export type ModalAnimationVariant =
  | "liquid-goo"
  | "radial-origin"
  | "radial-reveal"
  | "flip-morph"
  | "origin-morph"
  | "flow-in-blur"
  | "flow-blur"
  | "fade-scale"
  | "spring-pop"
  | "list-unfold"
  | "sheet-slide"
  | "danger-pop"
  | "view-transition"
  | "instant-kbd"
  | "anim.liquid-goo"
  | "anim.radial-origin"
  | "anim.flip-morph"
  | "anim.flow-in-blur"
  | "anim.fade-scale"
  | "anim.view-transition"
  | "anim.instant-kbd"
  | "anim.list-unfold"
  | "anim.sheet-slide"
  | "anim.danger-pop";

export type ModalPresetId =
  | "default"
  | "buy-me-a-coffee"
  | "feedback"
  | "note-feedback"
  | "create-task"
  | "delete-task"
  | "calendar"
  | "time-picker"
  | "list-deploy"
  | "options-menu"
  | "settings"
  | "settings-tabs"
  | "command-palette"
  | "bottom-sheet";

export type ToastVariant = "default" | "success" | "error" | "warning" | "info";

export interface CleanupFn {
  (): void;
  destroy: () => void;
}

export interface ThemeDefinition {
  id: ThemeId;
  label: string;
  swatch: string;
  hidden: boolean;
  order: number;
  light: Record<string, string>;
  dark: Record<string, string>;
}

export interface NavStyleDefinition {
  id: NavStyleId;
  label: string;
  hidden: boolean;
  desc: string;
}

export interface ThemeInitOptions {
  storageKey?: string;
  schemeStorageKey?: string | null;
  defaultTheme?: ThemeId;
  defaultScheme?: ColorScheme;
  root?: HTMLElement | null;
  syncMeta?: boolean;
  onChange?: (state: {
    theme: ThemeId;
    scheme: ColorScheme;
    resolvedScheme: ResolvedScheme;
    source: "api" | "system" | "storage";
  }) => void;
}

export interface ThemeController {
  getTheme(): ThemeId;
  getScheme(): ColorScheme;
  getResolvedScheme(): ResolvedScheme;
  getTokens(themeId?: ThemeId, mode?: ResolvedScheme): Record<string, string>;
  setTheme(themeId: ThemeId, opts?: { transition?: boolean; persist?: boolean }): { theme: ThemeId; scheme: ColorScheme };
  setScheme(scheme: ColorScheme, opts?: { transition?: boolean; persist?: boolean }): { theme: ThemeId; scheme: ColorScheme };
  cleanup: () => void;
  destroy: () => void;
}

export interface OpenModalOptions {
  variant?: ModalAnimationVariant;
  animation?: ModalAnimationVariant;
  originEl?: HTMLElement | null;
  triggerSource?: "pointer" | "keyboard";
  liquid?: boolean;
  translucent?: boolean;
  energy?: number;
  originBg?: string;
  originRadius?: number;
  revealSpeed?: "fast" | "normal" | "slow" | "slower";
  reverseFlow?: boolean;
  speedMultiplier?: number | null;
}

export interface ToastOptions {
  message: string;
  variant?: ToastVariant;
  duration?: number;
  icon?: string;
  action?: { label?: string; onClick?: () => void } | null;
}

export interface ToastHostOptions {
  container?: HTMLElement | null;
  layer?: HTMLElement | null;
  stack?: HTMLElement | null;
  announcer?: HTMLElement | null;
  maxToasts?: number;
}

export interface ToastHost {
  show(opts: ToastOptions | string): { dismiss: () => void };
  clear(): void;
  cleanup: () => void;
  destroy: () => void;
}

export interface FlowInOptions {
  target?: string | null;
  duration?: number;
  stagger?: number;
  y?: number;
  blur?: number;
  animationStyle?: 1 | 2;
  startScale?: number;
  reverse?: boolean;
  delay?: number;
}

export interface RevealOriginOptions {
  speed?: "fast" | "normal" | "slow" | "slower";
  duration?: number;
  fadeDuration?: number;
  delay?: number;
  overshoot?: number;
  color?: string;
  speedMultiplier?: number | null;
}

export interface ViewTransitionOptions {
  scopeEl?: Element | null;
  onFinished?: (() => void) | null;
}

export interface CommandItem {
  label: string;
  category?: string;
  icon?: string;
  action: () => void;
}

export interface PrettyCalendarHandle {
  getValue(): string;
  setValue(iso: string): void;
  cleanup: () => void;
  destroy: () => void;
}

export interface PrettyTimeHandle {
  getValue(): string;
  setMode(mode: "hour" | "minute"): void;
  cleanup: () => void;
  destroy: () => void;
}

export interface SelectMenuOption {
  value: string;
  label: string;
  section?: string;
  color?: string;
  icon?: string;
  hint?: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectMenuHandle {
  focusSearch(): void;
  getSelected(): string | string[] | null;
  cleanup: () => void;
  destroy: () => void;
}

export interface DevandModalOpenConfig {
  preset?: ModalPresetId | string;
  variant?: ModalAnimationVariant;
  animation?: ModalAnimationVariant;
  trigger?: HTMLElement | null;
  originEl?: HTMLElement | null;
  energy?: number;
  speed?: number;
  nested?: boolean;
  size?: "mini" | "slim" | "increased";
  data?: Record<string, unknown>;
  content?: string | HTMLElement | null;
  onConfirm?: (result: unknown) => void;
}

export const THEMES: ThemeDefinition[];
export const NAV_STYLES: NavStyleDefinition[];
export const MODAL_ANIMATIONS: Array<{ id: string; name: string; stepbroUsage: string; summary: string }>;
export const MODAL_PRESETS: Array<{ id: string; name: string; defaultAnimation: string; size: string; icon: string; tag: string }>;
export const SAMPLE_SELECT_OPTIONS: SelectMenuOption[];

export function initTheme(options?: ThemeInitOptions): ThemeController;
export function getAntiFoucSnippet(options?: Pick<ThemeInitOptions, "storageKey" | "defaultTheme" | "defaultScheme">): string;

export function renderIcon(name: string, options?: { size?: number; filled?: boolean; className?: string }): string;
export function hydrateIcons(root?: ParentNode): void;

export function isReducedMotion(): boolean;
export function getMotionScale(overrideMultiplier?: number | null): number;
export function setModalSpeedOverride(mult: number | null): void;
export function getSignatureEasing(): string;
export function normalizeModalAnimation(raw: string | null | undefined): string | null;
export function ensureLiquidGooFilter(): SVGFilterElement | null;

export function runViewTransition(updateFn: () => void, opts?: ViewTransitionOptions): ViewTransition | null;
export function installInvokerCommandsFallback(rootEl?: ParentNode | null): CleanupFn;
export function initDetailsNameFallback(rootEl?: ParentNode | null): CleanupFn;
export function initScrollProgressFallback(rootEl?: ParentNode | null, opts?: { scrollerSelector?: string; barSelector?: string }): CleanupFn;
export function positionPopoverFallback(triggerEl: HTMLElement, popoverEl: HTMLElement, opts?: { align?: "start" | "end"; gap?: number }): void;

export function flowIn(container: Element, opts?: FlowInOptions): void;
export function revealFromOrigin(targetEl: HTMLElement, originEl?: HTMLElement | { x: number; y: number } | null, opts?: RevealOriginOptions): Promise<void>;
export function openNavMenu(dialogEl: HTMLDialogElement, originEl?: HTMLElement | null): void;
export function openModal(dialogEl: HTMLDialogElement, opts?: OpenModalOptions): void;
export function closeModal(dialogEl: HTMLDialogElement): Promise<void>;
export function wireAccessibleDialog(dialogEl: HTMLDialogElement | null): CleanupFn;
export function createToastHost(opts?: ToastHostOptions): ToastHost;

export function initPrettyTabs(rootEl: ParentNode | null, opts?: { onChange?: (value: string, tab: HTMLElement) => void }): CleanupFn;
export function initPrettyChoice(rootEl: ParentNode | null, opts?: { onChange?: (value: string | undefined, el: HTMLElement) => void }): CleanupFn;
export function initPrettySelect(rootEl: ParentNode | null, opts?: { onChange?: (value: string | undefined, el: HTMLElement) => void }): CleanupFn;
export function initAnchoredPickers(
  rootOrCb?: ParentNode | ((msg: string, variant?: ToastVariant) => void) | null,
  opts?: { onToast?: (msg: string, variant?: ToastVariant) => void; onDateSelect?: (date: string) => void; onTimeSelect?: (time: string) => void }
): CleanupFn;

export function setSlotText(container: HTMLElement, text: string, direction?: "up" | "down"): void;
export function setRollingNumber(container: HTMLElement, nextValue: number): void;

export function initKanbanDrag(boardEl: HTMLElement | null, cbOrOpts?: ((info: { title: string; column: string }) => void) | { onMove?: (info: { title: string; column: string }) => void }): CleanupFn;
export function initAgentLens(zoneEl: HTMLElement | null, opts?: { requireAlt?: () => boolean; onCapture?: (labels: string[]) => void }): CleanupFn;
export function initStickyDemo(canvasEl: HTMLElement | null, opts?: { initialX?: number; initialY?: number; onColorChange?: (color: string | undefined) => void; onFoldChange?: (folded: boolean) => void }): CleanupFn;

export function initFocusgroupMenuFallback(rootEl?: ParentNode | null): CleanupFn;
export function initCommandPalette(
  rootOrCommands?: ParentNode | CommandItem[] | null,
  optsOrToast?: { commands?: CommandItem[]; dialog?: HTMLDialogElement; input?: HTMLInputElement; list?: HTMLElement; openTriggers?: Iterable<HTMLElement>; shortcut?: boolean; emptyText?: string; onToast?: (msg: string, variant?: ToastVariant) => void } | ((msg: string, variant?: ToastVariant) => void)
): CleanupFn;
export function initTooltipsAndToggletips(rootEl?: ParentNode | null): CleanupFn;
export function initNewButtons(
  rootOrToast?: ParentNode | ((msg: string, variant?: ToastVariant) => void) | null,
  opts?: { onToast?: (msg: string, variant?: ToastVariant) => void; holdDuration?: number; onSplitAction?: (el: Element) => void; onSplitOption?: (label: string, el: Element) => void; onAsyncComplete?: (el: Element) => void; onHoldConfirm?: (el: Element) => void; onIconSwap?: (el: Element) => void; onFabAction?: (label: string, el: Element) => void }
): CleanupFn;
export function initSwitchesAndSliders(rootEl?: ParentNode | null, opts?: { snapPoints?: number[]; onChange?: (value: number, slider: Element) => void }): CleanupFn;
export function initSkeletonBadgesStepper(rootEl?: ParentNode | null, opts?: { initialStep?: number; onStepChange?: (index: number, pct: number) => void }): CleanupFn;
export function initSortableTable(tableOrRoot?: HTMLTableElement | ParentNode | null, opts?: { statusEl?: HTMLElement | null; onSort?: (info: { column: number; direction: "ascending" | "descending" }) => void }): CleanupFn;
export function initContextMenu(
  rootOrToast?: ParentNode | ((msg: string, variant?: ToastVariant) => void) | null,
  opts?: { zone?: HTMLElement; menu?: HTMLElement; anchor?: HTMLElement; trigger?: HTMLElement; onToast?: (msg: string, variant?: ToastVariant) => void; onSelect?: (label: string, item: Element) => void }
): CleanupFn;
export function initTiltCard(rootEl?: ParentNode | null): CleanupFn;
export function initAiStreamingDemo(rootEl?: ParentNode | null, opts?: { text?: string; wordDelayMs?: number; output?: HTMLElement; trigger?: HTMLElement }): CleanupFn;
export function initBottomSheet(sheetOrRoot?: HTMLDialogElement | ParentNode | null): CleanupFn;
export function initBannerStack(rootEl?: ParentNode | null, opts?: { stack?: HTMLElement; toggle?: HTMLElement }): CleanupFn;
export function initAccessibleForms(
  rootOrToast?: HTMLFormElement | ParentNode | ((msg: string, variant?: ToastVariant) => void) | null,
  opts?: { form?: HTMLFormElement; announcer?: HTMLElement; onToast?: (msg: string, variant?: ToastVariant) => void; onSubmit?: (data: FormData, form: HTMLFormElement) => void }
): CleanupFn;

export function mountPrettyCalendar(containerEl: HTMLElement, opts?: { value?: string; clearable?: boolean; clearLabel?: string; onSelect?: (iso: string) => void }): PrettyCalendarHandle;
export function mountPrettyTime(containerEl: HTMLElement, opts?: { value?: string; format?: "12" | "24"; clearable?: boolean; clearLabel?: string; autoCommit?: boolean; onChange?: (hhmm: string) => void; onCommit?: (hhmm: string) => void }): PrettyTimeHandle;
export function mountSelectMenu(containerEl: HTMLElement, opts?: { options?: SelectMenuOption[]; value?: string | string[]; multiple?: boolean; searchable?: boolean; searchPlaceholder?: string; emptyText?: string; sections?: Record<string, { collapsed?: boolean }>; onSelect?: (val: string | string[], opt: SelectMenuOption) => void; onDone?: (vals: string[]) => void }): SelectMenuHandle;
export function formatReadableDate(iso: string): string;
export function formatReadableTime(hhmm: string, format?: "12" | "24"): string;

export const DevandUI: {
  version: string;
  animations: typeof MODAL_ANIMATIONS;
  presets: typeof MODAL_PRESETS;
  configure(opts: { notify?: (msg: string, variant?: ToastVariant) => void; openSettings?: (trigger: HTMLElement | null, tab?: string, opts?: Record<string, unknown>) => void }): void;
  mountPrettyCalendar: typeof mountPrettyCalendar;
  mountPrettyTime: typeof mountPrettyTime;
  mountSelectMenu: typeof mountSelectMenu;
  openModal(config?: DevandModalOpenConfig): HTMLDialogElement | null;
  closeModal(dialogEl?: HTMLDialogElement): void;
  getSnippet(opts?: { preset?: string; animation?: string; energy?: number; speed?: number }): string;
};
export const DevandUI2: typeof DevandUI;

export function initAll(rootEl?: ParentNode | null, opts?: { hydrateIcons?: boolean; onToast?: (msg: string, variant?: ToastVariant) => void; tabs?: { onChange?: (value: string, tab: HTMLElement) => void }; choice?: { onChange?: (value: string | undefined, el: HTMLElement) => void }; select?: { onChange?: (value: string | undefined, el: HTMLElement) => void }; sliders?: { snapPoints?: number[]; onChange?: (value: number, slider: Element) => void } }): CleanupFn;
