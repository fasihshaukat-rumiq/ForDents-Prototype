// Side-by-side comparison of two sets of settings: lists every setting that differs.

import type { Tweaks } from "./tweaks";

export type DiffRow = { path: string; a: string; b: string };

function flatten(value: unknown, prefix: string, out: Map<string, string>) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const entries = Object.entries(value as Record<string, unknown>);
    if (!entries.length && prefix) out.set(prefix, "(none)");
    entries.forEach(([k, v]) => flatten(v, prefix ? `${prefix} › ${k}` : k, out));
  } else if (Array.isArray(value)) {
    out.set(prefix, value.length ? JSON.stringify(value).slice(0, 80) : "(none)");
  } else if (value !== undefined) {
    out.set(prefix, typeof value === "string" && value.startsWith("data:") ? "(picture)" : String(value));
  }
}

const SKIP = new Set(["grid", "outlines", "breakpoint"]); // debug overlays are not part of the look

export function diffSettings(a: Tweaks, b: Tweaks): DiffRow[] {
  const fa = new Map<string, string>();
  const fb = new Map<string, string>();
  flatten(a, "", fa);
  flatten(b, "", fb);
  const keys = [...new Set([...fa.keys(), ...fb.keys()])].sort();
  return keys
    .filter((k) => !SKIP.has(k.split(" › ")[0]))
    .filter((k) => (fa.get(k) ?? "(default)") !== (fb.get(k) ?? "(default)"))
    .filter((k) => !(["(default)", "(none)"].includes(fa.get(k) ?? "(default)") && ["(default)", "(none)"].includes(fb.get(k) ?? "(default)")))
    .map((k) => ({ path: k, a: fa.get(k) ?? "(default)", b: fb.get(k) ?? "(default)" }));
}
