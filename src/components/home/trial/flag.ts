"use client";

import * as React from "react";

/** TRIAL switch. ON by default (boss approved the 3D map and 3D floor plan). ?trial=0 forces the flat versions for one visit. */
export const ANIMATION_TRIAL = true;

function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
}
function read(): boolean {
  const v = new URLSearchParams(window.location.search).get("trial");
  return v === "1" ? true : v === "0" ? false : ANIMATION_TRIAL;
}

/** Server and hydration use the flag; the browser then applies the URL override. */
export function useTrialOn(): boolean {
  return React.useSyncExternalStore(subscribe, read, () => ANIMATION_TRIAL);
}
