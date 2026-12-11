"use client";

import { Reveal } from "@/components/site/shared";
import { usePlan } from "@/components/plan/plan-provider";

/** Closing call to action on phones: both actions stacked at full width. */
export function PhoneFinalCta() {
  const plan = usePlan();
  return (
    <section className="bg-mist px-5 py-14 text-center">
      <Reveal>
        <h2 className="text-[length:calc(36px*var(--fd-heading-scale))] font-semibold leading-[1.08] tracking-[-0.025em]">One plan. One team. Built by dentists.</h2>
        <div className="mt-8 flex flex-col gap-2">
          <button
            onClick={() => plan.setOpen(true)}
            className="inline-flex h-12 items-center justify-center rounded-full bg-brand text-[length:calc(17px*var(--fd-body-scale))] font-medium text-white"
          >
            Open my Practice Plan ({plan.items.length})
          </button>
          <a href="#visit" className="inline-flex min-h-12 items-center justify-center text-[length:calc(17px*var(--fd-body-scale))] text-brand">
            Book a visit
          </a>
        </div>
      </Reveal>
    </section>
  );
}
