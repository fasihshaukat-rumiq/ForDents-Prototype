"use client";

import * as React from "react";
import { GLYPHS, type GlyphKey } from "./glyphs";
import s from "./brand-icons.module.css";

/*
  The For Dents icon system: one set of glyphs in three styles. The place decides the style; never mix two in one group.
    A · fine line, one solid gold detail – small, everyday UI: lists, header, footer, timeline, form rows. 16–32px.
    B · duotone, solid gold body          – medium icons on light sections: service cards, Starter Packs, booking options. 24–48px.
    C · gold arch emblem with the A glyph  – large feature icons: trust strip, big highlight cards. 40–96px, navy first.
  Gold is always solid (Gradients: Off): tokens mixed with color-mix, never a raw hex, never a gradient.
  Moved here from the icons lab, which imports it; see ICON-RESEARCH.md for the rules.
*/

export type IconStyle = "A" | "B" | "C";
export type IconTone = "light" | "dark";

/**
  The drawn line in CSS px for an icon of this size (visibility pass, 2026-12-18): 1.5 at 16 (lists beside 13–15px text),
  2 from 20 to 48 so the line weighs about as much as the semibold label beside it, then it grows slowly above that.
  Glyphs are drawn only at 16, 20, 24 and 32px (and inside the 40–96px arch).
*/
export function linePx(px: number) {
  if (px <= 16) return 1.5;
  if (px <= 48) return 2;
  if (px <= 72) return 2.25;
  if (px <= 96) return 2.5;
  return 3;
}

/*
  Colours. The line is currentColor (the page's text colour classes keep working). The gold accent reads --fd-icon-gold when
  a dark surface sets it, else the tone's default: on light the gold leans toward the navy so a thin stroke still reads.
*/
export const ICON_GOLD = {
  light: "color-mix(in oklab, var(--color-glow) 82%, var(--color-brand))",
  dark: "var(--color-glow)",
} as const;
const GOLD_FILL = {
  light: "color-mix(in oklab, var(--color-glow) 82%, white)",
  dark: "color-mix(in oklab, var(--color-glow) 58%, var(--color-night))",
} as const;
/** Put on a wrapper (style) to switch drop-in icons inside it to the on-navy gold. */
export const DARK_ICON_VARS = {
  ["--fd-icon-gold" as string]: ICON_GOLD.dark,
  ["--fd-icon-gold-solid" as string]: "none",
  // Detail shapes marked accentSolidOnDark (the demo's play mark) are solid glow on navy, and navy line only on light.
  ["--fd-icon-gold-dark-solid" as string]: ICON_GOLD.dark,
} as React.CSSProperties;
/** One colour only (the tooth mark, an icon on a gold tile): the detail follows the line, no gold. */
export const MONO_ICON_VARS = { ["--fd-icon-gold" as string]: "currentColor", ["--fd-icon-gold-solid" as string]: "none" } as React.CSSProperties;

/*
  The gold rule (visibility pass): gold reads on navy (6.6:1) but a thin gold line on cream or white is only 1.7–2:1.
  - On navy (DARK_ICON_VARS): the detail is a glow line, unchanged.
  - On light, below 24px: the detail is drawn in the line colour (navy). No gold.
  - On light, 24px and up: the detail is drawn in navy, and its closed shapes are filled with solid gold, so the gold is a
    small solid shape and never the only thing carrying the meaning.
*/

type GlyphProps = {
  name: GlyphKey;
  size: number;
  tone?: IconTone;
  gold: boolean;
  fill: boolean;
  /** Force the detailed (40px+) drawing even below 40px: an emblem of 64px+ asks for it. */
  detailed?: boolean;
  className?: string;
  style?: React.CSSProperties;
  x?: number;
  y?: number;
  /** Line colour; currentColor by default. The lab passes its own. */
  line?: string;
  /** Accent colour; the tone's gold by default (through --fd-icon-gold). */
  accent?: string;
};

/** One glyph as an <svg> of `size` px. The master, padding and detail level follow the size. */
export function Glyph({ name, size, tone = "light", gold, fill, detailed, className, style, x, y, line: lineColor = "currentColor", accent }: GlyphProps) {
  const small = size <= 20;
  const m = small ? GLYPHS[name].s : GLYPHS[name].l;
  const crop = small && size <= 16;
  const unitPx = size / (small ? (crop ? 16 : 20) : 24);
  const line = linePx(size);
  // Pixel snapping: the masters put straight lines on .25 / .75. A 1.5px line there lands on whole device pixels; a 2px line
  // needs its centre on a whole or half pixel, so a 1:1 master (20px small, 24px large) is shifted by a quarter pixel.
  const shift = line === 2 && unitPx === 1 ? -0.25 : 0;
  const viewBox = small ? (crop ? "2 2 16 16" : `${shift} ${shift} 20 20`) : `${shift} ${shift} 24 24`;
  const sw = line / unitPx;
  // Fine detail lines: 70% of the line, never under 1.5px.
  const detailSw = Math.max(line * 0.7, 1.5) / unitPx;
  const showDetail = !small && (detailed ?? size >= 40);
  // Gold rule (see above). An explicit accent (the lab's colour swatches) wins.
  const lightAccent = tone === "dark" ? ICON_GOLD.dark : lineColor;
  const goldColor = accent ?? `var(--fd-icon-gold, ${lightAccent})`;
  const darkOnly = (m as { accentSolidOnDark?: boolean }).accentSolidOnDark;
  const solidGold = !gold
    ? undefined
    : darkOnly
      ? size >= 24
        ? tone === "dark"
          ? (accent ?? ICON_GOLD.dark)
          : "var(--fd-icon-gold-dark-solid, none)"
        : undefined
      : !accent && size >= 24 && tone !== "dark"
        ? `var(--fd-icon-gold-solid, ${ICON_GOLD.light})`
        : undefined;
  const layers = m as typeof m & { detail?: React.ReactNode; simple?: React.ReactNode; large?: React.ReactNode; accentLarge?: React.ReactNode; fillLarge?: React.ReactNode; edge?: React.ReactNode };
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      x={x}
      y={y}
      aria-hidden
      focusable="false"
      className={className}
      style={style}
      fill="none"
      stroke={lineColor}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      overflow="visible"
      data-fd-glyph={name}
    >
      {fill && (
        <g data-layer="fill" fill={GOLD_FILL[tone]} stroke="none">
          {showDetail && layers.fillLarge ? layers.fillLarge : layers.fill}
        </g>
      )}
      <g data-layer="base">
        {withPathLength(layers.base)}
        {showDetail ? withPathLength(layers.large) : withPathLength(layers.simple)}
      </g>
      {fill && layers.edge && <g data-layer="base">{withPathLength(layers.edge)}</g>}
      {showDetail && (layers.detail || (!fill && layers.edge)) && (
        <g data-layer="detail" strokeWidth={detailSw}>
          {withPathLength(layers.detail)}
          {!fill && withPathLength(layers.edge)}
        </g>
      )}
      <g data-layer="accent" stroke={gold ? goldColor : lineColor}>
        {withPathLength(showDetail && layers.accentLarge ? layers.accentLarge : layers.accent, solidGold)}
      </g>
    </svg>
  );
}

/* C: glyph size inside the arch, picked so the glyph lands on a 1:1 master where it can (16, 20, 24). */
function innerSize(px: number) {
  if (px <= 32) return 16;
  if (px <= 40) return 20;
  if (px <= 48) return 24;
  return Math.round((px * 0.56) / 2) * 2;
}

type EmblemProps = {
  name: GlyphKey;
  size: number;
  tone?: IconTone;
  className?: string;
  line?: string;
  accent?: string;
  /** Class for a soft gold fill inside the arch (hidden unless CSS shows it, e.g. on card hover). */
  fillClassName?: string;
  /** Class for the glyph's own <svg>. */
  glyphClassName?: string;
};

/** Gold arch emblem, drawn in pixel units (viewBox = size) so the frame sits on the pixel grid. */
export function Emblem({ name, size, tone = "light", className, line, accent, fillClassName, glyphClassName }: EmblemProps) {
  const fs = size <= 48 ? 1 : size <= 80 ? 1.5 : 2;
  const h = fs / 2;
  const x0 = Math.round(size * 0.1);
  const L = x0 + h;
  const R = size - x0 - h;
  const T = h;
  const B = size - h;
  const r = (R - L) / 2;
  const rb = Math.round(size * 0.14);
  const d = `M${L} ${B - rb}V${T + r}A${r} ${r} 0 0 1 ${R} ${T + r}V${B - rb}A${rb} ${rb} 0 0 1 ${R - rb} ${B}H${L + rb}A${rb} ${rb} 0 0 1 ${L} ${B - rb}Z`;

  // Optical centre: the centroid of the arch's inner shape (a rectangle under a half disc), not its box centre.
  const rectH = B - (T + r);
  const aRect = 2 * r * rectH;
  const aHalf = (Math.PI * r * r) / 2;
  const cy = (aRect * (T + r + rectH / 2) + aHalf * (T + r - (4 * r) / (3 * Math.PI))) / (aRect + aHalf);
  const g = innerSize(size);
  const gx = Math.round((size - g) / 2);
  const gy = Math.round(cy - g / 2);
  const frame = accent ?? `var(--fd-icon-gold, ${ICON_GOLD[tone]})`;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden focusable="false" className={className} fill="none" data-fd-emblem={name}>
      {fillClassName && <path className={fillClassName} d={d} fill={frame} stroke="none" />}
      <path data-layer="frame" d={d} stroke={frame} strokeWidth={fs} strokeLinejoin="round" pathLength={1} />
      {/* The glyph inside is the A glyph, gold detail included; from a 48px emblem it is the detailed drawing. */}
      <Glyph name={name} size={g} tone={tone} gold fill={false} detailed={size >= 48} x={gx} y={gy} line={line} accent={accent} className={glyphClassName} />
    </svg>
  );
}

/** A closed shape: a rect, circle or ellipse, or a path that ends in Z. */
function isClosed(el: React.ReactElement<{ d?: string }>) {
  if (el.type === "rect" || el.type === "circle" || el.type === "ellipse") return true;
  return el.type === "path" && /z\s*$/i.test(el.props.d ?? "");
}

/**
  Sets pathLength=1 on every drawn element so one CSS dash rule animates them all. With `solidFill`, closed shapes are also
  filled (the gold detail as a small solid shape on light surfaces, 24px and up).
*/
function withPathLength(node: React.ReactNode, solidFill?: string): React.ReactNode {
  return React.Children.map(node, (child) => {
    if (!React.isValidElement<{ children?: React.ReactNode; pathLength?: number; d?: string; fill?: string }>(child)) return child;
    if (child.type === React.Fragment) return withPathLength(child.props.children, solidFill);
    return React.cloneElement(child, solidFill && isClosed(child) ? { pathLength: 1, fill: solidFill } : { pathLength: 1 });
  });
}

/**
  Plays the draw-on once, when the element first scrolls into view. The server renders it drawn (no class), so the icon is
  visible without JavaScript; the browser hides the lines ("wait") before the first paint, then draws them on in view.
  Reduced motion: CSS turns both off.
*/
function useDrawOnce<T extends Element>() {
  const ref = React.useRef<T>(null);
  const [phase, setPhase] = React.useState<"wait" | "play" | undefined>(undefined);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    setPhase("wait");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPhase("play");
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, phase };
}

/**
  The site's one entry point for a custom icon at a known size. A and B render the glyph; C renders the arch emblem and
  draws itself on once when scrolled into view (feature icons only; reduced motion: no animation).
*/
export function BrandIcon({
  name,
  look = "A",
  size,
  tone = "light",
  className,
  style,
  emblemFillClassName,
  emblemGlyphClassName,
  detailed,
}: {
  /** Force the detail layer on or off (off for glyphs enlarged inside tiles: a bigger glyph, not a busier one). */
  detailed?: boolean;
  name: GlyphKey;
  look?: IconStyle;
  size: number;
  tone?: IconTone;
  className?: string;
  style?: React.CSSProperties;
  emblemFillClassName?: string;
  emblemGlyphClassName?: string;
}) {
  if (look === "C") return <DrawnEmblem name={name} size={size} tone={tone} className={className} fillClassName={emblemFillClassName} glyphClassName={emblemGlyphClassName} />;
  return <Glyph name={name} size={size} tone={tone} gold={look === "A"} fill={look === "B"} detailed={detailed} className={className} style={style} />;
}

function DrawnEmblem({ className, ...p }: EmblemProps) {
  const { ref, phase } = useDrawOnce<HTMLSpanElement>();
  return (
    <span ref={ref} aria-hidden className={[s.emblem, phase && s[phase], className].filter(Boolean).join(" ")}>
      <Emblem {...p} className="block" />
    </span>
  );
}
