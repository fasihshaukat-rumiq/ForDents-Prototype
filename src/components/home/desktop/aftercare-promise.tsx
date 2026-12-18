"use client";

import { HeadingReveal } from "@/components/motion/heading-reveal";
import { IconBadge, SERVICE_ICONS } from "@/components/site/icons";
import { useResponse } from "@/components/devtools/tweaks-provider";
import { Reveal, Sample } from "@/components/site/shared";

const PROMISE = [
  { icon: SERVICE_ICONS.triage, big: "4 hrs", t: "Video triage", d: "A technician on video within 4 business hours." },
  { icon: SERVICE_ICONS.aftercare, big: "Next day", t: "On-site visit", d: "Next business day across Florida, Georgia, North & South Carolina." },
  { icon: SERVICE_ICONS.loaner, big: "Same day", t: "Loaner handpieces", d: "Shipped the day yours goes in for repair." },
  { icon: SERVICE_ICONS.warranty, big: "US", t: "Our own technicians", d: "Factory-trained, based in the states we serve." },
];

/** The four promises, with the triage time from Dev Tools content. Shared with the phone copy. */
export function usePromise() {
  const { triageHours } = useResponse();
  return PROMISE.map((p, i) =>
    i === 0 ? { ...p, big: `${triageHours} hrs`, d: `A technician on video within ${triageHours} business hours.` } : p,
  );
}

export function AfterCarePromise() {
  const promise = usePromise();
  return (
    <section className="bg-night py-section text-white">
      <div className="mx-auto max-w-[1100px] px-6">
        <Reveal className="text-center">
          <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold text-glow">After-care</p>
          <HeadingReveal className="mt-2 text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            When a chair goes down, so does your day.
          </HeadingReveal>
          <p className="mx-auto mt-4 max-w-[640px] text-[length:calc(19px*var(--fd-body-scale))] leading-relaxed text-white/70">
            So we put our response times in writing.
            <Sample dark />
          </p>
        </Reveal>
        <div className="mt-14 grid gap-px overflow-hidden rounded-panel bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {promise.map((p, i) => (
            <Reveal key={p.t} delay={i * 0.06} className="bg-night">
              <div className="flex h-full flex-col p-7">
                <IconBadge icon={p.icon} size="lg" tone="dark" look="C" />
                <p className="mt-6 text-[length:calc(36px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em]">{p.big}</p>
                <p className="mt-1 font-semibold">{p.t}</p>
                <p className="mt-1.5 text-[length:calc(14px*var(--fd-body-scale))] leading-relaxed text-white/65">{p.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
