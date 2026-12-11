"use client";

import { Sample } from "@/components/site/shared";
import { PAID } from "../desktop/how-we-earn";
import { Accordion, PhoneHead } from "./ui";

/** "How For Dents gets paid" on phones: the three answers as an accordion, the first one open. */
export function PhoneHowWePaid() {
  return (
    <section className="px-5 py-14">
      <PhoneHead
        eyebrow="Straight answers"
        title="How For Dents gets paid."
        sub={
          <>
            Dentists told us they never knew who their rep really worked for. So here it is.
            <Sample />
          </>
        }
      />
      <Accordion
        className="mt-6"
        defaultOpen={PAID[0].t}
        items={PAID.map((p) => ({
          id: p.t,
          header: (
            <span className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mist text-brand ring-1 ring-line">
                <p.icon className="size-5" strokeWidth={1.75} />
              </span>
              <span className="text-[length:calc(18px*var(--fd-heading-scale))] font-semibold">{p.t}</span>
            </span>
          ),
          body: <p className="pl-[52px] text-[length:calc(16px*var(--fd-body-scale))] leading-relaxed text-ink-2">{p.d}</p>,
        }))}
      />
    </section>
  );
}
