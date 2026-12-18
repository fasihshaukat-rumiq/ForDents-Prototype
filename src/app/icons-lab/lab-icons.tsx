import * as React from "react";
import { GLYPHS, LAB_GLYPH_KEYS, type GlyphKey as AnyGlyphKey } from "@/components/site/brand-icons/glyphs";
import { Emblem, Glyph, linePx } from "@/components/site/brand-icons/brand-icon";

/*
  Icons lab: the For Dents icon system in its three treatments. The glyphs and the renderer now live in the shared module
  src/components/site/brand-icons/ (the site uses them too); this file only adapts them to the lab page, so the lab keeps
  showing the original eight drawings in the lab's own colours.
*/

export type GlyphKey = "tooth" | "chair" | "key" | "contract" | "contact" | "neutral" | "visit" | "aftercare";
export type Style = "A" | "B" | "C";
export type Tone = "light" | "dark";

export { GLYPHS, linePx };
export const GLYPH_KEYS = LAB_GLYPH_KEYS as GlyphKey[];

/* Colours: tokens only, all solid. On light the gold leans toward the navy so a thin stroke still reads. */
const LINE = { light: "var(--color-brand)", dark: "white" };
const GOLD = { light: "color-mix(in oklab, var(--color-glow) 82%, var(--color-brand))", dark: "var(--color-glow)" };

type DrawProps = { name: AnyGlyphKey; size: number; tone?: Tone; className?: string };

/**
  The lab's one entry point: style A, B or C at any size. On navy the detail is the glow line; on cream and white it follows the
  site's gold rule (navy below 24px, a small solid gold shape from 24px), so the lab shows exactly what the site draws.
*/
export function LabIcon({ style, tone = "light", ...p }: DrawProps & { style: Style }) {
  const accent = tone === "dark" ? GOLD.dark : undefined;
  if (style === "C") return <Emblem {...p} tone={tone} line={LINE[tone]} accent={GOLD[tone]} />;
  return <Glyph {...p} tone={tone} gold={style === "A"} fill={style === "B"} line={LINE[tone]} accent={accent} />;
}
