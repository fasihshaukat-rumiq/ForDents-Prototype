/*
  For Dents motion system: "Apple Calm" with "Fintech Precise" for interactive UI.
  See ANIMATION-REFERENCES.md (sections 3 and 4). Every animation in the site uses
  these values; CSS transitions use the matching variables in globals.css.

  Rules
  - Content reveals: fade + rise 20px, 600ms, Apple out-curve, 60ms stagger (max 6 items).
  - UI state changes (tabs, toggles, accordion, hover): 150–250ms, precise out-curve.
  - Springs are critically damped: no bounce, no overshoot you can see.
  - One scroll-linked hero moment per page (the film that grows as you scroll).
  - Never animate: body copy line by line, logos, prices after they appear, form
    fields, rotation for its own sake, blur over 8px, parallax on text.
  - Reduced motion (OS setting or Dev Tools switch): fades only, or nothing.
*/

export const EASE = {
  /** Apple's out-curve: content reveals, films, large movements. */
  out: [0.28, 0.11, 0.32, 1],
  /** Precise out-curve: UI state changes, feedback. */
  ui: [0.16, 1, 0.3, 1],
  /** Symmetric in-out: drawn paths, light sweeps, things that travel. */
  inOut: [0.65, 0, 0.35, 1],
} as const;

export const DUR = {
  /** Section and card reveals. */
  reveal: 0.6,
  /** Words or small items revealed in sequence. */
  item: 0.5,
  /** Tabs, accordion, toggles. */
  ui: 0.25,
  /** Instant-feeling feedback. */
  fast: 0.15,
  /** Plan drawer. */
  drawer: 0.4,
  /** Lines and outlines drawing themselves. */
  draw: 0.9,
} as const;

export const DIST = {
  /** Rise distance for reveals, px. */
  reveal: 20,
  /** Small UI shifts, px. */
  ui: 8,
} as const;

export const STAGGER = {
  reveal: 0.06,
  ui: 0.04,
} as const;

export const SPRING = {
  /** UI springs (tabs, highlights, pills): interruptible, no bounce. Duration is the visual duration. */
  ui: { type: "spring", visualDuration: DUR.ui, bounce: 0 },
  /** Calm: layout and meters. */
  calm: { type: "spring", stiffness: 260, damping: 32 },
  /** Snappy: pills, badges, markers. Still no visible bounce. */
  snappy: { type: "spring", stiffness: 400, damping: 30 },
} as const;

/** Smoothing for scroll-linked values (progress lines, film scale). */
export const SCROLL_SMOOTH = { stiffness: 140, damping: 26, restDelta: 0.001 } as const;
