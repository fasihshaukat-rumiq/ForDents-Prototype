"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import { DUR, EASE } from "@/lib/motion";
import { DEFAULT_BRAND, DEFAULT_TWEAKS, applyTweaks, normalizeTweaks, type Tweaks } from "@/lib/tweaks";
import { DEFAULT_CONTENT, resolveFinance, resolvePacks, resolveResponse, resolveRoutes } from "@/lib/content";
import { SHARE_PARAM, decodeShare } from "@/lib/share";
import { applyHead } from "@/lib/theme-css";
import { setIconChoice } from "@/lib/icon-set";
import { DEFAULT_UI } from "@/lib/ui-settings";
import { DEFAULT_LAYOUT } from "@/lib/layout-settings";
import { DEFAULT_INTERACT, type FxKey } from "@/lib/interact-settings";
import { DEFAULT_THEME, IS_SINGLE, THEME_STORAGE_KEY, ACCENT_DENSITY_THEMES, accentFor, applySiteMode, extraVars, parseTheme, themeScrim, type ThemeKey } from "@/lib/site-mode";
import { readAccentDensity, useAccentDensity } from "@/lib/accent-density";

type Ctx = {
  /** What the site shows right now: the saved settings, or the defaults while "Hold to see original" is pressed. */
  tweaks: Tweaks;
  /** The saved settings (what Dev Tools edits), whatever the site is showing. */
  saved: Tweaks;
  /** True while the original look is shown temporarily. Nothing is saved or changed. */
  original: boolean;
  setOriginal: (v: boolean) => void;
  /** The colour theme (?theme=rose|aqua|sky). null = the tweaks' own colours (full mode without ?theme=). */
  theme: ThemeKey | null;
  setTheme: (k: ThemeKey) => void;
  setTweaks: (next: Tweaks) => void;
  patch: (p: Partial<Tweaks>) => void;
  reset: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

const TweaksContext = React.createContext<Ctx | null>(null);
const STORAGE_KEY = "fordents-devtools-v1";
const OLD_THEME_KEY = "fordents-theme-v1"; // colors saved by the earlier Theme panel
const HISTORY_LIMIT = 50;
/** Changes closer together than this (e.g. a slider drag) count as one undo step. */
const COALESCE_MS = 700;

export function TweaksProvider({ children }: { children: React.ReactNode }) {
  const [tweaks, setState] = React.useState<Tweaks>(DEFAULT_TWEAKS);
  const current = React.useRef<Tweaks>(DEFAULT_TWEAKS);
  const past = React.useRef<Tweaks[]>([]);
  const future = React.useRef<Tweaks[]>([]);
  const lastPush = React.useRef(0);
  const [counts, setCounts] = React.useState({ undo: 0, redo: 0 });
  const [original, setOriginal] = React.useState(false);
  const [theme, setThemeState] = React.useState<ThemeKey | null>(IS_SINGLE ? DEFAULT_THEME : null);
  const themeRef = React.useRef<ThemeKey | null>(IS_SINGLE ? DEFAULT_THEME : null);
  const mounted = React.useRef(false);

  /** Put the page into the state it should show: saved tweaks through the site mode, or the original while held. */
  const paint = React.useCallback((raw: Tweaks, th: ThemeKey | null, orig: boolean) => {
    const shown = orig ? applySiteMode(DEFAULT_TWEAKS, null) : applySiteMode(raw, th);
    applyTweaks(shown);
    applyHead(shown);
    setIconChoice(shown.ui.icons);
    // Single-site mode: the hero scrim keeps its deep colour while the other dark surfaces use the lighter night.
    if (IS_SINGLE && th && !orig) document.documentElement.style.setProperty("--fd-scrim", themeScrim(th));
    else document.documentElement.style.removeProperty("--fd-scrim");
    // Longer palettes: extra colours (card white, second soft accent). applyTweaks above has just reset --fd-surface.
    const ex = IS_SINGLE && th && !orig ? extraVars(th) : {};
    document.documentElement.style.removeProperty("--fd-soft");
    for (const [k, v] of Object.entries(ex)) document.documentElement.style.setProperty(`--fd-${k}`, v);
    // Accent tone (lighter to darker) for the Aqua accent themes; applyTweaks above has just set the palette accent.
    if (IS_SINGLE && th && !orig && ACCENT_DENSITY_THEMES.includes(th)) {
      document.documentElement.style.setProperty("--fd-glow", accentFor(th, readAccentDensity(th)));
    }
    // "For Dents mix": Aqua base plus section tones (Sky, Rose). Only while that theme is showing.
    document.documentElement.toggleAttribute("data-fd-mix", IS_SINGLE && th === "mix" && !orig);
  }, []);
  const bump = React.useCallback(() => setCounts({ undo: past.current.length, redo: future.current.length }), []);

  const commit = React.useCallback((next: Tweaks) => {
    current.current = next;
    setState(next);
    paint(next, themeRef.current, false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, [paint]);

  // Restore after hydration: a share link wins over what is saved in this browser.
  React.useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const shared = decodeShare(url.searchParams.get(SHARE_PARAM));
      if (url.searchParams.has(SHARE_PARAM)) {
        url.searchParams.delete(SHARE_PARAM);
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      const old = localStorage.getItem(OLD_THEME_KEY);
      const next =
        shared ??
        (saved ? normalizeTweaks(JSON.parse(saved)) : old ? normalizeTweaks({ colors: JSON.parse(old) }) : null);
      // Theme: ?theme= for this visit, else (single mode) the last pick on this browser, else the default.
      let stored: ThemeKey | null = null;
      try {
        stored = parseTheme(localStorage.getItem(THEME_STORAGE_KEY));
      } catch {}
      const th = parseTheme(url.searchParams.get("theme")) ?? (IS_SINGLE ? (stored ?? DEFAULT_THEME) : null);
      themeRef.current = th;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore after hydration
      setThemeState(th);
      if (next) commit(next);
      else if (th) paint(current.current, th, false);
    } catch {}
  }, [commit, paint]);

  // Accent strength (Theme panel): repaint when it changes.
  const density = useAccentDensity();
  // "Hold to see original": show the defaults without touching saved settings, history or storage.
  React.useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    paint(current.current, theme, original);
  }, [original, theme, density, paint]);

  const setTheme = React.useCallback((k: ThemeKey) => {
    themeRef.current = k;
    setThemeState(k);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, k);
      const url = new URL(window.location.href);
      if (url.searchParams.has("theme")) {
        url.searchParams.set("theme", k);
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch {}
  }, []);

  /** A user change: recorded in the undo history. */
  const setTweaks = React.useCallback(
    (next: Tweaks) => {
      const now = Date.now();
      if (now - lastPush.current > COALESCE_MS || past.current.length === 0) {
        past.current.push(current.current);
        if (past.current.length > HISTORY_LIMIT) past.current.shift();
      }
      lastPush.current = now;
      future.current = [];
      commit(next);
      bump();
    },
    [commit, bump],
  );

  const undo = React.useCallback(() => {
    const prev = past.current.pop();
    if (!prev) return;
    future.current.push(current.current);
    lastPush.current = 0;
    commit(prev);
    bump();
  }, [commit, bump]);

  const redo = React.useCallback(() => {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(current.current);
    lastPush.current = 0;
    commit(next);
    bump();
  }, [commit, bump]);

  const value = React.useMemo<Ctx>(
    () => ({
      tweaks: original ? applySiteMode(DEFAULT_TWEAKS, null) : applySiteMode(tweaks, theme),
      saved: tweaks,
      original,
      setOriginal,
      theme,
      setTheme,
      setTweaks,
      patch: (p) => setTweaks({ ...current.current, ...p }),
      reset: () => {
        lastPush.current = 0;
        setTweaks(DEFAULT_TWEAKS);
      },
      undo,
      redo,
      canUndo: counts.undo > 0,
      canRedo: counts.redo > 0,
    }),
    [tweaks, original, theme, setTheme, setTweaks, undo, redo, counts],
  );

  // One reduced-motion switch for the whole site: the visitor's OS setting, or "always" while Dev Tools previews it.
  // Under reduced motion Motion drops transforms and layout moves and keeps fades. Default transition: UI timing from lib/motion.ts.
  return (
    <TweaksContext.Provider value={value}>
      <MotionConfig reducedMotion={tweaks.interact.reducedPreview ? "always" : "user"} transition={{ duration: DUR.ui, ease: [...EASE.ui] }}>
        {children}
      </MotionConfig>
    </TweaksContext.Provider>
  );
}

export function useTweaks() {
  const ctx = React.useContext(TweaksContext);
  if (!ctx) throw new Error("useTweaks must be used inside TweaksProvider");
  return ctx;
}

/** Current single-mode theme key (aqua / sky), or null outside the provider. */
export function useThemeKey() {
  return React.useContext(TweaksContext)?.theme ?? null;
}

/** Safe outside the provider: motion stays on by default. */
export function useMotionEnabled() {
  return React.useContext(TweaksContext)?.tweaks.motion ?? true;
}

/** Animation duration multiplier (1 = as designed). */
export function useMotionSpeed() {
  return React.useContext(TweaksContext)?.tweaks.motionSpeed ?? 1;
}

/* ---------- Content hooks (all safe outside the provider: they return the data.ts values) ---------- */

function useContent() {
  return React.useContext(TweaksContext)?.tweaks.content ?? DEFAULT_CONTENT;
}

/** Starter Packs with edited prices applied. */
export function usePacks() {
  const c = useContent();
  return React.useMemo(() => resolvePacks(c), [c]);
}

/** Finance assumptions { rate, years, deferMonths }. */
export function useFinance() {
  const c = useContent();
  return React.useMemo(() => resolveFinance(c), [c]);
}

/** ROUTES with the service desk phone number applied. */
export function useRoutes() {
  const c = useContent();
  return React.useMemo(() => resolveRoutes(c), [c]);
}

/** { triageHours, visit } response times. */
export function useResponse() {
  const c = useContent();
  return React.useMemo(() => resolveResponse(c), [c]);
}

/** Brand name, mark and logo settings. */
export function useBrand() {
  return React.useContext(TweaksContext)?.tweaks.brand ?? DEFAULT_BRAND;
}

/** Component, shape, icon and media settings (media swaps, autoplay, menu side). */
export function useUi() {
  return React.useContext(TweaksContext)?.tweaks.ui ?? DEFAULT_UI;
}

/** Interaction and motion settings (reveals, journey tour, effects). */
export function useInteract() {
  return React.useContext(TweaksContext)?.tweaks.interact ?? DEFAULT_INTERACT;
}

/** False when Dev Tools switched this effect off. */
export function useFxEnabled(name: FxKey) {
  return useInteract().fx[name] !== false;
}

/** True when Dev Tools previews the site as a reduced-motion visitor sees it. */
export function useReducedPreview() {
  return !!useInteract().reducedPreview;
}

/** Desktop layout choices for the /home sections. Empty means the layouts that ship today. */
export function useLayout() {
  return React.useContext(TweaksContext)?.tweaks.layout ?? DEFAULT_LAYOUT;
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
  The visitor's OS "reduce motion" setting, safe for hydration: false while the page hydrates (what the server rendered),
  then the real value. Motion's own useReducedMotion answers immediately on the client, which makes the first render differ
  from the server HTML for visitors who have the setting on.
*/
export function useOsReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/** True when "Presenting" hides Sample tags. */
export function usePresenting() {
  return React.useContext(TweaksContext)?.tweaks.presenting ?? false;
}

/**
  Section order and visibility for a page. `all` is the default order; locked ids
  never move or hide. Returns ids in render order, minus hidden ones.
*/
export function useSectionPlan(all: readonly string[], locked: readonly string[] = []) {
  const pathname = usePathname();
  const plan = React.useContext(TweaksContext)?.tweaks.sections[pathname];
  return React.useMemo(() => applySectionPlan(all, locked, plan), [all, locked, plan]);
}

export function applySectionPlan(
  all: readonly string[],
  locked: readonly string[],
  plan?: { order?: string[]; hidden?: string[] },
) {
  if (!plan) return [...all];
  const known = new Set(all);
  const order = [
    ...(plan.order ?? []).filter((id) => known.has(id)),
    ...all.filter((id) => !(plan.order ?? []).includes(id)),
  ];
  const hidden = new Set((plan.hidden ?? []).filter((id) => !locked.includes(id)));
  return order.filter((id) => !hidden.has(id));
}
