// Share links and saved versions for Dev Tools.
// A share link stores only what differs from the defaults, base64url-encoded in ?fd=.

import { DEFAULT_TWEAKS, normalizeTweaks, type Tweaks } from "./tweaks";

export const SHARE_PARAM = "fd";
const MAX_ENCODED = 60_000;

function toB64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** Only the top-level settings that differ from the defaults. */
export function diffFromDefaults(t: Tweaks) {
  const d = DEFAULT_TWEAKS as unknown as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  (Object.keys(t) as (keyof Tweaks)[]).forEach((k) => {
    if (JSON.stringify(t[k]) !== JSON.stringify(d[k])) out[k] = t[k];
  });
  return out;
}

/** Uploaded logo and favicon pictures are too long for a link, so they are left out. */
function withoutMedia(t: Tweaks): Tweaks {
  const b = t.brand;
  if (!b.logoData && !b.faviconData) return t;
  return {
    ...t,
    brand: { ...b, logoData: undefined, faviconData: undefined, logo: b.logo === "image" ? "text" : b.logo, favicon: b.favicon === "image" ? "default" : b.favicon },
  };
}

export function encodeShare(t: Tweaks) {
  return toB64Url(JSON.stringify(diffFromDefaults(withoutMedia(t))));
}

/** Returns null when the value is missing, too long or not valid. */
export function decodeShare(value: string | null): Tweaks | null {
  if (!value || value.length > MAX_ENCODED) return null;
  try {
    const parsed = JSON.parse(fromB64Url(value));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return normalizeTweaks(parsed);
  } catch {
    return null;
  }
}

export function shareUrl(t: Tweaks, pathname: string) {
  const u = new URL(pathname, window.location.origin);
  if (Object.keys(diffFromDefaults(withoutMedia(t))).length) u.searchParams.set(SHARE_PARAM, encodeShare(t));
  return u.toString();
}

/* ---------- Named versions ---------- */

export type Version = { id: string; name: string; date: string; tweaks: Tweaks };
export const VERSIONS_KEY = "fordents-versions-v1";
export const MAX_VERSIONS = 30;

export function loadVersions(): Version[] {
  try {
    const raw = JSON.parse(localStorage.getItem(VERSIONS_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((v) => v && typeof v.id === "string" && typeof v.name === "string" && typeof v.date === "string")
      .slice(0, MAX_VERSIONS)
      .map((v) => ({ id: v.id, name: v.name.slice(0, 60), date: v.date, tweaks: normalizeTweaks(v.tweaks) }));
  } catch {
    return [];
  }
}

/** Adds a version (newest first). Returns the saved list and how many old ones were dropped. */
export function addVersion(list: Version[], name: string, tweaks: Tweaks): { list: Version[]; dropped: number } {
  const v: Version = {
    id: Math.random().toString(36).slice(2, 10),
    name: name.trim().slice(0, 60) || "Untitled",
    date: new Date().toISOString(),
    tweaks,
  };
  const all = [v, ...list];
  const next = all.slice(0, MAX_VERSIONS);
  return { list: next, dropped: all.length - next.length };
}

export function saveVersions(list: Version[]) {
  try {
    localStorage.setItem(VERSIONS_KEY, JSON.stringify(list));
  } catch {}
}
