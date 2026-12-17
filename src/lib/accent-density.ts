"use client";

import * as React from "react";
import { ACCENT_DENSITY_KEY, ACCENT_TONE_DEFAULT, ACCENT_TONE_MAX, ACCENT_TONE_MIN } from "./site-mode";

/*
  Accent tone (Theme panel slider): -60 (lighter) to +60 (darker), 0 = the palette accent. Remembered on this device.
  Painted by tweaks-provider (paint) and, before React loads, by the inline script in layout.tsx, so there is no flash.
*/
const listeners = new Set<() => void>();
let value: number | null = null;
const tidy = (n: number) => Math.min(ACCENT_TONE_MAX, Math.max(ACCENT_TONE_MIN, Math.round(n)));

export function readAccentDensity(): number {
  try {
    const v = parseFloat(localStorage.getItem(ACCENT_DENSITY_KEY) ?? "");
    if (Number.isFinite(v)) return tidy(v);
  } catch {}
  return ACCENT_TONE_DEFAULT;
}

export function setAccentDensity(next: number) {
  value = tidy(next);
  try {
    if (value === ACCENT_TONE_DEFAULT) localStorage.removeItem(ACCENT_DENSITY_KEY);
    else localStorage.setItem(ACCENT_DENSITY_KEY, String(value));
    localStorage.removeItem("fordents-accent-density"); // earlier Light/Medium/Bold
    localStorage.removeItem("fordents-accent-strength"); // earlier 40-100% slider
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useAccentDensity(): number {
  return React.useSyncExternalStore(subscribe, () => (value ??= readAccentDensity()), () => ACCENT_TONE_DEFAULT);
}
