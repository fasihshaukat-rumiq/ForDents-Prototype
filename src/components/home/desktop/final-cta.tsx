"use client";

import { ChevronRight } from "lucide-react";
import { usePlan } from "@/components/plan/plan-provider";
import { Reveal } from "@/components/site/shared";

export function FinalCta() {
  const plan = usePlan();
  return (
    <section className="bg-mist px-6 py-section text-center">
      <Reveal>
        <h2 className="mx-auto max-w-[760px] text-[length:calc(40px*var(--fd-heading-scale))] font-semibold leading-[1.05] tracking-[-0.025em] md:text-[length:calc(64px*var(--fd-heading-scale))]">
          One plan. One team. Built by dentists.
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <button
            onClick={() => plan.setOpen(true)}
            className="inline-flex h-12 items-center rounded-full bg-brand px-7 text-[length:calc(17px*var(--fd-body-scale))] font-medium text-white hover:bg-brand-hover"
          >
            Open my Practice Plan ({plan.items.length})
          </button>
          <a href="#visit" className="group inline-flex min-h-11 items-center gap-1 text-[length:calc(17px*var(--fd-body-scale))] text-brand">
            Book a visit <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </Reveal>
    </section>
  );
}

