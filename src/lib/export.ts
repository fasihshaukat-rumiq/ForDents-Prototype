// Exports of the current Dev Tools settings: CSS, a Tailwind v4 @theme block, and design tokens (W3C format).
// Resolved values (derived shades, radii) are read from the live page, so call these in the browser.

import { cssVarHex } from "./a11y";
import { TYPE_TARGETS, gradientValue, themeCss } from "./theme-css";
import { DUR, EASE, DIST, STAGGER } from "./motion";
import { REVEAL_DEFAULTS } from "./interact-settings";
import { SHADOWS, TYPE_KEYS, editsToCss, fontCss, fontLabel, tweakVars, type Tweaks } from "./tweaks";
import { DEPTH_LEVELS, shadowCss, type ShadowLayer } from "./ui-settings";
import { hexToRgb, rgbToHex } from "./color";

/* ---------- Resolved values ---------- */

const COLOR_VARS: [string, string][] = [
  ["brand", "--fd-brand"],
  ["brand-hover", "--color-brand-hover"],
  ["brand-tint", "--color-brand-tint"],
  ["glow", "--fd-glow"],
  ["ink", "--fd-ink"],
  ["ink-2", "--color-ink-2"],
  ["ink-3", "--color-ink-3"],
  ["mist", "--fd-mist"],
  ["line", "--color-line"],
  ["surface", "--fd-surface"],
  ["night", "--fd-night"],
  ["night-2", "--color-night-2"],
  ["night-line", "--color-night-line"],
];

const ROLE_DEFAULTS: Record<string, string> = { success: "#047857", warning: "#B45309", error: "#B91C1C", info: "#2563EB" };

export function resolvedColors(t: Tweaks): Record<string, string> {
  const out: Record<string, string> = {};
  COLOR_VARS.forEach(([k, v]) => (out[k] = cssVarHex(v)));
  (Object.keys(ROLE_DEFAULTS) as (keyof typeof ROLE_DEFAULTS)[]).forEach((k) => (out[k] = t.roles[k as keyof Tweaks["roles"]] ?? ROLE_DEFAULTS[k]));
  return out;
}

/** A length variable as px, e.g. "--radius-card" → "22px". */
function lengthPx(name: string): string {
  const p = document.createElement("span");
  p.style.cssText = `position:absolute;visibility:hidden;width:var(${name})`;
  document.body.appendChild(p);
  const w = parseFloat(getComputedStyle(p).width);
  p.remove();
  return Number.isFinite(w) ? `${Math.round(w * 100) / 100}px` : "0px";
}

export function resolvedRadii() {
  return {
    "card-sm": lengthPx("--radius-card-sm"),
    card: lengthPx("--radius-card"),
    panel: lengthPx("--radius-panel"),
    control: lengthPx("--radius-control"),
    btn: lengthPx("--radius-btn"),
  };
}

function shadowLevels(t: Tweaks): Record<"rest" | "raised" | "floating", string> {
  const css = (k: "l1" | "l2" | "l3", fallback: string) => (t.ui.depth[k] ? shadowCss(t.ui.depth[k]!) : fallback);
  const l1 = css("l1", SHADOWS[t.shadow].css);
  return { rest: l1, raised: css("l2", SHADOWS.elevated.css), floating: css("l3", SHADOWS.floating.css) };
}

/* ---------- CSS ---------- */

export function exportCss(t: Tweaks): string {
  const vars = tweakVars(t).map(([k, v]) => `  ${k}: ${v};`);
  const flags: string[] = [];
  if (t.headingWeight !== "auto") flags.push("data-fd-weight");
  if (t.headingTracking !== "auto") flags.push("data-fd-tracking");
  if (t.btnUpper) flags.push("data-fd-btn-upper");
  if (t.btnWeight !== "auto") flags.push("data-fd-btn-weight");
  if (t.eyebrow === "plain") flags.push('data-fd-eyebrow="plain"');
  if (t.placeholder !== "dots") flags.push(`data-fd-ph="${t.placeholder}"`);
  if (t.mode === "dark") flags.push('data-fd-mode="dark"');
  let css = `/* For Dents design settings. Paste into globals.css. */\n:root {\n${vars.join("\n")}\n}`;
  if (flags.length) css += `\n\n/* Add these attributes to <html> in layout.tsx: ${flags.join(" ")} */`;
  if (t.customFonts.length) css += `\n\n/* Google Fonts used: ${t.customFonts.join(", ")}. Load them with next/font/google. */`;
  const extra = themeCss(t);
  if (extra) css += `\n\n/* ---- Type, links, status colours, components, shape, media, motion ---- */\n${extra}`;
  const edits = editsToCss(t.edits);
  if (edits) css += `\n\n/* ---- Element edits ---- */\n${edits}`;
  return css;
}

/* ---------- Tailwind v4 theme ---------- */

export function exportTailwind(t: Tweaks): string {
  const c = resolvedColors(t);
  const r = resolvedRadii();
  const s = shadowLevels(t);
  const lines: string[] = [];
  Object.entries(c).forEach(([k, v]) => lines.push(`  --color-${k}: ${v};`));
  lines.push("");
  lines.push(`  --font-heading: ${fontCss(t.headingFont)};`);
  lines.push(`  --font-body: ${fontCss(t.bodyFont)};`);
  lines.push("");
  Object.entries(r).forEach(([k, v]) => lines.push(`  --radius-${k}: ${v};`));
  lines.push("");
  lines.push(`  --shadow-card: ${s.rest};`);
  lines.push(`  --shadow-raised: ${s.raised};`);
  lines.push(`  --shadow-floating: ${s.floating};`);
  lines.push("");
  lines.push(`  --spacing-section: calc(7rem * ${t.density});`);
  lines.push(`  --container-page: ${t.container}px;`);
  const ease = t.interact.reveal.ease ?? REVEAL_DEFAULTS.ease;
  lines.push(`  --ease-reveal: cubic-bezier(${ease.join(", ")});`);
  lines.push(`  --default-transition-duration: ${Math.round(DUR.ui * 1000)}ms;`);
  return `/* Tailwind v4 theme for For Dents. Paste into your main CSS file. */\n@import "tailwindcss";\n\n@theme {\n${lines.join("\n")}\n}\n`;
}

/* ---------- Design tokens (W3C Design Tokens format) ---------- */

type Tok = { $type: string; $value: unknown; $description?: string };
const tok = (type: string, value: unknown, description?: string): Tok => ({ $type: type, $value: value, ...(description ? { $description: description } : {}) });

/** "0 4px 16px 0px rgb(11 17 20 / 0.06), …" → token layers, or null if it can't be read. */
function parseShadow(css: string): unknown[] | null {
  const parts = css.split(/,(?![^(]*\))/).map((p) => p.trim());
  const out: unknown[] = [];
  for (const p of parts) {
    if (p === "0 0 #0000") {
      out.push({ offsetX: "0px", offsetY: "0px", blur: "0px", spread: "0px", color: "#00000000" });
      continue;
    }
    const m = p.match(/^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+(-?[\d.]+)px)?\s+rgb\((\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\)$/);
    if (!m) return null;
    const hex = rgbToHex([+m[5], +m[6], +m[7]]);
    out.push({ offsetX: `${m[1]}px`, offsetY: `${m[2]}px`, blur: `${m[3]}px`, spread: `${m[4] ?? 0}px`, color: `${hex}${Math.round(+m[8] * 255).toString(16).padStart(2, "0").toUpperCase()}` });
  }
  return out.length ? out : null;
}

const layersToTokens = (layers: ShadowLayer[]) =>
  layers.map((l) => {
    const [r, g, b] = hexToRgb(l.color);
    return { offsetX: "0px", offsetY: `${l.y}px`, blur: `${l.blur}px`, spread: `${l.spread}px`, color: `${rgbToHex([r, g, b])}${Math.round(l.alpha * 255).toString(16).padStart(2, "0").toUpperCase()}` };
  });

export function exportTokens(t: Tweaks): string {
  const colors: Record<string, Tok> = {};
  Object.entries(resolvedColors(t)).forEach(([k, v]) => (colors[k] = tok("color", v)));

  const radii: Record<string, Tok> = {};
  Object.entries(resolvedRadii()).forEach(([k, v]) => (radii[k] = tok("dimension", v)));

  const shadows: Record<string, Tok> = {};
  const lv = shadowLevels(t);
  (["rest", "raised", "floating"] as const).forEach((k, i) => {
    const key = (["l1", "l2", "l3"] as const)[i];
    const layers = t.ui.depth[key] ? layersToTokens(t.ui.depth[key]!) : parseShadow(lv[k]);
    shadows[k] = layers ? tok("shadow", layers, DEPTH_LEVELS[i].hint) : tok("string", lv[k], DEPTH_LEVELS[i].hint);
  });

  const typography: Record<string, Tok> = {};
  TYPE_KEYS.forEach((k) => {
    const s = t.type[k];
    typography[k] = tok("typography", {
      fontFamily: k.startsWith("h") && /^h[1-4]$/.test(k) ? fontLabel(t.headingFont) : fontLabel(t.bodyFont),
      sizeScale: s?.scale ?? 1,
      sizeScalePhone: s?.scaleM ?? 1,
      ...(s?.weight !== undefined ? { fontWeight: s.weight } : {}),
      ...(s?.leading !== undefined ? { lineHeight: s.leading } : {}),
      ...(s?.tracking !== undefined ? { letterSpacing: `${s.tracking}em` } : {}),
      ...(s?.measure !== undefined ? { maxLineLength: `${s.measure}ch` } : {}),
    }, TYPE_TARGETS[k].note);
  });

  const ease = t.interact.reveal.ease ?? REVEAL_DEFAULTS.ease;
  const tokens = {
    $description: "For Dents design tokens, exported from Dev Tools.",
    color: colors,
    gradient: { brand: tok("gradient", gradientValue(t)) },
    font: {
      heading: tok("fontFamily", fontLabel(t.headingFont)),
      body: tok("fontFamily", fontLabel(t.bodyFont)),
      scale: { heading: tok("number", t.headingScale), body: tok("number", t.bodyScale), leading: tok("number", t.leading) },
    },
    typography,
    radius: radii,
    shadow: shadows,
    border: { width: tok("dimension", `${t.borderWidth}px`) },
    glass: { blur: tok("dimension", `${t.ui.glass ?? 24}px`) },
    space: { density: tok("number", t.density), scale: tok("number", t.space), container: tok("dimension", `${t.container}px`) },
    icon: { strokeWidth: tok("number", t.ui.icons.stroke ?? 1.75), sizeScale: tok("number", t.ui.icons.size ?? 1) },
    motion: {
      enabled: tok("boolean", t.motion),
      speed: tok("number", t.motionSpeed),
      duration: {
        reveal: tok("duration", `${Math.round((t.interact.reveal.duration ?? DUR.reveal) * 1000)}ms`),
        ui: tok("duration", `${Math.round(DUR.ui * 1000)}ms`),
        fast: tok("duration", `${Math.round(DUR.fast * 1000)}ms`),
        drawer: tok("duration", `${Math.round(DUR.drawer * 1000)}ms`),
      },
      easing: { reveal: tok("cubicBezier", ease), ui: tok("cubicBezier", [...EASE.ui]), inOut: tok("cubicBezier", [...EASE.inOut]) },
      distance: { reveal: tok("dimension", `${t.interact.reveal.distance ?? DIST.reveal}px`) },
      stagger: tok("duration", `${Math.round(STAGGER.reveal * (t.interact.reveal.stagger ?? 1) * 1000)}ms`),
      revealStyle: tok("string", t.interact.reveal.style ?? "rise"),
    },
    mode: tok("string", t.mode),
  };
  return JSON.stringify(tokens, null, 2) + "\n";
}
