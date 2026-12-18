"use client";

import { FX_SMOOTH_OPEN } from "@/components/motion/fx";
import { HeadingReveal } from "@/components/motion/heading-reveal";
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHECKLIST, FAQS } from "@/lib/data";
import { DUR, EASE } from "@/lib/motion";
import { Eyebrow, PlusMinus, Reveal, Sample } from "./shared";
import { USE_CUSTOM_ICONS } from "@/components/site/icons";
import { ToothMark, useFx } from "@/components/motion/dental-motion";

/** FAQ accordion with the opening-checklist lead magnet. Shared by all variants. */
/** FAQ on the light tint (mist) instead of white, so it does not run into the white booking section above (QA 2026-12-17). */
const FAQ_TINT = true;

export function Faq({
  dark,
  id = "faq",
  idPrefix = "faq",
  layout,
}: {
  dark?: boolean;
  id?: string | null;
  idPrefix?: string;
  /** "single": one centred column (Dev Tools > Layout). Leave out for the two-column layout with the sticky left side. */
  layout?: "single";
}) {
  const single = layout === "single";
  const [open, setOpen] = React.useState<number | null>(null); // all closed until the visitor picks one
  const fx = useFx();

  return (
    <section id={id ?? undefined} className={cn("py-section", dark ? "bg-night text-white" : FAQ_TINT ? "bg-mist text-ink" : "bg-surface text-ink")}>
      <div className={single ? "mx-auto grid max-w-[820px] gap-12 px-6" : "mx-auto grid max-w-page gap-12 px-6 lg:grid-cols-[1fr_1.6fr]"}>
        {/* Stays in view while the questions scroll past, and lets go at the end of the list. */}
        <div className={single ? "text-center" : "lg:sticky lg:top-24 lg:self-start"}>
          <Reveal>
            <Eyebrow dark={dark}>Frequently asked questions</Eyebrow>
            <HeadingReveal className="mt-4 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-[length:calc(48px*var(--fd-heading-scale))]">
              Most new practices juggle several vendors. You shouldn’t have to.
            </HeadingReveal>
            <p className={cn("mt-4 text-lg leading-relaxed", dark ? "text-white/65" : "text-ink-2")}>
              Straight answers on timing, costs, leases and equipment.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-8">
            <div
              className={cn(
                "fd-card shadow-card relative overflow-hidden rounded-card border p-6",
                single && "mx-auto max-w-[520px] text-left",
                dark ? "border-night-line bg-night-2" : FAQ_TINT ? "border-line bg-surface" : "border-line bg-mist",
              )}
            >
              <span className={cn("grid size-11 place-items-center rounded-full", dark ? "bg-glow text-ink" : "bg-brand text-white")}>
                <ToothMark className={USE_CUSTOM_ICONS ? "size-10" : "size-5"} />
              </span>
              <p className="mt-5 text-xl font-semibold tracking-tight">{CHECKLIST.title}</p>
              <p className={cn("mt-2 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed", dark ? "text-white/65" : "text-ink-2")}>
                {CHECKLIST.desc}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="#faq"
                  data-demo="The checklist download"
                  className={cn(
                    "group inline-flex h-11 items-center gap-2 rounded-btn px-5 text-sm font-semibold",
                    dark ? "bg-glow text-ink" : "bg-brand text-white hover:bg-brand-hover",
                  )}
                >
                  {CHECKLIST.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </a>
                <span className={cn("text-xs", dark ? "text-white/45" : "text-ink-3")}>
                  {CHECKLIST.note}
                  <Sample dark={dark} />
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.05}>
          <ul data-fd-faq className={cn("border-t", dark ? "border-night-line" : "border-line")}>
            {FAQS.map((f, i) => {
              const on = open === i;
              const panelId = `${idPrefix}-${i}`;
              return (
                <li key={f.q} className={cn("border-b", dark ? "border-night-line" : "border-line")}>
                  <h3>
                    <button
                      aria-expanded={on}
                      aria-controls={panelId}
                      onClick={() => setOpen(on ? null : i)}
                      className="group flex w-full items-center gap-4 py-5 text-left"
                    >
                      <span aria-hidden className={cn("font-mono text-xs", dark ? "text-glow" : "text-brand")}>{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1 text-[length:calc(17px*var(--fd-body-scale))] font-medium">{f.q}</span>
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-full border",
                          fx && "transition-colors duration-300",
                          on
                            ? dark
                              ? "border-glow bg-glow text-ink"
                              : "border-brand bg-brand text-white"
                            : dark
                              ? "border-night-line group-hover:border-white/40"
                              : "border-line group-hover:border-ink/30",
                        )}
                      >
                        <PlusMinus open={on} />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        id={panelId}
                        role="region"
                        initial={fx ? { height: 0, opacity: 0 } : false}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={fx ? { height: 0, opacity: 0 } : undefined}
                        transition={{ duration: FX_SMOOTH_OPEN ? 0.3 : DUR.ui, ease: EASE.ui }}
                        className="overflow-hidden"
                      >
                        <p className={cn("pb-6 pl-9 pr-12 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed", dark ? "text-white/70" : "text-ink-2")}>
                          {f.a}
                          {f.sample && <Sample dark={dark} />}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
