"use client";

import { PriceRange } from "@/components/motion/price-count";
import { PacksSubLine } from "@/components/motion/scrub-words";
import * as React from "react";
import { Check, ChevronLeft, ChevronRight, CircleCheck, Recycle } from "lucide-react";
import { ConceptIcon, SERVICE_ICONS, USE_CUSTOM_ICONS } from "@/components/site/icons";
import { motion, useReducedMotion } from "motion/react";
import { usePacksStyle } from "@/lib/packs-style";
import { useOsReducedMotion, useReducedPreview } from "@/components/devtools/tweaks-provider";
import { cn } from "@/lib/utils";
import { monthlyPayment } from "@/lib/data";
import type { Pack } from "@/lib/content";
import { useFinance, useLayout, usePacks } from "@/components/devtools/tweaks-provider";
import { PACK_MEDIA } from "@/lib/media";
import { AddToPlanButton } from "@/components/plan/plan-controls";
import { MediaPlaceholder, Reveal, Sample } from "@/components/site/shared";
import { usd } from "../shared/format";
import { SectionHead } from "./section-head";

/** One pack card. Its rows sit on a subgrid, so names, prices, lists and buttons line up across cards in a row. */
function PackCard({ p, i, className }: { p: Pack; i: number; className?: string }) {
  const FINANCE_SAMPLE = useFinance();
  const featured = i === 1;
  const from = monthlyPayment(p.min, FINANCE_SAMPLE.rate, FINANCE_SAMPLE.years);
  return (
    <Reveal
      delay={i * 0.06}
      className={cn(
        "fd-card shadow-card row-span-6 grid grid-rows-subgrid gap-0 overflow-hidden rounded-panel bg-surface",
        featured ? "ring-2 ring-brand" : "ring-1 ring-line",
        className,
      )}
    >
      <div className="relative">
        <MediaPlaceholder label={`${p.name} photo`} media={PACK_MEDIA[p.id]} className="aspect-[16/7] rounded-none" sizes="(min-width: 768px) 33vw, 100vw" />
        {featured && <span data-fd-tone="rose" className="absolute left-4 top-4 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Most chosen</span>}
      </div>
      <div className="px-7 pt-5">
        <h3 className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.name}</h3>
        <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Best for: {p.bestFor}</p>
      </div>
      <div className="px-7 pt-3">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="whitespace-nowrap text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] lg:text-[length:calc(26px*var(--fd-heading-scale))]">
            <PriceRange min={p.min} max={p.max} />
          </span>
          <Sample className="ml-0" />
        </p>
        <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">
          or from about <span className="font-semibold text-ink">{usd(from)}/mo</span> over {FINANCE_SAMPLE.years} years
        </p>
      </div>
      <ul className="mt-4 space-y-1.5 border-t border-line px-7 pt-4">
        {p.items.map((it) => (
          <li key={it} className="flex gap-2.5 text-[length:calc(14px*var(--fd-body-scale))]">
            <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={1.5} />
            {it}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 px-7 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
        {/* Icon 16 + gap 4 = the lucide 14 + gap 6, so the row keeps its width and never wraps. */}<span className={USE_CUSTOM_ICONS ? "inline-flex items-center gap-1" : "inline-flex items-center gap-1.5"}>
          <SERVICE_ICONS.delivery className={USE_CUSTOM_ICONS ? "size-4" : "size-3.5"} /> Installed in {p.lead}
          <Sample className="ml-0" />
        </span>
        {/* Icon 16 + gap 4 = the lucide 14 + gap 6, so the row keeps its width and never wraps. */}<span className={USE_CUSTOM_ICONS ? "inline-flex items-center gap-1" : "inline-flex items-center gap-1.5"}>
          <SERVICE_ICONS.warranty className={USE_CUSTOM_ICONS ? "size-4" : "size-3.5"} /> Warranty included
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-7 pb-6 pt-4">
        <AddToPlanButton id={p.id} tone="brand" pill label="Add to plan" shortLabel="In your plan" />
        <a href="#finance" className="inline-flex min-h-11 items-center gap-1 text-[length:calc(15px*var(--fd-body-scale))] text-brand">
          See payments <ChevronRight className="size-4" />
        </a>
      </div>
    </Reveal>
  );
}

/** Layout "table": the comparison table from variant B, with the same pack data and the Sample tags. */
function PacksTable({ packs }: { packs: Pack[] }) {
  const rows: { k: string; v: (string | true)[]; sample?: boolean }[] = [
    { k: "Best for", v: packs.map((p) => p.bestFor) },
    { k: "Core equipment", v: packs.map((p) => p.core) },
    { k: "Installed in", v: packs.map((p) => p.lead), sample: true },
    { k: "Installation and training", v: packs.map(() => true as const) },
    { k: "Warranty and US support", v: packs.map(() => true as const) },
    { k: "Financing guidance", v: packs.map(() => true as const) },
  ];
  return (
    <Reveal delay={0.05} className="fd-card shadow-card mt-14 overflow-x-auto rounded-card border border-line bg-surface">
      <table className="w-full min-w-[720px] table-fixed border-collapse text-[length:calc(15px*var(--fd-body-scale))]">
        <caption className="sr-only">Starter Packs compared</caption>
        <colgroup>
          <col className="w-[22%]" />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="p-6 text-left align-bottom">
              <span className="text-[length:calc(13px*var(--fd-body-scale))] font-medium uppercase tracking-[0.12em] text-ink-2">Compare</span>
            </th>
            {packs.map((p, i) => (
              <th key={p.id} scope="col" className={cn("px-6 pb-6 pt-6 text-left align-top font-normal", i === 1 && "bg-brand-tint/60")}>
                <span className={cn("mb-3 inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold", i === 1 ? "bg-brand text-white" : "invisible")} data-fd-tone="rose">Most chosen</span>
                <span className="block text-lg font-semibold leading-snug">{p.name}</span>
                <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="whitespace-nowrap text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">
                    <PriceRange min={p.min} max={p.max} />
                  </span>
                  <Sample className="ml-0" />
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k} className="border-t border-line">
              <th scope="row" className="px-6 py-4 text-left align-top font-medium">
                {r.k}
                {r.sample && <Sample />}
              </th>
              {r.v.map((x, i) => (
                <td key={i} className={cn("px-6 py-4 align-top text-ink-2", i === 1 && "bg-brand-tint/60")}>
                  {x === true ? <Check className="size-5 text-brand" strokeWidth={1.5} aria-label="Included" /> : x}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t border-line">
            <td className="p-6" />
            {packs.map((p, i) => (
              <td key={p.id} className={cn("p-6", i === 1 && "bg-brand-tint/60")}>
                <AddToPlanButton id={p.id} tone={i === 1 ? "brand" : "outline"} label="Add to plan" shortLabel="Added" pill className="h-12 w-full" />
                <a href="#finance" className="mt-2 inline-flex min-h-11 items-center gap-1 text-[length:calc(14px*var(--fd-body-scale))] text-brand">
                  See payments <ChevronRight className="size-4" />
                </a>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </Reveal>
  );
}

/** Layout "carousel": the same cards in one row that scrolls sideways with snap. Rows stay aligned through the subgrid. */
function PacksCarousel({ packs }: { packs: Pack[] }) {
  const scroller = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [edge, setEdge] = React.useState({ start: true, end: false });
  const measure = React.useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);
  React.useEffect(() => {
    measure();
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);
  const go = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(":scope > *");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 440) + 20), behavior: reduced ? "auto" : "smooth" });
  };
  const btn = "grid size-11 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink/30 disabled:opacity-35";
  return (
    <div className="mt-14">
      <div className="mb-4 flex items-center justify-end gap-2">
        <button onClick={() => go(-1)} disabled={edge.start} aria-label="Previous pack" className={btn}>
          <ChevronLeft className="size-5" />
        </button>
        <button onClick={() => go(1)} disabled={edge.end} aria-label="Next pack" className={btn}>
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div
        ref={scroller}
        onScroll={measure}
        role="region"
        aria-label="Starter Packs, scroll sideways"
        tabIndex={0}
        data-lenis-prevent-horizontal className="grid auto-cols-[min(440px,85%)] grid-flow-col grid-rows-[repeat(6,auto)] gap-x-5 overflow-x-auto overscroll-x-contain scroll-px-1 snap-x snap-mandatory px-1 pb-4 [scrollbar-width:thin]"
      >
        {packs.map((p, i) => (
          <PackCard key={p.id} p={p} i={i} className="snap-start" />
        ))}
      </div>
    </div>
  );
}

export function PricedPacks() {
  const PACKS = usePacks();
  const layout = useLayout().packs; // Dev Tools > Layout. Unset = the cards below.
  return (
    <section className="py-section">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHead
          eyebrow="Starter Packs"
          title="Every operatory, priced up front."
          sub={
            <>
              <PacksSubLine />
              <Sample />
            </>
          }
        />

        {layout === "table" ? (
          <PacksTable packs={PACKS} />
        ) : layout === "carousel" ? (
          <PacksCarousel packs={PACKS} />
        ) : (
          /* Subgrid keeps names, prices, lists and buttons on the same lines across the three cards. */
          <div className="mt-14 grid gap-x-5 gap-y-5 md:grid-cols-3">
            {PACKS.map((p, i) => (
              <PackCard key={p.id} p={p} i={i} />
            ))}
          </div>
        )}

        {/* Certified pre-owned */}
        <Reveal className="mt-5">
          <div className="fd-card shadow-card flex flex-col gap-5 rounded-panel bg-mist p-7 md:flex-row md:items-center">
            {USE_CUSTOM_ICONS ? (
              <ConceptIcon name="preowned" look="B" size={48} className="text-brand" />
            ) : (
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface text-brand ring-1 ring-line">
                <Recycle className="size-6" strokeWidth={1.5} />
              </span>
            )}
            <div className="flex-1">
              <p className="text-[length:calc(19px*var(--fd-body-scale))] font-semibold">
                Certified pre-owned
                <Sample />
              </p>
              <p className="mt-1 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">
                Chairs, units and imaging inspected and refurbished by our technicians, with a 1-year warranty. Usually 30–50% below new.
              </p>
            </div>
            <a
              href="#visit"
              className="inline-flex h-11 items-center justify-center rounded-full border border-brand px-5 text-[length:calc(14px*var(--fd-body-scale))] font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              Ask what’s in stock
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
   Minimal style (Theme panel > Starter Packs style). Same data and Add to plan as above; the Current cards are untouched.
   ------------------------------------------------------------------------------------------------------------------ */
const SHOW_PACK_PHOTO = false; // the photo on top of a card is hidden in Minimal; flip to bring it back
const MAX_TICKS = 5;

/** Rise-in for the cards: fade + 24px, 120ms apart, once. Reduced motion: no movement, no fade. */
export function useCardRise(i: number) {
  const os = useOsReducedMotion();
  const preview = useReducedPreview();
  const reduced = os || preview;
  if (reduced) return {};
  return {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: "some" as const },
    transition: { duration: 0.5, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  };
}

/** One minimal card. Five rows on a subgrid (head, price, ticks, button, meta) so every row lines up across the cards. */
function PackCardMinimal({ p, i }: { p: Pack; i: number }) {
  const FINANCE_SAMPLE = useFinance();
  const featured = i === 1;
  const from = monthlyPayment(p.min, FINANCE_SAMPLE.rate, FINANCE_SAMPLE.years);
  const rise = useCardRise(i);
  return (
    <motion.article
      {...rise}
      className={cn(
        "row-span-5 grid grid-rows-subgrid gap-0 rounded-[24px] bg-surface p-10",
        featured ? "ring-[1.5px] ring-brand" : "ring-1 ring-line",
      )}
    >
      <div>
        {SHOW_PACK_PHOTO && <MediaPlaceholder label={`${p.name} photo`} media={PACK_MEDIA[p.id]} className="mb-6 aspect-[16/10] rounded-2xl" sizes="33vw" />}
        {/* Same height on every card, so the names line up; only the featured card shows the words. */}
        <p aria-hidden={!featured} className={cn("h-5 text-[length:calc(12px*var(--fd-body-scale))] font-semibold uppercase leading-5 tracking-[0.1em] text-brand", !featured && "invisible")}>
          Most chosen
        </p>
        <h3 className="mt-2 text-[length:calc(24px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.name}</h3>
        <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Best for: {p.bestFor}</p>
      </div>
      <div className="pt-8">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="whitespace-nowrap text-[length:calc(40px*var(--fd-heading-scale))] font-semibold leading-none tracking-[-0.03em]">
            <PriceRange min={p.min} max={p.max} />
          </span>
          <Sample className="ml-0" />
        </p>
        <p className="mt-2 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2/80">
          or from about {usd(from)}/mo over {FINANCE_SAMPLE.years} years
        </p>
      </div>
      <ul className="space-y-3 pt-10">
        {p.items.slice(0, MAX_TICKS).map((it) => (
          <li key={it} className="flex gap-3 text-[length:calc(15px*var(--fd-body-scale))]">
            <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" strokeWidth={1.5} />
            {it}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-10">
        <AddToPlanButton id={p.id} tone="brand" pill label="Add to plan" shortLabel="In your plan" />
        <a href="#finance" className="inline-flex min-h-11 items-center text-[length:calc(14px*var(--fd-body-scale))] text-brand underline-offset-4 hover:underline">
          See payments
        </a>
      </div>
      <p className="pt-6 text-[length:calc(12px*var(--fd-body-scale))] text-ink-2/80">
        Installed in {p.lead}
        <Sample className="ml-1" />
        <span aria-hidden className="mx-2">·</span>
        Warranty included
      </p>
    </motion.article>
  );
}

/** Certified pre-owned strip, Minimal style: white, hairline border, same 24px radius. */
function PreOwnedMinimal() {
  return (
    <Reveal className="mt-5">
      <div className="flex flex-col gap-5 rounded-[24px] bg-surface p-7 ring-1 ring-line md:flex-row md:items-center">
        {USE_CUSTOM_ICONS ? (
          <ConceptIcon name="preowned" look="B" size={48} className="text-brand" />
        ) : (
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mist text-brand">
            <Recycle className="size-6" strokeWidth={1.5} />
          </span>
        )}
        <div className="flex-1">
          <p className="text-[length:calc(19px*var(--fd-body-scale))] font-semibold">
            Certified pre-owned
            <Sample />
          </p>
          <p className="mt-1 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">
            Chairs, units and imaging inspected and refurbished by our technicians, with a 1-year warranty. Usually 30–50% below new.
          </p>
        </div>
        <a href="#visit" className="inline-flex h-11 items-center justify-center rounded-full border border-brand px-5 text-[length:calc(14px*var(--fd-body-scale))] font-semibold text-brand transition-colors hover:bg-brand hover:text-white">
          Ask what’s in stock
        </a>
      </div>
    </Reveal>
  );
}

export function PacksMinimal() {
  const PACKS = usePacks();
  return (
    <section className="py-section">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHead
          eyebrow="Starter Packs"
          title="Every operatory, priced up front."
          sub={
            <>
              <PacksSubLine />
              <Sample />
            </>
          }
        />
        <div className="mt-14 grid gap-x-5 md:grid-cols-3">
          {PACKS.map((p, i) => (
            <PackCardMinimal key={p.id} p={p} i={i} />
          ))}
        </div>
        <PreOwnedMinimal />
      </div>
    </section>
  );
}

/** What the page mounts: the Current cards or Minimal, per the Theme panel switch (live, no reload). */
export function DesktopPacks() {
  return usePacksStyle() === "minimal" ? <PacksMinimal /> : <PricedPacks />;
}
