"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/site/shared";
import { AutoHeight, CtaPair, SectionTop, StageMeta, StepList, useStages, useStageSelection } from "./shared";

/** V1 Quiet tabs: a segmented control under the heading, one panel below. Arrow keys move between tabs. */
export function JourneyV1() {
  const stages = useStages();
  const { id, index, select } = useStageSelection(stages);
  const uid = React.useId();
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const stage = stages[index];
  const onKey = (e: React.KeyboardEvent) => {
    const to = e.key === "ArrowRight" || e.key === "ArrowDown" ? (index + 1) % stages.length : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (index - 1 + stages.length) % stages.length : e.key === "Home" ? 0 : e.key === "End" ? stages.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    select(stages[to].id);
    refs.current[to]?.focus();
  };
  return (
    <section className="bg-mist py-14 md:py-section">
      <div className="mx-auto max-w-[1200px] px-5 md:px-6">
        <SectionTop />
        <div className="mt-10 flex justify-center">
          <div role="tablist" aria-label="Your stage" onKeyDown={onKey} className="grid w-full grid-cols-2 gap-1 rounded-[28px] bg-surface p-1 ring-1 ring-line sm:inline-flex sm:w-auto sm:rounded-full">
            {stages.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => void (refs.current[i] = el)}
                role="tab"
                id={`${uid}-tab-${s.id}`}
                aria-selected={s.id === id}
                aria-controls={`${uid}-panel`}
                tabIndex={s.id === id ? 0 : -1}
                onClick={() => select(s.id)}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[length:calc(15px*var(--fd-body-scale))] font-medium transition-colors duration-300",
                  s.id === id ? "bg-night text-white" : "text-ink-2 hover:text-ink",
                )}
              >
                <s.Icon aria-hidden className="size-4" />
                {s.tab}
              </button>
            ))}
          </div>
        </div>
        <Reveal className="mt-8">
          <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${id}`} tabIndex={0} className="overflow-hidden rounded-panel border border-line bg-surface outline-none focus-visible:ring-2 focus-visible:ring-brand">
            <AutoHeight k={stage.id}>
              <div className="grid items-center gap-8 p-6 md:grid-cols-[1fr_1.15fr] md:gap-12 md:p-10">
                <div className="flex flex-col">
                  <h3 className="text-[length:calc(28px*var(--fd-heading-scale))] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[length:calc(40px*var(--fd-heading-scale))]">{stage.name}</h3>
                  <p className="mt-3 text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed text-ink-2">{stage.line}</p>
                  <StageMeta stage={stage} className="mt-8" />
                  <CtaPair stage={stage} stack className="mt-10" />
                </div>
                <StepList stage={stage} />
              </div>
            </AutoHeight>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
