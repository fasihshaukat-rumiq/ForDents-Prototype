"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ToothMark } from "@/components/motion/dental-motion";
import { FX_HERO_TAGLINE, useFxReduced } from "@/components/motion/fx";
import { cn } from "@/lib/utils";

/*
  The hero's signature line: a frosted pill with "BY DENTS · tooth · FOR DENTS" in small spaced capitals.
  On load the two words slide in from opposite sides and meet at the tooth (once, ~0.6s), echoing the footer's
  "BY DENTS / FOR DENTS" words that slide in opposite directions, so the page opens and closes with the same mark.
  Screen readers hear "By Dents, For Dents". Reduced motion or FX_HERO_TAGLINE off: the pill just appears.
*/
const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroTagline({ className, small }: { className?: string; small?: boolean }) {
  const reduced = useFxReduced();
  const on = FX_HERO_TAGLINE && !reduced;
  const word = (from: number, delay: number) =>
    on
      ? { initial: { opacity: 0, x: from }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.6, delay, ease: EASE } }
      : {};
  return (
    <p
      aria-label="By Dents, For Dents"
      className={cn(
        "inline-flex items-center rounded-full font-semibold uppercase leading-none text-white backdrop-blur-md",
        // Phone: light glass (its text sits on a dark base). Desktop: bigger, darker glass so it reads over the bright film.
        small
          ? "gap-2.5 border border-white/30 bg-white/15 px-3.5 py-2 text-[length:calc(11px*var(--fd-body-scale))] tracking-[0.16em]"
          : "gap-3 border border-white/25 bg-black/30 px-5 py-3 text-[length:calc(14px*var(--fd-body-scale))] tracking-[0.2em]",
        className,
      )}
    >
      <motion.span aria-hidden {...word(-18, 0.15)}>By Dents</motion.span>
      <motion.span
        aria-hidden
        className="grid place-items-center"
        {...(on ? { initial: { opacity: 0, scale: 0.6 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.45, delay: 0.55, ease: EASE } } : {})}
      >
        <ToothMark className={small ? "size-3.5" : "size-[18px]"} />
      </motion.span>
      <motion.span aria-hidden {...word(18, 0.15)}>For Dents</motion.span>
    </p>
  );
}
