"use client";

import { HeadingReveal } from "@/components/motion/heading-reveal";
import { Reveal } from "@/components/site/shared";
import { usePlan } from "@/components/plan/plan-provider";
import { cn } from "@/lib/utils";
import { useIsBrand } from "../shared/section-style";

/** Closing call to action on phones: both actions stacked at full width. */
export function PhoneFinalCta() {
  const plan = usePlan();
  const brand = useIsBrand();
  return (
    <section className={cn("bg-mist px-5 py-14", !brand && "text-center")}>
      <Reveal>
        <HeadingReveal className="text-[length:calc(36px*var(--fd-heading-scale))] font-semibold leading-[1.08] tracking-[-0.025em]">{brand ? "Ready to plan your practice?" : "One plan. One team. Built by dentists."}</HeadingReveal>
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
