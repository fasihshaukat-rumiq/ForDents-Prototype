"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoHeight, CtaPair, SectionTop, StageMeta, useStages } from "./shared";

const KEY = "fordents-journey-choice";

/** V4 Guided choice: four large buttons; choosing one swaps them for "Your plan" (a static timeline). Remembered on this device. */
export function JourneyV4() {
  const stages = useStages();
  const [choice, setChoice] = React.useState<string | null>(null);
  const [asked, setAsked] = React.useState(false);
  React.useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read after hydration
    if (saved && stages.some((s) => s.id === saved)) setChoice(saved);
    setAsked(true);
  }, [stages]);
  const pick = (id: string | null) => {
    setChoice(id);
    try {
      if (id) localStorage.setItem(KEY, id);
      else localStorage.removeItem(KEY);
    } catch {}
  };
  const stage = stages.find((s) => s.id === choice) ?? null;
  const heading = React.useRef<HTMLHeadingElement>(null);
  return (
    <section className="bg-mist py-14 md:py-section">
      <div className="mx-auto max-w-[1200px] px-5 md:px-6">
        <SectionTop />
        <div className="mt-10">
          <AutoHeight k={stage ? `plan-${stage.id}` : "choices"}>
            {!stage ? (
              <div role="group" aria-label="Where are you today?" className={cn("mx-auto grid max-w-[860px] gap-4 sm:grid-cols-2", !asked && "opacity-0")}>
                {stages.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => pick(s.id)}
                    className="group flex min-h-[112px] items-center gap-5 rounded-card border border-line bg-surface p-5 text-left transition-colors duration-300 hover:border-brand"
                  >
                    <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-tint text-brand">
                      <s.Icon aria-hidden className="size-6" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[length:calc(19px*var(--fd-body-scale))] font-semibold leading-snug">{s.name}</span>
                      <span className="mt-0.5 block text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-ink-2">{s.line}</span>
                    </span>
                    <ArrowRight aria-hidden className="size-5 shrink-0 text-ink-2 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-panel border border-line bg-surface p-6 md:p-10">
                <p className="text-[length:calc(13px*var(--fd-body-scale))] font-semibold uppercase tracking-[0.14em] text-brand">Your plan</p>
                <h3 ref={heading} tabIndex={-1} className="mt-2 text-[length:calc(28px*var(--fd-heading-scale))] font-semibold leading-[1.1] tracking-[-0.02em] outline-none md:text-[length:calc(36px*var(--fd-heading-scale))]">
                  {stage.name}
                </h3>
                <p className="mt-2 max-w-[640px] text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed text-ink-2">{stage.line}</p>
                {/* Static timeline: horizontal from md, vertical on phones. No animated bar. */}
                <ol className="mt-8 grid gap-0 md:auto-cols-fr md:grid-flow-col md:gap-4">
                  {stage.steps.map((s, i) => (
                    <li key={s.id} className="relative flex gap-4 pb-6 last:pb-0 md:block md:pb-0 md:pt-8">
                      <span aria-hidden className="absolute left-5 top-10 bottom-0 w-px bg-line last:hidden md:left-10 md:right-[-1rem] md:top-3 md:h-px md:w-auto md:bottom-auto" />
                      <span aria-hidden className="absolute left-3 top-1.5 hidden size-4 rounded-full border-2 border-brand bg-surface md:left-0 md:top-0.5 md:block" />
                      <span aria-hidden className="relative grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-brand md:hidden">
                        <s.Icon className="size-5" strokeWidth={1.75} />
                      </span>
                      <span className="block min-w-0 md:mt-1">
                        <span className="block font-mono text-[length:calc(12px*var(--fd-body-scale))] text-ink-2">{String(i + 1).padStart(2, "0")}</span>
                        <span className="block text-[length:calc(15px*var(--fd-body-scale))] font-semibold leading-snug">{s.name}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="mt-8 flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-end md:justify-between">
                  <StageMeta stage={stage} />
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <CtaPair stage={stage} />
                  </div>
                </div>
                <button type="button" onClick={() => pick(null)} className="mt-4 inline-flex min-h-11 items-center text-[length:calc(15px*var(--fd-body-scale))] font-medium text-brand underline underline-offset-4 hover:no-underline">
                  Change my answer
                </button>
              </div>
            )}
          </AutoHeight>
        </div>
      </div>
    </section>
  );
}
