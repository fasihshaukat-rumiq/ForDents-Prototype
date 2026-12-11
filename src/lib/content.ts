// Editable "Sample" values (prices, finance terms, phone, response times).
// data.ts stays the default source; anything set in Dev Tools > Content is merged on top.
// Edited values keep their Sample tag: only the "presenting" switch hides tags.

import { FINANCE_SAMPLE, PACKS, ROUTES } from "./data";

export type Content = {
  /** Per pack id (see PACKS). Missing = value from data.ts. */
  packs: Record<string, { min?: number; max?: number }>;
  finance: { rate?: number; years?: number; deferMonths?: number; crownFee?: number };
  /** Service desk phone number as shown to visitors. */
  phone?: string;
  response: { triageHours?: number; visit?: string };
};

export const DEFAULT_CONTENT: Content = { packs: {}, finance: {}, response: {} };

export const DEFAULT_PHONE = ROUTES.find((r) => r.cta.startsWith("("))?.cta ?? "";
export const DEFAULT_TRIAGE_HOURS = 4;
export const DEFAULT_VISIT = "one business day";

const k = (n: number) => `$${Math.round(n / 1000)}k`;
export const packPrice = (min: number, max: number) => `${k(min)} – ${k(max)}`;

export type Pack = (typeof PACKS)[number];

/** PACKS with edited min/max applied and the price label rebuilt. */
export function resolvePacks(c: Content): Pack[] {
  return PACKS.map((p) => {
    const o = c.packs[p.id];
    if (!o || (o.min === undefined && o.max === undefined)) return p;
    const min = o.min ?? p.min;
    const max = Math.max(o.max ?? p.max, min);
    return { ...p, min, max, price: packPrice(min, max) };
  });
}

export function resolveFinance(c: Content) {
  return {
    rate: c.finance.rate ?? FINANCE_SAMPLE.rate,
    years: c.finance.years ?? FINANCE_SAMPLE.years,
    deferMonths: c.finance.deferMonths ?? FINANCE_SAMPLE.deferMonths,
    crownFee: c.finance.crownFee ?? FINANCE_SAMPLE.crownFee,
  };
}

export function resolveRoutes(c: Content) {
  if (!c.phone) return ROUTES;
  return ROUTES.map((r) => (r.cta.startsWith("(") ? { ...r, cta: c.phone! } : r));
}

export function resolveResponse(c: Content) {
  return { triageHours: c.response.triageHours ?? DEFAULT_TRIAGE_HOURS, visit: c.response.visit ?? DEFAULT_VISIT };
}

/** True when any value differs from data.ts. */
export function contentChanged(c: Content) {
  return JSON.stringify(c) !== JSON.stringify(DEFAULT_CONTENT);
}

/** Merge unknown JSON onto defaults, keeping only valid numbers and short strings. */
export function normalizeContent(input: unknown): Content {
  const out: Content = { packs: {}, finance: {}, response: {} };
  if (!input || typeof input !== "object") return out;
  const o = input as Record<string, unknown>;
  const num = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : undefined);

  if (o.packs && typeof o.packs === "object") {
    PACKS.forEach((p) => {
      const s = (o.packs as Record<string, unknown>)[p.id];
      if (!s || typeof s !== "object") return;
      const min = num((s as Record<string, unknown>).min, 1000, 5_000_000);
      const max = num((s as Record<string, unknown>).max, 1000, 5_000_000);
      if (min !== undefined || max !== undefined) out.packs[p.id] = { ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}) };
    });
  }
  if (o.finance && typeof o.finance === "object") {
    const f = o.finance as Record<string, unknown>;
    const rate = num(f.rate, 0, 30);
    const years = num(f.years, 1, 30);
    const deferMonths = num(f.deferMonths, 0, 24);
    const crownFee = num(f.crownFee, 100, 20000);
    if (crownFee !== undefined) out.finance.crownFee = Math.round(crownFee);
    if (rate !== undefined) out.finance.rate = rate;
    if (years !== undefined) out.finance.years = Math.round(years);
    if (deferMonths !== undefined) out.finance.deferMonths = Math.round(deferMonths);
  }
  if (typeof o.phone === "string" && o.phone.trim() && o.phone.length <= 24) out.phone = o.phone.trim();
  if (o.response && typeof o.response === "object") {
    const r = o.response as Record<string, unknown>;
    const h = num(r.triageHours, 1, 72);
    if (h !== undefined) out.response.triageHours = Math.round(h);
    if (typeof r.visit === "string" && r.visit.trim() && r.visit.length <= 40) out.response.visit = r.visit.trim();
  }
  return out;
}
