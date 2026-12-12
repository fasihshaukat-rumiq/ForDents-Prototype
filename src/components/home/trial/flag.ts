"use client";

import * as React from "react";

/** TRIAL switch. Off by default: nothing trial-related shows or loads. ?trial=1 shows the trials for us, ?trial=0 forces off (this visit only). */
export const ANIMATION_TRIAL = false;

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
