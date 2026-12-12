"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SERVICES, STAGES, type Phase } from "@/lib/data";
import { usePhaseIcons, useStageIcons, type StageId } from "@/lib/icon-set";
import { usePlan } from "@/components/plan/plan-provider";
import { Reveal, Sample } from "@/components/site/shared";
import { useJourneyState } from "../shared/home-state";

/*
  Shared pieces of the four Journey variants (?journey=1|2|3|4). One motion timing everywhere: 300 ms, ease
  [0.22, 1, 0.36, 1], opacity plus at most 8px of travel. Nothing autoplays; nothing moves unless the visitor acts or scrolls.
  The stage data is the existing STAGES / SERVICES; only the copy is rewritten.
*/

export const T = { duration: 0.3, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] };
export const FADE = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: T,
};

const COPY: Record<string, { tab: string; name: string; line: string; cta: string; time: string; href?: string }> = {
  opening: { tab: "Opening", name: "Opening a new practice", line: "From finding a space to your first patient, with one team beside you.", cta: "Plan my opening", time: "9–12 months" },
  acquiring: { tab: "Buying", name: "Buying a practice", line: "A lease review, an equipment audit and the upgrades worth making.", cta: "Review a practice I’m buying", time: "3–6 months" },
  expanding: { tab: "Expanding", name: "Adding rooms or a new site", line: "More operatories, a digital upgrade or a second location.", cta: "Plan my expansion", time: "2–6 months" },
  service: { tab: "Service", name: "Equipment needs attention", line: "Video triage, a technician visit or a handpiece pickup.", cta: "Request service", time: "Same week", href: "#aftercare" },
};

export type JStep = { id: string; name: string; line: string; Icon: React.ElementType };
export type JStage = { id: string; tab: string; name: string; line: string; cta: string; href: string; time: string; Icon: React.ElementType; steps: JStep[] };

export function useStages(): JStage[] {
  const phaseIcons = usePhaseIcons();
  const stageIcons = useStageIcons();
  return React.useMemo(
    () =>
      STAGES.map((s) => {
        const c = COPY[s.id];
        const steps = s.phases
          .map((p) => SERVICES.find((x) => x.group === p))
          .filter((x): x is (typeof SERVICES)[number] => !!x)
          .map((x) => ({ id: x.id, name: x.phase, line: x.headline, Icon: phaseIcons[x.group as Phase] }));
        return { id: s.id, tab: c.tab, name: c.name, line: c.line, cta: c.cta, href: c.href ?? s.href, time: c.time, Icon: stageIcons[s.id as StageId], steps };
      }),
    [phaseIcons, stageIcons],
  );
}

/** The chosen stage, shared with the other Journey copies and the hero's path chips. A choice stops the old auto-tour. */
export function useStageSelection(stages: JStage[]) {
  const j = useJourneyState();
  const id = j.stageId ?? stages[0].id;
  const select = React.useCallback(
    (next: string) => {
      j.setTouring(false);
      j.setStageId(next);
    },
    [j],
  );
  return { id, index: Math.max(0, stages.findIndex((s) => s.id === id)), select };
}

export function SectionTop() {
  return (
    <Reveal className="text-center">
      <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold text-brand">Your journey</p>
      <h2 className="mt-2 text-[length:calc(36px*var(--fd-heading-scale))] font-semibold leading-[1.05] tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">Where are you today?</h2>
      <p className="mx-auto mt-4 max-w-[620px] text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed text-ink-2 md:text-[length:calc(19px*var(--fd-body-scale))]">
        Pick your stage and see the steps ahead. One team covers all of them.
      </p>
    </Reveal>
  );
}

/** Numbered vertical list of steps: icon, name, one line. */
export function StepList({ stage, limit, className }: { stage: JStage; limit?: number; className?: string }) {
  const steps = limit ? stage.steps.slice(0, limit) : stage.steps;
  const more = stage.steps.length - steps.length;
  return (
    <div className={className}>
      <ol className="divide-y divide-line border-y border-line">
        {steps.map((s, i) => (
          <li key={s.id} className="flex items-center gap-4 py-3">
            <span aria-hidden className="w-5 shrink-0 font-mono text-[length:calc(12px*var(--fd-body-scale))] text-ink-2">{String(i + 1).padStart(2, "0")}</span>
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-brand">
              <s.Icon className="size-5" strokeWidth={1.75} />
            </span>
            <span className="min-w-0">
              <span className="block text-[length:calc(16px*var(--fd-body-scale))] font-semibold leading-snug">{s.name}</span>
              <span className="block text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-ink-2">{s.line}</span>
            </span>
          </li>
        ))}
      </ol>
      {more > 0 && <p className="mt-3 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">…and {more} more {more === 1 ? "step" : "steps"}.</p>}
    </div>
  );
}

/** Typical timeline and the one contact. */
export function StageMeta({ stage, className }: { stage: JStage; className?: string }) {
  return (
    <dl className={cn("grid gap-x-8 gap-y-3 sm:grid-cols-2", className)}>
      <div>
        <dt className="text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">Typical timeline</dt>
        <dd className="mt-0.5 text-[length:calc(16px*var(--fd-body-scale))] font-semibold">
          {stage.time}
          <Sample />
        </dd>
      </div>
      <div>
        <dt className="text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">Your contact</dt>
        <dd className="mt-0.5 text-[length:calc(16px*var(--fd-body-scale))] font-semibold">One person for every step</dd>
      </div>
    </dl>
  );
}

/** Primary link plus "Add these steps to my plan". Singular wording for a single step. */
export function CtaPair({ stage, className, stack }: { stage: JStage; className?: string; stack?: boolean }) {
  const plan = usePlan();
  const ids = stage.steps.map((s) => s.id);
  const allIn = ids.every((id) => plan.has(id));
  const one = ids.length === 1;
  return (
    <div className={cn("flex flex-col gap-3", !stack && "sm:flex-row sm:flex-wrap sm:items-center", stack && "items-stretch sm:items-start", className)}>
      <a
        href={stage.href}
        className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand px-6 text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white hover:bg-brand-hover"
      >
        {stage.cta}
        <ArrowRight aria-hidden className="size-4" />
      </a>
      <button
        type="button"
        onClick={() => (allIn ? plan.setOpen(true) : plan.addMany(ids))}
        className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-5 text-[length:calc(15px*var(--fd-body-scale))] font-medium text-ink hover:border-ink/30"
      >
        {allIn ? <Check aria-hidden className="size-4 text-brand" /> : <Plus aria-hidden className="size-4" />}
        {allIn ? "In your plan" : one ? "Add this step to my plan" : "Add these steps to my plan"}
      </button>
    </div>
  );
}

/**
  Wraps content whose height changes with `k`: the old content fades out as the new fades in (300 ms), and the box
  animates to the new height instead of jumping. `open={false}` collapses it to zero height.
*/
export function AutoHeight({ k, open = true, children, className }: { k: string; open?: boolean; children: React.ReactNode; className?: string }) {
  const [h, setH] = React.useState<number | null>(null);
  const roRef = React.useRef<ResizeObserver | null>(null);
  const measure = React.useCallback((el: HTMLDivElement | null) => {
    roRef.current?.disconnect();
    if (!el) return;
    setH(el.offsetHeight);
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    roRef.current = ro;
  }, []);
  React.useEffect(() => () => roRef.current?.disconnect(), []);
  return (
    <motion.div
      className={cn("relative overflow-hidden", className)}
      initial={false}
      animate={{ height: open ? (h ?? "auto") : 0 }}
      transition={T}
      aria-hidden={!open || undefined}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {open && (
          <motion.div key={k} ref={measure} {...FADE}>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
