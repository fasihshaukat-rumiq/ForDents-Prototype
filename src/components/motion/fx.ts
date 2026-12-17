"use client";

import * as React from "react";
import { useOsReducedMotion, useReducedPreview } from "@/components/devtools/tweaks-provider";

/*
  Scroll effects (Task 3). Each one has its own flag: set it to false to switch that effect off (the code stays).
  Motion only: none of them adds page height, pins anything or changes the layout.
*/
export const FX_HEADINGS = true; // A: section headings rise from behind a line
export const FX_PACKS_SUB = true; // B: Starter Packs sub-line lights up word by word (scrubbed)
export const FX_FOOTER_WORDS = true; // C: big "BY DENTS" / "FOR DENTS" slide in opposite ways behind the footer and end fully readable
export const FX_FOOTER_SIGNATURE = false; // C (tried 2026-12-16, not chosen): one full-width line at the footer bottom, letters rise
export const FX_TILE_DRIFT = true; // D: Services tile photos drift inside their frames (scrubbed)
export const FX_FOOTER_BLEND = true; // E: soft gradient into the dark footer
// Task 6 micro-animations
export const FX_JOURNEY_LINE = true; // the Journey V4 timeline line draws itself, the step dots pop in
export const FX_PRICE_COUNT = true; // Starter Packs price ranges count up from 0 when the card first shows
export const FX_SMOOTH_OPEN = true; // FAQ / accordion answers ease open (0.3s); phone "See all services" tiles glide in
export const FX_PLUS_CHECK = true; // "Add to plan": the plus morphs into a check
export const FX_BUTTON_SHINE = false; // hover light sweep on the main buttons (a gradient; off 2026-12-17 with all gradients)
/** Decorative gradients baked into components (highlight-card glows, hero radial shade). Off 2026-12-17: no gradients on the page. */
export const FX_GRADIENTS = false;

/** Class that gives a button the hover sweep (see .fd-shine in globals.css). "dark" = for white buttons. */
export const shine = (dark?: boolean) => (FX_BUTTON_SHINE ? (dark ? "fd-shine fd-shine-dark" : "fd-shine") : "");
// Hero sub-line ("Lease, design ...") in the glow colour, like the hero buttons. Trial (2026-12-17); false = white again.
// Superseded by HERO_ACCENT below (Muhammad: "try blue or green, same colour as header/footer").
export const HERO_SUB_GLOW = false;
// Hero accent for the tagline words and the desktop sub-line: "night" = the header/footer colour (on a light pill),
// "glow" = the bright aqua of the play button, "white" = plain. Phone sub-line stays white (it sits on a dark fade).
export const HERO_ACCENT: "night" | "glow" | "white" = "night";
export const FX_HERO_TAGLINE = true; // Hero "BY DENTS · tooth · FOR DENTS" pill: words slide in from both sides and meet at the tooth
export const FX_PHONE_REVEAL = true; // Phone: blocks marked data-fd-reveal fade up like desktop <Reveal> (motion/phone-reveal.tsx)

/** True when the visitor prefers reduced motion, or the Dev Tools "reduced" preview is on: effects show their final state. */
export function useFxReduced() {
  const os = useOsReducedMotion();
  const preview = useReducedPreview();
  return os || preview;
}

export const isPhoneNow = () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

const PHONE_Q = "(max-width: 767px)";
/** Phone width, hydration-safe (false on the server and for the first client render, then the real value). */
export function useIsPhone() {
  return React.useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(PHONE_Q);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(PHONE_Q).matches,
    () => false,
  );
}
