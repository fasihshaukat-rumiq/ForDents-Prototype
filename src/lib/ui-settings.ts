// Component, shape, depth, icon and media settings (Dev Tools phase 3).
// Everything is opt-in: with no value set, nothing is emitted and the site looks as designed.
// Rules are plain CSS on existing classes and data attributes, so site components need no edits.

import { hexToRgb } from "./color";
import { PHASES } from "./data";

export type ShadowLayer = { y: number; blur: number; spread: number; color: string; alpha: number };
export type DepthKey = "l1" | "l2" | "l3";

export type UiSettings = {
  btn: { size?: "large" | "xl"; padX?: number; hover?: "lift" | "darken" | "glow"; icon?: "after" | "before" };
  card: { bg?: "soft" | "tint"; border?: "none" | "brand"; borderStyle?: "dashed" | "dotted" };
  input: { size?: "large"; focusWidth?: number; focusColor?: string; errorWidth?: number };
  badge: { shape?: "pill" | "soft" | "square"; sample?: "outline" | "solid" | "quiet"; sampleScale?: number };
  header: { mode?: "solid" | "clear" | "blur"; height?: number; sticky?: "off" };
  menu: { style?: "right" | "full" };
  footer: { tone?: "dark" | "page" };
  drawer: { width?: number; side?: "left"; overlay?: number };
  faq: { style?: "cards" | "minimal"; icon?: "square" };
  /** Corner size in px at 100% roundness. */
  radii: { card?: number; panel?: number; control?: number; btn?: number };
  /** Shadow layers for the three depth levels. */
  depth: Partial<Record<DepthKey, ShadowLayer[]>>;
  /** Blur strength in px for glass surfaces (header, overlays, captions). */
  glass?: number;
  icons: {
    stroke?: number;
    size?: number;
    container?: "circle" | "rounded" | "square";
    /** Lucide icon name per phase. */
    phase: Record<string, string>;
    /** Lucide icon name per journey stage. */
    stage: Record<string, string>;
  };
  media: {
    radius?: number;
    ratio?: "1/1" | "4/3" | "3/2" | "16/10" | "16/9";
    tintColor?: string;
    tintAlpha?: number;
    gray?: number;
    sepia?: number;
    contrast?: number;
    saturate?: number;
    brightness?: number;
    blur?: number;
    autoplay?: "off";
    /** https URL per media key (see lib/media.ts). */
    swaps: Record<string, string>;
  };
};

export const DEFAULT_UI: UiSettings = {
  btn: {},
  card: {},
  input: {},
  badge: {},
  header: {},
  menu: {},
  footer: {},
  drawer: {},
  faq: {},
  radii: {},
  depth: {},
  icons: { phase: {}, stage: {} },
  media: { swaps: {} },
};

export const DEPTH_LEVELS: { key: DepthKey; label: string; hint: string; start: ShadowLayer[] }[] = [
  { key: "l1", label: "Level 1 · Resting", hint: "Cards at rest", start: [{ y: 4, blur: 16, spread: 0, color: "#0B1114", alpha: 0.06 }] },
  { key: "l2", label: "Level 2 · Raised", hint: "Cards on hover", start: [{ y: 12, blur: 32, spread: 0, color: "#0B1114", alpha: 0.1 }] },
  { key: "l3", label: "Level 3 · Floating", hint: "Plan drawer and menus", start: [{ y: 24, blur: 60, spread: 0, color: "#0B1114", alpha: 0.16 }] },
];

/* ---------- Validation ---------- */

const HEX = /^#[0-9a-fA-F]{6}$/;
type Spec = readonly string[] | readonly [number, number] | "hex";
const isRange = (s: Spec): s is readonly [number, number] => Array.isArray(s) && typeof s[0] === "number";

function pickFields<T>(input: unknown, spec: Record<string, Spec>): T {
  const out: Record<string, unknown> = {};
  if (!input || typeof input !== "object") return out as T;
  const o = input as Record<string, unknown>;
  Object.entries(spec).forEach(([k, s]) => {
    const v = o[k];
    if (s === "hex") {
      if (typeof v === "string" && HEX.test(v)) out[k] = v.toUpperCase();
    } else if (isRange(s)) {
      if (typeof v === "number" && Number.isFinite(v) && v >= s[0] && v <= s[1]) out[k] = v;
    } else if (typeof v === "string" && (s as readonly string[]).includes(v)) out[k] = v;
  });
  return out as T;
}

const layerOf = (x: unknown): ShadowLayer | null => {
  if (!x || typeof x !== "object") return null;
  const l = x as Record<string, unknown>;
  const n = (v: unknown, a: number, b: number) => (typeof v === "number" && v >= a && v <= b ? v : null);
  const y = n(l.y, -80, 120);
  const blur = n(l.blur, 0, 160);
  const spread = n(l.spread, -40, 60);
  const alpha = n(l.alpha, 0, 1);
  if (y === null || blur === null || spread === null || alpha === null || typeof l.color !== "string" || !HEX.test(l.color)) return null;
  return { y, blur, spread, alpha, color: l.color.toUpperCase() };
};

export const HTTPS_URL = /^https:\/\/[^\s"'<>()\\]{4,480}$/;

export function normalizeUi(input: unknown): UiSettings {
  const ui: UiSettings = JSON.parse(JSON.stringify(DEFAULT_UI));
  if (!input || typeof input !== "object") return ui;
  const o = input as Record<string, unknown>;
  ui.btn = pickFields(o.btn, { size: ["large", "xl"], padX: [0.8, 1.6], hover: ["lift", "darken", "glow"], icon: ["after", "before"] });
  ui.card = pickFields(o.card, { bg: ["soft", "tint"], border: ["none", "brand"], borderStyle: ["dashed", "dotted"] });
  ui.input = pickFields(o.input, { size: ["large"], focusWidth: [0, 4], focusColor: "hex", errorWidth: [1, 3] });
  ui.badge = pickFields(o.badge, { shape: ["pill", "soft", "square"], sample: ["outline", "solid", "quiet"], sampleScale: [0.9, 1.5] });
  ui.header = pickFields(o.header, { mode: ["solid", "clear", "blur"], height: [48, 96], sticky: ["off"] });
  ui.menu = pickFields(o.menu, { style: ["right", "full"] });
  ui.footer = pickFields(o.footer, { tone: ["dark", "page"] });
  ui.drawer = pickFields(o.drawer, { width: [360, 640], side: ["left"], overlay: [0, 0.85] });
  ui.faq = pickFields(o.faq, { style: ["cards", "minimal"], icon: ["square"] });
  ui.radii = pickFields(o.radii, { card: [0, 60], panel: [0, 80], control: [0, 40], btn: [0, 40] });
  if (typeof o.glass === "number" && o.glass >= 0 && o.glass <= 40) ui.glass = o.glass;

  if (o.depth && typeof o.depth === "object") {
    (["l1", "l2", "l3"] as const).forEach((k) => {
      const arr = (o.depth as Record<string, unknown>)[k];
      if (!Array.isArray(arr)) return;
      const layers = arr.slice(0, 3).map(layerOf).filter((l): l is ShadowLayer => !!l);
      if (layers.length) ui.depth[k] = layers;
    });
  }

  if (o.icons && typeof o.icons === "object") {
    const i = o.icons as Record<string, unknown>;
    Object.assign(ui.icons, pickFields(i, { stroke: [0.5, 3], size: [0.8, 1.4], container: ["circle", "rounded", "square"] }));
    if (i.phase && typeof i.phase === "object") {
      PHASES.forEach((p) => {
        const v = (i.phase as Record<string, unknown>)[p];
        if (typeof v === "string" && /^[A-Za-z0-9]{2,40}$/.test(v)) ui.icons.phase[p] = v;
      });
    }
    if (i.stage && typeof i.stage === "object") {
      ["opening", "acquiring", "expanding", "service"].forEach((s) => {
        const v = (i.stage as Record<string, unknown>)[s];
        if (typeof v === "string" && /^[A-Za-z0-9]{2,40}$/.test(v)) ui.icons.stage[s] = v;
      });
    }
  }

  if (o.media && typeof o.media === "object") {
    const m = o.media as Record<string, unknown>;
    Object.assign(
      ui.media,
      pickFields(m, {
        radius: [0, 60],
        ratio: ["1/1", "4/3", "3/2", "16/10", "16/9"],
        tintColor: "hex",
        tintAlpha: [0, 0.8],
        gray: [0, 1],
        sepia: [0, 1],
        contrast: [0.6, 1.4],
        saturate: [0, 2],
        brightness: [0.6, 1.4],
        blur: [0, 6],
        autoplay: ["off"],
      }),
    );
    if (m.swaps && typeof m.swaps === "object") {
      Object.entries(m.swaps as Record<string, unknown>)
        .slice(0, 40)
        .forEach(([k, v]) => {
          if (/^[A-Za-z0-9]{2,40}$/.test(k) && typeof v === "string" && HTTPS_URL.test(v)) ui.media.swaps[k] = v;
        });
    }
  }
  return ui;
}

/* ---------- CSS variables (set on <html>) ---------- */

export const UI_VAR_NAMES = ["--fd-r-card", "--fd-r-card-sm", "--fd-r-panel", "--fd-glass"] as const;

/** Extra :root variables. Order matters: these come after the base tweak variables. */
export function uiVars(ui: UiSettings): [string, string][] {
  const v: [string, string][] = [];
  const r = ui.radii;
  if (r.card !== undefined) {
    v.push(["--fd-r-card", `${r.card}px`], ["--fd-r-card-sm", `${Math.round(r.card * 0.73)}px`]);
  }
  if (r.panel !== undefined) v.push(["--fd-r-panel", `${r.panel}px`]);
  if (r.control !== undefined) v.push(["--fd-radius-control", `${r.control}px`]);
  if (r.btn !== undefined) v.push(["--fd-radius-btn", `${r.btn}px`]);
  if (ui.depth.l1) v.push(["--fd-shadow", shadowCss(ui.depth.l1)]);
  if (ui.glass !== undefined) v.push(["--fd-glass", `${ui.glass}px`]);
  return v;
}

export function shadowCss(layers: ShadowLayer[]) {
  return layers
    .map((l) => {
      const [r, g, b] = hexToRgb(l.color);
      return `0 ${l.y}px ${l.blur}px ${l.spread}px rgb(${r} ${g} ${b} / ${l.alpha})`;
    })
    .join(", ");
}

/* ---------- CSS rules ---------- */

const SKIP = ":not([data-fd-devtools] *)";
const sel = (list: string[]) => list.map((s) => `${s}${SKIP}`).join(",");
const HEIGHT = '[class*="h-9"],[class*="h-10"],[class*="h-11"],[class*="h-12"],[class*="h-13"]';
const BUTTON = (kind: "primary" | "secondary") =>
  kind === "primary"
    ? [':is(a,button)[class*="bg-brand"]:is(' + HEIGHT + ")", ':is(a,button)[class*="bg-glow"]:is(' + HEIGHT + ")", ':is(a,button)[class*="bg-ink"]:is(' + HEIGHT + ")"]
    : [':is(a,button)[class*="border"][class*="rounded-full"]:is(' + HEIGHT + ")"];
const HEADER = ':is(header,div).sticky.top-0[class*="backdrop-blur"]';
const INPUT_LIST = [
  'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="color"]):not([type="hidden"])',
  "textarea",
  "select",
];

export function uiCss(ui: UiSettings): string {
  const css: string[] = [];
  const { btn, card, input, badge, header, footer, drawer, faq, icons, media } = ui;

  /* Buttons */
  const both = [...BUTTON("primary"), ...BUTTON("secondary")];
  if (btn.size) css.push(`${sel(both)}{height:${btn.size === "xl" ? 60 : 52}px !important}`);
  if (btn.padX && btn.padX !== 1) css.push(`${sel(both)}{padding-inline:calc(var(--spacing)*6*${btn.padX}) !important}`);
  if (btn.icon) css.push(`${sel(both.flatMap((b) => [`${b}:has(> svg + *)`, `${b}:has(> * + svg)`]))}{flex-direction:${btn.icon === "before" ? "row-reverse" : "row"}}`);
  if (btn.hover) {
    const base = sel(BUTTON("primary"));
    css.push(`${base}{transition:transform 150ms ease,filter 150ms ease,box-shadow 150ms ease}`);
    if (btn.hover === "lift") css.push(`@media (prefers-reduced-motion: no-preference){${sel(BUTTON("primary").map((b) => `${b}:hover`))}{transform:translateY(-1px)}}`);
    if (btn.hover === "darken") css.push(`${sel(BUTTON("primary").map((b) => `${b}:hover`))}{filter:brightness(0.92)}`);
    if (btn.hover === "glow") css.push(`${sel(BUTTON("primary").map((b) => `${b}:hover`))}{box-shadow:0 6px 22px color-mix(in oklab,var(--fd-brand) 38%,transparent)}`);
  }

  /* Cards */
  // Cards on dark sections (bg-night-*, translucent white) keep their own dark fill, so their white text stays readable.
  // Dev Tools also marks any other card whose text would fall below AA with data-fd-guard (see devtools/guard.tsx), and skips it.
  if (card.bg) css.push(`.fd-card:not([class*="bg-night"]):not([class*="bg-white/"]):not([data-fd-guard]){background-color:var(${card.bg === "soft" ? "--fd-mist" : "--color-brand-tint"}) !important}`);
  if (card.border === "none") css.push(`.fd-card{--tw-ring-color:transparent !important;border-color:transparent !important}`);
  if (card.border === "brand") css.push(`.fd-card{--tw-ring-color:var(--fd-brand) !important;border-color:var(--fd-brand) !important}`);
  if (card.borderStyle) css.push(`.fd-card{border-style:${card.borderStyle} !important}`);

  /* Inputs */
  if (input.size) css.push(`${sel(INPUT_LIST)}{min-height:56px !important}`);
  if (input.focusWidth !== undefined || input.focusColor) {
    const w = input.focusWidth ?? 3;
    const c = input.focusColor ?? "var(--fd-glow)";
    css.push(`${sel(INPUT_LIST.flatMap((s) => [`${s}:focus`, `${s}:focus-visible`]))}{outline:${w}px solid ${c} !important;outline-offset:1px;box-shadow:none !important}`);
  }
  if (input.errorWidth) css.push(`${sel(INPUT_LIST.map((s) => `${s}[aria-invalid="true"]`))}{border-width:${input.errorWidth}px !important}`);

  /* Badges and the Sample tag */
  const BADGES = ['span[class*="rounded-full"][class*="uppercase"]', 'span[class*="rounded-full"][class*="text-xs"]', '[title="Sample content: not confirmed yet"]'];
  if (badge.shape) css.push(`${sel(BADGES)}{border-radius:${badge.shape === "pill" ? "9999px" : badge.shape === "soft" ? "8px" : "2px"} !important}`);
  const TAG = '[title="Sample content: not confirmed yet"]';
  if (badge.sample === "outline") css.push(`${sel([TAG])}{background:transparent !important;box-shadow:inset 0 0 0 1px currentColor}`);
  if (badge.sample === "solid") css.push(`${sel([TAG])}{background:var(--fd-warning,#B45309) !important;color:#fff !important}`);
  if (badge.sample === "quiet") css.push(`${sel([TAG])}{opacity:.65}`);
  if (badge.sampleScale && badge.sampleScale !== 1) css.push(`${sel([TAG])}{font-size:calc(11px*${badge.sampleScale}) !important}`);

  /* Header */
  if (header.mode === "solid") css.push(`${sel([HEADER])}{background-color:var(--fd-surface) !important;-webkit-backdrop-filter:none !important;backdrop-filter:none !important}`);
  if (header.mode === "clear") css.push(`${sel([HEADER])}{background-color:transparent !important;border-color:transparent !important;-webkit-backdrop-filter:none !important;backdrop-filter:none !important}`);
  if (header.mode === "blur") css.push(`${sel([HEADER])}{background-color:color-mix(in oklab,var(--fd-surface) 70%,transparent) !important}`);
  if (header.height) css.push(`${sel([`${HEADER} > div`])}{height:${header.height}px !important}`);
  if (header.sticky === "off") css.push(`${sel([HEADER])}{position:relative !important}`);

  /* Footer */
  if (footer.tone === "dark")
    css.push(
      `footer${SKIP}{background-color:var(--fd-night) !important;--fd-ink:#fff;--fd-ink-2:rgb(255 255 255/.7);--fd-ink-3:rgb(255 255 255/.5);--fd-line:rgb(255 255 255/.14);--fd-mist:var(--fd-night)}`,
    );
  if (footer.tone === "page") css.push(`footer${SKIP}{background-color:var(--fd-surface) !important}`);

  /* Plan drawer, menu, overlays */
  if (drawer.width) css.push(`[data-fd-plan]{max-width:${drawer.width}px !important}`);
  if (drawer.overlay !== undefined) css.push(`[data-slot="sheet-overlay"]{background-color:rgb(0 0 0/${drawer.overlay}) !important}`);
  if (ui.menu.style === "full") css.push(`[data-fd-menu]{max-width:none !important;width:100vw !important}`);

  /* FAQ accordion (CSS only: #faq exists on every page that shows it) */
  if (faq.style === "cards")
    css.push(
      `#faq ul{border-top-width:0 !important}#faq li{border:1px solid var(--color-line) !important;border-radius:var(--radius-card);padding-inline:1.25rem;margin-bottom:.75rem}`,
    );
  if (faq.style === "minimal") css.push(`#faq ul,#faq li{border-color:transparent !important}`);
  if (faq.icon === "square") css.push(`#faq li button > span:last-child{border-radius:var(--radius-control) !important}`);

  /* Depth levels 2 and 3 (level 1 is the --fd-shadow variable) */
  if (ui.depth.l2) css.push(`.fd-card:hover{--fd-shadow:${shadowCss(ui.depth.l2)}}`);
  if (ui.depth.l3) css.push(`[data-slot="sheet-content"]{box-shadow:${shadowCss(ui.depth.l3)} !important}`);

  /* Glass */
  if (ui.glass !== undefined) {
    css.push(`${sel(['[class*="backdrop-blur"]'])}{-webkit-backdrop-filter:blur(${ui.glass}px) saturate(1.5);backdrop-filter:blur(${ui.glass}px) saturate(1.5)}`);
    if (header.mode === "solid" || header.mode === "clear") css.push(`${sel([HEADER])}{-webkit-backdrop-filter:none !important;backdrop-filter:none !important}`);
  }

  /* Icons (Lucide) */
  if (icons.stroke !== undefined) css.push(`${sel(["svg.lucide"])}{stroke-width:${icons.stroke} !important}`);
  if (icons.size && icons.size !== 1) css.push(`${sel(["svg.lucide"])}{zoom:${icons.size}}`);
  if (icons.container)
    css.push(
      `${sel(['[class*="grid"][class*="rounded"]:has(> svg.lucide:only-child)'])}{border-radius:${icons.container === "circle" ? "9999px" : icons.container === "rounded" ? "14px" : "4px"} !important}`,
    );

  /* Media (data-fd-media is set on photos, clips and placeholders in shared.tsx) */
  // The hero film keeps its own shape and corners.
  if (media.radius !== undefined) css.push(`[data-fd-media]:not([data-fd-media="hero"]){border-radius:${media.radius}px !important}`);
  if (media.ratio) css.push(`[data-fd-media]:not([data-fd-media="hero"]){aspect-ratio:${media.ratio.replace("/", " / ")} !important}`);
  const filters: string[] = [];
  if (media.gray) filters.push(`grayscale(${media.gray})`);
  if (media.sepia) filters.push(`sepia(${media.sepia})`);
  if (media.contrast !== undefined && media.contrast !== 1) filters.push(`contrast(${media.contrast})`);
  if (media.saturate !== undefined && media.saturate !== 1) filters.push(`saturate(${media.saturate})`);
  if (media.brightness !== undefined && media.brightness !== 1) filters.push(`brightness(${media.brightness})`);
  if (media.blur) filters.push(`blur(${media.blur}px)`);
  if (filters.length) css.push(`[data-fd-media] :is(img,video){filter:${filters.join(" ")}}`);
  if (media.tintColor && media.tintAlpha) {
    css.push(`[data-fd-media]::after{content:"";position:absolute;inset:0;pointer-events:none;background:color-mix(in srgb,${media.tintColor} ${Math.round(media.tintAlpha * 100)}%,transparent)}`);
  }

  return css.join("\n");
}

/** True when anything in a group is set. */
export const groupChanged = (g: unknown) =>
  !!g && typeof g === "object" && Object.values(g as Record<string, unknown>).some((v) => (v && typeof v === "object" ? Object.keys(v).length > 0 : v !== undefined));
