"use client";

import * as React from "react";

/*
  Dev Tools and the theme picker are for us, not the public. They show only with ?dev=1 (remembered for this browser tab;
  ?dev=0 turns them off again). Single-site mode only: full mode shows Dev Tools as before.
*/
const KEY = "fordents-dev";

export function isDevNow(): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get("dev");
    if (q === "1") sessionStorage.setItem(KEY, "1");
    else if (q === "0") sessionStorage.removeItem(KEY);
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
}

/** false on the server and while hydrating, then the real answer. */
export function useDevFlag(): boolean {
  return React.useSyncExternalStore(subscribe, isDevNow, () => false);
}
