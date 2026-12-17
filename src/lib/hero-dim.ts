/*
  Hero darkness: how strong the dark layer over the hero film is, in percent. Set from the Theme panel (Dev Tools),
  remembered in localStorage and painted before React loads (app/layout.tsx), as the CSS variable --fd-hero-dim.
  Desktop overlay = dim %; phone gradient scales from it (bottom dim+17 %, middle dim %, top dim×0.22 %).
*/
export const HERO_DIM_KEY = "fordents-hero-dim";
export const HERO_DIM_DEFAULT = 15; // boss decision 2026-12-17 (was 10, before that 45); the slider is hidden, see single-panel SHOW_HERO_DIM
export const HERO_DIM_MIN = 0;
export const HERO_DIM_MAX = 80;

export function readHeroDim(): number {
  const n = Number(typeof window === "undefined" ? NaN : localStorage.getItem(HERO_DIM_KEY));
  return Number.isFinite(n) && n >= HERO_DIM_MIN && n <= HERO_DIM_MAX && localStorage.getItem(HERO_DIM_KEY) !== null ? n : HERO_DIM_DEFAULT;
}

export function applyHeroDim(n: number) {
  document.documentElement.style.setProperty("--fd-hero-dim", String(n));
  if (n === HERO_DIM_DEFAULT) localStorage.removeItem(HERO_DIM_KEY);
  else localStorage.setItem(HERO_DIM_KEY, String(n));
}
