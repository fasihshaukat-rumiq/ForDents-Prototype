"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowRight, Check, ChevronDown, Pause, Play, Plus, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { FX_JOURNEY_LINE, useFxReduced, useIsPhone } from "@/components/motion/fx";
import { cn } from "@/lib/utils";
import { MEDIA, type Media } from "@/lib/media";
import { IconBadge, SERVICE_ICONS, USE_CUSTOM_ICONS } from "@/components/site/icons";
import { DARK_ICON_VARS } from "@/components/site/brand-icons/brand-icon";
import { Sample } from "@/components/site/shared";
import { usePlan } from "@/components/plan/plan-provider";
import { useResponse } from "@/components/devtools/tweaks-provider";
import {
  JOURNEY_OPTIONS_LOCKED,
  setJourneyOptions,
  setJourneyTimeline,
  setJourneyTimelineStyle,
  useIsLocalHost,
  useJourneyOptions,
  useJourneyTimeline,
  useJourneyTimelineStyle,
  type JourneyOptions,
  type JourneyTimeline,
  type JourneyTimelineStyle,
} from "@/lib/journey-options";
import { AutoHeight, SectionTop, StageMeta, T, useStages, type JStage } from "./shared";

/*
  V5 (?journey=5): the V4 guided choice with three options to compare, flipped live from the "Journey options" panel
  (localhost only, lib/journey-options.ts):
    layout     tabs = after a choice the four cards become a row of tabs above the plan | swap = V4's swap + "Change my answer"
    equipment  service = a 3-step service path (call → visit → back running) | plan = the single After-care step, like the others
    steps      open = tap a step to open its details | lines = every step shows its name and one line
  The chosen stage is the same saved choice as V4 ("fordents-journey-choice").
*/

const KEY = "fordents-journey-choice";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Plan card photo: off since 2026-12-18 (more compact card). true = the photo shows again (top on phones, right from lg). */
const SHOW_PLAN_PHOTO = false;
/** The simpler S1–S3 (?journey=6|7|8) stay reachable by URL; false = hidden from the "Journey options" panel. */
const SHOW_SIMPLE_VARIANTS = false;
/** The A–D timeline animations (2026-12-18, judged too alike): true = they come back (panel + desktop timeline) instead of
 *  the Fill / Jump / Spotlight styles. */
const USE_TIMELINE_AD = false;
/** Tab change: true = the whole card swipes out and a new one swipes in; false = only the content slides inside a still frame. */
const SWIPE_WHOLE_CARD = true;
/** Desktop step tour: seconds per step, and the longer wait on a step the visitor clicked. */
const TOUR_STEP_S = 4;
const TOUR_CLICK_S = 5;

/** "Showing: <stage>" under the tabs for returning visitors: off since 2026-12-18 (the highlighted tab says it). */
const SHOW_SHOWING_LINE = false;

/** One photo per choice, from public/media/tiles. */
const PHOTO: Record<string, Media> = {
  opening: MEDIA.tileSpace,
  acquiring: MEDIA.tileShowroom,
  expanding: MEDIA.tileDesign,
  service: MEDIA.tileAftercare,
};
const CTA: Record<string, string> = {
  opening: "Plan my opening",
  acquiring: "Plan my purchase",
  expanding: "Plan my expansion",
  service: "Request service",
};

/* ---------- Step details (draft copy; every time is a placeholder, shown with <Sample />) ---------- */

type Detail = { does: string; time: string; gets: string; href?: string; link?: string };
/** `short`: the one-line label on the desktop timeline; the full `name` heads the detail panel and the phone accordion. */
type Step = { id: string; name: string; short?: string; line: string; Icon: React.ElementType; detail: Detail };

/** Desktop timeline labels (plan item id → short name), so every label fits on one line. The data keeps its names. */
const SHORT: Record<string, string> = {
  lease: "Location",
  design: "Design",
  equipment: "Equipment",
  finance: "Financing",
  software: "Software",
  marketing: "Marketing",
  warranty: "After-care",
};

const DETAIL: Record<string, Detail> = {
  lease: { does: "We find spaces that suit a dental practice and negotiate the lease for you.", time: "4–8 weeks", gets: "A shortlist and a reviewed lease before you sign.", href: "#services", link: "See leasing" },
  design: { does: "We plan the layout around how you work, then guide the build-out.", time: "6–10 weeks", gets: "3D floor plans you can review room by room.", href: "#services", link: "See design & build-out" },
  equipment: { does: "We help you pick a Starter Pack or build your own, then deliver and install it.", time: "8–12 weeks", gets: "One quote that covers every operatory.", href: "#packs", link: "See Starter Packs" },
  finance: { does: "We explain startup, equipment and working-capital options from our lending partners.", time: "2–4 weeks", gets: "Your options side by side, in plain terms.", href: "#finance", link: "See financing" },
  software: { does: "We set up cloud practice software and an in-house membership plan.", time: "1–2 weeks", gets: "A system ready for your first patient.", href: "#services", link: "See software" },
  marketing: { does: "We build your brand, website and ads around new-patient bookings.", time: "Starts 8 weeks before opening", gets: "A launch plan for your first months.", href: "#services", link: "See marketing" },
  warranty: { does: "We install, train your team and cover your equipment with US technicians.", time: "From install day", gets: "A warranty plan and one number to call.", href: "#aftercare", link: "See after-care plans" },
};
/** Where a stage needs different words for the same step. */
const OVERRIDE: Record<string, Record<string, Partial<Detail>>> = {
  acquiring: {
    lease: { does: "We review the lease you are taking over and flag terms worth renegotiating.", time: "2–4 weeks", gets: "A written lease review." },
    equipment: { does: "We audit the equipment you are buying and list the upgrades worth making.", time: "1–2 weeks", gets: "A written audit with costs for each upgrade." },
  },
  expanding: {
    lease: { does: "We find the extra space or second site and negotiate the lease.", gets: "A shortlist and a reviewed lease before you sign." },
    equipment: { does: "We equip the new rooms to match what you already run.", time: "6–10 weeks", gets: "One quote for the new operatories." },
  },
};

/** The equipment service path. Times are the ones the After-care section shows (triage hours from Dev Tools > Content). */
function useServicePath(): Step[] {
  const { triageHours } = useResponse();
  return React.useMemo(
    () => [
      {
        id: "svc-triage",
        name: "Call or video triage",
        short: "Triage",
        line: `A technician on video within ${triageHours} business hours.`,
        Icon: SERVICE_ICONS.service,
        detail: { does: "Call the service desk with the fault and your ZIP. A technician joins you on video.", time: `Within ${triageHours} business hours`, gets: "A diagnosis and a clear next step.", href: "#aftercare", link: "See after-care" },
      },
      {
        id: "svc-visit",
        name: "Technician visit",
        short: "Visit",
        line: "On site the next business day if video can’t fix it.",
        Icon: SERVICE_ICONS.aftercare,
        detail: { does: "If video can’t fix it, a technician comes to your practice.", time: "Next business day", gets: "A repair on site, across Florida, Georgia, North & South Carolina.", href: "#aftercare", link: "See after-care" },
      },
      {
        id: "svc-back",
        name: "Back running",
        short: "Back running",
        line: "A loaner handpiece ships the day yours goes in.",
        Icon: SERVICE_ICONS.check,
        detail: { does: "We confirm the fix with you. A handpiece that goes in for repair is replaced by a loaner.", time: "Same-day loaner", gets: "Your chairs back in use.", href: "#aftercare", link: "See after-care" },
      },
    ],
    [triageHours],
  );
}

function useSteps(stage: JStage, servicePath: boolean): Step[] {
  const path = useServicePath();
  return React.useMemo(() => {
    if (stage.id === "service" && servicePath) return path;
    return stage.steps.map((s) => ({ ...s, short: SHORT[s.id], detail: { ...DETAIL[s.id], ...OVERRIDE[stage.id]?.[s.id] } }));
  }, [stage, servicePath, path]);
}

/** AutoHeight, or an instant swap when the visitor prefers reduced motion. */
function Swap({ k, open = true, children, className }: { k: string; open?: boolean; children: React.ReactNode; className?: string }) {
  const reduced = useFxReduced();
  if (reduced) return open ? <div key={k} className={className}>{children}</div> : null;
  return (
    <AutoHeight k={k} open={open} className={className}>
      {children}
    </AutoHeight>
  );
}

/** Travel of the direction-aware slide (px). */
const SLIDE_X = 32;
type SlideCustom = { d: number; r: boolean; t: number };
const slideVariants = {
  enter: ({ d, r, t }: SlideCustom) => ({ x: r ? 0 : d * t, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: ({ d, r, t }: SlideCustom) => ({ x: r ? 0 : -d * t, opacity: 0 }),
};

/**
  Direction-aware AutoHeight: the content keyed by `k` slides in from the right (`dir` 1) or the left (`dir` -1) as the old
  one leaves the other way (32px + fade, 300 ms, ease T); the box animates to the new height. `grow` opens from 0 height on
  first mount. Reduced motion: a fade only, the height snaps. The parent clips (overflow hidden), so nothing scrolls sideways.
*/
function DirSlide({ k, dir, grow, travel = SLIDE_X, duration = T.duration, children }: { k: string; dir: number; grow?: boolean; travel?: number; duration?: number; children: React.ReactNode }) {
  const reduced = useFxReduced();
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
  const custom: SlideCustom = { d: dir, r: reduced, t: travel };
  const tr = { ...T, duration };
  return (
    <motion.div className="relative overflow-hidden" initial={grow && !reduced ? { height: 0 } : false} animate={{ height: h ?? "auto" }} transition={reduced ? { duration: 0 } : tr}>
      <AnimatePresence initial={false} mode="popLayout" custom={custom}>
        <motion.div key={k} ref={measure} custom={custom} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={tr}>
          {children}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

/** Card track: a crisp spring (no visible bounce) for the full-width card slide and the height. */
const TRACK_SPRING = { type: "spring" as const, stiffness: 320, damping: 34 };

/**
  Carousel-style card change: the old card and the new one move together by the same distance; the old one slides fully
  off the screen as the new one slides in from the other side, reversed going back; both stay opaque. The box clips only vertically (its height springs to the new
  card); sideways the card travels to the viewport edge, clipped by the section (overflow-x: clip). Reduced motion: a crossfade.
  At most two cards: on a quick second click any card still leaving is dropped at once, the current card (wherever it is
  mid-slide) becomes the leaving one, and only the newest change slides. A card re-picked while leaving turns back in place.
*/
function CardTrack({ k, dir, render }: { k: string; dir: number; render: (k: string) => React.ReactNode }) {
  const reduced = useFxReduced();
  const [t, setT] = React.useState<{ k: string; prev: string | null; d: number; moved: boolean }>({ k, prev: null, d: dir, moved: false });
  // Adjust during render (no extra frame with a stale card): the old leaving card is dropped, the current one starts leaving.
  if (t.k !== k) setT({ k, prev: t.k, d: dir, moved: true });
  const done = React.useCallback((key: string) => setT((s) => (s.prev === key ? { ...s, prev: null } : s)), []);

  const [h, setH] = React.useState<number | null>(null);
  // Each card watches its own size (React 19 ref cleanup) but only the CURRENT key's card sets the height.
  const box = React.useRef<HTMLDivElement>(null);
  const current = React.useRef(k);
  React.useEffect(() => {
    current.current = k;
    const el = box.current?.querySelector<HTMLElement>(`[data-track-key="${k}"]`);
    if (el) setH(el.offsetHeight);
  }, [k]);
  const measure = React.useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const own = () => {
      if (el.dataset.trackKey === current.current) setH(el.offsetHeight);
    };
    own();
    const ro = new ResizeObserver(own);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Travel = how far a slide must move to leave the VIEWPORT entirely (not just its own width): on wide screens one card
  // width would leave the old card resting in the side margin. Same distance for both cards, so they still move as a pair.
  const [travel, setTravel] = React.useState<number | null>(null);
  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const upd = () => {
      const r = el.getBoundingClientRect();
      setTravel(Math.ceil(Math.max(r.right + 12, window.innerWidth - r.left + 12)));
    };
    upd();
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    window.addEventListener("resize", upd);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", upd);
    };
  }, []);
  const off = (d: number) => (travel ? d * travel : `${d * 100}%`);

  const tr = reduced ? { duration: 0.3, ease: T.ease } : TRACK_SPRING;
  const showPrev = t.prev !== null && t.prev !== t.k ? t.prev : null;
  const keys = showPrev ? [showPrev, t.k] : [t.k];
  return (
    <motion.div ref={box} className="relative overflow-x-visible overflow-y-clip" initial={reduced ? false : { height: 0 }} animate={{ height: h ?? "auto" }} transition={reduced ? { duration: 0 } : TRACK_SPRING}>
      {keys.map((key) => {
        const leaving = key === showPrev;
        return (
          <motion.div
            key={key}
            ref={measure}
            data-track-key={key}
            inert={leaving}
            aria-hidden={leaving || undefined}
            initial={t.moved ? (reduced ? { x: 0, opacity: 0 } : { x: off(t.d), opacity: 1 }) : false}
            animate={leaving ? (reduced ? { x: 0, opacity: 0 } : { x: off(-t.d), opacity: 1 }) : { x: 0, opacity: 1 }}
            transition={tr}
            onAnimationComplete={leaving ? () => done(key) : undefined}
            className={leaving ? "pointer-events-none absolute -inset-x-3 top-0 px-3" : "relative -mx-3 px-3"}
          >
            {render(key)}
          </motion.div>
        );
      })}
    </motion.div>
  );
}

/* ---------- Steps ---------- */

/** Draws the timeline line 0 → 1 each time a plan opens (FX_JOURNEY_LINE); reduced motion shows it finished. */
function useLineProgress() {
  const reduced = useFxReduced();
  const play = FX_JOURNEY_LINE && !reduced;
  const p = useMotionValue(play ? 0 : 1);
  React.useEffect(() => {
    if (!play) {
      p.set(1);
      return;
    }
    p.set(0);
    const c = animate(p, 1, { duration: 0.9, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [play, p]);
  return p;
}

function DetailBody({ d, title }: { d: Detail; title?: string }) {
  return (
    <div>
      {title && <h4 className="mb-3 text-[length:calc(15px*var(--fd-body-scale))] font-semibold leading-snug text-ink">{title}</h4>}
      <dl className="grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-6">
        <div>
          <dt className={cn("text-[length:calc(13px*var(--fd-body-scale))]", "text-ink-2")}>What we do</dt>
          <dd className={cn("text-[length:calc(15px*var(--fd-body-scale))]", "mt-0.5 leading-snug text-ink")}>{d.does}</dd>
          {d.href && d.link && (
            <dd>
              {/* 44px tall on phones (tap target); tight under the text from md. */}
              <a href={d.href} className={cn("text-[length:calc(14px*var(--fd-body-scale))]", "inline-flex min-h-11 items-center gap-1 font-medium text-brand underline underline-offset-4 hover:no-underline -mb-3 md:mt-1.5 md:mb-0 md:min-h-0")}>
                {d.link}
                <ArrowRight aria-hidden className="size-3.5" />
              </a>
            </dd>
          )}
        </div>
        <div>
          <dt className={cn("text-[length:calc(13px*var(--fd-body-scale))]", "text-ink-2")}>Typical time</dt>
          <dd className={cn("text-[length:calc(15px*var(--fd-body-scale))]", "mt-0.5 font-semibold leading-snug")}>
            {d.time}
            <Sample />
          </dd>
        </div>
        <div>
          <dt className={cn("text-[length:calc(13px*var(--fd-body-scale))]", "text-ink-2")}>What you get</dt>
          <dd className={cn("text-[length:calc(15px*var(--fd-body-scale))]", "mt-0.5 leading-snug text-ink")}>{d.gets}</dd>
        </div>
      </dl>
    </div>
  );
}

/** Drives one dot's motion value toward `to` (300 ms, ease T; instant with reduced motion). */
function useTo(mv: MotionValue<number>, to: number, reduced: boolean, duration = 0.3) {
  React.useEffect(() => {
    if (reduced) {
      mv.set(to);
      return;
    }
    const c = animate(mv, to, { duration, ease: T.ease });
    return () => c.stop();
  }, [mv, to, reduced, duration]);
}

type TimelineDrive = { variant: JourneyTimeline; p: MotionValue<number>; m: MotionValue<number>; reduced: boolean };

/**
  One step of the desktop timeline: grey resting line + gold line over it, the dot, then a button (open mode) or name + line.
  The dot is three layers: white with a navy edge, a gold fill (opacity) and a navy fill (opacity), plus a gold ring (box-shadow,
  no layout shift). How the gold moves depends on the timeline animation (A–D, see Steps). Only transform / opacity animate.
*/
function DeskStep({ s, i, n, drive, lines, open, onOpen, btnId, panelId }: { s: Step; i: number; n: number; drive: TimelineDrive; lines: boolean; open: boolean; onOpen: () => void; btnId: string; panelId: string }) {
  const { variant, p, m, reduced } = drive;
  const selected = open && !lines;
  const one = useMotionValue(1);
  const zero = useMotionValue(0);
  // Selection (A, B, D): navy fill + ring ease in / out.
  const selMV = useMotionValue(selected ? 1 : 0);
  useTo(selMV, selected ? 1 : 0, reduced);
  // C: the selected dot lights as the marker arrives.
  const selFlag = useMotionValue(selected ? 1 : 0);
  React.useEffect(() => selFlag.set(selected ? 1 : 0), [selFlag, selected]);
  const selC = useTransform([m, selFlag], ([v, f]: number[]) => (f ? clamp01(1 - Math.abs(v - i) / 0.15) : 0));
  // A: draw-through.
  const segA = useTransform(p, (v) => clamp01(v * (n - 1) - i));
  const popA = useTransform(p, (v) => clamp01((v * (n - 1 + 0.3) - i) / 0.3));
  const scaleA = useTransform(popA, (x) => 0.8 + 0.2 * x);
  // B: fill to the selected step (m = fill position in steps).
  const segB = useTransform(m, (v) => clamp01(v - i));
  const goldB = useTransform(m, (v) => clamp01((v - i + 0.1) / 0.1));
  // C: dots behind the marker (m = marker position in steps) are gold.
  const goldC = useTransform(m, (v) => clamp01((v - i) / 0.15));
  // D: step-by-step light-up, 80 ms stagger (dot, then its segment), each dot one soft pulse.
  const segD = useMotionValue(variant === "D" && !reduced ? 0 : 1);
  const goldD = useMotionValue(variant === "D" && !reduced ? 0 : 1);
  const scaleD = useMotionValue(1);
  const haloO = useMotionValue(0);
  const haloS = useMotionValue(1);
  React.useEffect(() => {
    if (variant !== "D") return;
    if (reduced) {
      segD.set(1);
      goldD.set(1);
      return;
    }
    const at = (k: number) => k * 0.08;
    segD.set(0);
    goldD.set(0);
    const cs = [
      animate(goldD, 1, { delay: at(2 * i), duration: 0.2 }),
      animate(scaleD, [1, 1.15, 1], { delay: at(2 * i), duration: 0.45, ease: T.ease }),
      animate(haloO, [0, 0.5, 0], { delay: at(2 * i), duration: 0.6 }),
      animate(haloS, [1, 1.4, 2], { delay: at(2 * i), duration: 0.6 }),
      animate(segD, 1, { delay: at(2 * i + 1), duration: 0.2 }),
    ];
    return () => cs.forEach((c) => c.stop());
  }, [variant, reduced, i, segD, goldD, scaleD, haloO, haloS]);

  const seg = variant === "A" ? segA : variant === "B" ? segB : variant === "C" ? zero : one;
  const segOpacity = variant === "D" ? segD : one;
  const dotOpacity = variant === "A" ? popA : one;
  const dotScale = variant === "A" ? scaleA : variant === "D" ? scaleD : one;
  const gold = variant === "A" ? one : variant === "B" ? goldB : variant === "C" ? goldC : goldD;
  const sel = variant === "C" ? selC : selMV;
  const ring = useTransform(sel, (x) => `0 0 0 ${4 * x}px var(--color-glow)`);

  const label = (
    <>
      <span className={cn("text-[length:calc(12px*var(--fd-body-scale))]", "block font-mono text-ink-2")}>{String(i + 1).padStart(2, "0")}</span>
      <span className={cn("text-[length:calc(15px*var(--fd-body-scale))]", "block whitespace-nowrap font-semibold leading-snug transition-colors duration-300", selected ? "text-brand" : !lines && "text-ink-2 group-hover:text-ink")}>{s.short ?? s.name}</span>
    </>
  );
  return (
    <li className="relative min-w-0 pt-7">
      {i < n - 1 && (
        <>
          {/* Resting line (grey, 1px) and the gold line (2px, scaleX / opacity) over it. Both centred on the dots (y 12px). */}
          <span aria-hidden className="absolute left-6 right-[-0.5rem] top-[11.5px] h-px bg-line" />
          <motion.span aria-hidden style={{ ["--s" as string]: seg, opacity: segOpacity }} className="absolute left-6 right-[-0.5rem] top-[11px] h-0.5 origin-left rounded-full bg-glow [transform:scaleX(var(--s))]" />
        </>
      )}
      {variant === "D" && <motion.span aria-hidden style={{ opacity: haloO, scale: haloS }} className="absolute left-0 top-1 size-4 rounded-full bg-glow" />}
      <motion.span aria-hidden style={{ opacity: dotOpacity, scale: dotScale, boxShadow: ring }} className="absolute left-0 top-1 size-4 overflow-hidden rounded-full border-2 border-brand bg-surface">
        <motion.span style={{ opacity: gold }} className="absolute inset-0 bg-glow" />
        <motion.span style={{ opacity: sel }} className="absolute inset-0 bg-brand" />
      </motion.span>
      {lines ? (
        <span className="mt-1 block">
          {label}
          <span className={cn("text-[length:calc(14px*var(--fd-body-scale))]", "mt-1 block leading-snug text-ink-2")}>{s.line}</span>
        </span>
      ) : (
        <button
          type="button"
          id={btnId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onOpen}
          className={cn("group -mx-2 block min-h-11 w-[calc(100%+1rem)] rounded-lg px-2 py-1.5 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand", "hover:bg-mist")}
        >
          {label}
        </button>
      )}
    </li>
  );
}

type MoveKind = "auto" | "click" | "wrap";

/**
  Desktop step tour (md+): while the card is ≥ 40% on screen and the page is visible, the selected step advances every
  TOUR_STEP_S seconds and loops. `cd` (0 → 1) is the countdown to the next move. A click keeps the tour running but waits
  TOUR_CLICK_S on that step. Hover or keyboard focus inside the card pauses it; the pause button pauses until play is pressed.
  Off for phones, reduced motion and single-step plans.
*/
function useStepTour({ n, index, setIndex, root, enabled }: { n: number; index: number; setIndex: (i: number, kind: MoveKind) => void; root: React.RefObject<HTMLElement | null>; enabled: boolean }) {
  const [inView, setInView] = React.useState(false);
  const [docVisible, setDocVisible] = React.useState(true);
  const [hover, setHover] = React.useState(false);
  // After a click the tour keeps going (5s wait, then 4s steps) although the mouse is over the card; the hover pause comes
  // back only once the mouse has left the card.
  const [hoverExempt, setHoverExempt] = React.useState(false);
  const [focus, setFocus] = React.useState(false);
  const [userPaused, setUserPaused] = React.useState(false);
  const [dur, setDur] = React.useState(TOUR_STEP_S);
  const [nonce, setNonce] = React.useState(0);
  const cd = useMotionValue(0);
  // The running countdown: stopped before cd is reset, or its next frame would write the old progress back.
  const ctrl = React.useRef<{ stop: () => void } | null>(null);
  React.useEffect(() => {
    const el = root.current;
    if (!el || !enabled) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.4), { threshold: [0, 0.4, 1] });
    io.observe(el);
    const vis = () => setDocVisible(document.visibilityState === "visible");
    vis();
    document.addEventListener("visibilitychange", vis);
    const enter = () => setHover(true);
    const leave = () => {
      setHover(false);
      setHoverExempt(false);
    };
    // Keyboard focus only (:focus-visible): a mouse click on a step must not pause the tour; the tour button never does.
    const fin = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest("[data-tour-button]") && t.matches(":focus-visible")) setFocus(true);
    };
    const fout = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) setFocus(false);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", fin);
    el.addEventListener("focusout", fout);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", fin);
      el.removeEventListener("focusout", fout);
    };
  }, [root, enabled]);
  const running = enabled && inView && docVisible && !(hover && !hoverExempt) && !focus && !userPaused;
  // The latest "go to the next step" (kept in a ref, updated after render, so the countdown's onComplete never goes stale).
  const advance = React.useRef(() => {});
  React.useEffect(() => {
    advance.current = () => {
      const next = (Math.max(0, index) + 1) % n;
      cd.set(0);
      setDur(TOUR_STEP_S);
      setIndex(next, next === 0 ? "wrap" : "auto");
    };
  });
  React.useEffect(() => {
    if (!running) return;
    const remaining = Math.max(0.05, dur * (1 - cd.get()));
    const c = animate(cd, 1, { duration: remaining, ease: "linear", onComplete: () => advance.current() });
    ctrl.current = c;
    return () => c.stop();
  }, [running, index, dur, nonce, cd]);
  const select = (i: number) => {
    setHoverExempt(true);
    ctrl.current?.stop();
    cd.set(0);
    setDur(TOUR_CLICK_S);
    setNonce((x) => x + 1);
    setIndex(i, "click");
  };
  return { cd, running, userPaused, setUserPaused, select, enabled };
}

/**
  The desktop timeline in one of three looks; each carries the tour countdown (`cd`).
  Fill: a 6px gold bar on a grey track fills step to step (plus the countdown). Passed dots gold, current navy + gold ring.
  Jump: a thin grey line; an 18px gold marker hops to the next dot on an arc and lands with a squash; the countdown is a gold
  underline under the current label. Spotlight: the current step is lit (bigger navy dot with a gold glow, gold pill behind
  its label), the rest dim to 45%; the countdown is a gold ring drawing round the current dot.
  Dots sit at x 8px, y 12px of each column; every line is centred on y 12px. Only transform / opacity animate.
*/
function StyledTimeline({ steps, look, index, moveKind, cd, reduced, onSelect, btnId, panelId, tourButton }: {
  steps: Step[];
  look: JourneyTimelineStyle;
  index: number;
  moveKind: React.RefObject<MoveKind>;
  cd: MotionValue<number>;
  reduced: boolean;
  onSelect: (i: number) => void;
  btnId: (s: Step) => string;
  panelId: string;
  tourButton: React.ReactNode;
}) {
  const n = steps.length;
  const cur = Math.max(0, index);
  const olRef = React.useRef<HTMLOListElement>(null);
  const [pitch, setPitch] = React.useState(0);
  React.useEffect(() => {
    const el = olRef.current;
    if (!el) return;
    const set = () => setPitch((el.clientWidth + 16) / n);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [n]);
  const span = (n - 1) * pitch; // first dot centre → last dot centre

  // Fill: m = position in steps. An automatic advance snaps (the countdown already filled that stretch); clicks and the wrap ease.
  const m = useMotionValue(cur);
  React.useEffect(() => {
    if (reduced || moveKind.current === "auto") {
      m.set(cur);
      return;
    }
    const c = animate(m, cur, { duration: 0.4, ease: T.ease });
    return () => c.stop();
  }, [cur, m, reduced, moveKind]);
  const hasNext = cur < n - 1;
  const fill = useTransform([m, cd], ([v, c]: number[]) => (n > 1 ? clamp01((v + (hasNext ? c : 0)) / (n - 1)) : 0));

  // Jump: the marker hops on an arc (x eases, y goes up 14px and back) and lands with a squash.
  const jx = useMotionValue(0);
  const jy = useMotionValue(0);
  const js = useMotionValue(1);
  const lastJump = React.useRef(cur);
  React.useEffect(() => {
    const to = cur * pitch;
    if (reduced || lastJump.current === cur || look !== "jump") {
      jx.set(to);
      lastJump.current = cur;
      return;
    }
    lastJump.current = cur;
    const cs = [
      // Symmetric ease on x, so the peak of the arc sits halfway between the two dots.
      animate(jx, to, { duration: 0.45, ease: "easeInOut" }),
      animate(jy, [0, -14, 0], { duration: 0.45, times: [0, 0.5, 1], ease: ["easeOut", "easeIn"] }),
      animate(js, [1, 1, 1.15, 0.95, 1], { duration: 0.65, times: [0, 0.62, 0.75, 0.88, 1] }),
    ];
    return () => cs.forEach((c) => c.stop());
  }, [cur, pitch, reduced, look, jx, jy, js]);

  const ringOffset = useTransform(cd, (v) => 1 - v);

  // Active-label pill (all looks): one beige pill behind the selected step's label that slides between columns (the card spring: starts from rest, so no first-frame leap),
  // following the fill line. A column + its 16px gap = one pitch, which is exactly a label button's width (-mx-2, +1rem).
  const px = useMotionValue(cur * pitch);
  const lastPill = React.useRef<{ cur: number; pitch: number } | null>(null);
  React.useEffect(() => {
    const to = cur * pitch;
    const prev = lastPill.current;
    lastPill.current = { cur, pitch };
    if (reduced || !prev || prev.pitch !== pitch || prev.cur === cur) {
      px.set(to);
      return;
    }
    const c = animate(px, to, TRACK_SPRING);
    return () => c.stop();
  }, [cur, pitch, reduced, px]);

  return (
    <div className="mt-5 flex items-start gap-2">
      <ol ref={olRef} className="relative grid min-w-0 flex-1 auto-cols-fr grid-flow-col gap-4">
        {n > 1 &&
          (look === "fill" ? (
            <>
              <span aria-hidden className="absolute left-2 top-[9px] h-1.5 rounded-full bg-line" style={{ width: span }} />
              <motion.span aria-hidden className="absolute left-2 top-[9px] h-1.5 origin-left rounded-full bg-glow" style={{ width: span, scaleX: fill }} />
            </>
          ) : (
            <span aria-hidden className="absolute left-2 top-[11.5px] h-px bg-line" style={{ width: span }} />
          ))}
        {pitch > 0 && <motion.span aria-hidden style={{ x: px, width: pitch }} className="pointer-events-none absolute -left-2 bottom-0 top-7 rounded-lg bg-mist" />}
        {steps.map((s, i) => {
          const on = i === cur;
          const passed = i < cur;
          const dot =
            look === "spot"
              ? on
                ? "scale-135 bg-brand shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-glow)_55%,transparent),0_0_14px_3px_color-mix(in_oklab,var(--color-glow)_70%,transparent)]"
                : "bg-surface"
              : on
                ? look === "jump"
                  ? "bg-glow"
                  : "bg-brand shadow-[0_0_0_4px_var(--color-glow)]"
                : passed
                  ? "bg-glow"
                  : "bg-surface";
          return (
            <li key={s.id} className={cn("relative min-w-0 pt-7", look === "spot" && "transition-opacity duration-300 motion-reduce:transition-none", look === "spot" && !on && "opacity-45")}>
              <span aria-hidden className={cn("absolute left-0 top-1 z-[1] size-4 rounded-full border-2 border-brand transition-[background-color,box-shadow,scale] duration-300 motion-reduce:transition-none", dot)} />
              {look === "spot" && on && (
                <svg aria-hidden viewBox="0 0 40 40" className="pointer-events-none absolute -left-3 -top-2 z-[1] size-10 -rotate-90">
                  <motion.circle cx="20" cy="20" r="18" fill="none" stroke="var(--color-glow)" strokeWidth="2" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" style={{ strokeDashoffset: ringOffset }} />
                </svg>
              )}
              <button
                type="button"
                id={btnId(s)}
                aria-expanded={on}
                aria-controls={panelId}
                onClick={() => onSelect(i)}
                className={cn(
                  // Hover is a light underline only (colour unchanged), so it never reads as a second selected step; the pill marks the selected one.
                  "group -mx-2 block min-h-11 w-[calc(100%+1rem)] rounded-lg px-2 py-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                )}
              >
                <span className={cn("text-[length:calc(12px*var(--fd-body-scale))]", "block font-mono transition-colors duration-300", on ? "text-brand" : "text-ink-2")}>{String(i + 1).padStart(2, "0")}</span>
                {/* Same weight on and off, so a label never changes width when the highlight moves. */}
                <span className={cn("text-[length:calc(15px*var(--fd-body-scale))]", "relative inline-block whitespace-nowrap font-semibold leading-snug transition-colors duration-300", on ? "text-brand" : "text-ink-2 decoration-line decoration-2 underline-offset-4 group-hover:underline")}>
                  {s.short ?? s.name}
                  {look === "jump" && on && <motion.span aria-hidden className="absolute -bottom-0.5 left-0 right-0 h-0.5 origin-left rounded-full bg-glow" style={{ scaleX: cd }} />}
                </span>
              </button>
            </li>
          );
        })}
        {look === "jump" && <motion.span aria-hidden style={{ x: jx, y: jy, scale: js }} className="pointer-events-none absolute -left-px top-[3px] z-10 size-[18px] rounded-full border-2 border-brand bg-glow" />}
      </ol>
      {tourButton}
    </div>
  );
}

function Steps({ steps, lines, tourRoot }: { steps: Step[]; lines: boolean; tourRoot: React.RefObject<HTMLElement | null> }) {
  const uid = React.useId();
  const [openId, setOpenId] = React.useState<string | null>(steps[0]?.id ?? null);
  const variant = useJourneyTimeline();
  const look = useJourneyTimelineStyle();
  const reduced = useFxReduced();
  const isPhone = useIsPhone();
  const p = useLineProgress();
  const open = steps.find((s) => s.id === openId) ?? null;
  const openIndex = open ? steps.indexOf(open) : -1;
  const deskPanel = `${uid}-desk-panel`;
  // B / C: m eases to the selected step (400 ms); it starts at 0, so a new plan fills from step 1.
  const target = Math.max(0, openIndex);
  const m = useMotionValue(0);
  useTo(m, target, reduced, 0.4);
  const drive: TimelineDrive = { variant, p, m, reduced };
  // C: the marker's x = m × one step's pitch (column + 16px gap), measured from the list.
  const olRef = React.useRef<HTMLOListElement>(null);
  const pitch = useMotionValue(0);
  React.useEffect(() => {
    const el = olRef.current;
    if (!el) return;
    const set = () => pitch.set((el.clientWidth + 16) / steps.length);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pitch, steps.length]);
  const markerX = useTransform([m, pitch], ([v, w]: number[]) => v * w);
  const tgt = useMotionValue(target);
  React.useEffect(() => tgt.set(target), [tgt, target]);
  // The marker shows while it travels and fades into the selected dot as it arrives.
  const markerO = useTransform([m, tgt], ([v, t]: number[]) => clamp01(Math.abs(v - t) / 0.15));
  // Desktop step tour (not on phones, with reduced motion, in "lines" mode or for a single step).
  const moveKind = React.useRef<MoveKind>("click");
  const tour = useStepTour({
    n: steps.length,
    index: openIndex,
    setIndex: (i, kind) => {
      moveKind.current = kind;
      setOpenId(steps[i].id);
    },
    root: tourRoot,
    enabled: !isPhone && !reduced && !lines && steps.length > 1,
  });
  const tourButton = tour.enabled ? (
    <button
      type="button"
      data-tour-button
      aria-pressed={tour.userPaused}
      aria-label={tour.userPaused ? "Play step tour" : "Pause step tour"}
      onClick={() => tour.setUserPaused((x) => !x)}
      className="-mt-2.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <span className="inline-flex size-7 items-center justify-center rounded-full border border-line bg-surface hover:border-ink/30">
        {tour.userPaused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
      </span>
    </button>
  ) : null;
  const newTimeline = !USE_TIMELINE_AD && !lines;
  return (
    <>
      {/* Desktop: the timeline across the top, the open step's details underneath. */}
      <div className="hidden md:block">
        {newTimeline ? (
          <StyledTimeline
            steps={steps}
            look={look}
            index={openIndex}
            moveKind={moveKind}
            cd={tour.cd}
            reduced={reduced}
            onSelect={(i) => (tour.enabled ? tour.select(i) : ((moveKind.current = "click"), setOpenId(steps[i].id)))}
            btnId={(s) => `${uid}-d-${s.id}`}
            panelId={deskPanel}
            tourButton={tourButton}
          />
        ) : (
          <ol ref={olRef} className="relative mt-5 grid auto-cols-fr grid-flow-col gap-4">
            {steps.map((s, i) => (
              <DeskStep key={s.id} s={s} i={i} n={steps.length} drive={drive} lines={lines} open={s.id === openId} onOpen={() => setOpenId(s.id)} btnId={`${uid}-d-${s.id}`} panelId={deskPanel} />
            ))}
            {/* C: a 14px gold marker with a navy edge, centred on the dots' line (x 8px, y 12px). */}
            {variant === "C" && !lines && <motion.span aria-hidden style={{ x: markerX, opacity: markerO }} className="pointer-events-none absolute left-px top-[5px] z-10 size-3.5 rounded-full border-2 border-brand bg-glow" />}
          </ol>
        )}
        {!lines && (
          // All panels share one grid cell: the box is as tall as the longest, so switching steps never moves the page.
          // Direction: panels before the open one wait 32px to the left, later ones 32px to the right, so a later step slides in
          // from the right (the old one leaves left) and an earlier one from the left. Reduced motion: fade only.
          <div id={deskPanel} role="region" aria-labelledby={open ? `${uid}-d-${open.id}` : undefined} className="mt-4 grid overflow-hidden rounded-card bg-mist p-5">
            {steps.map((s, i) => (
              <div
                key={s.id}
                aria-hidden={i !== openIndex || undefined}
                className={cn(
                  "[grid-area:1/1] transition-[opacity,translate,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  i === openIndex ? "translate-x-0 opacity-100" : "invisible opacity-0",
                  i !== openIndex && !reduced && (i < openIndex ? "-translate-x-8" : "translate-x-8"),
                )}
              >
                <DetailBody d={s.detail} title={s.name} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Phone: a vertical list; in open mode each step is an accordion row. */}
      <ol className="mt-5 divide-y divide-line border-y border-line md:hidden">
        {steps.map((s, i) => {
          const isOpen = s.id === openId;
          const btnId = `${uid}-m-${s.id}`;
          const panelId = `${uid}-m-${s.id}-panel`;
          const head = (
            <>
              <IconBadge icon={s.Icon} size="md" className={cn("transition-colors duration-300 motion-reduce:transition-none", isOpen && !lines && "bg-glow text-brand [--fd-icon-gold:currentColor] [--fd-icon-gold-solid:none]")} />
              <span className="min-w-0 flex-1">
                <span className={cn("text-[length:calc(12px*var(--fd-body-scale))]", "block font-mono", isOpen && !lines ? "text-brand" : "text-ink-2")}>{String(i + 1).padStart(2, "0")}</span>
                <span className={cn("text-[length:calc(16px*var(--fd-body-scale))]", "block font-semibold leading-snug", isOpen && !lines && "text-brand")}>{s.name}</span>
                {lines && <span className={cn("text-[length:calc(14px*var(--fd-body-scale))]", "mt-0.5 block leading-snug text-ink-2")}>{s.line}</span>}
              </span>
            </>
          );
          if (lines) return <li key={s.id} className="flex items-center gap-4 py-3">{head}</li>;
          return (
            <li key={s.id}>
              <button
                type="button"
                id={btnId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : s.id)}
                className="flex min-h-14 w-full items-center gap-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {head}
                <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-ink-2 transition-transform duration-300", isOpen && "rotate-180")} />
              </button>
              <div id={panelId} role="region" aria-labelledby={btnId}>
                <Swap k={s.id} open={isOpen}>
                  <div className="pb-3">
                    <div className="rounded-card bg-mist p-5">
                      <DetailBody d={s.detail} />
                    </div>
                  </div>
                </Swap>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/* ---------- Plan card ---------- */

function SaveLink({ ids }: { ids: string[] }) {
  const plan = usePlan();
  const allIn = ids.every((id) => plan.has(id));
  return (
    <button
      type="button"
      onClick={() => (allIn ? plan.setOpen(true) : plan.addMany(ids))}
      // The site's secondary button (CtaPair in shared.tsx): outlined pill, same 48px height and 16px text as the main button, so baselines match.
      className={cn("text-[length:calc(16px*var(--fd-body-scale))]", "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-5 font-medium text-ink hover:border-ink/30")}
    >
      {/* Both states share one grid cell (the hidden one `invisible`), so the button keeps the wider width and nothing moves. */}
      <span className="grid">
        <span className={cn("inline-flex items-center justify-center gap-2 [grid-area:1/1]", allIn && "invisible")}>
          <Plus aria-hidden className="size-4" />
          Save to my plan
        </span>
        <span className={cn("inline-flex items-center justify-center gap-2 [grid-area:1/1]", !allIn && "invisible")}>
          <Check aria-hidden className="size-4 text-brand" />
          In your plan
        </span>
      </span>
    </button>
  );
}

/**
  The plan card. `slide` (layout "tabs"): the frame stays put and only its content slides, by tab order (see DirSlide);
  it also grows open from 0 height the first time.
*/
function PlanCard({ stage, opts, onChange, slide }: { stage: JStage; opts: JourneyOptions; onChange?: () => void; slide?: { dir: number } }) {
  const photo = SHOW_PLAN_PHOTO ? PHOTO[stage.id] : undefined;
  return (
    <div className={cn("overflow-hidden rounded-panel border border-line bg-surface", photo && "lg:grid lg:grid-cols-[minmax(0,1fr)_320px]")}>
      {photo && (
        <div className="relative h-40 sm:h-52 lg:order-last lg:h-auto">
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 320px, 100vw" className="object-cover" />
        </div>
      )}
      {slide ? (
        <DirSlide k={stage.id} dir={slide.dir} grow>
          <PlanBody stage={stage} opts={opts} onChange={onChange} />
        </DirSlide>
      ) : (
        <PlanBody stage={stage} opts={opts} onChange={onChange} />
      )}
    </div>
  );
}

function PlanBody({ stage, opts, onChange }: { stage: JStage; opts: JourneyOptions; onChange?: () => void }) {
  const servicePath = stage.id === "service" && opts.equipment === "service";
  const steps = useSteps(stage, servicePath);
  // "Save to my plan" adds the plan items behind the steps (the service path is the After-care item).
  const ids = servicePath ? ["warranty"] : stage.steps.map((s) => s.id);
  const root = React.useRef<HTMLDivElement>(null);
  return (
      <div ref={root} className="min-w-0 p-6 md:p-8">
        <p className={cn("text-[length:calc(13px*var(--fd-body-scale))]", "font-semibold uppercase tracking-[0.14em] text-brand")}>{servicePath ? "Service path" : "Your plan"}</p>
        <h3 className="mt-1.5 text-[length:calc(24px*var(--fd-heading-scale))] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[length:calc(28px*var(--fd-heading-scale))]">{stage.name}</h3>
        <p className={cn("text-[length:calc(16px*var(--fd-body-scale))]", "mt-1 max-w-[640px] leading-snug text-ink-2")}>{stage.line}</p>
        <Steps steps={steps} lines={opts.steps === "lines"} tourRoot={root} />
        {/* One row from lg: timeline + contact left, the button with "Save to my plan" beside it right, all centred.
            md–lg (too narrow for one row): the button and link sit side by side under the timeline + contact. */}
        <div className="mt-5 flex flex-col gap-5 md:mt-6 lg:flex-row lg:items-center lg:justify-between">
          <StageMeta stage={stage} />
          <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
            <a
              href={stage.href}
              className={cn("text-[length:calc(16px*var(--fd-body-scale))]", "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand px-6 font-semibold text-white hover:bg-brand-hover")}
            >
              {CTA[stage.id] ?? stage.cta}
              <ArrowRight aria-hidden className="size-4" />
            </a>
            <SaveLink ids={ids} />
          </div>
        </div>
        {onChange && (
          <button type="button" onClick={onChange} className={cn("text-[length:calc(15px*var(--fd-body-scale))]", "mt-4 inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4 hover:no-underline")}>
            Change my answer
          </button>
        )}
      </div>
  );
}

/* ---------- The section ---------- */

function ChoiceCards({ stages, asked, onPick }: { stages: JStage[]; asked: boolean; onPick: (id: string) => void }) {
  return (
    <div role="group" aria-label="Where are you today?" className={cn("mx-auto grid max-w-[860px] gap-4 sm:grid-cols-2", !asked && "opacity-0")}>
      {stages.map((s, n) => (
        <button
          key={s.id}
          type="button"
          data-fd-reveal
          style={{ ["--fd-i" as string]: n }}
          onClick={() => onPick(s.id)}
          className="group flex min-h-[112px] items-center gap-5 rounded-card border border-line bg-surface p-5 text-left transition-colors duration-300 hover:border-brand"
        >
          <IconBadge icon={s.Icon} size="lg" />
          <span className="min-w-0 flex-1">
            <span className={cn("text-[length:calc(19px*var(--fd-body-scale))]", "block font-semibold leading-snug")}>{s.name}</span>
            <span className={cn("text-[length:calc(14px*var(--fd-body-scale))]", "mt-0.5 block leading-snug text-ink-2")}>{s.line}</span>
          </span>
          <ArrowRight aria-hidden className="size-5 shrink-0 text-ink-2 transition-transform duration-300 group-hover:translate-x-0.5" />
        </button>
      ))}
    </div>
  );
}

/** Stage tabs show a text label only (user decision, 2026-12-18). true brings the icons back; the code is kept. */
const SHOW_TAB_ICONS = false;

/** After a choice (layout "tabs"): the four choices as tabs. Phone: a 2×2 grid, so all four stay visible with no sideways scroll. */
function StageTabs({ stages, id, onPick }: { stages: JStage[]; id: string; onPick: (id: string) => void }) {
  return (
    <div role="group" aria-label="Where are you today?" className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
      {stages.map((s) => {
        const on = s.id === id;
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(s.id)}
            className={cn(
              "text-[length:calc(15px*var(--fd-body-scale))]",
              "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-4 font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
              on ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink hover:border-brand",
            )}
          >
            {SHOW_TAB_ICONS && <s.Icon aria-hidden className={cn("shrink-0", USE_CUSTOM_ICONS ? "size-6" : "size-4")} style={on ? DARK_ICON_VARS : undefined} />}
            {s.tab}
          </button>
        );
      })}
    </div>
  );
}

export function JourneyV5() {
  const stages = useStages();
  const opts = useJourneyOptions();
  const [choice, setChoice] = React.useState<string | null>(null);
  const [asked, setAsked] = React.useState(false);
  const [returning, setReturning] = React.useState(false);
  React.useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    if (saved && stages.some((s) => s.id === saved)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read after hydration
      setChoice(saved);
      setReturning(true);
    }
    setAsked(true);
  }, [stages]);
  // Slide direction by tab order (Opening → Buying → Expanding → Service): a later tab comes in from the right, an earlier from the left.
  const [dir, setDir] = React.useState(1);
  const pick = (id: string | null) => {
    const from = stages.findIndex((s) => s.id === choice);
    const to = stages.findIndex((s) => s.id === id);
    if (from >= 0 && to >= 0 && to !== from) setDir(to > from ? 1 : -1);
    setChoice(id);
    try {
      if (id) localStorage.setItem(KEY, id);
      else localStorage.removeItem(KEY);
    } catch {}
  };
  const stage = stages.find((s) => s.id === choice) ?? null;
  const tabs = opts.layout === "tabs";
  return (
    <section className="overflow-x-clip bg-mist py-12 md:py-section-sm">
      <div className="mx-auto max-w-[1200px] px-5 md:px-6">
        <SectionTop />
        <div className="mt-8">
          {tabs ? (
            <div className="mx-auto max-w-[960px]">
              <Swap k={stage ? "tabs" : "choices"}>
                {stage ? (
                  <div>
                    <StageTabs stages={stages} id={stage.id} onPick={pick} />
                    {SHOW_SHOWING_LINE && returning && (
                      <p aria-live="polite" className={cn("text-[length:calc(13px*var(--fd-body-scale))]", "mt-2 text-center text-ink-2")}>
                        Showing: <span className="font-semibold text-ink">{stage.name}</span>
                      </p>
                    )}
                  </div>
                ) : (
                  <ChoiceCards stages={stages} asked={asked} onPick={pick} />
                )}
              </Swap>
              {/* The card frame mounts once (it grows open from 0 height); after that only its content slides between tabs. */}
              {stage && (
                <motion.div className="pt-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={T}>
                  {SWIPE_WHOLE_CARD ? (
                    // The whole card slides like a carousel track (CardTrack); the tabs and heading stay still.
                    <CardTrack
                      k={stage.id}
                      dir={dir}
                      render={(id) => {
                        const st = stages.find((x) => x.id === id);
                        return st ? <PlanCard stage={st} opts={opts} /> : null;
                      }}
                    />
                  ) : (
                    <PlanCard stage={stage} opts={opts} slide={{ dir }} />
                  )}
                </motion.div>
              )}
            </div>
          ) : (
            <Swap k={stage ? `plan-${stage.id}` : "choices"}>
              {stage ? <PlanCard stage={stage} opts={opts} onChange={() => pick(null)} /> : <ChoiceCards stages={stages} asked={asked} onPick={pick} />}
            </Swap>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- "Journey options" panel (localhost, plus the live site while SHOW_JOURNEY_PICKER_LIVE) ---------- */

function Segmented<V extends string>({ label, value, options, onChange, hint }: { label: string; value: V | null; options: { v: V; label: string }[]; onChange: (v: V) => void; hint?: string }) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-[12px] font-semibold text-ink-2">{label}</p>
      <div className={cn("mt-1 grid gap-1 rounded-full border border-line bg-mist p-1", options.length === 5 ? "grid-cols-5" : options.length === 4 ? "grid-cols-4" : options.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {options.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => onChange(o.v)}
            className={cn(
              "min-h-11 rounded-full px-2 text-[13px] font-semibold leading-tight transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand",
              value === o.v ? "bg-brand text-white" : "text-ink hover:bg-surface",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      {hint && <p className="mt-1 text-[12px] text-ink-2">{hint}</p>}
    </div>
  );
}

const TL_STYLE_HINT: Record<JourneyTimelineStyle, string> = {
  fill: "Fill: a thick gold bar fills step to step",
  jump: "Jump: a marker hops from dot to dot",
  spot: "Spotlight: the current step is lit, the rest dim",
};

const TIMELINE_HINT: Record<JourneyTimeline, string> = {
  A: "A: draw-through (today)",
  B: "B: fill to the selected step",
  C: "C: moving marker",
  D: "D: step-by-step light-up",
};

const VARIANT_HINT: Record<string, string> = {
  "4": "V4: today’s live version",
  "5": "V5: tabs + plan card",
  "6": "S1: just the cards, as links",
  "7": "S2: cards + one short answer",
  "8": "S3: S2 + step names",
};

/** Updates ?journey without a reload: the slot listens to popstate. */
function setJourneyParam(n: number) {
  const u = new URL(window.location.href);
  u.searchParams.set("journey", String(n));
  window.history.replaceState(window.history.state, "", u);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

/**
  true = the "Journey options" picker also shows on the live site (Vercel), so the team can compare V4 and V5 there.
  false = localhost / 127.0.0.1 only, as before. The default section stays V4 either way (DEFAULT_JOURNEY in slot.tsx).
*/
const SHOW_JOURNEY_PICKER_LIVE = true;

/** False on the server and the first client render (the panel is a portal into document.body), true after hydration. */
const noopSubscribe = () => () => {};
function useIsClient(): boolean {
  return React.useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** Floating "Journey options", bottom-left, collapsed to a pill by default. Shown on localhost, and live while SHOW_JOURNEY_PICKER_LIVE. */
export function JourneyOptionsPanel({ variant }: { variant: number }) {
  const isLocal = useIsLocalHost();
  const isClient = useIsClient();
  const local = isClient && (SHOW_JOURNEY_PICKER_LIVE || isLocal);
  const opts = useJourneyOptions();
  const timeline = useJourneyTimeline();
  const tlStyle = useJourneyTimelineStyle();
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  // Fade the collapsed button out while the footer is on screen, so it never covers the legal links or copyright.
  const [overFooter, setOverFooter] = React.useState(false);
  React.useEffect(() => {
    if (!local) return;
    // The footer is rebuilt when the page swaps phone/desktop layouts, so re-attach whenever the watched node is gone.
    let watched: Element | null = null;
    const io = new IntersectionObserver(([e]) => setOverFooter(e.isIntersecting));
    const bind = () => {
      if (watched?.isConnected) return;
      io.disconnect();
      watched = document.querySelector("footer.fd-deep");
      if (watched) io.observe(watched);
      else setOverFooter(false);
    };
    bind();
    window.addEventListener("scroll", bind, { passive: true });
    window.addEventListener("resize", bind);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", bind);
      window.removeEventListener("resize", bind);
    };
  }, [local]);
  if (!local) return null;
  const v5 = variant === 5;
  const hidden = overFooter && !open;
  return createPortal(
    // Phone: a 44px tab flush to the left edge, level with the "Book a visit" button, so it sits over the page gutter, not the text.
    // Desktop: a labelled pill bottom-left, away from the plan button (bottom-right).
    <div
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      className={cn(
        "fixed z-[45] transition-opacity duration-300 md:bottom-5 md:left-5",
        open ? "bottom-[18px] left-3" : "bottom-[18px] left-0",
        hidden && "pointer-events-none opacity-0",
      )}
    >
      {open ? (
        <div id={id} role="dialog" aria-label="Journey options" className="w-[min(300px,calc(100vw-24px))] rounded-card border border-line bg-surface p-4 text-ink shadow-[0_16px_40px_rgba(11,17,20,0.18)]">
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-semibold">Journey options</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close Journey options" className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-mist">
              <X aria-hidden className="size-4" />
            </button>
          </div>
          <div className="mt-2 grid gap-3">
            <Segmented
              label="Variant"
              value={variant >= 4 ? String(variant) : null}
              hint={VARIANT_HINT[String(variant)]}
              options={[
                { v: "4", label: "V4" },
                { v: "5", label: "V5" },
                ...(SHOW_SIMPLE_VARIANTS
                  ? [
                      { v: "6", label: "S1" },
                      { v: "7", label: "S2" },
                      { v: "8", label: "S3" },
                    ]
                  : []),
              ]}
              onChange={(v) => setJourneyParam(Number(v))}
            />
            {v5 && !USE_TIMELINE_AD && (
              <Segmented
                label="Timeline style"
                value={tlStyle}
                hint={TL_STYLE_HINT[tlStyle]}
                options={[
                  { v: "fill", label: "Fill" },
                  { v: "jump", label: "Jump" },
                  { v: "spot", label: "Spotlight" },
                ]}
                onChange={(t) => setJourneyTimelineStyle(t as JourneyTimelineStyle)}
              />
            )}
            {v5 && USE_TIMELINE_AD && (
              <Segmented
                label="Timeline animation"
                value={timeline}
                hint={TIMELINE_HINT[timeline]}
                options={[
                  { v: "A", label: "A" },
                  { v: "B", label: "B" },
                  { v: "C", label: "C" },
                  { v: "D", label: "D" },
                ]}
                onChange={(t) => setJourneyTimeline(t as JourneyTimeline)}
              />
            )}
            {v5 && !JOURNEY_OPTIONS_LOCKED && (
              <>
                <Segmented
                  label="Layout"
                  value={opts.layout}
                  options={[
                    { v: "tabs", label: "Tabs stay visible" },
                    { v: "swap", label: "Swap cards → plan" },
                  ]}
                  onChange={(layout) => setJourneyOptions({ layout })}
                />
                <Segmented
                  label="Equipment"
                  value={opts.equipment}
                  options={[
                    { v: "service", label: "Service path" },
                    { v: "plan", label: "Plan like others" },
                  ]}
                  onChange={(equipment) => setJourneyOptions({ equipment })}
                />
                <Segmented
                  label="Steps"
                  value={opts.steps}
                  options={[
                    { v: "open", label: "Tap to open details" },
                    { v: "lines", label: "Names + one line" },
                  ]}
                  onChange={(steps) => setJourneyOptions({ steps })}
                />
              </>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-controls={id}
          aria-label="Journey options"
          className="inline-flex size-11 items-center justify-center rounded-r-full bg-night pr-1 text-white shadow-[0_8px_24px_rgba(11,17,20,0.24)] md:w-auto md:gap-2 md:rounded-full md:px-4 md:text-[13px] md:font-semibold"
        >
          <SlidersHorizontal aria-hidden className="size-4 shrink-0" />
          <span className="hidden md:inline">Journey options</span>
        </button>
      )}
    </div>,
    document.body,
  );
}
