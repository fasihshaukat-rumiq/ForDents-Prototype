"use client";

import * as React from "react";

/*
  Header style: "current" (the full-width dark bar) or "glass" (a dark, glossy, floating card inset from the edges, with the
  logo left, the menu truly centred and "Book a call" as a pill with an arrow circle on the right).
  Final (2026-12-17): Glass, locked (HEADER_STYLE_LOCKED). Unlocked, it is set from the Theme panel and remembered in localStorage,
  and ?header=glass / ?header=current in the URL wins on load.
  Mirrored onto <html data-fd-header="glass"> so globals.css can let the hero sit under the floating card.
*/
export type HeaderStyle = "current" | "glass";
export const HEADER_STYLE_KEY = "fordents-header-style";
export const HEADER_STYLE_DEFAULT: HeaderStyle = "glass";
/** Final choice (2026-12-17): Glass for everyone; links and saved picks are ignored (and cleared). The Current header stays in the code. */
export const HEADER_STYLE_LOCKED = true;

const isStyle = (v: unknown): v is HeaderStyle => v === "current" || v === "glass";
const listeners = new Set<() => void>();
let value: HeaderStyle | null = null;

function read(): HeaderStyle {
  try {
    if (HEADER_STYLE_LOCKED) {
      localStorage.removeItem(HEADER_STYLE_KEY);
      return HEADER_STYLE_DEFAULT;
    }
    const q = new URLSearchParams(window.location.search).get("header");
    if (isStyle(q)) return q;
    const s = localStorage.getItem(HEADER_STYLE_KEY);
    if (isStyle(s)) return s;
  } catch {}
  return HEADER_STYLE_DEFAULT;
}

function apply(v: HeaderStyle) {
  // Always set (also for the default): the glass styles in globals.css key off data-fd-header="glass". layout.tsx sets it on the server too.
  document.documentElement.dataset.fdHeader = v;
}

export function setHeaderStyle(next: HeaderStyle) {
  value = next;
  try {
    if (next === HEADER_STYLE_DEFAULT) localStorage.removeItem(HEADER_STYLE_KEY);
    else localStorage.setItem(HEADER_STYLE_KEY, next);
    const u = new URL(window.location.href);
    if (u.searchParams.has("header")) {
      u.searchParams.delete("header");
      window.history.replaceState(window.history.state, "", u);
    }
    apply(next);
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const getSnapshot = (): HeaderStyle => (value ??= read());
const getServerSnapshot = (): HeaderStyle => HEADER_STYLE_DEFAULT;

export function useHeaderStyle(): HeaderStyle {
  const v = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  React.useEffect(() => apply(v), [v]);
  return v;
}
