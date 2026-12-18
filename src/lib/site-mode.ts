// One switch for the boss review. "single" shows /home only, locked to one set of choices.
// "full" restores everything (variants /a-/d, /heroes, every Dev Tools control). Nothing is deleted in either mode;
// single mode only HIDES things, and every hide checks IS_SINGLE.

import { ALL_PALETTES, type Colors } from "./palettes";
import type { Tweaks } from "./tweaks";

export type SiteMode = "single" | "full";
export const SITE_MODE: SiteMode = "single";
export const IS_SINGLE = SITE_MODE === "single";

/** The route that stays when the others redirect. */
export const SINGLE_HOME = "/home";

/** Sections hidden in single mode (the components and their data stay in the code). */
export const SINGLE_HIDDEN_SECTIONS: readonly string[] = IS_SINGLE ? ["how-we-earn"] : [];

/** Sections that exist only in single mode (full mode keeps today's page). */
export const SINGLE_ONLY_SECTIONS: readonly string[] = ["planning-band"];

/* ---------- ?theme=rose|aqua|sky ---------- */

export const THEMES = [
  { key: "mix", name: "For Dents mix", palette: "Aqua clinic" },
  { key: "rose", name: "Rose gold", palette: "Rose gold" },
  { key: "aqua", name: "Aqua clinic", palette: "Aqua clinic" },
  { key: "aquagold", name: "Aqua & gold", palette: "Aqua & gold" },
  { key: "aquacoral", name: "Aqua & coral", palette: "Aqua & coral" },
  { key: "aquamint", name: "Aqua & mint", palette: "Aqua & mint" },
  { key: "aquaperi", name: "Aqua & periwinkle", palette: "Aqua & periwinkle" },
  { key: "aquarose", name: "Aqua & rose", palette: "Aqua & rose" },
  { key: "aqualime", name: "Aqua & lime", palette: "Aqua & lime" },
  { key: "aquatangerine", name: "Aqua & tangerine", palette: "Aqua & tangerine" },
  { key: "aquasun", name: "Aqua & sunflower", palette: "Aqua & sunflower" },
  { key: "aquaorchid", name: "Aqua & orchid", palette: "Aqua & orchid" },
  { key: "aquasand", name: "Aqua & sand", palette: "Aqua & sand" },
  { key: "aquaclay", name: "Aqua & clay", palette: "Aqua & clay" },
  { key: "sky", name: "Sky dental", palette: "Sky dental" },
  { key: "navy", name: "Navy & gold", palette: "Navy & gold" },
  { key: "coastal", name: "Coastal calm", palette: "Coastal calm" },
  { key: "coastalgold", name: "Coastal gold", palette: "Coastal gold" },
  { key: "navyteal", name: "Navy & teal", palette: "Navy & teal" },
] as const;
export type ThemeKey = (typeof THEMES)[number]["key"];
/** The default is Aqua clinic. ("mix" below is unused: Aqua clinic as the base, with section-scoped Sky (information) and Rose (warmth) tones (see globals.css, data-fd-tone); not offered in the picker and not accepted from ?theme= or a saved pick.) */
/** Final (2026-12-18): Navy & gold for everyone. */
export const DEFAULT_THEME: ThemeKey = "navy";
export const THEME_STORAGE_KEY = "fordents-theme-v2";

/** Themes the boss can pick. Rose gold and (since 2026-12-17) Sky dental are hidden, kept in code; a saved or linked hidden theme falls back to the default.
 *  Sky back: add "sky" here. */
// 2026-12-17: Coastal calm, Coastal gold and Navy & teal hidden too (kept in code; add the key back to offer one again).
// Aqua & coral hidden 2026-12-17 (kept in code). The four colour-theory Aqua variants (mint, periwinkle, rose, lime) added.
// Mint, periwinkle, rose, tangerine and orchid hidden (kept in code). Sand and clay: muted earth tones from colour research.
// Muhammad (2026-12-17) likes three: Aqua clinic, Aqua & clay, Navy & gold. The others are hidden (kept in code).
// Final decision (2026-12-18): Navy & gold only, gold 25% lighter. Aqua clinic and Aqua & clay hidden too (kept in code).
export const OFFERED_THEMES: readonly ThemeKey[] = ["navy"];

export function parseTheme(v: unknown): ThemeKey | null {
  return OFFERED_THEMES.includes(v as ThemeKey) ? (v as ThemeKey) : null;
}

/** Mid-tone "deep brand colour" for every dark surface (cards, finance panel, Journey, Highlights, final CTA, footer, dark buttons). `ink` (body text) stays dark.
 *  White on each: Aqua 6.4, Rose 6.5, Sky 6.1, Navy 9.8, Coastal 5.7, Navy & teal 9.4 : 1 (5.6+ on a white/10 tile). Text on these is white; glow is for icons and fills only. */
const NIGHT: Record<ThemeKey, string> = { mix: "#306673", aqua: "#306673", aquagold: "#306673", aquacoral: "#306673", aquamint: "#306673", aquaperi: "#306673", aquarose: "#306673", aqualime: "#306673", aquatangerine: "#306673", aquasun: "#306673", aquaorchid: "#306673", aquasand: "#306673", aquaclay: "#306673", rose: "#7F515A", sky: "#386591", navy: "#2A4569", coastal: "#4F6B72", coastalgold: "#4F6B72", navyteal: "#34485F" };
/** The hero keeps its earlier deep scrim colour (the hero is not part of the lighter-dark change). */
const SCRIM: Record<ThemeKey, string> = { mix: "#173F4A", aqua: "#173F4A", aquagold: "#173F4A", aquacoral: "#173F4A", aquamint: "#173F4A", aquaperi: "#173F4A", aquarose: "#173F4A", aqualime: "#173F4A", aquatangerine: "#173F4A", aquasun: "#173F4A", aquaorchid: "#173F4A", aquasand: "#173F4A", aquaclay: "#173F4A", rose: "#3B2329", sky: "#1B3552", navy: "#2A4569", coastal: "#22343A", coastalgold: "#22343A", navyteal: "#1F2E42" };
export const themeScrim = (key: ThemeKey) => SCRIM[key];

/** Extra palette colours beyond the five base ones, for themes built from a longer palette.
 *  surface = cards and white sections; soft = a second soft accent (the far background blob). */
export type ThemeExtras = { surface?: string; soft?: string };
const THEME_EXTRAS: Partial<Record<ThemeKey, ThemeExtras>> = {
  coastal: { surface: "#F5F7F2", soft: "#C2D1CA" },
  coastalgold: { surface: "#F5F7F2", soft: "#C2D1CA" },
  navyteal: { surface: "#F7F7F5" },
};
export const themeExtras = (key: ThemeKey): ThemeExtras => THEME_EXTRAS[key] ?? {};
/** CSS custom properties for a theme's extras (set on <html>; unset = the defaults in globals.css). */
export const extraVars = (key: ThemeKey): Record<string, string> => {
  const e = themeExtras(key);
  return { ...(e.surface ? { surface: e.surface } : {}), ...(e.soft ? { soft: e.soft } : {}) };
};

/*
  Accent tone (Theme panel slider, for every palette in the picker): 0 = the palette accent, in the middle of the bar.
  Negative = lighter (mixed with white, to -60). Positive = darker (mixed with black, to +60). Past each theme's safe
  point (ACCENT_DARK_SAFE) the accent drops under 3:1 on the teal panels; the panel shows a "low contrast" note there.
*/
export const ACCENT_TONE_MIN = -60;
export const ACCENT_TONE_MAX = 60;
export const ACCENT_TONE_DEFAULT = 0;
/** Per-palette settings, saved as { [theme]: tone } (one setting per palette). */
export const ACCENT_DENSITY_KEY = "fordents-accent-tones";
/** Starting tone per palette (Muhammad, 2026-12-17): Aqua & clay and Navy & gold 25% lighter; the rest original. */
export const ACCENT_TONE_START: Partial<Record<ThemeKey, number>> = { aquaclay: -25, navy: -25 };
export const accentToneStart = (key: ThemeKey) => ACCENT_TONE_START[key] ?? ACCENT_TONE_DEFAULT;
/** Final (2026-12-18): the accent is fixed at each palette's starting tone (Navy & gold: 25% lighter); saved slider values are ignored. */
export const ACCENT_TONE_LOCKED = true;
/** % darker each accent can go and still read on the teal panels (3:1+). Beyond it the slider still works, with a warning. */
export const ACCENT_DARK_SAFE: Partial<Record<ThemeKey, number>> = { aqua: 15, aquagold: 15, navy: 25, aqualime: 15, aquasun: 15, aquasand: 10, aquaclay: 5, aquatangerine: 0, aquaorchid: 0 };
export const ACCENT_DENSITY_THEMES = Object.keys(ACCENT_DARK_SAFE) as ThemeKey[];
export const accentDarkSafe = (key: ThemeKey) => ACCENT_DARK_SAFE[key] ?? 0;
export const clampTone = (key: ThemeKey, n: number) => Math.min(ACCENT_TONE_MAX, Math.max(ACCENT_TONE_MIN, Math.round(n)));
export function accentFor(key: ThemeKey, tone: number) {
  const glow = themeColors(key).glow;
  const t = clampTone(key, tone);
  return t < 0 ? mix(glow, "#FFFFFF", 1 + t / 100) : mix(glow, "#000000", 1 - t / 100);
}
/** Themes that take the accent tone, for the inline script in layout.tsx. */
export const ACCENT_DENSITY_JSON = JSON.stringify({ themes: ACCENT_DENSITY_THEMES, key: ACCENT_DENSITY_KEY, min: ACCENT_TONE_MIN, max: ACCENT_TONE_MAX, start: ACCENT_TONE_START, locked: ACCENT_TONE_LOCKED });

export function themeColors(key: ThemeKey): Colors {
  const name = THEMES.find((t) => t.key === key)!.palette;
  return { ...ALL_PALETTES.find((p) => p.name === name)!.theme, night: NIGHT[key] };
}

/** Colors only, for the inline script that paints the theme before React loads (no flash of the old colours). */
export const THEME_COLORS_JSON = JSON.stringify(Object.fromEntries(THEMES.filter((t) => OFFERED_THEMES.includes(t.key)).map((t) => [t.key, { ...themeColors(t.key), scrim: SCRIM[t.key], ...extraVars(t.key) }])));

/** Mix two #RRGGBB colours: `amount` of `a`, the rest of `b`. */
function mix(a: string, b: string, amount: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const out = [0, 1, 2].map((i) => Math.round(ch(a, i) * amount + ch(b, i) * (1 - amount)));
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/**
  What the page shows for a set of saved tweaks.
  - single mode: choices locked (Equipment-brand sections, Full video hero, Compact spacing, Normal text), the hero option
    and any saved layout/spacing/text-size choice ignored, colours from the theme (null = keep the tweaks' own colours,
    used by "Hold to see original").
  - full mode: untouched, except an explicit ?theme= which swaps the five base colours for that visit.
*/
export function applySiteMode(t: Tweaks, theme: ThemeKey | null): Tweaks {
  const colors = theme ? themeColors(theme) : t.colors;
  if (!IS_SINGLE) return theme ? { ...t, colors } : t;
  const { heroOption: _heroOption, ...layout } = t.layout;
  void _heroOption;
  return {
    ...t,
    colors,
    // AA token: the automatic muted-text shade (55% ink) reads 4.0-4.3:1 on white and mist. 66% clears 4.5:1 in all three themes.
    shades: { ...t.shades, "ink-3": t.shades["ink-3"] ?? mix(colors.ink, "#FFFFFF", 0.66) },
    layout: { ...layout, sectionStyle: "brand", hero: "video" },
    density: 0.8,
    bodyScale: 1,
    headingScale: 1,
  };
}
