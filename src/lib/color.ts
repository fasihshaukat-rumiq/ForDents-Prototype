// Small colour helpers for Dev Tools: palettes from one colour, tints and shades, dark-mode mixing.

import type { Colors } from "./palettes";

type RGB = [number, number, number];

export function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: RGB) {
  return `#${[r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map((x) => x / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l * 100];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s * 100, l * 100];
}

export function hslToHex(h: number, s: number, l: number) {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const ll = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;
  const [r, g, b] = hh < 60 ? [c, x, 0] : hh < 120 ? [x, c, 0] : hh < 180 ? [0, c, x] : hh < 240 ? [0, x, c] : hh < 300 ? [x, 0, c] : [c, 0, x];
  return rgbToHex([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
}

/** Mix `a` toward `b` by `amount` (0 = a, 1 = b). */
export function mix(a: string, b: string, amount: number) {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * amount) as RGB);
}

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

/** Ten tints and shades of a colour; 500 is the colour itself. */
export function scaleOf(hex: string): { step: number; hex: string }[] {
  return STEPS.map((step) => {
    if (step === 500) return { step, hex: hex.toUpperCase() };
    if (step < 500) return { step, hex: mix(hex, "#FFFFFF", 1 - (step === 50 ? 0.06 : step / 500) * 1) };
    return { step, hex: mix(hex, "#000000", (step - 500) / 500 * 0.85) };
  });
}

export type Harmony = "balanced" | "analogous" | "complementary" | "monochrome";

/** Build the five base colours from one brand colour. */
export function paletteFrom(brand: string, harmony: Harmony): Colors {
  const [h, s] = hexToHsl(brand);
  const sat = Math.min(s, 60);
  const accentHue = harmony === "complementary" ? h + 180 : harmony === "analogous" ? h + 30 : harmony === "monochrome" ? h : h + 25;
  const glow = harmony === "monochrome" ? hslToHex(h, Math.max(sat, 55), 68) : hslToHex(accentHue, Math.max(s, 65), 62);
  const ink = hslToHex(h, Math.min(sat, 22), 8);
  return {
    brand: brand.toUpperCase(),
    glow,
    ink,
    mist: hslToHex(h, Math.min(sat, 14), 96.5),
    night: ink,
  };
}

/** Dark-mode values for the surfaces and text, derived from the night colour. */
export function darkMode(colors: Colors) {
  const night = colors.night;
  const text = mix(colors.mist, "#FFFFFF", 0.6);
  return {
    surface: night,
    ink: text,
    mist: mix(night, "#FFFFFF", 0.06),
    "ink-2": mix(text, night, 0.28),
    "ink-3": mix(text, night, 0.5),
    line: mix(night, "#FFFFFF", 0.18),
    "brand-tint": mix(night, colors.brand, 0.22),
    "night-2": mix(night, "#FFFFFF", 0.05),
    "night-line": mix(night, "#FFFFFF", 0.14),
    brand: mix(colors.brand, "#FFFFFF", 0.35),
  } as const;
}

/** Relative contrast ratio between two hex colours (WCAG). */
export function contrastRatio(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = hexToRgb(hex).map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
