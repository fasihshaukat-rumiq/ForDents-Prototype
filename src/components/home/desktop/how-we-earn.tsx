"use client";

import { BadgeCheck, Handshake, PackageCheck } from "lucide-react";
import { Reveal, Sample } from "@/components/site/shared";
import { SectionHead } from "./section-head";

export const PAID = [
  {
    icon: PackageCheck,
    t: "On equipment",
    d: "We earn a margin on the equipment we sell, like any dealer. The difference: our prices are on this page.",
  },
  {
    icon: Handshake,
    t: "From partners, disclosed",
    d: "Some partners pay us a referral fee. We tell you which ones, and how much, before you choose them.",
  },
  {
    icon: BadgeCheck,
    t: "Never for advice",
    d: "Planning calls, the lease evaluation and the floor-plan review are free. Keep your own lender, contractor or software if you prefer.",
  },
];

export function HowWePaid() {
  return (
    <section className="py-section">
      <div className="mx-auto max-w-[1100px] px-6">
        <SectionHead
          eyebrow="Straight answers"
          title="How For Dents gets paid."
          sub={
            <>
              Dentists told us they never knew who their rep really worked for. So here it is.
              <Sample />
            </>
          }
        />
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {PAID.map((p, i) => (
            <Reveal key={p.t} delay={i * 0.06}>
              <div className="fd-card shadow-card flex h-full flex-col rounded-panel bg-mist p-8">
                <span className="grid size-12 place-items-center rounded-2xl bg-surface text-brand ring-1 ring-line">
                  <p.icon className="size-6" strokeWidth={1.75} />
                </span>
                <h3 className="mt-6 text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.t}</h3>
                <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">{p.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
