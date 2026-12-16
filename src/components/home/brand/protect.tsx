"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { DUR, SPRING } from "@/lib/motion";
import { AFTERCARE_PLANS } from "@/lib/data";
import { PLAN_MATRIX } from "@/lib/brand-data";
import { AddToPlanButton } from "@/components/plan/plan-controls";
import { Reveal, Sample } from "@/components/site/shared";
import { BrandHead, TechLabel } from "./parts";

const SUB = "After-care plans keep your equipment running, with technicians in the US. Prices are per operatory.";

function Cell({ v }: { v: string | null }) {
  if (v === null)
    return (
      <>
        <span aria-hidden>—</span>
        <span className="sr-only">Not included</span>
      </>
    );
  return v === "Included" ? <Check aria-label="Included" className="size-4 text-brand" strokeWidth={1.5} /> : <>{v}</>;
}

/** One comparison table: plans across, rows down. Same shape as the Starter Pack compare table (table-fixed, aligned columns). */
function PlanTable() {
  return (
    <Reveal delay={0.05} className="fd-card shadow-card overflow-x-auto rounded-card border border-line bg-surface">
      <table className="w-full min-w-[560px] table-fixed border-collapse text-[length:calc(15px*var(--fd-body-scale))]">
        <caption className="sr-only">After-care plans compared</caption>
        <colgroup>
          <col className="w-[27%]" />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="p-5 text-left align-bottom">
              <TechLabel>Compare</TechLabel>
            </th>
            {AFTERCARE_PLANS.map((p) => (
              <th key={p.name} scope="col" className={cn("px-5 pb-4 pt-5 text-left align-top font-normal", p.featured && "bg-brand-tint/60")}>
                <span className={cn("mb-2 inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold", p.featured ? "bg-brand text-white" : "invisible")}>Popular</span>
                <span className="block text-lg font-semibold leading-snug">{p.name}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-line">
            <th scope="row" className="px-5 py-4 text-left align-top font-medium">Price</th>
            {AFTERCARE_PLANS.map((p) => (
              <td key={p.name} className={cn("px-5 py-4 align-top font-mono text-ink", p.featured && "bg-brand-tint/60")}>
                {p.price}
                {p.price !== "Included" && <Sample />}
              </td>
            ))}
          </tr>
          {PLAN_MATRIX.map((r) => (
            <tr key={r.k} className="border-t border-line">
              <th scope="row" className="px-5 py-4 text-left align-top font-medium">{r.k}</th>
              {r.v.map((v, i) => (
                <td key={i} className={cn("px-5 py-4 align-top text-ink-2", AFTERCARE_PLANS[i].featured && "bg-brand-tint/60")}>
                  <Cell v={v} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Reveal>
  );
}

export function BrandProtectDesktop() {
  return (
    <section className="py-section">
      <div className="mx-auto max-w-[1100px] px-6">
        <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-[4fr_8fr]">
          <div>
            <BrandHead index="03" eyebrow="Protect plans" title="Protect what you’ve built." sub={<>{SUB}<Sample /></>} />
            <Reveal delay={0.08} className="mt-8">
              <AddToPlanButton id="warranty" tone="brand" pill label="Add after-care to my plan" shortLabel="After-care is in your plan" className="h-12" />
            </Reveal>
          </div>
          <PlanTable />
        </div>
      </div>
    </section>
  );
}

export function BrandProtectMobile() {
  const [i, setI] = React.useState(1);
  const plan = AFTERCARE_PLANS[i];
  const rows: { k: string; v: string | null }[] = [
    { k: "Price", v: plan.price },
    ...PLAN_MATRIX.map((r) => ({ k: r.k, v: r.v[i] })),
  ];
  return (
    <section className="px-5 py-14">
      <BrandHead small index="03" eyebrow="Protect plans" title="Protect what you’ve built." sub={<>{SUB}<Sample /></>} />
      <div data-fd-reveal role="group" aria-label="Choose a plan" className="mt-8 grid grid-cols-3 rounded-full bg-mist p-1">
        {AFTERCARE_PLANS.map((p, n) => (
          <button
            key={p.name}
            type="button"
            aria-pressed={n === i}
            onClick={() => setI(n)}
            className={cn("relative min-h-11 rounded-full text-[length:calc(15px*var(--fd-body-scale))] font-semibold transition-colors", n === i ? "text-ink" : "text-ink-2")}
          >
            {n === i && <motion.span layoutId="brand-protect-seg" transition={SPRING.ui} className="absolute inset-0 rounded-full bg-surface shadow-sm ring-1 ring-line" />}
            <span className="relative">{p.name}</span>
          </button>
        ))}
      </div>
      <motion.dl
        key={plan.name}
        data-fd-reveal
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: DUR.ui }}
        className="mt-4 border-t border-ink"
      >
        {rows.map((r) => (
          <div key={r.k} className="grid min-h-14 grid-cols-[1fr_auto] items-center gap-x-4 border-b border-line py-3">
            <dt className="text-[length:calc(15px*var(--fd-body-scale))] font-medium">{r.k}</dt>
            <dd className={cn("text-right text-[length:calc(15px*var(--fd-body-scale))] text-ink-2", r.k === "Price" && "font-mono text-ink")}>
              <Cell v={r.v} />
              {r.k === "Price" && r.v !== "Included" && <Sample />}
            </dd>
          </div>
        ))}
      </motion.dl>
      <div className="mt-6">
        <AddToPlanButton id="warranty" tone="brand" pill label="Add after-care to my plan" shortLabel="After-care is in your plan" className="h-12 w-full" />
      </div>
    </section>
  );
}
