"use client";

import * as React from "react";

/*
  Journey V5 options (?journey=5): three switches the team flips on localhost to compare layouts before one is picked.
  Built like lib/finance-style.ts: a tiny external store, remembered in localStorage, every copy switches live with no reload.
  Only the "Journey options" panel (journey-variants/v5-options.tsx, localhost only) writes to it; the public site never shows it.
*/
export type JourneyLayout = "tabs" | "swap";
export type JourneyEquipment = "service" | "plan";
export type JourneySteps = "open" | "lines";
export type JourneyOptions = { layout: JourneyLayout; equipment: JourneyEquipment; steps: JourneySteps };

export const JOURNEY_OPTIONS_KEY = "fordents-journey-options";
export const JOURNEY_OPTIONS_DEFAULT: JourneyOptions = { layout: "tabs", equipment: "service", steps: "open" };

/** Final choice (2026-12-18): V5 is fixed to tabs + Equipment planned like the others + tap-to-open steps, for everyone.
 *  Saved picks are ignored (and cleared) and the panel hides the three switches. The other paths stay in the code.
 *  false = the "Journey options" switches work again. */
export const JOURNEY_OPTIONS_LOCKED = true;
export const JOURNEY_OPTIONS_CHOSEN: JourneyOptions = { layout: "tabs", equipment: "plan", steps: "open" };

const listeners = new Set<() => void>();
let value: JourneyOptions | null = null;

function read(): JourneyOptions {
  try {
    if (JOURNEY_OPTIONS_LOCKED) {
      localStorage.removeItem(JOURNEY_OPTIONS_KEY);
      return JOURNEY_OPTIONS_CHOSEN;
    }
    const raw = JSON.parse(localStorage.getItem(JOURNEY_OPTIONS_KEY) ?? "null") as Partial<JourneyOptions> | null;
    if (raw && typeof raw === "object") {
      return {
        layout: raw.layout === "swap" ? "swap" : "tabs",
        equipment: raw.equipment === "plan" ? "plan" : "service",
        steps: raw.steps === "lines" ? "lines" : "open",
      };
    }
  } catch {}
  return JOURNEY_OPTIONS_DEFAULT;
}

export function setJourneyOptions(patch: Partial<JourneyOptions>) {
  if (JOURNEY_OPTIONS_LOCKED) return;
  value = { ...(value ?? read()), ...patch };
  try {
    localStorage.setItem(JOURNEY_OPTIONS_KEY, JSON.stringify(value));
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const getSnapshot = (): JourneyOptions => (value ??= read());
const getServerSnapshot = (): JourneyOptions => (JOURNEY_OPTIONS_LOCKED ? JOURNEY_OPTIONS_CHOSEN : JOURNEY_OPTIONS_DEFAULT);

export function useJourneyOptions(): JourneyOptions {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** True only on a local dev host (localhost / 127.0.0.1), never on Vercel. False on the server and the first client render. */
export function useIsLocalHost(): boolean {
  return React.useSyncExternalStore(
    () => () => {},
    () => ["localhost", "127.0.0.1", "[::1]", "::1"].includes(window.location.hostname),
    () => false,
  );
}

/*
  Timeline animation on the V5 desktop timeline, compared on localhost from the "Journey options" panel. Not covered by the
  lock above. A = draw-through (the original), B = fill to the selected step, C = a moving marker, D = step-by-step light-up.
*/
export type JourneyTimeline = "A" | "B" | "C" | "D";
export const JOURNEY_TIMELINE_KEY = "fordents-journey-timeline";
export const JOURNEY_TIMELINE_DEFAULT: JourneyTimeline = "A";

const isTimeline = (v: unknown): v is JourneyTimeline => v === "A" || v === "B" || v === "C" || v === "D";
const timelineListeners = new Set<() => void>();
let timelineValue: JourneyTimeline | null = null;

function readTimeline(): JourneyTimeline {
  try {
    const s = localStorage.getItem(JOURNEY_TIMELINE_KEY);
    if (isTimeline(s)) return s;
  } catch {}
  return JOURNEY_TIMELINE_DEFAULT;
}

export function setJourneyTimeline(next: JourneyTimeline) {
  timelineValue = next;
  try {
    if (next === JOURNEY_TIMELINE_DEFAULT) localStorage.removeItem(JOURNEY_TIMELINE_KEY);
    else localStorage.setItem(JOURNEY_TIMELINE_KEY, next);
  } catch {}
  timelineListeners.forEach((l) => l());
}

export function useJourneyTimeline(): JourneyTimeline {
  return React.useSyncExternalStore(
    (l) => {
      timelineListeners.add(l);
      return () => void timelineListeners.delete(l);
    },
    () => (timelineValue ??= readTimeline()),
    () => JOURNEY_TIMELINE_DEFAULT,
  );
}

/*
  Timeline STYLE on the V5 desktop timeline (replaces the A–D animations above in the panel, 2026-12-18): three clearly
  different looks that also carry the auto-play countdown. Fill = thick gold bar, Jump = a marker hopping on an arc,
  Spotlight = the current step lit, the rest dimmed.
*/
export type JourneyTimelineStyle = "fill" | "jump" | "spot";
export const JOURNEY_TL_STYLE_KEY = "fordents-journey-tlstyle";
export const JOURNEY_TL_STYLE_DEFAULT: JourneyTimelineStyle = "fill";

const isTlStyle = (v: unknown): v is JourneyTimelineStyle => v === "fill" || v === "jump" || v === "spot";
const tlStyleListeners = new Set<() => void>();
let tlStyleValue: JourneyTimelineStyle | null = null;

function readTlStyle(): JourneyTimelineStyle {
  try {
    const s = localStorage.getItem(JOURNEY_TL_STYLE_KEY);
    if (isTlStyle(s)) return s;
  } catch {}
  return JOURNEY_TL_STYLE_DEFAULT;
}

export function setJourneyTimelineStyle(next: JourneyTimelineStyle) {
  tlStyleValue = next;
  try {
    if (next === JOURNEY_TL_STYLE_DEFAULT) localStorage.removeItem(JOURNEY_TL_STYLE_KEY);
    else localStorage.setItem(JOURNEY_TL_STYLE_KEY, next);
  } catch {}
  tlStyleListeners.forEach((l) => l());
}

export function useJourneyTimelineStyle(): JourneyTimelineStyle {
  return React.useSyncExternalStore(
    (l) => {
      tlStyleListeners.add(l);
      return () => void tlStyleListeners.delete(l);
    },
    () => (tlStyleValue ??= readTlStyle()),
    () => JOURNEY_TL_STYLE_DEFAULT,
  );
}
