"use client";

import { PriceRange } from "@/components/motion/price-count";
import { PacksSubLine } from "@/components/motion/scrub-words";
import * as React from "react";
import { Check, ChevronRight, CircleCheck } from "lucide-react";
import { motion } from "motion/react";
import { usePacksStyle } from "@/lib/packs-style";
import { useCardRise } from "../desktop/packs";
import { IconBadge, SERVICE_ICONS, USE_CUSTOM_ICONS } from "@/components/site/icons";
import { cn } from "@/lib/utils";
import { monthlyPayment } from "@/lib/data";
import { PACK_MEDIA } from "@/lib/media";
import { useFinance, usePacks } from "@/components/devtools/tweaks-provider";
import { AddToPlanButton } from "@/components/plan/plan-controls";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { MediaPlaceholder, Sample } from "@/components/site/shared";
import { usd } from "../shared/format";
import { PhoneHead, useSnap } from "./ui";

/**
 * Starter Packs on phones: a sideways snap row, 82% wide so the next card peeks, opening on the most-chosen
 * pack. Rows are shared through a grid + subgrid, so names, prices, lists and buttons line up across cards.
 */
export function PhonePacks() {
  const PACKS = usePacks();
  const FINANCE = useFinance();
  const { ref, index, setIndex, onScroll, go } = useSnap(PACKS.length);
  const featured = 1;

  // Start on the featured pack (instant, before paint).
  React.useLayoutEffect(() => {
    go(featured, false);
    setIndex(featured);
  }, [go, setIndex]);

  return (
    <section className="py-14">
      <div className="px-5">
        <PhoneHead
          eyebrow="Starter Packs"
          title="Every operatory, priced up front."
          sub={
            <>
              <PacksSubLine />
              <Sample />
            </>
          }
        />
      </div>

      <div
        ref={ref}
        onScroll={onScroll}
        role="group"
        aria-roledescription="carousel"
        aria-label="Starter Packs"
        data-lenis-prevent-horizontal className="mt-6 grid snap-x snap-mandatory auto-cols-[86%] grid-flow-col gap-x-3 overflow-x-auto scroll-px-5 px-5 pb-3 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {PACKS.map((p, i) => {
          const from = monthlyPayment(p.min, FINANCE.rate, FINANCE.years);
          const isFeatured = i === featured;
          return (
            <article
              key={p.id}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${PACKS.length}: ${p.name}`}
              className={cn(
                "fd-card shadow-card flex snap-center flex-col overflow-hidden rounded-panel bg-surface",
                isFeatured ? "ring-2 ring-brand" : "ring-1 ring-line",
              )}
            >
              <div className="relative">
                <MediaPlaceholder label={`${p.name} photo`} media={PACK_MEDIA[p.id]} className="aspect-[16/10] rounded-none" sizes="86vw" />
                {isFeatured && <span data-fd-tone="rose" className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Most chosen</span>}
              </div>
              {/* Content flows top-down with fixed spacing; only the bottom area stretches (mt-auto), never the gap above the price. */}
              <div className="px-5 pt-5">
                <h3 className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.name}</h3>
                <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Best for: {p.bestFor}</p>
                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="whitespace-nowrap text-[length:calc(26px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em]">
                    <PriceRange min={p.min} max={p.max} />
                  </span>
                  <Sample className="ml-0" />
                </p>
                <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">
                  or from about <span className="font-semibold text-ink">{usd(from)}/mo</span> over {FINANCE.years} years
                </p>
              </div>
              <ul className="mx-5 mt-5 space-y-2 border-t border-line pt-4">
                {p.items.slice(0, 3).map((it) => (
                  <li key={it} className="flex gap-2.5 text-[length:calc(15px*var(--fd-body-scale))]">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={1.5} />
                    {it}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 px-5 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
                {/* Icon 16 + gap 4 = the lucide 14 + gap 6, so the row keeps its width and never wraps. */}<span className={USE_CUSTOM_ICONS ? "inline-flex items-center gap-1" : "inline-flex items-center gap-1.5"}>
                  <SERVICE_ICONS.delivery className={USE_CUSTOM_ICONS ? "size-4" : "size-3.5"} /> Installed in {p.lead}
                  <Sample className="ml-0" />
                </span>
                {/* Icon 16 + gap 4 = the lucide 14 + gap 6, so the row keeps its width and never wraps. */}<span className={USE_CUSTOM_ICONS ? "inline-flex items-center gap-1" : "inline-flex items-center gap-1.5"}>
                  <SERVICE_ICONS.warranty className={USE_CUSTOM_ICONS ? "size-4" : "size-3.5"} /> Warranty included
                </span>
              </div>
              <div className="mt-auto flex flex-col items-center gap-3 px-5 pb-5 pt-5">
                <AddToPlanButton id={p.id} tone="brand" pill label="Add to plan" shortLabel="In your plan" className="h-12 w-full" />
                <a href="#finance" className="inline-flex min-h-11 items-center justify-center gap-1 text-[length:calc(15px*var(--fd-body-scale))] text-brand">
                  See payments <ChevronRight className="size-4" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Dots (three is well inside Apple's limit). 44px hit areas around small dots. */}
      <div className="flex justify-center" role="group" aria-label="Choose a pack">
        {PACKS.map((p, i) => (
          <button key={p.id} onClick={() => go(i)} aria-label={`Show ${p.name}`} aria-current={i === index} className="grid size-11 place-items-center">
            <span className={cn("block h-2 rounded-full transition-all duration-200", i === index ? "w-6 bg-ink" : "w-2 bg-ink/30")} />
          </button>
        ))}
      </div>

      <div className="px-5 pt-3">
        <PreOwned />
      </div>
    </section>
  );
}

/** Certified pre-owned: one compact row; the details open in a bottom sheet. */
function PreOwned({ minimal = false }: { minimal?: boolean }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={cn("flex min-h-16 w-full items-center gap-4 p-4 text-left", minimal ? "rounded-[24px] bg-surface ring-1 ring-line" : "fd-card rounded-panel bg-mist")}
      >
        <IconBadge icon={SERVICE_ICONS.preowned} size="md" look="B" />
        <span className="min-w-0 flex-1 text-[length:calc(16px*var(--fd-body-scale))] font-semibold">
          Certified pre-owned
          <Sample />
          <span className="block text-[length:calc(14px*var(--fd-body-scale))] font-normal text-ink-2">Usually 30–50% below new</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-ink-3" />
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="gap-0 rounded-t-[28px] bg-surface p-5 pb-[max(20px,env(safe-area-inset-bottom))]">
          <SheetTitle className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold">
            Certified pre-owned
            <Sample />
          </SheetTitle>
          <p className="mt-3 text-[length:calc(16px*var(--fd-body-scale))] leading-relaxed text-ink-2">
            Chairs, units and imaging inspected and refurbished by our technicians, with a 1-year warranty. Usually 30–50% below new.
          </p>
          <a
            href="#visit"
            onClick={() => setOpen(false)}
            className="mt-5 inline-flex h-12 items-center justify-center rounded-full border border-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-brand"
          >
            Ask what’s in stock
          </a>
        </SheetContent>
      </Sheet>
    </>
  );
}

/* Minimal style on phones (Theme panel > Starter Packs style): same swipe row, same data, no photo. */
const MAX_TICKS = 5;

function PackSlideMinimal({ p, i, count, featured, from, years }: { p: ReturnType<typeof usePacks>[number]; i: number; count: number; featured: boolean; from: number; years: number }) {
  const rise = useCardRise(i);
  return (
    <motion.article
      {...rise}
      aria-roledescription="slide"
      aria-label={`${i + 1} of ${count}: ${p.name}`}
      className={cn("flex snap-center flex-col rounded-[24px] bg-surface p-6", featured ? "ring-[1.5px] ring-brand" : "ring-1 ring-line")}
    >
      <p aria-hidden={!featured} className={cn("h-5 text-[length:calc(12px*var(--fd-body-scale))] font-semibold uppercase leading-5 tracking-[0.1em] text-brand", !featured && "invisible")}>
        Most chosen
      </p>
      <h3 className="mt-2 text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.name}</h3>
      <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Best for: {p.bestFor}</p>
      <p className="mt-7 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="whitespace-nowrap text-[length:calc(34px*var(--fd-heading-scale))] font-semibold leading-none tracking-[-0.03em]">
          <PriceRange min={p.min} max={p.max} />
        </span>
        <Sample className="ml-0" />
      </p>
      <p className="mt-2 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2/80">
        or from about {usd(from)}/mo over {years} years
      </p>
      <ul className="mt-8 space-y-3">
        {p.items.slice(0, MAX_TICKS).map((it) => (
          <li key={it} className="flex gap-3 text-[length:calc(15px*var(--fd-body-scale))]">
            <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" strokeWidth={1.5} />
            {it}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col items-center gap-1 pt-8">
        <AddToPlanButton id={p.id} tone="brand" pill label="Add to plan" shortLabel="In your plan" className="h-12 w-full" />
        <a href="#finance" className="inline-flex min-h-11 items-center justify-center text-[length:calc(14px*var(--fd-body-scale))] text-brand underline-offset-4 hover:underline">
          See payments
        </a>
      </div>
      {/* min-h = two lines, so the button row lines up across cards whether the meta wraps or not */}
      <p className="min-h-[3.25rem] pt-3 text-center text-[length:calc(12px*var(--fd-body-scale))] leading-[1.5] text-ink-2/80">
        Installed in {p.lead}
        <Sample className="ml-1" />
        <span aria-hidden className="mx-2">·</span>
        Warranty included
      </p>
    </motion.article>
  );
}

export function PhonePacksMinimal() {
  const PACKS = usePacks();
  const FINANCE = useFinance();
  const { ref, index, setIndex, onScroll, go } = useSnap(PACKS.length);
  const featured = 1;
  React.useLayoutEffect(() => {
    go(featured, false);
    setIndex(featured);
  }, [go, setIndex]);
  return (
    <section className="py-14">
      <div className="px-5">
        <PhoneHead
          eyebrow="Starter Packs"
          title="Every operatory, priced up front."
          sub={
            <>
              <PacksSubLine />
              <Sample />
            </>
          }
        />
      </div>
      <div
        ref={ref}
        onScroll={onScroll}
        role="group"
        aria-roledescription="carousel"
        aria-label="Starter Packs"
        data-lenis-prevent-horizontal
        className="mt-6 pt-2 grid snap-x snap-mandatory auto-cols-[86%] grid-flow-col gap-x-3 overflow-x-auto scroll-px-5 px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {PACKS.map((p, i) => (
          <PackSlideMinimal key={p.id} p={p} i={i} count={PACKS.length} featured={i === featured} from={monthlyPayment(p.min, FINANCE.rate, FINANCE.years)} years={FINANCE.years} />
        ))}
      </div>
      <div className="flex justify-center" role="group" aria-label="Choose a pack">
        {PACKS.map((p, i) => (
          <button key={p.id} onClick={() => go(i)} aria-label={`Show ${p.name}`} aria-current={i === index} className="grid size-11 place-items-center">
            <span className={cn("block h-2 rounded-full transition-all duration-200", i === index ? "w-6 bg-ink" : "w-2 bg-ink/30")} />
          </button>
        ))}
      </div>
      <div className="px-5 pt-3">
        <PreOwned minimal />
      </div>
    </section>
  );
}

/** What the page mounts on phones: Current or Minimal, per the Theme panel switch. */
export function PhonePacksSwitch() {
  return usePacksStyle() === "minimal" ? <PhonePacksMinimal /> : <PhonePacks />;
}
