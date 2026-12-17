"use client";

import * as React from "react";

/*
  Financing style: "current" (the full calculator), "compact" (one short card) or "premium" (Minimal-pack look with animated result).
  Set from the Theme panel (Dev Tools), remembered in localStorage like the hero darkness (lib/hero-dim.ts).
  ?finance=premium / ?finance=compact / ?finance=current in the URL wins on load, so a link can open either one. Default: current.
  A tiny external store, so every financing component switches live, with no reload (desktop and phone together).
*/
export type FinanceStyle = "current" | "compact" | "premium";
export const FINANCE_STYLE_KEY = "fordents-finance-style";
export const FINANCE_STYLE_DEFAULT: FinanceStyle = "current";

const isStyle = (v: unknown): v is FinanceStyle => v === "current" || v === "compact" || v === "premium";
const listeners = new Set<() => void>();
let value: FinanceStyle | null = null;

/** Final choice (2026-12-17): locked to FINANCE_STYLE_DEFAULT for everyone; links and saved picks are ignored (and cleared).
 *  The other style stays in the code. false = the Theme panel switch works again. */
export const FINANCE_STYLE_LOCKED = true;

function read(): FinanceStyle {
  try {
    if (FINANCE_STYLE_LOCKED) {
      localStorage.removeItem(FINANCE_STYLE_KEY);
      return FINANCE_STYLE_DEFAULT;
    }
    const q = new URLSearchParams(window.location.search).get("finance");
    if (isStyle(q)) return q;
    const s = localStorage.getItem(FINANCE_STYLE_KEY);
    if (isStyle(s)) return s;
  } catch {}
  return FINANCE_STYLE_DEFAULT;
}

export function setFinanceStyle(next: FinanceStyle) {
  value = next;
  try {
    if (next === FINANCE_STYLE_DEFAULT) localStorage.removeItem(FINANCE_STYLE_KEY);
    else localStorage.setItem(FINANCE_STYLE_KEY, next);
    // A ?finance= link must not keep overriding the choice made in the panel after a reload.
    const u = new URL(window.location.href);
    if (u.searchParams.has("finance")) {
      u.searchParams.delete("finance");
      window.history.replaceState(window.history.state, "", u);
    }
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const getSnapshot = (): FinanceStyle => (value ??= read());
const getServerSnapshot = (): FinanceStyle => FINANCE_STYLE_DEFAULT;

export function useFinanceStyle(): FinanceStyle {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
