"use client";

import * as React from "react";
import { Check, ChevronLeft, ChevronRight, Recycle, ShieldCheck, Truck } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { monthlyPayment } from "@/lib/data";
import type { Pack } from "@/lib/content";
import { useFinance, useLayout, usePacks } from "@/components/devtools/tweaks-provider";
import { PACK_MEDIA } from "@/lib/media";
import { AddToPlanButton } from "@/components/plan/plan-controls";
import { MediaPlaceholder, Reveal, Sample } from "@/components/site/shared";
import { usd, k } from "../shared/format";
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
        <MediaPlaceholder label={`${p.name} photo`} media={PACK_MEDIA[p.id]} className="aspect-[16/10] rounded-none" sizes="(min-width: 768px) 33vw, 100vw" />
        {featured && <span data-fd-tone="rose" className="absolute left-4 top-4 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Most chosen</span>}
      </div>
      <div className="px-7 pt-6">
        <h3 className="text-[length:calc(24px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.name}</h3>
        <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Best for: {p.bestFor}</p>
      </div>
      <div className="px-7 pt-5">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="whitespace-nowrap text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] lg:text-[length:calc(28px*var(--fd-heading-scale))]">
            {k(p.min)} – {k(p.max)}
          </span>
          <Sample className="ml-0" />
        </p>
        <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">
          or from about <span className="font-semibold text-ink">{usd(from)}/mo</span> over {FINANCE_SAMPLE.years} years
        </p>
      </div>
      <ul className="mt-6 space-y-2.5 border-t border-line px-7 pt-5">
        {p.items.map((it) => (
          <li key={it} className="flex gap-2.5 text-[length:calc(15px*var(--fd-body-scale))]">
            <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={2.25} />
            {it}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-x-4 gap-y-1 px-7 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <Truck className="size-3.5" /> Installed in {p.lead}
          <Sample className="ml-0" />
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5" /> Warranty included
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-7 pb-7 pt-6">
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
                    {k(p.min)} – {k(p.max)}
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
                  {x === true ? <Check className="size-5 text-brand" strokeWidth={2.25} aria-label="Included" /> : x}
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
        className="grid auto-cols-[min(440px,85%)] grid-flow-col grid-rows-[repeat(6,auto)] gap-x-5 overflow-x-auto overscroll-x-contain scroll-px-1 snap-x snap-mandatory px-1 pb-4 [scrollbar-width:thin]"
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
              Installation, staff training and warranty included in every pack. No “call for price”.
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
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface text-brand ring-1 ring-line">
              <Recycle className="size-6" strokeWidth={1.75} />
            </span>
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
              className="inline-flex h-11 items-center justify-center rounded-full border border-brand px-5 text-[length:calc(15px*var(--fd-body-scale))] font-medium text-brand hover:bg-brand hover:text-white"
            >
              Ask what’s in stock
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
