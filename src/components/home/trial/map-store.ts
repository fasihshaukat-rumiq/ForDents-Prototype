"use client";

import * as React from "react";

/*
  Tiny shared state for the 3D Locations map: which state is hot (hovered on the map or on its list row)
  and which one the ZIP check matched. Kept outside React so the list rows (plain DOM) and the canvas share it.
*/
export type StateId = "FL" | "GA" | "SC" | "NC";
type Snap = { hot: readonly StateId[]; matched: StateId | null };

let snap: Snap = { hot: [], matched: null };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const mapStore = {
  get: () => snap,
  setHot(hot: readonly StateId[]) {
    if (hot.length === snap.hot.length && hot.every((h, i) => h === snap.hot[i])) return;
    snap = { ...snap, hot };
    emit();
  },
  setMatched(matched: StateId | null) {
    if (matched === snap.matched) return;
    snap = { ...snap, matched };
    emit();
  },
  subscribe(cb: () => void) {
    subs.add(cb);
    return () => subs.delete(cb);
  },
};

export function useMapState(): Snap {
  return React.useSyncExternalStore(mapStore.subscribe, mapStore.get, mapStore.get);
}

/** ZIP prefix ranges (first three digits) for the four service states. */
export function zipToState(zip: string): StateId | null {
  const n = Number(zip.slice(0, 3));
  if (!Number.isFinite(n) || zip.length < 3) return null;
  if (n >= 320 && n <= 349) return "FL";
  if ((n >= 300 && n <= 319) || (n >= 398 && n <= 399)) return "GA";
  if (n >= 290 && n <= 299) return "SC";
  if (n >= 270 && n <= 289) return "NC";
  return null;
}
