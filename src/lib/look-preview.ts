"use client";

import * as React from "react";

/*
  Look preview (Theme panel): two switches to compare a proposed look against today's, without changing the site for anyone else.
  - Gradients: "off" (the earlier flat look) or "soft" (soft theme-coloured gradients on dark panels, light sections, buttons, Most chosen).
  - Hero text: "current" (the earlier header-coloured words) or "white" (white text; the header colour moves into the pill).
  Final (2026-12-17): Off + White, locked (LOOK_LOCKED). Earlier default: Soft + White. Remembered on this device; ?grad=off / ?hero=current in the URL wins on load, so a link can open
  the old look. Only a non-default pick is mirrored onto <html data-fd-grad="off" / data-fd-herotext="current">, so the default shows
  from the first paint (no flash); globals.css applies the new look unless those attributes say otherwise.
*/
/** Final choice (2026-12-17): Gradients Off, Hero text White, for everyone; links and saved picks are ignored (and cleared). */
export const LOOK_LOCKED = true;

export type GradLook = "off" | "soft";
export type HeroTextLook = "current" | "white";

type Spec<T extends string> = { key: string; param: string; attr: string; values: readonly T[]; def: T };
const GRAD: Spec<GradLook> = { key: "fordents-grad-look", param: "grad", attr: "fdGrad", values: ["off", "soft"], def: "off" };
const HERO: Spec<HeroTextLook> = { key: "fordents-herotext-look", param: "hero", attr: "fdHerotext", values: ["current", "white"], def: "white" };

function makeStore<T extends string>(s: Spec<T>) {
  const listeners = new Set<() => void>();
  let value: T | null = null;
  const is = (v: unknown): v is T => s.values.includes(v as T);
  // Always set (also for the default), matching the attributes layout.tsx puts on <html> on the server.
  const apply = (v: T) => {
    document.documentElement.dataset[s.attr] = v;
  };
  const read = (): T => {
    try {
      if (LOOK_LOCKED) {
        localStorage.removeItem(s.key);
        return s.def;
      }
      const q = new URLSearchParams(window.location.search).get(s.param);
      if (is(q)) return q;
      const v = localStorage.getItem(s.key);
      if (is(v)) return v;
    } catch {}
    return s.def;
  };
  const set = (next: T) => {
    value = next;
    try {
      if (next === s.def) localStorage.removeItem(s.key);
      else localStorage.setItem(s.key, next);
      const u = new URL(window.location.href);
      if (u.searchParams.has(s.param)) {
        u.searchParams.delete(s.param);
        window.history.replaceState(window.history.state, "", u);
      }
      apply(next);
    } catch {}
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => void listeners.delete(l);
  };
  const get = (): T => (value ??= read());
  const use = (): T => {
    const v = React.useSyncExternalStore(subscribe, get, () => s.def);
    React.useEffect(() => apply(v), [v]);
    return v;
  };
  return { set, use };
}

const grad = makeStore(GRAD);
const hero = makeStore(HERO);
export const setGradLook = grad.set;
export const useGradLook = grad.use;
export const setHeroTextLook = hero.set;
export const useHeroTextLook = hero.use;
