"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoHeight, CtaPair, SectionTop, StageMeta, StepList, useStages } from "./shared";

/** V3 Four cards: click a card and its detail panel opens below the row (below the card on phones). Click again closes. */
export function JourneyV3() {
  const stages = useStages();
  const [open, setOpen] = React.useState<string | null>(null);
  const uid = React.useId();
  const activeIndex = stages.findIndex((s) => s.id === open);
  const stage = stages[Math.max(0, activeIndex)];
  return (
    <section className="bg-mist py-14 md:py-section">
      <div className="mx-auto max-w-[1200px] px-5 md:px-6">
        <SectionTop />
        {/* On phones the panel sits right after the tapped card (CSS order); from md it spans the row below the cards. */}
        <div className="mt-10 grid gap-4 md:grid-cols-4">
          {stages.map((s, i) => {
            const on = s.id === open;
            return (
              <button
                key={s.id}
                type="button"
                aria-expanded={on}
                aria-controls={`${uid}-panel`}
                onClick={() => setOpen(on ? null : s.id)}
                style={{ order: i * 2 }}
                className={cn(
                  "group flex min-h-[176px] flex-col items-start rounded-card border bg-surface p-5 text-left transition-[box-shadow,border-color] duration-300",
                  on ? "border-brand ring-2 ring-brand" : "border-line hover:border-ink/30",
                )}
              >
                <span className="grid size-11 place-items-center rounded-full bg-brand-tint text-brand">
                  <s.Icon aria-hidden className="size-5" strokeWidth={1.75} />
                </span>
                <span className="mt-4 text-[length:calc(18px*var(--fd-body-scale))] font-semibold leading-snug">{s.name}</span>
                <span className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-ink-2">{s.line}</span>
                <span className="mt-auto inline-flex min-h-11 items-center gap-1 pt-3 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-brand">
                  {on ? "Hide steps" : "See steps"}
                  <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-300", on && "rotate-180")} />
                </span>
              </button>
            );
          })}
          <div
            id={`${uid}-panel`}
            role="region"
            aria-label={open ? `${stage.name}: steps` : undefined}
            style={{ order: activeIndex >= 0 ? activeIndex * 2 + 1 : 99 }}
            className="md:col-span-4 md:!order-[99]"
          >
            <AutoHeight k={open ?? "none"} open={open !== null}>
              <div className="grid items-center gap-8 rounded-panel border border-line bg-surface p-6 md:grid-cols-[1fr_1.15fr] md:gap-12 md:p-10">
                <div className="flex flex-col">
                  <h3 className="text-[length:calc(28px*var(--fd-heading-scale))] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[length:calc(34px*var(--fd-heading-scale))]">{stage.name}</h3>
                  <StageMeta stage={stage} className="mt-8" />
                  <CtaPair stage={stage} stack className="mt-10" />
                </div>
                <StepList stage={stage} />
              </div>
            </AutoHeight>
          </div>
        </div>
      </div>
    </section>
  );
}
