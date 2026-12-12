"use client";

import { CalendarCheck } from "lucide-react";
import { Reveal } from "@/components/site/shared";

/** Slim call-to-action band after the payment calculator (single-site mode). Same container as the calculator above. */
export function PlanningBand() {
  return (
    <section className="bg-surface py-8 md:py-10">
      <div className="mx-auto max-w-[1100px] px-6 max-md:px-5">
        <Reveal>
          <div className="flex flex-col gap-4 rounded-card border border-line bg-mist p-6 md:flex-row md:items-center md:gap-6">
            <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-tint text-brand">
              <CalendarCheck className="size-6" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="text-[length:calc(18px*var(--fd-body-scale))] font-semibold leading-snug">Not sure which pack fits?</p>
              <p className="mt-0.5 text-[length:calc(15px*var(--fd-body-scale))] leading-snug text-ink-2">Get a free 30-minute planning call with a dentist.</p>
            </div>
            <a
              href="#visit"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-brand px-7 text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white hover:bg-brand-hover md:ml-auto"
            >
              Book a call
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
