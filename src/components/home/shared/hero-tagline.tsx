"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ToothMark } from "@/components/motion/dental-motion";
import { USE_CUSTOM_ICONS } from "@/components/site/icons";
import { FX_HERO_TAGLINE, HERO_ACCENT, useFxReduced } from "@/components/motion/fx";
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
  // Phone (small): the pill sits on the dark fade, so dark header-coloured words would not read; keep them white there.
  const night = HERO_ACCENT === "night" && !small;
  // night: a light frosted pill so the dark header colour reads; words and tooth in that colour.
  const wordCls = night ? undefined : HERO_ACCENT === "glow" ? "text-glow" : undefined;
  const ink: React.CSSProperties | undefined = night ? { color: "var(--fd-night)" } : undefined;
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
          ? cn("gap-2.5 border px-3.5 py-2 text-[length:calc(11px*var(--fd-body-scale))] tracking-[0.16em]", night ? "border-white/30 bg-white/12" : "border-white/30 bg-white/15")
          : cn("gap-3 border px-5 py-3 text-[length:calc(14px*var(--fd-body-scale))] tracking-[0.2em]", night ? "border-white/30 bg-white/12" : "border-white/25 bg-black/30"),
        // Same glass as the "Message from Dr. Sheryar Khan" button; fd-tagline-flat drops the hero text shadow (globals.css).
        "fd-tagline-flat",
        className,
      )}
    >
      <motion.span aria-hidden className={wordCls} style={ink} {...word(-18, 0.15)}>By Dents</motion.span>
      <motion.span
        aria-hidden
        // The custom tooth is drawn 2px larger (16 / 20, drawing sizes only); -1px each side keeps the pill exactly as wide.
        className={cn("grid place-items-center", USE_CUSTOM_ICONS && "-mx-px")}
        {...(on ? { initial: { opacity: 0, scale: 0.6 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.45, delay: 0.55, ease: EASE } } : {})}
      >
        <ToothMark className={cn(night ? "text-[var(--fd-night)]" : "text-white", small ? (USE_CUSTOM_ICONS ? "size-4" : "size-3.5") : USE_CUSTOM_ICONS ? "size-5" : "size-[18px]")} />
      </motion.span>
      <motion.span aria-hidden className={wordCls} style={ink} {...word(18, 0.15)}>For Dents</motion.span>
    </p>
  );
}
