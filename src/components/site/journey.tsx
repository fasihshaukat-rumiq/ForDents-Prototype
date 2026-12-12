"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowRight, Check, Pause, Play, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SERVICES, STAGES, type Phase } from "@/lib/data";
import { usePhaseIcons, useStageIcons, type StageId } from "@/lib/icon-set";
import { DUR, EASE, SPRING, STAGGER } from "@/lib/motion";
import { PhasePath, useFx } from "@/components/motion/dental-motion";
import { usePlan } from "@/components/plan/plan-provider";
import { flyToPlan } from "@/components/motion/dental-motion";
import { Sample } from "./shared";

/** Copy for each stage (icons come from useStageIcons so Dev Tools can change them). */
export const STAGE_META: Record<string, { sub: string; time: string }> = {
  opening: { sub: "From lease to opening day", time: "9–12 months" },
  acquiring: { sub: "Buy, audit and upgrade", time: "3–6 months" },
  expanding: { sub: "More rooms or a new site", time: "2–6 months" },
  service: { sub: "Repairs and after-care", time: "Same week" },
};

/** Seconds each stage shows before the tour moves on. */
const DWELL = 5;

/**
 * "Where are you today?" A dark feature card: stages on the left (they play as a
 * short tour), the chosen stage on the right with its timeline, phase path and the
 * partner for each phase. Stops for good when the visitor clicks or tabs in; pauses
 * on hover, when scrolled away or when the browser tab is hidden (WCAG 2.2.2).
 */
export type JourneyStore = {
  /** null = nobody has picked yet (the first stage shows). */
  stageId: string | null;
  setStageId: (id: string) => void;
  touring: boolean;
  setTouring: (on: boolean) => void;
};

/**
 * `store`: optional shared state, so two copies of the selector (phone and desktop) show the same stage.
 * `active`: false stops the tour timer (the copy that is hidden by CSS must not run it).
 * `idPrefix`: keeps DOM ids unique when two copies are on the page.
 */
/** Tour and stage state, shared by the desktop selector and the phone card. */
export function useJourneyTour(store: JourneyStore | undefined, active: boolean) {
  const fx = useFx();
  const [localStage, setLocalStage] = React.useState<string>(STAGES[0].id);
  const [localTouring, setLocalTouring] = React.useState(true);
  const stageId = store?.stageId ?? (store ? STAGES[0].id : localStage);
  const setStageId = store?.setStageId ?? setLocalStage;
  const touring = store ? store.touring : localTouring;
  const setTouring = store?.setTouring ?? setLocalTouring;
  const stage = STAGES.find((s) => s.id === stageId)!;
  const index = STAGES.findIndex((s) => s.id === stageId);
  const [held, setHeld] = React.useState(false);
  const [pageHidden, setPageHidden] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.15 });

  React.useEffect(() => {
    const on = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  const tour = fx && touring && active;
  const running = tour && !held && !pageHidden && inView;

  React.useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setStageId(STAGES[(index + 1) % STAGES.length].id), DWELL * 1000);
    return () => window.clearTimeout(t);
  }, [running, index, setStageId]);

  /** A tap or key press on a stage stops the tour for good. */
  const pick = (id: string) => {
    setTouring(false);
    setStageId(id);
  };

  return { fx, ref, stageId, stage, index, touring, setTouring, held, setHeld, tour, running, pick };
}

export function JourneySelector({
  className,
  store,
  active = true,
  idPrefix = "stage",
  tone,
}: {
  className?: string;
  store?: JourneyStore;
  active?: boolean;
  idPrefix?: string;
  /** "light": a light card instead of the dark one (Dev Tools > Layout, desktop only). */
  tone?: "light";
}) {
  const { fx, ref, stageId, stage, index, touring, setTouring, setHeld, tour, running, pick } = useJourneyTour(store, active);
  const plan = usePlan();
  const PHASE_ICONS = usePhaseIcons();
  const STAGE_ICONS = useStageIcons();
  const sweep = useFx("sweep"); // Dev Tools can switch the scan sweep off on its own
  const meta = STAGE_META[stage.id];
  const listRef = React.useRef<HTMLDivElement>(null);

  // On phones the stages scroll sideways: keep the active one in view (moves only that row, never the page).
  React.useEffect(() => {
    const list = listRef.current;
    const tab = document.getElementById(`${idPrefix}-tab-${stageId}`);
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: tab.offsetLeft - 20, behavior: fx ? "smooth" : "auto" });
  }, [stageId, fx, idPrefix]);

  const services = stage.phases.map((p) => SERVICES.find((s) => s.group === p)!).filter(Boolean);
  const allIn = services.every((s) => plan.has(s.id));

  return (
    <div
      ref={ref}
      data-fd-journey-card
      data-tone={tone}
      className={cn("relative isolate overflow-hidden rounded-[32px] bg-night text-white shadow-[0_24px_60px_-36px_rgba(11,17,20,0.25)]", className)}
    >
      {/* soft brand light */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(55% 60% at 100% 0%, color-mix(in oklab, var(--fd-glow) 16%, transparent), transparent 70%), radial-gradient(60% 70% at 0% 100%, var(--fd-night-wash, color-mix(in oklab, var(--fd-brand) 55%, transparent)), transparent 70%)",
        }}
      />

      {/* minmax(0,1fr): the sideways-scrolling stage row must not stretch the column on phones. */}
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* ---------- Stages ---------- */}
        <div data-fd-journey-side className="flex min-w-0 flex-col border-white/10 p-5 sm:p-6 lg:border-r lg:p-7">
          <p className="px-2 text-[length:calc(12px*var(--fd-body-scale))] font-semibold uppercase tracking-[0.14em] text-white/60">
            Choose your stage
          </p>
          {/* Pause comes first in keyboard order (WAI-ARIA carousel pattern), shown at the bottom. */}
          <div className="order-last mt-3 lg:mt-auto lg:pt-6">
            {fx && (
              <button
                onClick={() => setTouring(!touring)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-[length:calc(13px*var(--fd-body-scale))] text-white/55 transition-colors hover:text-white"
              >
                {touring ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current" />}
                {touring ? "Pause tour" : "Play tour"}
              </button>
            )}
          </div>
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label="Practice stage"
            ref={listRef}
            // Phones: one row that scrolls sideways. Tablet: 2 × 2. Desktop: a vertical list.
            className="relative -mx-5 mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-1.5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-1 [&::-webkit-scrollbar]:hidden"
            onFocus={() => setTouring(false)}
            // Hovering the stage list (with a mouse) pauses the tour; touch never does.
            onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
            onPointerLeave={() => setHeld(false)}
          >
            {STAGES.map((s, i) => {
              const on = s.id === stageId;
              const Icon = STAGE_ICONS[s.id as StageId];
              const { sub } = STAGE_META[s.id];
              return (
                <button
                  key={s.id}
                  id={`${idPrefix}-tab-${s.id}`}
                  role="tab"
                  aria-selected={on}
                  aria-controls={`${idPrefix}-panel`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => pick(s.id)}
                  onKeyDown={(e) => {
                    const last = STAGES.length - 1;
                    const next = e.key === "ArrowDown" || e.key === "ArrowRight";
                    const prev = e.key === "ArrowUp" || e.key === "ArrowLeft";
                    const to = next ? (i === last ? 0 : i + 1) : prev ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
                    if (to < 0) return;
                    e.preventDefault();
                    pick(STAGES[to].id);
                    document.getElementById(`${idPrefix}-tab-${STAGES[to].id}`)?.focus();
                  }}
                  className="group relative flex min-h-[60px] shrink-0 snap-start items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-glow sm:min-h-[76px] sm:gap-3.5 sm:p-3.5"
                >
                  {on && (
                    <motion.span
                      layoutId={`${idPrefix}-active`}
                      className="absolute inset-0 rounded-2xl bg-white/[0.08] ring-1 ring-white/12"
                      transition={SPRING.ui}
                    />
                  )}
                  {/* tour progress: a thin glow bar (along the bottom on phones and tablets, down the side on desktop) */}
                  {on && tour && (
                    <>
                      <span aria-hidden className="absolute inset-x-4 bottom-1 h-[3px] overflow-hidden rounded-full bg-white/10 lg:hidden">
                        <motion.span
                          key={`h-${stageId}-${running}`}
                          className="absolute inset-0 origin-left rounded-full bg-glow"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: running ? 1 : 0 }}
                          transition={{ duration: running ? DWELL : 0, ease: "linear" }}
                        />
                      </span>
                      <span aria-hidden className="absolute bottom-3 left-0 top-3 hidden w-[3px] overflow-hidden rounded-full bg-white/10 lg:block">
                        <motion.span
                          key={`v-${stageId}-${running}`}
                          className="absolute inset-0 origin-top rounded-full bg-glow"
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: running ? 1 : 0 }}
                          transition={{ duration: running ? DWELL : 0, ease: "linear" }}
                        />
                      </span>
                    </>
                  )}
                  <span
                    className={cn(
                      "relative grid size-10 shrink-0 place-items-center rounded-xl transition-colors duration-300 sm:size-11",
                      on ? "bg-glow text-ink shadow-[0_0_24px_color-mix(in_oklab,var(--fd-glow)_40%,transparent)]" : "bg-white/[0.06] text-white/60 group-hover:text-white",
                    )}
                  >
                    <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="relative min-w-0">
                    <span
                      className={cn(
                        "block whitespace-nowrap text-[length:calc(15px*var(--fd-body-scale))] font-semibold leading-tight transition-colors duration-300 sm:text-[length:calc(16px*var(--fd-body-scale))]",
                        on ? "text-white" : "text-white/65 group-hover:text-white",
                      )}
                    >
                      {s.label}
                    </span>
                    <span className="mt-1 hidden text-[length:calc(13px*var(--fd-body-scale))] leading-snug text-white/60 sm:block">{sub}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------- Stage detail ---------- */}
        <div
          id={`${idPrefix}-panel`}
          role="tabpanel"
          aria-live={touring ? "off" : "polite"}
          aria-labelledby={`${idPrefix}-tab-${stage.id}`}
          // Fixed height per breakpoint (sized for the longest stage), so switching stages never makes the page jump.
          className="relative overflow-hidden border-t border-white/10 p-5 sm:min-h-[790px] sm:p-8 lg:min-h-[806px] lg:border-t-0 lg:p-10 xl:min-h-[742px]"
        >
          {/* one light pass, like an intraoral scanner, on each change */}
          {sweep && (
            <motion.span
              aria-hidden
              key={`sweep-${stageId}`}
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[color-mix(in_oklab,var(--fd-glow)_10%,transparent)] to-transparent"
              initial={{ x: "-105%" }}
              animate={{ x: "330%" }}
              transition={{ duration: 0.9, ease: EASE.inOut }}
            />
          )}

          {/* popLayout: the old panel leaves the flow while the new one fades in, so the two cross-fade with no blank gap. */}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={stage.id}
              initial={fx ? { opacity: 0, y: 14, filter: "blur(6px)" } : false}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={fx ? { opacity: 0, y: -8, filter: "blur(4px)" } : undefined}
              transition={{ duration: 0.35, ease: EASE.out }}
              className="relative flex h-full flex-col"
            >
              <p className="text-[length:calc(13px*var(--fd-body-scale))] font-medium tabular-nums text-glow">
                Stage {String(index + 1).padStart(2, "0")} of {String(STAGES.length).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-[length:calc(26px*var(--fd-heading-scale))] sm:text-[length:calc(30px*var(--fd-heading-scale))] font-semibold leading-tight tracking-[-0.02em] md:text-[length:calc(36px*var(--fd-heading-scale))]">
                {stage.title}
              </h3>
              <p className="mt-3 max-w-[560px] text-[length:calc(16px*var(--fd-body-scale))] leading-relaxed text-white/65">{stage.desc}</p>

              {/* key facts */}
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 sm:flex sm:flex-wrap sm:gap-x-8">
                <div>
                  <dt className="text-[length:calc(12px*var(--fd-body-scale))] uppercase tracking-[0.12em] text-white/60">Phases</dt>
                  <dd className="mt-1 text-[length:calc(20px*var(--fd-body-scale))] font-semibold tabular-nums">
                    {stage.phases.length} <span className="text-white/60">of 7</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[length:calc(12px*var(--fd-body-scale))] uppercase tracking-[0.12em] text-white/60">Typical timeline</dt>
                  <dd className="mt-1 text-[length:calc(20px*var(--fd-body-scale))] font-semibold">
                    {meta.time}
                    <Sample dark={tone !== "light"} />
                  </dd>
                </div>
                <div className="hidden sm:block">
                  <dt className="text-[length:calc(12px*var(--fd-body-scale))] uppercase tracking-[0.12em] text-white/60">Your team</dt>
                  <dd className="mt-1 text-[length:calc(20px*var(--fd-body-scale))] font-semibold">One plan, one contact</dd>
                </div>
              </dl>

              {/* phase path */}
              {/* On phones the tiles below stand in for the path (7 icons are too tight for a phone). */}
              <div data-fd-phase-path className="mt-7 hidden rounded-2xl bg-white/[0.03] px-2 py-4 ring-1 ring-white/[0.08] sm:block">
                <PhasePath active={stage.phases} runKey={stage.id} dark={tone !== "light"} />
              </div>

              {/* who handles each phase */}
              <ul className="mt-6 grid gap-2 sm:mt-5 sm:grid-cols-2 xl:grid-cols-3">
                {services.map((s, i) => {
                  const Icon = PHASE_ICONS[s.group as Phase];
                  return (
                    <motion.li
                      key={s.id}
                      initial={fx ? { opacity: 0, y: 8 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: DUR.ui, ease: EASE.ui, delay: 0.15 + Math.min(i, 6) * STAGGER.reveal }}
                      className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/[0.06]"
                    >
                      <Icon className="size-4 shrink-0 text-glow" strokeWidth={1.5} aria-hidden />
                      <span className="min-w-0 text-[length:calc(13px*var(--fd-body-scale))] leading-snug">
                        <span className="block font-medium text-white">{s.phase}</span>
                        <span className="block text-white/50">{s.partner}</span>
                      </span>
                    </motion.li>
                  );
                })}
              </ul>

              {/* actions */}
              <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={stage.href}
                  className="group/cta inline-flex h-12 items-center justify-center gap-2 rounded-full bg-glow px-6 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-ink transition-colors hover:bg-white"
                >
                  {stage.cta}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
                </a>
                <button
                  onClick={(e) => {
                    if (allIn) return plan.setOpen(true);
                    flyToPlan(e.currentTarget);
                    plan.addMany(services.map((s) => s.id));
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[length:calc(15px*var(--fd-body-scale))] font-medium text-white ring-1 ring-white/20 transition-colors hover:bg-white/10"
                >
                  {allIn ? <Check className="size-4 text-glow" /> : <Plus className="size-4" />}
                  {allIn ? "All in your plan" : `Add all ${services.length} phases to my plan`}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
