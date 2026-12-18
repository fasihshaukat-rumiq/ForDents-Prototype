"use client";

import * as React from "react";
import { ACCENT_DENSITY_KEY, ACCENT_TONE_LOCKED, ACCENT_TONE_MAX, ACCENT_TONE_MIN, accentToneStart, type ThemeKey } from "./site-mode";

/*
  Accent tone (Theme panel slider): -60 (lighter) to +60 (darker) per palette, remembered on this device as
  { [theme]: tone }. A palette with no saved tone starts at its ACCENT_TONE_START (e.g. Aqua & clay 25% lighter).
  Painted by tweaks-provider (paint) and, before React loads, by the inline script in layout.tsx, so there is no flash.
*/
type Tones = Partial<Record<ThemeKey, number>>;
const listeners = new Set<() => void>();
let value: Tones | null = null;
const tidy = (n: number) => Math.min(ACCENT_TONE_MAX, Math.max(ACCENT_TONE_MIN, Math.round(n)));

function readAll(): Tones {
  try {
    const raw = JSON.parse(localStorage.getItem(ACCENT_DENSITY_KEY) ?? "{}");
    if (raw && typeof raw === "object") return raw as Tones;
  } catch {}
  return {};
}

/** The tone for one palette: its saved value, else its starting tone. */
export function readAccentDensity(theme: ThemeKey): number {
  if (ACCENT_TONE_LOCKED) return accentToneStart(theme);
  const v = readAll()[theme];
  return typeof v === "number" && Number.isFinite(v) ? tidy(v) : accentToneStart(theme);
}

export function setAccentDensity(theme: ThemeKey, next: number) {
  const all = readAll();
  const t = tidy(next);
  if (t === accentToneStart(theme)) delete all[theme];
  else all[theme] = t;
  value = all;
  try {
    localStorage.setItem(ACCENT_DENSITY_KEY, JSON.stringify(all));
    // Earlier single-setting keys.
    localStorage.removeItem("fordents-accent-tone");
    localStorage.removeItem("fordents-accent-density");
    localStorage.removeItem("fordents-accent-strength");
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** All saved tones (changes when any palette's slider moves). */
export function useAccentDensity(): Tones {
  return React.useSyncExternalStore(subscribe, () => (value ??= readAll()), () => EMPTY);
}
const EMPTY: Tones = {};
