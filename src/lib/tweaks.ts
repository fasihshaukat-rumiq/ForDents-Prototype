// Design tweaks for the Dev Tools panel.
// Each setting maps to a --fd-* CSS variable (see globals.css) or a data-attribute on <html>.
// Element edits (made with the inspector) are plain CSS rules saved alongside.

import type { Colors } from "./palettes";
import { DEFAULT_CONTENT, normalizeContent, type Content } from "./content";
import { darkMode } from "./color";
import { DEFAULT_INTERACT, normalizeInteract, type InteractSettings } from "./interact-settings";
import { DEFAULT_LAYOUT, normalizeLayout, type LayoutChoices } from "./layout-settings";
import { DEFAULT_UI, UI_VAR_NAMES, normalizeUi, uiVars, type UiSettings } from "./ui-settings";

export const FONTS = {
  geist: { label: "Geist", css: "var(--font-geist)", kind: "Sans" },
  system: {
    label: "System (SF Pro on Apple)",
    css: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', system-ui, sans-serif",
    kind: "Sans",
  },
  inter: { label: "Inter", css: "var(--font-inter)", kind: "Sans" },
  manrope: { label: "Manrope", css: "var(--font-manrope)", kind: "Sans" },
  dmsans: { label: "DM Sans", css: "var(--font-dmsans)", kind: "Sans" },
  jakarta: { label: "Plus Jakarta Sans", css: "var(--font-jakarta)", kind: "Sans" },
  outfit: { label: "Outfit", css: "var(--font-outfit)", kind: "Sans" },
  fraunces: { label: "Fraunces", css: "var(--font-fraunces)", kind: "Serif" },
  playfair: { label: "Playfair Display", css: "var(--font-playfair)", kind: "Serif" },
  newsreader: { label: "Newsreader (italic)", css: "var(--font-newsreader)", kind: "Serif" },
} as const;
export type BuiltinFont = keyof typeof FONTS;
/** A built-in font, or "g:Name" for a Google Font loaded from Dev Tools. */
export type FontKey = BuiltinFont | `g:${string}`;

export const GFONT_NAME = /^[A-Za-z0-9][A-Za-z0-9 ]{1,39}$/;

export function fontCss(key: FontKey) {
  return key.startsWith("g:") ? `"${key.slice(2)}", system-ui, sans-serif` : FONTS[key as BuiltinFont].css;
}
export function fontLabel(key: FontKey) {
  return key.startsWith("g:") ? key.slice(2) : FONTS[key as BuiltinFont].label;
}

/* ---------- Brand, roles, gradient, type styles ---------- */

export type Brand = {
  name: string;
  /** Short mark inside the logo tile, e.g. "FD". */
  mark: string;
  logo: "text" | "image";
  /** data: URL of an uploaded logo (kept small). */
  logoData?: string;
  logoHeight: number;
  favicon: "default" | "mark" | "image";
  faviconData?: string;
};
export const DEFAULT_BRAND: Brand = { name: "For Dents", mark: "FD", logo: "text", logoHeight: 32, favicon: "default" };

export const ROLES = [
  { key: "success", label: "Success", hint: "Confirmations", fallback: "#047857" },
  { key: "warning", label: "Warning", hint: "Sample tag, cautions", fallback: "#B45309" },
  { key: "error", label: "Error", hint: "Form errors", fallback: "#B91C1C" },
  { key: "info", label: "Info", hint: "Notes and tips", fallback: "#2563EB" },
] as const;
export type RoleKey = (typeof ROLES)[number]["key"];

export type Gradient = { from?: string; to?: string; angle?: number };

export const TYPE_KEYS = ["h1", "h2", "h3", "h4", "body", "small", "caption", "label", "number"] as const;
export type TypeKey = (typeof TYPE_KEYS)[number];
export type TypeStyle = {
  /** Size multiplier on desktop (1 = as designed). */
  scale?: number;
  /** Size multiplier on phones. */
  scaleM?: number;
  weight?: number;
  leading?: number;
  /** Letter spacing in em. */
  tracking?: number;
  /** Maximum line length in characters. */
  measure?: number;
  tabular?: boolean;
};
export type LinkStyle = { underline: "auto" | "never" | "hover" | "always"; hover: "auto" | "underline" | "dim" };
export const DEFAULT_LINK: LinkStyle = { underline: "auto", hover: "auto" };

export const SHADOWS = {
  none: { label: "None", css: "0 0 #0000" },
  subtle: { label: "Subtle", css: "0 1px 2px rgb(11 17 20 / 0.06), 0 1px 1px rgb(11 17 20 / 0.04)" },
  soft: { label: "Soft", css: "0 4px 16px rgb(11 17 20 / 0.06), 0 1px 3px rgb(11 17 20 / 0.05)" },
  elevated: { label: "Elevated", css: "0 12px 32px rgb(11 17 20 / 0.10), 0 2px 6px rgb(11 17 20 / 0.06)" },
  floating: { label: "Floating", css: "0 24px 60px rgb(11 17 20 / 0.16), 0 4px 12px rgb(11 17 20 / 0.08)" },
} as const;
export type ShadowKey = keyof typeof SHADOWS;

/** Shades normally mixed from the five base colors. Not set = automatic. */
export const SHADES = [
  { key: "ink-2", label: "Secondary text", hint: "Paragraphs, descriptions" },
  { key: "ink-3", label: "Muted text", hint: "Captions, placeholders" },
  { key: "line", label: "Borders", hint: "Overrides border darkness" },
  { key: "brand-hover", label: "Brand hover", hint: "Button hover color" },
  { key: "brand-tint", label: "Brand tint", hint: "Light brand backgrounds" },
  { key: "night-2", label: "Dark card", hint: "Cards on dark sections" },
  { key: "night-line", label: "Dark borders", hint: "Borders on dark sections" },
] as const;
export type ShadeKey = (typeof SHADES)[number]["key"];

export type Shape = "auto" | "pill" | "rounded" | "square";
export type Weight = "auto" | "400" | "500" | "600" | "700";
export type Tracking = "auto" | "tight" | "normal" | "loose";
export type Placeholder = "dots" | "plain" | "lines" | "grid";

export type Edit = {
  id: string;
  selector: string;
  /** Pathname the edit applies on, or "*" for every page. */
  route: string;
  label: string;
  styles: Record<string, string>;
  text?: string;
};

export type Tweaks = {
  colors: Colors;
  surface: string;
  shades: Partial<Record<ShadeKey, string>>;
  lineStrength: number;
  radius: number;
  shape: Shape;
  borderWidth: number;
  shadow: ShadowKey;
  lift: number;
  btnUpper: boolean;
  btnWeight: Weight;
  headingFont: FontKey;
  bodyFont: FontKey;
  headingWeight: Weight;
  headingTracking: Tracking;
  headingScale: number;
  bodyScale: number;
  leading: number;
  mediumWeight: number;
  semiboldWeight: number;
  eyebrow: "upper" | "plain";
  density: number;
  space: number;
  container: number;
  placeholder: Placeholder;
  motion: boolean;
  motionSpeed: number;
  grid: boolean;
  outlines: boolean;
  breakpoint: boolean;
  edits: Edit[];
  /** Editable Sample values (prices, finance, phone, response times). */
  content: Content;
  /** Presenting: hides every Sample tag. Off by default. */
  presenting: boolean;
  brand: Brand;
  mode: "light" | "dark";
  roles: Partial<Record<RoleKey, string>>;
  gradient: Gradient;
  type: Partial<Record<TypeKey, TypeStyle>>;
  link: LinkStyle;
  /** Google Fonts loaded from Dev Tools (names). */
  customFonts: string[];
  /** Components, shape and depth, icons and media. */
  ui: UiSettings;
  /** Focus, pressed and disabled states, reveals, journey tour, effects, reduced-motion preview. */
  interact: InteractSettings;
  /** Desktop layout choice per /home section (hero, packs, FAQ, journey card). */
  layout: LayoutChoices;
  /** Per page (pathname): section order and hidden ids. */
  sections: Record<string, { order?: string[]; hidden?: string[] }>;
};

export const DEFAULT_TWEAKS: Tweaks = {
  colors: { brand: "#0F5E63", glow: "#2DD4BF", ink: "#0B1114", mist: "#F5F6F7", night: "#0B1114" },
  surface: "#FFFFFF",
  shades: {},
  lineStrength: 18,
  radius: 1,
  shape: "auto",
  borderWidth: 1,
  shadow: "none",
  lift: 0,
  btnUpper: false,
  btnWeight: "auto",
  headingFont: "geist",
  bodyFont: "geist",
  headingWeight: "auto",
  headingTracking: "auto",
  headingScale: 1,
  bodyScale: 1,
  leading: 1.625,
  mediumWeight: 500,
  semiboldWeight: 600,
  eyebrow: "upper",
  density: 1,
  space: 1,
  container: 1200,
  placeholder: "dots",
  motion: true,
  motionSpeed: 1,
  grid: false,
  outlines: false,
  breakpoint: false,
  edits: [],
  content: DEFAULT_CONTENT,
  presenting: false,
  brand: DEFAULT_BRAND,
  mode: "light",
  roles: {},
  gradient: {},
  type: {},
  link: DEFAULT_LINK,
  customFonts: [],
  ui: DEFAULT_UI,
  interact: DEFAULT_INTERACT,
  layout: DEFAULT_LAYOUT,
  sections: {},
};

const TRACKING = { tight: "-0.04em", normal: "-0.015em", loose: "0em" } as const;

/** Settings that applying a "Look" keeps: debug switches and element edits. */
export const KEEP_ON_LOOK = ["grid", "outlines", "breakpoint", "edits", "content", "presenting", "sections", "brand", "customFonts", "ui", "interact", "layout"] as const;

// Whole-look presets: change several settings at once.
export const LOOKS: { name: string; desc: string; tweaks: Partial<Tweaks> }[] = [
  { name: "For Dents default", desc: "Approved teal, flat cards", tweaks: {} },
  {
    name: "Apple minimal",
    desc: "Soft corners, no borders, subtle depth",
    tweaks: { radius: 1.25, shape: "pill", borderWidth: 0, shadow: "subtle", lift: 2, headingTracking: "tight", density: 1.1 },
  },
  {
    name: "Warm clinic",
    desc: "Sage, serif headings, rounded and soft",
    tweaks: {
      colors: { brand: "#4D6B57", glow: "#B5D3B8", ink: "#141A16", mist: "#F5F7F4", night: "#141A16" },
      surface: "#FFFEFB",
      radius: 1.5, shape: "rounded", shadow: "soft", lift: 3, headingFont: "fraunces", headingWeight: "500",
      headingTracking: "normal", bodyFont: "dmsans",
    },
  },
  {
    name: "Bold modern",
    desc: "Sharp corners, thick borders, heavy type",
    tweaks: {
      colors: { brand: "#1D4ED8", glow: "#A3E635", ink: "#0F172A", mist: "#F5F8FC", night: "#0F172A" },
      radius: 0.4, shape: "square", borderWidth: 2, lineStrength: 30, shadow: "none", headingFont: "manrope",
      headingWeight: "700", headingTracking: "tight", density: 0.9, btnUpper: true, headingScale: 1.08,
    },
  },
  {
    name: "Luxury editorial",
    desc: "Black & gold, serif, wide and airy",
    tweaks: {
      colors: { brand: "#1A1A1A", glow: "#D4AF37", ink: "#111111", mist: "#F6F5F2", night: "#0A0A0A" },
      surface: "#FCFBF8",
      radius: 0.25, shape: "square", shadow: "none", headingFont: "playfair", headingWeight: "500",
      headingTracking: "normal", bodyFont: "inter", density: 1.2, container: 1320, btnUpper: true, placeholder: "lines",
    },
  },
  {
    name: "Friendly family",
    desc: "Coral, very round, floating cards",
    tweaks: {
      colors: { brand: "#C2410C", glow: "#FDBA74", ink: "#1C1310", mist: "#FFF7F2", night: "#1C1310" },
      radius: 1.75, shape: "pill", borderWidth: 0, shadow: "elevated", lift: 4, headingFont: "jakarta",
      bodyFont: "jakarta", headingWeight: "700", bodyScale: 1.04,
    },
  },
  {
    name: "Compact & dense",
    desc: "Smaller type and spacing, more on screen",
    tweaks: { space: 0.85, density: 0.75, headingScale: 0.88, bodyScale: 0.95, radius: 0.7, container: 1320 },
  },
];

function btnRadius(t: Tweaks) {
  return t.shape === "pill" || t.shape === "auto" ? "9999px" : t.shape === "rounded" ? `calc(12px * ${t.radius})` : `calc(4px * ${t.radius})`;
}
function controlRadius(t: Tweaks) {
  return t.shape === "pill" ? "9999px" : t.shape === "square" ? `calc(4px * ${t.radius})` : `calc(12px * ${t.radius})`;
}

/** All CSS variables a set of tweaks produces (shades only when set). */
export function tweakVars(t: Tweaks): [string, string][] {
  const dm = t.mode === "dark" ? darkMode(t.colors) : null;
  const v: [string, string][] = [
    ...(Object.keys(t.colors) as (keyof Colors)[]).map((k) => {
      const dark = dm && (k === "brand" || k === "ink" || k === "mist") ? dm[k] : null;
      return [`--fd-${k}`, dark ?? t.colors[k]] as [string, string];
    }),
    ["--fd-surface", dm ? dm.surface : t.surface],
    ["--fd-line-strength", `${t.lineStrength}%`],
    ["--fd-radius", String(t.radius)],
    ["--fd-radius-btn", btnRadius(t)],
    ["--fd-radius-control", controlRadius(t)],
    ["--fd-border-w", `${t.borderWidth}px`],
    ["--fd-shadow", SHADOWS[t.shadow].css],
    ["--fd-lift", `${t.lift}px`],
    ["--fd-btn-weight", t.btnWeight === "auto" ? "600" : t.btnWeight],
    ["--fd-font-body", fontCss(t.bodyFont)],
    ["--fd-font-heading", fontCss(t.headingFont)],
    ...(t.bodyFont !== DEFAULT_TWEAKS.bodyFont ? ([["--fd-app-font", fontCss(t.bodyFont)]] as [string, string][]) : []),
    ...(t.headingFont !== DEFAULT_TWEAKS.headingFont ? ([["--fd-app-heading", fontCss(t.headingFont)]] as [string, string][]) : []),
    ["--fd-heading-weight", t.headingWeight === "auto" ? "600" : t.headingWeight],
    ["--fd-heading-tracking", t.headingTracking === "auto" ? "-0.03em" : TRACKING[t.headingTracking]],
    ["--fd-heading-scale", String(t.headingScale)],
    ["--fd-body-scale", String(t.bodyScale)],
    ["--fd-leading", String(t.leading)],
    ["--fd-w-medium", String(t.mediumWeight)],
    ["--fd-w-semibold", String(t.semiboldWeight)],
    ["--fd-density", String(t.density)],
    ["--fd-space", String(t.space)],
    ["--fd-container", `${t.container}px`],
  ];
  SHADES.forEach(({ key }) => {
    const c = t.shades[key] ?? (dm && key in dm ? (dm as Record<string, string>)[key] : undefined);
    if (c) v.push([`--fd-${key}`, c]);
  });
  ROLES.forEach(({ key }) => {
    const c = t.roles[key];
    if (c) v.push([`--fd-${key}`, c]);
  });
  v.push(...uiVars(t.ui));
  return v;
}

export function applyTweaks(t: Tweaks) {
  const root = document.documentElement;
  const flag = (k: string, on: boolean, v = "") => (on ? root.setAttribute(k, v) : root.removeAttribute(k));

  SHADES.forEach(({ key }) => root.style.removeProperty(`--fd-${key}`));
  ROLES.forEach(({ key }) => root.style.removeProperty(`--fd-${key}`));
  UI_VAR_NAMES.forEach((n) => root.style.removeProperty(n));
  root.style.removeProperty("--fd-app-font");
  root.style.removeProperty("--fd-app-heading");
  root.style.colorScheme = t.mode === "dark" ? "dark" : "";
  flag("data-fd-mode", t.mode === "dark", "dark");
  tweakVars(t).forEach(([k, v]) => root.style.setProperty(k, v));

  flag("data-fd-weight", t.headingWeight !== "auto");
  flag("data-fd-tracking", t.headingTracking !== "auto");
  flag("data-fd-btn-upper", t.btnUpper);
  flag("data-fd-btn-weight", t.btnWeight !== "auto");
  flag("data-fd-eyebrow", t.eyebrow === "plain", "plain");
  flag("data-fd-ph", t.placeholder !== "dots", t.placeholder);
  flag("data-fd-motion", !t.motion, "off");
  flag("data-fd-reduced", !!t.interact.reducedPreview);
  flag("data-fd-outlines", t.outlines);
}

/** CSS for element edits. With a route, only the edits that apply there (and no comments). */
export function editsToCss(edits: Edit[], route?: string) {
  return edits
    .filter((e) => route === undefined || e.route === "*" || e.route === route)
    .filter((e) => Object.keys(e.styles).length)
    .map((e) => {
      const body = Object.entries(e.styles)
        .map(([p, v]) => `  ${p}: ${v} !important;`)
        .join("\n");
      const note = route === undefined ? `/* ${e.label} · ${e.route === "*" ? "all pages" : e.route} */\n` : "";
      return `${note}${e.selector} {\n${body}\n}`;
    })
    .join("\n\n");
}

// CSS a developer can paste into globals.css to make the current look permanent.
export function tweaksToCss(t: Tweaks) {
  const vars = tweakVars(t).map(([k, v]) => `  ${k}: ${v};`);
  const flags: string[] = [];
  if (t.headingWeight !== "auto") flags.push("data-fd-weight");
  if (t.headingTracking !== "auto") flags.push("data-fd-tracking");
  if (t.btnUpper) flags.push("data-fd-btn-upper");
  if (t.btnWeight !== "auto") flags.push("data-fd-btn-weight");
  if (t.eyebrow === "plain") flags.push('data-fd-eyebrow="plain"');
  if (t.placeholder !== "dots") flags.push(`data-fd-ph="${t.placeholder}"`);
  let css = `:root {\n${vars.join("\n")}\n}`;
  if (flags.length) css += `\n\n/* Add these attributes to <html> in layout.tsx: ${flags.join(" ")} */`;
  const edits = editsToCss(t.edits);
  if (edits) css += `\n\n/* ---- Element edits ---- */\n${edits}`;
  return css;
}

// Merge saved or imported JSON onto the defaults, ignoring anything unknown.
export function normalizeTweaks(input: unknown): Tweaks {
  const t: Tweaks = { ...DEFAULT_TWEAKS, shades: {}, edits: [], content: normalizeContent(null), sections: {}, roles: {}, gradient: {}, type: {}, customFonts: [], brand: DEFAULT_BRAND, link: DEFAULT_LINK, ui: DEFAULT_UI, interact: DEFAULT_INTERACT, layout: DEFAULT_LAYOUT };
  if (!input || typeof input !== "object") return t;
  const o = input as Record<string, unknown>;
  const w = t as unknown as Record<string, unknown>;
  const isHex = (x: unknown): x is string => typeof x === "string" && /^#[0-9a-fA-F]{6}$/.test(x);

  if (o.colors && typeof o.colors === "object") {
    const c = o.colors as Record<string, unknown>;
    t.colors = { ...t.colors };
    (Object.keys(t.colors) as (keyof Colors)[]).forEach((k) => {
      const v = c[k];
      if (isHex(v)) t.colors[k] = v.toUpperCase();
    });
  }
  if (isHex(o.surface)) t.surface = o.surface.toUpperCase();
  if (o.shades && typeof o.shades === "object") {
    const s = o.shades as Record<string, unknown>;
    SHADES.forEach(({ key }) => {
      const v = s[key];
      if (isHex(v)) t.shades[key] = v.toUpperCase();
    });
  }
  const num = (k: keyof Tweaks, min: number, max: number) => {
    if (typeof o[k] === "number" && (o[k] as number) >= min && (o[k] as number) <= max) w[k] = o[k];
  };
  const pick = (k: keyof Tweaks, allowed: readonly string[]) => {
    if (typeof o[k] === "string" && allowed.includes(o[k] as string)) w[k] = o[k];
  };
  const bool = (k: keyof Tweaks) => {
    if (typeof o[k] === "boolean") w[k] = o[k];
  };
  num("lineStrength", 0, 60);
  num("radius", 0, 2.5);
  num("borderWidth", 0, 4);
  num("lift", 0, 12);
  num("density", 0.5, 1.6);
  num("space", 0.6, 1.4);
  num("container", 960, 1600);
  num("headingScale", 0.6, 1.5);
  num("bodyScale", 0.8, 1.3);
  num("leading", 1.2, 2.1);
  num("mediumWeight", 300, 800);
  num("semiboldWeight", 300, 900);
  num("motionSpeed", 0.25, 3);
  pick("shape", ["auto", "pill", "rounded", "square"]);
  pick("shadow", Object.keys(SHADOWS));
  if (Array.isArray(o.customFonts)) {
    t.customFonts = o.customFonts.filter((n): n is string => typeof n === "string" && GFONT_NAME.test(n)).slice(0, 6);
  }
  const fontKeys = [...Object.keys(FONTS), ...t.customFonts.map((n) => `g:${n}`)];
  pick("headingFont", fontKeys);
  pick("bodyFont", fontKeys);
  pick("headingWeight", ["auto", "400", "500", "600", "700"]);
  pick("btnWeight", ["auto", "400", "500", "600", "700"]);
  pick("headingTracking", ["auto", "tight", "normal", "loose"]);
  pick("eyebrow", ["upper", "plain"]);
  pick("placeholder", ["dots", "plain", "lines", "grid"]);
  bool("btnUpper");
  bool("motion");
  bool("grid");
  bool("outlines");
  bool("breakpoint");
  bool("presenting");
  t.ui = normalizeUi(o.ui);
  t.interact = normalizeInteract(o.interact);
  t.layout = normalizeLayout(o.layout);
  pick("mode", ["light", "dark"]);
  const dataUrl = (x: unknown, max: number) =>
    typeof x === "string" && x.length <= max && /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(x) ? x : undefined;
  if (o.brand && typeof o.brand === "object") {
    const b = o.brand as Record<string, unknown>;
    const nb: Brand = { ...DEFAULT_BRAND };
    if (typeof b.name === "string" && b.name.trim() && b.name.length <= 40) nb.name = b.name;
    if (typeof b.mark === "string" && b.mark.length <= 3) nb.mark = b.mark;
    if (b.logo === "text" || b.logo === "image") nb.logo = b.logo;
    if (typeof b.logoHeight === "number" && b.logoHeight >= 16 && b.logoHeight <= 72) nb.logoHeight = b.logoHeight;
    if (b.favicon === "default" || b.favicon === "mark" || b.favicon === "image") nb.favicon = b.favicon;
    const ld = dataUrl(b.logoData, 140_000);
    const fd = dataUrl(b.faviconData, 70_000);
    if (ld) nb.logoData = ld;
    if (fd) nb.faviconData = fd;
    if (nb.logo === "image" && !nb.logoData) nb.logo = "text";
    if (nb.favicon === "image" && !nb.faviconData) nb.favicon = "default";
    t.brand = nb;
  }
  if (o.roles && typeof o.roles === "object") {
    ROLES.forEach(({ key }) => {
      const x = (o.roles as Record<string, unknown>)[key];
      if (isHex(x)) t.roles[key] = x.toUpperCase();
    });
  }
  if (o.gradient && typeof o.gradient === "object") {
    const g = o.gradient as Record<string, unknown>;
    if (isHex(g.from)) t.gradient.from = g.from.toUpperCase();
    if (isHex(g.to)) t.gradient.to = g.to.toUpperCase();
    if (typeof g.angle === "number" && g.angle >= 0 && g.angle <= 360) t.gradient.angle = Math.round(g.angle);
  }
  if (o.link && typeof o.link === "object") {
    const l = o.link as Record<string, unknown>;
    const u = ["auto", "never", "hover", "always"];
    const h = ["auto", "underline", "dim"];
    t.link = {
      underline: typeof l.underline === "string" && u.includes(l.underline) ? (l.underline as LinkStyle["underline"]) : "auto",
      hover: typeof l.hover === "string" && h.includes(l.hover) ? (l.hover as LinkStyle["hover"]) : "auto",
    };
  }
  if (o.type && typeof o.type === "object") {
    TYPE_KEYS.forEach((k) => {
      const s = (o.type as Record<string, unknown>)[k];
      if (!s || typeof s !== "object") return;
      const x = s as Record<string, unknown>;
      const rng = (v: unknown, min: number, max: number) => (typeof v === "number" && v >= min && v <= max ? v : undefined);
      const st: TypeStyle = {};
      const scale = rng(x.scale, 0.5, 2);
      const scaleM = rng(x.scaleM, 0.5, 2);
      const weight = rng(x.weight, 100, 900);
      const leading = rng(x.leading, 0.9, 2.4);
      const tracking = rng(x.tracking, -0.1, 0.2);
      const measure = rng(x.measure, 20, 120);
      if (scale !== undefined) st.scale = scale;
      if (scaleM !== undefined) st.scaleM = scaleM;
      if (weight !== undefined) st.weight = Math.round(weight / 100) * 100;
      if (leading !== undefined) st.leading = leading;
      if (tracking !== undefined) st.tracking = tracking;
      if (measure !== undefined) st.measure = Math.round(measure);
      if (typeof x.tabular === "boolean") st.tabular = x.tabular;
      if (Object.keys(st).length) t.type[k] = st;
    });
  }
  t.content = normalizeContent(o.content);
  if (o.sections && typeof o.sections === "object") {
    const ids = (x: unknown) => (Array.isArray(x) ? x.filter((i): i is string => typeof i === "string" && /^[a-z0-9-]{1,40}$/.test(i)).slice(0, 40) : undefined);
    Object.entries(o.sections as Record<string, unknown>).forEach(([route, v]) => {
      if (!/^\/[a-z0-9/-]{0,30}$/.test(route) || !v || typeof v !== "object") return;
      const order = ids((v as Record<string, unknown>).order);
      const hidden = ids((v as Record<string, unknown>).hidden);
      if (order || hidden) t.sections[route] = { ...(order ? { order } : {}), ...(hidden ? { hidden } : {}) };
    });
  }

  if (Array.isArray(o.edits)) {
    t.edits = o.edits
      .filter((e): e is Record<string, unknown> => !!e && typeof e === "object")
      .filter((e) => typeof e.selector === "string" && typeof e.route === "string" && !!e.styles && typeof e.styles === "object")
      .map((e) => ({
        id: typeof e.id === "string" ? e.id : Math.random().toString(36).slice(2),
        selector: e.selector as string,
        route: e.route as string,
        label: typeof e.label === "string" ? e.label : (e.selector as string),
        styles: Object.fromEntries(
          Object.entries(e.styles as Record<string, unknown>).filter(
            ([k, v]) => /^[a-z-]+$/.test(k) && typeof v === "string" && !/[{};<]/.test(v),
          ),
        ) as Record<string, string>,
        ...(typeof e.text === "string" ? { text: e.text } : {}),
      }));
  }
  return t;
}
