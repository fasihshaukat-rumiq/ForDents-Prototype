"use client";

import { motion } from "motion/react";
import { useFxReduced } from "./fx";

/*
  "+" that morphs into "✓" (FX_PLUS_CHECK). One path with the same four points in both shapes (M L M L), so the browser can
  tween between them: the vertical bar becomes the long stroke of the tick, the horizontal bar the short one. 0.35s.
  Reduced motion: switches instantly.
*/
const PLUS = "M12 5 L12 19 M5 12 L19 12";
const CHECK = "M20 6.5 L9.5 17.5 M4.5 12.5 L9.5 17.5";

export function PlusCheckIcon({ on, className }: { on: boolean; className?: string }) {
  const reduced = useFxReduced();
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <motion.path initial={false} animate={{ d: on ? CHECK : PLUS }} transition={{ duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }} />
    </svg>
  );
}

