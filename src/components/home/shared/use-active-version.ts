"use client";

import * as React from "react";

/*
  Layout is switched with CSS (md:hidden / hidden md:block), never with JS, so the prerendered
  page does not flash. This hook is only for WORK: the copy that is hidden must not run timers,
  autoplay video or start scroll effects. It returns null until the browser has answered, so
  nothing starts before hydration. 768px matches Tailwind's `md`.
*/
export type Version = "mobile" | "desktop";

const QUERY = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function useViewport(): Version | null {
  return React.useSyncExternalStore<Version | null>(
    subscribe,
    () => (window.matchMedia(QUERY).matches ? "desktop" : "mobile"),
    () => null,
  );
}

/** True only when `version` is the one the visitor is looking at. */
export function useActiveVersion(version: Version): boolean {
  return useViewport() === version;
}
