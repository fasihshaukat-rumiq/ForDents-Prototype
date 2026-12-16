"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Pause, Play, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { PHASES, SERVICES, STAGES } from "@/lib/data";
import { DUR, EASE, SPRING } from "@/lib/motion";
import { usePhaseIcons, useStageIcons, type StageId } from "@/lib/icon-set";
import { STAGE_META, useJourneyTour } from "@/components/site/journey";
import { Sample } from "@/components/site/shared";
import { ToothMark, flyToPlan, useFx } from "@/components/motion/dental-motion";
import { usePlan } from "@/components/plan/plan-provider";
import { useJourneyState } from "../shared/home-state";
import { useActiveVersion } from "../shared/use-active-version";
import { PhoneHead } from "./ui";

const DWELL = 5;
const ROW = 60; // px per phase row; the tooth marker moves in these steps

/**
 * "Where are you today?" on phones: four stages as a segmented control, the chosen stage's detail below with
 * a vertical list of the seven phases. The tour still advances by itself (5s a stage, progress bar under the
 * active stage). It stops for good when a stage is tapped, and pauses while a finger is on the stage row,
 * when scrolled away or when the tab is hidden. The Pause button stays.
 */
export function PhoneJourney() {
  const store = useJourneyState();
  const active = useActiveVersion("mobile");
  const { fx, ref, stageId, stage, index, touring, setTouring, setHeld, tour, running, pick } = useJourneyTour(store, active);
  const marker = useFx("path"); // the tooth marker only glides when the phase path effect is on
  const uid = React.useId();
  const plan = usePlan();
  const STAGE_ICONS = useStageIcons();
  const PHASE_ICONS = usePhaseIcons();
  const meta = STAGE_META[stage.id];
  const services = stage.phases.map((p) => SERVICES.find((s) => s.group === p)!).filter(Boolean);
  const allIn = services.every((s) => plan.has(s.id));
  const firstActive = Math.max(0, PHASES.findIndex((p) => (stage.phases as readonly string[]).includes(p)));

  return (
    <section className="bg-mist px-5 py-14">
      <PhoneHead eyebrow="Your journey" title="Where are you today?" sub="Pick your stage to see the phases ahead. One team covers all of them." />

      <div
        ref={ref}
        data-fd-reveal
        data-fd-journey-card
        className="relative isolate mt-8 overflow-hidden rounded-[28px] bg-night text-white shadow-[0_24px_60px_-36px_rgba(11,17,20,0.25)]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 50% at 100% 0%, color-mix(in oklab, var(--fd-glow) 16%, transparent), transparent 70%), radial-gradient(70% 60% at 0% 100%, var(--fd-night-wash, color-mix(in oklab, var(--fd-brand) 55%, transparent)), transparent 70%)",
          }}
        />

        <div className="p-4 pb-0">
          <p className="px-1 text-[length:calc(12px*var(--fd-body-scale))] font-semibold uppercase tracking-[0.14em] text-white/60">Choose your stage</p>
          {/* Segmented control. A finger on the row pauses the tour (touchstart/touchend). */}
          <div
            role="tablist"
            aria-orientation="horizontal"
            aria-label="Practice stage"
            className="mt-3 grid grid-cols-4 gap-1 rounded-2xl bg-white/[0.06] p-1"
            onTouchStart={() => setHeld(true)}
            onTouchEnd={() => setHeld(false)}
            onTouchCancel={() => setHeld(false)}
            onFocus={() => setTouring(false)}
          >
            {STAGES.map((s, i) => {
              const on = s.id === stageId;
              const Icon = STAGE_ICONS[s.id as StageId];
              return (
                <button
                  key={s.id}
                  id={`${uid}-tab-${s.id}`}
                  role="tab"
                  aria-selected={on}
                  aria-controls={`${uid}-panel`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => pick(s.id)}
                  onKeyDown={(e) => {
                    const last = STAGES.length - 1;
                    const to = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : -1;
                    if (to < 0) return;
                    e.preventDefault();
                    pick(STAGES[to].id);
                    document.getElementById(`${uid}-tab-${STAGES[to].id}`)?.focus();
                  }}
                  className="relative flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl px-1 pb-2 pt-1.5 text-center outline-none focus-visible:ring-2 focus-visible:ring-glow"
                >
                  {on && (
                    <motion.span
                      layoutId={`${uid}-active`}
                      className="absolute inset-0 rounded-xl bg-white/[0.12] ring-1 ring-white/15"
                      transition={SPRING.ui}
                    />
                  )}
                  <Icon className={cn("relative size-5", on ? "text-glow" : "text-white/60")} strokeWidth={1.5} aria-hidden />
                  <span className={cn("relative text-[length:calc(12px*var(--fd-body-scale))] font-semibold leading-tight", on ? "text-white" : "text-white/65")}>{s.label}</span>
                  {/* tour progress under the active stage */}
                  {on && tour && (
                    <span aria-hidden className="absolute inset-x-3 bottom-1 h-[3px] overflow-hidden rounded-full bg-white/10">
                      <motion.span
                        key={`p-${stageId}-${running}`}
                        className="absolute inset-0 origin-left rounded-full bg-glow"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: running ? 1 : 0 }}
                        transition={{ duration: running ? DWELL : 0, ease: "linear" }}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {fx && (
            <button
              onClick={() => setTouring(!touring)}
              className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-[length:calc(13px*var(--fd-body-scale))] text-white/60"
            >
              {touring ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current" />}
              {touring ? "Pause tour" : "Play tour"}
            </button>
          )}
        </div>

        <div id={`${uid}-panel`} role="tabpanel" aria-live={touring ? "off" : "polite"} aria-labelledby={`${uid}-tab-${stage.id}`} className="p-5 pt-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stage.id}
              initial={fx ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={fx ? { opacity: 0 } : undefined}
              transition={{ duration: DUR.ui, ease: EASE.ui }}
            >
              <p className="text-[length:calc(13px*var(--fd-body-scale))] font-medium tabular-nums text-glow">
                Stage {String(index + 1).padStart(2, "0")} of {String(STAGES.length).padStart(2, "0")}
              </p>
              <h3 className="mt-1.5 text-[length:calc(26px*var(--fd-heading-scale))] font-semibold leading-tight tracking-[-0.02em]">{stage.title}</h3>
              {/* min height covers the longest description, so changing stage never moves what is below */}
              <p className="mt-2 min-h-[5.5rem] text-[length:calc(16px*var(--fd-body-scale))] leading-relaxed text-white/70">{stage.desc}</p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4">
                <div>
                  <dt className="text-[length:calc(12px*var(--fd-body-scale))] uppercase tracking-[0.12em] text-white/60">Phases</dt>
                  <dd className="mt-1 text-[length:calc(20px*var(--fd-body-scale))] font-semibold tabular-nums">
                    {stage.phases.length} <span className="text-white/60">of {PHASES.length}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[length:calc(12px*var(--fd-body-scale))] uppercase tracking-[0.12em] text-white/60">Typical timeline</dt>
                  <dd className="mt-1 text-[length:calc(20px*var(--fd-body-scale))] font-semibold">
                    {meta.time}
                    <Sample dark />
                  </dd>
                </div>
              </dl>
            </motion.div>
          </AnimatePresence>

          {/* Vertical phase list: all seven phases, so the card keeps one height. The tooth marker rides the rail to the first phase of the stage. */}
          <ol data-fd-phase-path aria-label="Phases in this stage" className="relative mt-6 rounded-2xl bg-white/[0.04] py-1 ring-1 ring-white/[0.08]">
            <span aria-hidden className="absolute bottom-[30px] left-[31px] top-[30px] w-px bg-white/15" />
            <span
              aria-hidden
              className="absolute left-[18px] z-10 grid size-7 place-items-center rounded-full bg-glow text-ink shadow-[0_0_20px_color-mix(in_oklab,var(--fd-glow)_45%,transparent)]"
              style={{ top: 4 + (ROW - 28) / 2, transform: `translateY(${firstActive * ROW}px)`, transition: marker ? `transform ${DUR.drawer}s cubic-bezier(0.16,1,0.3,1)` : undefined }}
            >
              <ToothMark className="size-4" />
            </span>
            {PHASES.map((p) => {
              const on = (stage.phases as readonly string[]).includes(p);
              const svc = SERVICES.find((s) => s.group === p);
              const Icon = PHASE_ICONS[p];
              return (
                <li key={p} style={{ height: ROW }} className={cn("relative flex items-center gap-3 pl-4 pr-3 transition-opacity duration-200", on ? "opacity-100" : "opacity-40")}>
                  <span className={cn("relative grid size-8 shrink-0 place-items-center rounded-full ring-1", on ? "bg-white/10 ring-white/25" : "ring-white/10")}>
                    <Icon className={cn("size-4", on ? "text-glow" : "text-white/70")} strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="min-w-0 text-[length:calc(14px*var(--fd-body-scale))] leading-snug">
                    <span className="block font-medium">{svc?.phase ?? p}</span>
                    <span className="block truncate text-white/55">{on ? svc?.partner : "Not in this stage"}</span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 flex flex-col gap-3">
            <a href={stage.href} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-glow px-6 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-ink">
              {stage.cta}
              <ArrowRight className="size-4" />
            </a>
            <button
              onClick={(e) => {
                if (allIn) return plan.setOpen(true);
                flyToPlan(e.currentTarget);
                plan.addMany(services.map((s) => s.id));
              }}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-[length:calc(15px*var(--fd-body-scale))] font-medium text-white ring-1 ring-white/25"
            >
              {allIn ? <Check className="size-4 text-glow" /> : <Plus className="size-4" />}
              {allIn ? "All in your plan" : `Add all ${services.length} phases to my plan`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
