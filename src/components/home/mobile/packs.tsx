"use client";

import * as React from "react";
import { Check, ChevronRight, Recycle, ShieldCheck, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { monthlyPayment } from "@/lib/data";
import { PACK_MEDIA } from "@/lib/media";
import { useFinance, usePacks } from "@/components/devtools/tweaks-provider";
import { AddToPlanButton } from "@/components/plan/plan-controls";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { MediaPlaceholder, Sample } from "@/components/site/shared";
import { k, usd } from "../shared/format";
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
              Installation, staff training and warranty included in every pack. No “call for price”.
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
        className="mt-8 grid snap-x snap-mandatory auto-cols-[82%] grid-flow-col grid-rows-[repeat(6,auto)] gap-x-3 overflow-x-auto scroll-px-5 px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                "fd-card shadow-card row-span-6 grid snap-center grid-rows-subgrid gap-0 overflow-hidden rounded-panel bg-surface",
                isFeatured ? "ring-2 ring-brand" : "ring-1 ring-line",
              )}
            >
              <div className="relative">
                <MediaPlaceholder label={`${p.name} photo`} media={PACK_MEDIA[p.id]} className="aspect-[16/10] rounded-none" sizes="82vw" />
                {isFeatured && <span data-fd-tone="rose" className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Most chosen</span>}
              </div>
              <div className="px-5 pt-5">
                <h3 className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.name}</h3>
                <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Best for: {p.bestFor}</p>
              </div>
              <div className="px-5 pt-4">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="whitespace-nowrap text-[length:calc(26px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em]">
                    {k(p.min)} – {k(p.max)}
                  </span>
                  <Sample className="ml-0" />
                </p>
                <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">
                  or from about <span className="font-semibold text-ink">{usd(from)}/mo</span> over {FINANCE.years} years
                </p>
              </div>
              <ul className="mt-5 space-y-2 border-t border-line px-5 pt-4">
                {p.items.slice(0, 3).map((it) => (
                  <li key={it} className="flex gap-2.5 text-[length:calc(15px*var(--fd-body-scale))]">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={2.25} />
                    {it}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 px-5 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="size-3.5" /> Installed in {p.lead}
                  <Sample className="ml-0" />
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5" /> Warranty included
                </span>
              </div>
              <div className="flex flex-col gap-1 px-5 pb-5 pt-4">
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
function PreOwned() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fd-card flex min-h-16 w-full items-center gap-4 rounded-panel bg-mist p-4 text-left"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface text-brand ring-1 ring-line">
          <Recycle className="size-5" strokeWidth={1.75} />
        </span>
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
            className="mt-5 inline-flex h-12 items-center justify-center rounded-full border border-brand text-[length:calc(16px*var(--fd-body-scale))] font-medium text-brand"
          >
            Ask what’s in stock
          </a>
        </SheetContent>
      </Sheet>
    </>
  );
}
