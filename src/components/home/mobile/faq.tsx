"use client";

import { ArrowRight } from "lucide-react";
import { CHECKLIST, FAQS } from "@/lib/data";
import { Sample } from "@/components/site/shared";
import { USE_CUSTOM_ICONS } from "@/components/site/icons";
import { ToothMark } from "@/components/motion/dental-motion";
import { Accordion, PhoneHead } from "./ui";

/** FAQ on phones: the checklist card first (it is the one thing to do here), then the questions, all closed. */
export function PhoneFaq() {
  return (
    <section className="bg-mist px-5 py-14">
      <PhoneHead eyebrow="Frequently asked questions" title="You shouldn’t have to juggle vendors." sub="Straight answers on timing, costs, leases and equipment." />

      <div data-fd-reveal className="fd-card shadow-card mt-6 rounded-card border border-line bg-surface p-5">
        <span className="grid size-11 place-items-center rounded-full bg-brand text-white">
          <ToothMark className={USE_CUSTOM_ICONS ? "size-10" : "size-5"} />
        </span>
        <p className="mt-4 text-xl font-semibold tracking-tight">{CHECKLIST.title}</p>
        <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">{CHECKLIST.desc}</p>
        <a
          href="#faq"
          data-demo="The checklist download"
          className="group mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-btn bg-brand px-5 text-sm font-semibold text-white"
        >
          {CHECKLIST.cta} <ArrowRight className="size-4" />
        </a>
        <p className="mt-2 text-center text-xs text-ink-3">
          {CHECKLIST.note}
          <Sample />
        </p>
      </div>

      <Accordion
        data-fd-reveal
        data-fd-faq
        className="mt-6"
        items={FAQS.map((f, i) => ({
          id: `q${i}`,
          header: <span className="block text-[length:calc(17px*var(--fd-body-scale))] font-medium leading-snug">{f.q}</span>,
          body: (
            <p className="text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">
              {f.a}
              {f.sample && <Sample />}
            </p>
          ),
        }))}
      />
    </section>
  );
}
