"use client";

import * as React from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { FX_PRICE_COUNT, useFxReduced } from "./fx";
import { k } from "@/components/home/shared/format";

/**
 * Starter Packs price range: when the card first comes on screen, both numbers count up from 0 to their value
 * (0.8s, ease-out, once). "$", "k" and "–" stay fixed, digits are tabular, and an invisible copy of the final text
 * holds the width, so nothing around it ever moves. Ends on exactly the same text as before: "$85k – $120k".
 * Reduced motion / flag off: the plain text.
 */
export function PriceRange({ min, max }: { min: number; max: number }) {
  const reduced = useFxReduced();
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  // Starts at 0 (the invisible copy and the screen-reader text carry the final price), so there is no flash of the end value.
  const a = useMotionValue(0);
  const b = useMotionValue(0);
  const ta = useTransform(a, (v) => String(Math.round(v)));
  const tb = useTransform(b, (v) => String(Math.round(v)));
  const on = FX_PRICE_COUNT && !reduced;
  React.useEffect(() => {
    if (!on || !inView) return;
    const ca = animate(a, Math.round(min / 1000), { duration: 0.8, ease: "easeOut" });
    const cb = animate(b, Math.round(max / 1000), { duration: 0.8, ease: "easeOut" });
    return () => {
      ca.stop();
      cb.stop();
    };
  }, [on, inView, min, max, a, b]);

  const final = `${k(min)} – ${k(max)}`;
  if (!on) return <>{final}</>;
  // relative: keeps the absolute sr-only copy inside the card. Without it, inside the phone carousel it attached to an
  // ancestor outside the scroller and stretched the page sideways (scrollWidth 667 at 390).
  return (
    <span ref={ref} className="relative inline-grid tabular-nums">
      <span className="sr-only">{final}</span>
      <span aria-hidden className="invisible col-start-1 row-start-1">{final}</span>
      <span aria-hidden data-price-visible className="col-start-1 row-start-1">
        $<motion.span>{ta}</motion.span>k{" – "}$<motion.span>{tb}</motion.span>k
      </span>
    </span>
  );
}
