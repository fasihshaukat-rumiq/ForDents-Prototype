"use client";

import { HeadingReveal } from "@/components/motion/heading-reveal";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlan } from "@/components/plan/plan-provider";
import { Reveal } from "@/components/site/shared";
import { useIsBrand } from "../shared/section-style";

export function FinalCta() {
  const plan = usePlan();
  const brand = useIsBrand();
  return (
    <section className={cn("bg-mist px-6 py-section", !brand && "text-center")}>
      <Reveal className={brand ? "mx-auto max-w-[1100px]" : undefined}>
        <HeadingReveal className={cn("max-w-[760px] text-[length:calc(40px*var(--fd-heading-scale))] font-semibold leading-[1.05] tracking-[-0.025em] md:text-[length:calc(64px*var(--fd-heading-scale))]", !brand && "mx-auto")}>
          {brand ? "Ready to plan your practice?" : "One plan. One team. Built by dentists."}
        </HeadingReveal>
        <div className={cn("mt-10 flex flex-wrap items-center gap-x-8 gap-y-4", !brand && "justify-center")}>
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

