"use client";

import { FX_SMOOTH_OPEN } from "@/components/motion/fx";
import { HeadingReveal } from "@/components/motion/heading-reveal";
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { DUR, EASE } from "@/lib/motion";
import { PlusMinus, Reveal } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";

/** Section heading used by every phone section. Left aligned, 34px title. */
export function PhoneHead({
  eyebrow,
  title,
  sub,
  dark,
  className,
}: {
  eyebrow?: string;
  title: string;
  sub?: React.ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={className}>
      {eyebrow && (
        <p className={cn("text-[length:calc(15px*var(--fd-body-scale))] font-semibold", dark ? "text-glow" : "text-brand")}>{eyebrow}</p>
      )}
      <HeadingReveal className="mt-1.5 text-[length:calc(32px*var(--fd-heading-scale))] font-semibold leading-[1.1] tracking-[-0.02em]">{title}</HeadingReveal>
      {sub && (
        <p className={cn("mt-3 text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed", dark ? "text-white/70" : "text-ink-2")}>{sub}</p>
      )}
    </Reveal>
  );
}

/** Which card of a sideways snap row is showing, plus a way to scroll to one. */
export function useSnap(n: number) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const fx = useFx();

  const onScroll = React.useCallback(() => {
    const el = ref.current;
    if (!el || el.children.length < 2) return;
    const step = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
    if (step <= 0) return;
    setIndex(Math.max(0, Math.min(n - 1, Math.round(el.scrollLeft / step))));
  }, [n]);

  const go = React.useCallback(
    (i: number, smooth = true) => {
      const el = ref.current;
      const card = el?.children[i] as HTMLElement | undefined;
      if (!el || !card) return;
      el.scrollTo({ left: card.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: smooth && fx ? "smooth" : "auto" });
    },
    [fx],
  );

  return { ref, index, setIndex, onScroll, go };
}

export type AccordionItemData = { id: string; header: React.ReactNode; body: React.ReactNode };

/**
 * Accordion for phones: rows at least 56px tall, one open at a time, height eases in 250ms (lib/motion.ts).
 * Content stays in the DOM only while open, so keep anything that must always be visible (prices, Sample tags) in `header`.
 */
export function Accordion({
  items,
  defaultOpen = null,
  dark,
  className,
  ...rest
}: {
  items: AccordionItemData[];
  defaultOpen?: string | null;
  dark?: boolean;
  className?: string;
} & React.HTMLAttributes<HTMLUListElement>) {
  const [open, setOpen] = React.useState<string | null>(defaultOpen);
  const fx = useFx();
  const uid = React.useId();
  const line = dark ? "border-white/15" : "border-line";
  return (
    <ul className={cn("border-t", line, className)} {...rest}>
      {items.map((it) => {
        const on = open === it.id;
        const panel = `${uid}-${it.id}`;
        return (
          <li key={it.id} className={cn("border-b", line)}>
            <h3>
              <button
                aria-expanded={on}
                aria-controls={panel}
                onClick={() => setOpen(on ? null : it.id)}
                className="group flex min-h-14 w-full items-center gap-3 py-3 text-left"
              >
                <span className="min-w-0 flex-1">{it.header}</span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full border",
                    fx && "transition-colors duration-200",
                    on ? (dark ? "border-glow bg-glow text-ink" : "border-brand bg-brand text-white") : dark ? "border-white/25" : "border-line",
                  )}
                >
                  <PlusMinus open={on} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div
                  id={panel}
                  role="region"
                  initial={fx ? { height: 0, opacity: 0 } : false}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={fx ? { height: 0, opacity: 0 } : undefined}
                  transition={{ duration: FX_SMOOTH_OPEN ? 0.3 : DUR.ui, ease: EASE.ui }}
                  className="overflow-hidden"
                >
                  <div className="pb-5">{it.body}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

/** "tel:" href for a display number like (407) 555-0142. */
export const telHref = (display: string) => `tel:+1${display.replace(/\D/g, "")}`;
