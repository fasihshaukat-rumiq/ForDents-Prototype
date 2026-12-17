"use client";

import * as React from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { SCROLL_SMOOTH } from "@/lib/motion";
import { Reveal, Sample } from "@/components/site/shared";
import { useResponse } from "@/components/devtools/tweaks-provider";
import { TimelineProgress, useFx } from "@/components/motion/dental-motion";
import { BrandHead, TechLabel } from "./parts";

/** After-care on a dark (night) background, to break the long light run from here to the FAQ (QA 2026-12-17). false = the earlier mist.
 *  Lines, dots, labels and the tech tile are recoloured for dark by .fd-dark-section in globals.css; the content is unchanged. */
const AFTERCARE_DARK = true;
const SECTION_BG = AFTERCARE_DARK ? "fd-dark-section bg-night text-white" : "bg-mist";

/** The four beats of a service call. Triage hours come from Dev Tools > Content. */
function useSteps() {
  const { triageHours } = useResponse();
  return [
    { t: "0 min", k: "You call", d: "The service desk logs the fault and your ZIP." },
    { t: `${triageHours} hrs`, k: "Video triage", d: `A technician on video within ${triageHours} business hours.` },
    { t: "Next business day", k: "Technician on site", d: "Across Florida, Georgia, North & South Carolina." },
    { t: "Same day", k: "Loaner handpiece", d: "Shipped the day yours goes in for repair." },
  ];
}

function TechTile({ className }: { className?: string }) {
  return (
    <Reveal className={className} delay={0.08}>
      <div className="rounded-card bg-night p-6 text-white">
        <TechLabel dark>Service team</TechLabel>
        <p className="mt-3 text-[length:calc(22px*var(--fd-heading-scale))] font-semibold leading-snug tracking-[-0.01em]">Factory-trained US technicians</p>
        <p className="mt-1.5 text-[length:calc(14px*var(--fd-body-scale))] text-white/75">Our own people, based in the states we serve.</p>
      </div>
    </Reveal>
  );
}

function StepDot({ progress, at }: { progress: MotionValue<number>; at: number }) {
  const opacity = useTransform(progress, [Math.max(at - 0.02, 0), at + 0.0001], [at === 0 ? 1 : 0, 1]);
  return (
    <span aria-hidden className="absolute left-0 top-0 grid size-4 place-items-center rounded-full border-2 border-brand bg-surface">
      <motion.span className="size-2 rounded-full bg-brand" style={{ opacity }} />
    </span>
  );
}

export function BrandAftercareDesktop() {
  const steps = useSteps();
  const fx = useFx("timeline");
  const track = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 80%", "end 55%"] });
  const smooth = useSpring(scrollYProgress, SCROLL_SMOOTH);
  const full = useMotionValue(1);
  const progress = fx ? smooth : full;
  return (
    <section className={`${SECTION_BG} py-section`}>
      <div className="mx-auto max-w-[1100px] px-6">
        <div className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-[7fr_4fr]">
          <BrandHead
            index="02"
            eyebrow="After-care"
            title="When a chair goes down, here is what happens."
            sub={<>Our response times, in writing.<Sample /></>}
          />
          <TechTile />
        </div>
        <div ref={track} className="mt-16">
          <ol className="relative grid grid-cols-4 gap-8">
            <span aria-hidden className="absolute left-0 top-[7.5px] h-px w-[calc(75%+24px)] bg-line" />
            <motion.span aria-hidden className="absolute left-0 top-[7.5px] h-px w-[calc(75%+24px)] origin-left bg-brand" style={{ scaleX: progress }} />
            {steps.map((s, i) => (
              <li key={s.k} className="relative pt-9">
                <StepDot progress={progress} at={i / 3} />
                <Reveal delay={i * 0.06}>
                  <TechLabel className="block text-brand">{s.k}</TechLabel>
                  <p className="mt-2 text-[length:calc(26px*var(--fd-heading-scale))] font-semibold leading-tight tracking-[-0.01em] tabular-nums">
                    {s.t}
                  </p>
                  <p className="mt-1.5"><Sample className="ml-0" /></p>
                  <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">{s.d}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function BrandAftercareMobile() {
  const steps = useSteps();
  const list = React.useRef<HTMLOListElement>(null);
  return (
    <section className={`${SECTION_BG} px-5 py-14`}>
      <BrandHead small index="02" eyebrow="After-care" title="When a chair goes down, here is what happens." sub={<>Our response times, in writing.<Sample /></>} />
      <ol ref={list} className="relative mt-8">
        <TimelineProgress target={list} className="bottom-3 left-[11px] top-3" />
        {steps.map((s, i) => (
          <li key={s.k}>
            <Reveal delay={i * 0.04} className="relative py-4 pl-11">
              <span data-step-marker className="absolute left-0 top-5 grid size-[22px] place-items-center rounded-full border-2 border-brand bg-surface">
                <span className="size-2 rounded-full bg-brand" />
              </span>
              <p className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold leading-tight tracking-[-0.01em] tabular-nums">
                {s.t}
              </p>
              <p className="mt-1.5"><Sample className="ml-0" /></p>
              <TechLabel className="mt-1.5 block text-brand">{s.k}</TechLabel>
              <p className="mt-1.5 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">{s.d}</p>
            </Reveal>
          </li>
        ))}
      </ol>
      <TechTile className="mt-6" />
    </section>
  );
}
