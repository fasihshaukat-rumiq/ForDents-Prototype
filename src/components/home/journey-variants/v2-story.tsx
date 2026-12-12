"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import type { MediaKey } from "@/lib/media";
import { MediaPlaceholder } from "@/components/site/shared";
import { useMotionEnabled, useOsReducedMotion } from "@/components/devtools/tweaks-provider";
import { useViewport } from "../shared/use-active-version";
import { CtaPair, FADE, StageMeta, StepList, useStages, type JStage } from "./shared";

const MEDIA: Record<string, MediaKey> = { opening: "building", acquiring: "operatoryDesk", expanding: "operatoryRoom", service: "technician" };

function Detail({ stage, compact }: { stage: JStage; compact?: boolean }) {
  return (
    <div>
      <MediaPlaceholder label={stage.name} media={MEDIA[stage.id]} sizes="(min-width: 768px) 60vw, 100vw" className={cn("w-full !rounded-panel", compact ? "aspect-[16/6] max-h-[26svh]" : "aspect-[16/9]")} />
      <h3 className="mt-6 text-[length:calc(28px*var(--fd-heading-scale))] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[length:calc(34px*var(--fd-heading-scale))]">{stage.name}</h3>
      <p className="mt-2 text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed text-ink-2">{stage.line}</p>
      <StepList stage={stage} limit={3} className="mt-5" />
      <StageMeta stage={stage} className="mt-5" />
      <CtaPair stage={stage} className="mt-6" />
    </div>
  );
}

function Head() {
  return (
    <>
      <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold text-brand">Your journey</p>
      <h2 className="mt-2 text-[length:calc(36px*var(--fd-heading-scale))] font-semibold leading-[1.05] tracking-[-0.02em] md:text-[length:calc(48px*var(--fd-heading-scale))]">Where are you today?</h2>
    </>
  );
}

/** Sticky stage list on the left; scrolling changes the stage and the right side crossfades. */
function Story({ stages }: { stages: JStage[] }) {
  const outer = React.useRef<HTMLDivElement>(null);
  const [idx, setIdx] = React.useState(0);
  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setIdx(Math.min(stages.length - 1, Math.max(0, Math.floor(p * stages.length)))));
  const go = (i: number) => {
    const el = outer.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / stages.length) * span, behavior: "smooth" });
  };
  const stage = stages[idx];
  return (
    <div ref={outer} className="relative h-[400svh]">
      <div className="sticky top-14 flex h-[calc(100svh-3.5rem)] items-center">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <Head />
            <ul className="mt-8 border-t border-line">
              {stages.map((s, i) => (
                <li key={s.id} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={i === idx ? "step" : undefined}
                    className={cn("flex min-h-14 w-full items-center gap-3 text-left text-[length:calc(17px*var(--fd-body-scale))] transition-colors duration-300", i === idx ? "font-semibold text-ink" : "text-ink-2 hover:text-ink")}
                  >
                    <span aria-hidden className={cn("h-6 w-0.5 rounded-full transition-colors duration-300", i === idx ? "bg-brand" : "bg-transparent")} />
                    <s.Icon aria-hidden className="size-5" strokeWidth={1.75} />
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-8">
            <div className="relative">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div key={stage.id} {...FADE}>
                  <Detail stage={stage} compact />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Reduced motion and phones: four stacked blocks, nothing sticky. */
function Stacked({ stages }: { stages: JStage[] }) {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-section">
      <Head />
      <div className="mt-10 space-y-14">
        {stages.map((s) => (
          <article key={s.id} aria-label={s.name} className="grid gap-8 border-t border-line pt-10 md:grid-cols-2 md:gap-12">
            <MediaPlaceholder label={s.name} media={MEDIA[s.id]} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[16/10] w-full !rounded-panel" />
            <div>
              <h3 className="text-[length:calc(28px*var(--fd-heading-scale))] font-semibold leading-[1.1] tracking-[-0.02em]">{s.name}</h3>
              <p className="mt-2 text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed text-ink-2">{s.line}</p>
              <StepList stage={s} limit={3} className="mt-5" />
              <StageMeta stage={s} className="mt-5" />
              <CtaPair stage={s} className="mt-6" />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function JourneyV2() {
  const stages = useStages();
  const view = useViewport();
  const reduced = useOsReducedMotion();
  const motionOn = useMotionEnabled();
  const sticky = view === "desktop" && !reduced && motionOn;
  return <section className="bg-mist">{sticky ? <Story stages={stages} /> : <Stacked stages={stages} />}</section>;
}
