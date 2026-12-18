"use client";

import { Check } from "lucide-react";
import { IconBadge } from "@/components/site/icons";
import { cn } from "@/lib/utils";
import { AFTERCARE_PLANS } from "@/lib/data";
import { AddToPlanButton } from "@/components/plan/plan-controls";
import { Sample } from "@/components/site/shared";
import { ToothMark } from "@/components/motion/dental-motion";
import { usePromise } from "../desktop/aftercare-promise";
import { Accordion, PhoneHead } from "./ui";

/** After-care promise: four response times in a 2 × 2 grid. */
export function PhonePromise() {
  const promise = usePromise();
  return (
    <section className="bg-night px-5 py-14 text-white">
      <PhoneHead
        dark
        eyebrow="After-care"
        title="When a chair goes down, so does your day."
        sub={
          <>
            So we put our response times in writing.
            <Sample dark />
          </>
        }
      />
      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-panel bg-white/10">
        {promise.map((p, i) => (
          <div key={p.t} data-fd-reveal style={{ ["--fd-i" as string]: i }} className="flex flex-col bg-night p-4">
            <IconBadge icon={p.icon} size="md" tone="dark" look="C" />
            <p className="mt-4 text-[length:calc(28px*var(--fd-heading-scale))] font-semibold leading-none tracking-[-0.02em]">{p.big}</p>
            <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] font-semibold">{p.t}</p>
            <p className="mt-1 text-[length:calc(13px*var(--fd-body-scale))] leading-relaxed text-white/65">{p.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * "Protect what you've built": the three plans as an accordion. Each plan's price (and its Sample tag) is in the
 * row itself, so it stays visible when the plan is closed. Sits right after the promise (the two are one story on phones),
 * but stays its own section so Dev Tools can still hide or reorder either one.
 */
export function PhoneProtect() {
  return (
    <section className="bg-mist px-5 py-14">
      <span className="grid size-12 place-items-center rounded-2xl bg-brand text-white">
        <ToothMark className="size-6" />
      </span>
      <PhoneHead
        className="mt-4"
        title="Protect what you’ve built."
        sub={
          <>
            After-care plans keep your equipment running, with technicians in the US. Prices are per operatory.
            <Sample />
          </>
        }
      />
      <Accordion
        data-fd-reveal
        className="mt-6"
        defaultOpen="Extended"
        items={AFTERCARE_PLANS.map((p) => ({
          id: p.name,
          header: (
            <span className="block">
              <span className="flex flex-wrap items-center gap-x-2">
                <span className="text-[length:calc(20px*var(--fd-heading-scale))] font-semibold">{p.name}</span>
                {p.featured && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">Popular</span>}
              </span>
              <span className="mt-0.5 block font-mono text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">
                {p.price}
                {p.price !== "Included" && <Sample />}
              </span>
            </span>
          ),
          body: (
            <div>
              <p className="text-[length:calc(15px*var(--fd-body-scale))] text-ink-2">{p.desc}</p>
              <ul className="mt-3 space-y-2.5">
                {p.rows.map((r) => (
                  <li key={r} className={cn("flex gap-3 text-[length:calc(15px*var(--fd-body-scale))]")}>
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          ),
        }))}
      />
      <div className="mt-6">
        <AddToPlanButton id="warranty" tone="brand" pill label="Add after-care to my plan" shortLabel="After-care is in your plan" className="h-12 w-full" />
      </div>
    </section>
  );
}
