"use client";

import * as React from "react";

/*
  Starter Packs style: "current" (photos, badge, two buttons) or "minimal" (calm pricing-page cards).
  Set from the Theme panel (Dev Tools), remembered in localStorage like the hero darkness (lib/hero-dim.ts).
  ?packs=minimal / ?packs=current in the URL wins on load, so a link can open either one. Default: current.
  A tiny external store, so every packs component switches live, with no reload (desktop and phone together).
*/
export type PacksStyle = "current" | "minimal";
export const PACKS_STYLE_KEY = "fordents-packs-style";
export const PACKS_STYLE_DEFAULT: PacksStyle = "current";

const isStyle = (v: unknown): v is PacksStyle => v === "current" || v === "minimal";
const listeners = new Set<() => void>();
let value: PacksStyle | null = null;

/** Final choice (2026-12-17): locked to PACKS_STYLE_DEFAULT for everyone; links and saved picks are ignored (and cleared).
 *  The other style stays in the code. false = the Theme panel switch works again. */
export const PACKS_STYLE_LOCKED = true;

function read(): PacksStyle {
  try {
    if (PACKS_STYLE_LOCKED) {
      localStorage.removeItem(PACKS_STYLE_KEY);
      return PACKS_STYLE_DEFAULT;
    }
    const q = new URLSearchParams(window.location.search).get("packs");
    if (isStyle(q)) return q;
    const s = localStorage.getItem(PACKS_STYLE_KEY);
    if (isStyle(s)) return s;
  } catch {}
  return PACKS_STYLE_DEFAULT;
}

export function setPacksStyle(next: PacksStyle) {
  value = next;
  try {
    if (next === PACKS_STYLE_DEFAULT) localStorage.removeItem(PACKS_STYLE_KEY);
    else localStorage.setItem(PACKS_STYLE_KEY, next);
    // A ?packs= link must not keep overriding the choice made in the panel after a reload.
    const u = new URL(window.location.href);
    if (u.searchParams.has("packs")) {
      u.searchParams.delete("packs");
      window.history.replaceState(window.history.state, "", u);
    }
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const getSnapshot = (): PacksStyle => (value ??= read());
const getServerSnapshot = (): PacksStyle => PACKS_STYLE_DEFAULT;

export function usePacksStyle(): PacksStyle {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
