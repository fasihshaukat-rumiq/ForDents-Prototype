"use client";

import { shine } from "@/components/motion/fx";
import { cn } from "@/lib/utils";
import { HeadingReveal } from "@/components/motion/heading-reveal";
import { CheckIcon } from "@/components/site/icons";
import { usePlan } from "@/components/plan/plan-provider";
import { MediaPlaceholder, Reveal, Sample } from "@/components/site/shared";

/*
  Final call to action (single-site mode). One rounded card in the theme's night tone, same container as the footer
  below (max 1024px, 20px sides), so the card's edges are the footer's content edges. 64px padding on desktop, 24px
  on phones. The earlier centred version stays in final-cta.tsx (used in full mode).
*/
export function FinalCtaCard() {
  const plan = usePlan();
  const n = plan.items.length;
  // White (was mist) since the FAQ above moved to mist (QA 2026-12-17): tinted sections never touch; the dark card carries it.
  return (
    <section className="bg-surface py-14 md:py-section">
      <div className="mx-auto max-w-[1024px] px-5">
        <Reveal>
          <div className="rounded-[32px] bg-night p-6 text-white md:p-16">
            <div className="grid gap-10 md:grid-cols-12 md:items-stretch md:gap-x-12">
              <div className="self-center md:col-span-7">
                <p className="text-[length:calc(13px*var(--fd-body-scale))] font-semibold uppercase tracking-[0.14em] text-white/90">Free · no obligation</p>
                <HeadingReveal className="mt-4 text-balance text-[length:calc(36px*var(--fd-heading-scale))] font-semibold leading-[1.05] tracking-[-0.025em] md:text-[length:calc(48px*var(--fd-heading-scale))]">
                  Ready to plan your practice?
                </HeadingReveal>
                <p className="mt-4 text-[length:calc(17px*var(--fd-body-scale))] leading-snug text-white/90">
                  Talk to a dentist about your space, equipment and budget. We reply within one business day.
                  <Sample dark />
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href="#visit"
                    className={cn("inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full bg-white px-7 text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-night transition-colors hover:bg-white/90", shine(true))}
                  >
                    Book a free call
                  </a>
                  <a
                    href="#visit"
                    className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full border border-white/60 px-6 text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Visit the showroom
                  </a>
                </div>
                {n > 0 && (
                  <button
                    onClick={() => plan.setOpen(true)}
                    className="mt-3 inline-flex min-h-11 items-center text-[length:calc(15px*var(--fd-body-scale))] font-medium text-white underline underline-offset-4 hover:no-underline"
                  >
                    Open my plan ({n})
                  </button>
                )}
                <ul className="mt-8 flex flex-col gap-y-2 text-[length:calc(13px*var(--fd-body-scale))] text-white/90 md:flex-row md:flex-wrap md:gap-x-5 md:flex-nowrap">
                  {["Hosted by a dentist", "Prices up front", "FL, GA, NC & SC"].map((t) => (
                    <li key={t} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <CheckIcon tone="dark" />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-white/90">
                  “I wish I’d had this when I opened mine.” Dr. Sheryar Khan
                  <Sample dark />
                </p>
              </div>
              {/* The showroom photo (same media as the Orlando showroom tile). On desktop it stretches to the height of the text block. */}
              <figure className="relative aspect-[4/3] overflow-hidden rounded-[20px] md:col-span-5 md:aspect-auto md:min-h-[300px]">
                <MediaPlaceholder label="Orlando showroom" media="tileShowroom" sizes="(min-width: 768px) 40vw, 100vw" className="absolute inset-0 !rounded-none" />
                <figcaption className="absolute bottom-3 left-3 inline-flex items-center rounded-full bg-night/80 px-3.5 py-1.5 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-white backdrop-blur">
                  Our Orlando showroom
                  <Sample dark />
                </figcaption>
              </figure>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
