// Dev Tools panel preferences that are about the panel, not the design: which side it is docked on and which
// groups are open. Saved in their own localStorage key, so the design settings (fordents-devtools-v1) are untouched.

import * as React from "react";

const KEY = "fordents-devtools-ui-v1";
const MAX_OPEN = 200;

export type PanelPrefs = { side: "left" | "right"; open: Record<string, boolean> };

const SERVER: PanelPrefs = { side: "left", open: {} };
let cache: PanelPrefs | null = null;
const subs = new Set<() => void>();

function read(): PanelPrefs {
  if (cache) return cache;
  cache = SERVER;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, unknown>;
    const open: Record<string, boolean> = {};
    if (raw.open && typeof raw.open === "object") {
      Object.entries(raw.open as Record<string, unknown>)
        .slice(0, MAX_OPEN)
        .forEach(([k, v]) => {
          if (typeof v === "boolean") open[k] = v;
        });
    }
    cache = { side: raw.side === "right" ? "right" : "left", open };
  } catch {}
  return cache;
}

export function setPanelPrefs(p: Partial<PanelPrefs>) {
  const next = { ...read(), ...p };
  const keys = Object.keys(next.open);
  if (keys.length > MAX_OPEN) next.open = Object.fromEntries(keys.slice(-MAX_OPEN).map((k) => [k, next.open[k]]));
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  subs.forEach((f) => f());
}

function subscribe(f: () => void) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

/** Saved panel preferences. Server and first hydration render use the defaults. */
export function usePanelPrefs() {
  return React.useSyncExternalStore(subscribe, read, () => SERVER);
}

/** Key for a group's open state: the tab it is on plus its title, without counts like "(28)". */
export const groupKey = (scope: string, title: string) => `${scope}:${title.replace(/\s*\(.*\)$/, "")}`;
