"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";
import { sizeFromClass, USE_CUSTOM_ICONS } from "@/components/site/icons";
import { BrandIcon, MONO_ICON_VARS } from "@/components/site/brand-icons/brand-icon";
import { PHASES, PHASE_SHORT } from "@/lib/data";
import { usePhaseIcons } from "@/lib/icon-set";
import { DUR, EASE, SCROLL_SMOOTH, SPRING, STAGGER } from "@/lib/motion";
import { useInteract, useMotionEnabled, useMotionSpeed, useOsReducedMotion, useReducedPreview } from "@/components/devtools/tweaks-provider";
import type { FxKey } from "@/lib/interact-settings";

/*
  Dental-themed motion for the stage picker, roadmap and plan.
  - Scan sweep: a light band passes over a card, like an intraoral scanner.
  - Tooth marks: a molar outline that draws itself when a phase is planned.
  - Polish sparkles: a small burst when something is added.
  - Phase path / meter: the seven phases light up in order, lease → after-care.
  Everything turns off with the Dev Tools "Animations" switch or the OS
  reduced-motion setting.
*/


/** True when decorative motion should play. */
export function useFx(name?: FxKey) {
  const on = useMotionEnabled();
  const reduced = useOsReducedMotion();
  const preview = useReducedPreview();
  // Every effect can be switched off on its own in Dev Tools (the flag is read even without a name, to keep hook order stable).
  const flags = useInteract().fx;
  return on && !reduced && !preview && !(name && flags[name] === false);
}

/* ---------- Tooth ---------- */

const MOLAR =
  "M7.5 3C5 3 3.5 5 3.5 7.6c0 2 .7 3.4 1.3 5 .6 1.7.8 3.6 1.2 5.6.3 1.6.9 2.8 1.9 2.8 1.3 0 1.6-1.7 1.9-3.4.3-1.7.7-3.4 2.2-3.4s1.9 1.7 2.2 3.4c.3 1.7.6 3.4 1.9 3.4 1 0 1.6-1.2 1.9-2.8.4-2 .6-3.9 1.2-5.6.6-1.6 1.3-3 1.3-5C20.5 5 19 3 16.5 3c-1.9 0-2.9 1-4.5 1S9.4 3 7.5 3z";

/** Molar outline. With `draw`, the stroke traces itself in. */
export function ToothMark({ draw = false, className, delay = 0 }: { draw?: boolean; className?: string; delay?: number }) {
  const fx = useFx("draw");
  const speed = useMotionSpeed();
  if (USE_CUSTOM_ICONS) {
    // The For Dents tooth (brand-icons), one colour and no fill: white on navy, navy on white (it follows currentColor).
    // Drawn at its rendered size so the right master and line weight apply. Its parents keep their own pop-in motion.
    const cls = cn("size-5", className);
    return <BrandIcon name="tooth" look="A" size={sizeFromClass(cls) ?? 20} detailed={false} className={cn("shrink-0", cls)} style={MONO_ICON_VARS} />;
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("size-5", className)}>
      <motion.path
        d={MOLAR}
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinejoin="round"
        initial={draw && fx ? { pathLength: 0, fillOpacity: 0 } : false}
        animate={{ pathLength: 1, fillOpacity: 0.18 }}
        fill="currentColor"
        transition={{ duration: DUR.draw * speed, delay: delay * speed, ease: EASE.out }}
      />
    </svg>
  );
}

/* ---------- Sparkles (polish shine) ---------- */

const STAR = "M12 0l2.2 9.8L24 12l-9.8 2.2L12 24l-2.2-9.8L0 12l9.8-2.2z";

export function Sparkles({ count = 6, radius = 30, className }: { count?: number; radius?: number; className?: string }) {
  const fx = useFx("sparkles");
  if (!fx) return null;
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0 grid place-items-center", className)}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 - Math.PI / 2;
        const r = radius * (i % 2 ? 0.75 : 1);
        return (
          <motion.svg
            key={i}
            viewBox="0 0 24 24"
            className="absolute size-2.5 text-glow"
            initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, scale: [0, 1.1, 0], opacity: [1, 1, 0], rotate: 90 }}
            transition={{ duration: 0.7, ease: EASE.ui, delay: i * 0.015 }}
          >
            <path d={STAR} fill="currentColor" />
          </motion.svg>
        );
      })}
    </span>
  );
}

/* ---------- Scan sweep ---------- */

/** A soft light band crossing its parent once each time `runKey` changes. Parent needs `relative overflow-hidden`. */
export function ScanSweep({ runKey }: { runKey: string }) {
  const fx = useFx("sweep");
  const speed = useMotionSpeed();
  if (!fx) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.span
        key={runKey}
        className="absolute inset-y-0 left-0 w-40"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in oklab, var(--fd-glow) 22%, transparent) 45%, color-mix(in oklab, var(--fd-glow) 70%, transparent) 50%, color-mix(in oklab, var(--fd-glow) 22%, transparent) 55%, transparent)",
        }}
        initial={{ x: "-100%", opacity: 0 }}
        animate={{ x: "450%", opacity: [0, 1, 1, 0] }}
        transition={{ duration: 1.1 * speed, ease: EASE.inOut }}
      />
    </span>
  );
}

/** A glint across a button-like element. Parent needs `relative overflow-hidden`. */
export function Glint({ runKey }: { runKey: string }) {
  const fx = useFx("glint");
  if (!fx) return null;
  return (
    <motion.span
      aria-hidden
      key={runKey}
      className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
      initial={{ x: "-120%" }}
      animate={{ x: "260%" }}
      transition={{ duration: 0.7, delay: 0.15, ease: EASE.ui }}
    />
  );
}

/* ---------- Words that focus in ---------- */

export function FocusWords({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const fx = useFx("words");
  const speed = useMotionSpeed();
  if (!fx) return <span className={className}>{text}</span>;
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          aria-hidden
          className="inline-block whitespace-pre"
          initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: DUR.item * speed, delay: (delay + i * STAGGER.ui) * speed, ease: EASE.out }}
        >
          {w}
          {i < text.split(" ").length - 1 ? " " : ""}
        </motion.span>
      ))}
    </span>
  );
}

/* ---------- Phase path (stage card) ---------- */

/** The seven phases as a path. The ones that apply to the stage light up in order. */
/**
 * Phase path: seven phase icons on a track. One tooth marker travels from the first
 * phase that applies to the last, hopping only between phases that apply. Each phase
 * lights up as the marker reaches it, and the track fills behind it. Replays when
 * `runKey` changes.
 */
export function PhasePath({ active, runKey, dark }: { active: readonly string[]; runKey: string; dark?: boolean }) {
  const PHASE_ICONS = usePhaseIcons();
  const fx = useFx("path");
  const speed = useMotionSpeed();
  const tour = useInteract().tour;
  const on = PHASES.map((p) => active.includes(p));
  const stops = on.flatMap((v, i) => (v ? [i] : []));
  const first = stops[0] ?? 0;
  const last = stops[stops.length - 1] ?? 0;
  const span = last - first;

  // Measure the track so every node sits on a whole pixel (keeps icons sharp).
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const x = (i: number) => Math.round((i / 6) * w);
  const left = (i: number) => (w ? x(i) : `${(i / 6) * 100}%`);

  // Time is split by distance, so the marker moves at an even pace.
  const duration = fx && span > 0 ? (0.3 + span * 0.12) * speed * (tour.speed ?? 1) : 0;
  const times = stops.map((i) => (span > 0 ? (i - first) / span : 0));
  const arrive = (i: number) => (span > 0 ? ((i - first) / span) * duration : 0);
  const hop = { duration, times, ease: EASE.inOut };

  return (
    <div className="relative" role="img" aria-label={`Phases that apply: ${active.join(", ")}`}>
      <div ref={trackRef} className="relative mx-5 h-[76px] sm:mx-7">
        {/* base track */}
        <span aria-hidden className={cn("absolute inset-x-0 top-[58px] h-px", dark ? "bg-white/12" : "bg-line")} />
        {/* track fill follows the marker */}
        {w > 0 && (
          <motion.span
            aria-hidden
            key={`fill-${runKey}`}
            className={cn("absolute top-[57.5px] h-0.5 origin-left rounded-full", dark ? "bg-glow shadow-[0_0_12px_var(--fd-glow)]" : "bg-brand")}
            // Full length drawn once, revealed with scaleX (no width animation).
            style={{ left: x(first), width: Math.max(1, x(last) - x(first)) }}
            initial={fx ? { scaleX: 0 } : false}
            animate={{ scaleX: stops.map((i) => (span > 0 ? (x(i) - x(first)) / Math.max(1, x(last) - x(first)) : 0)) }}
            transition={hop}
          />
        )}

        {PHASES.map((p, i) => {
          const Icon = PHASE_ICONS[p];
          return (
            <span
              key={p}
              title={p}
              // Even-sized nodes, offset by whole pixels: no sub-pixel blur.
              className="absolute top-[42px] -ml-4 sm:top-10 sm:-ml-[18px]"
              style={{ left: left(i) }}
            >
              <span
                key={on[i] ? `lit-${runKey}` : "off"}
                className={cn(
                  "grid size-8 place-items-center rounded-full border sm:size-9",
                  on[i]
                    ? dark
                      ? "border-glow bg-glow text-ink shadow-[0_0_0_4px_color-mix(in_oklab,var(--fd-glow)_18%,transparent),0_0_24px_color-mix(in_oklab,var(--fd-glow)_45%,transparent)]"
                      : "border-brand bg-brand text-white shadow-[0_0_0_4px_color-mix(in_oklab,var(--fd-brand)_14%,transparent)]"
                    : dark
                      ? "border-white/12 bg-night-2 text-white/35"
                      : "border-line bg-surface text-ink-3",
                  on[i] && fx && "fd-node-light",
                )}
                style={
                  on[i] && fx
                    ? ({
                        animationDelay: `${arrive(i)}s`,
                        animationDuration: `${DUR.ui * speed}s`,
                        ...(dark && {
                          "--node-off-bg": "var(--color-night-2)",
                          "--node-off-fg": "var(--fd-glow)",
                          "--node-off-border": "rgb(255 255 255 / 0.12)",
                        }),
                      } as React.CSSProperties)
                    : undefined
                }
              >
                <Icon className="size-4 sm:size-[18px]" strokeWidth={2} aria-hidden />
              </span>
              {/* one soft ring as it lights, like a curing light */}
              {on[i] && fx && (
                <motion.span
                  aria-hidden
                  key={`ring-${runKey}`}
                  className={cn("pointer-events-none absolute inset-0 rounded-full border-2", dark ? "border-glow" : "border-brand")}
                  initial={{ opacity: 0, scale: 1 }}
                  animate={{ opacity: [0, 0.5, 0], scale: [1, 1, 1.7] }}
                  transition={{ duration: 0.6 * speed, ease: EASE.out, delay: arrive(i), times: [0, 0.1, 1] }}
                />
              )}
            </span>
          );
        })}

        {/* the tooth marker */}
        {w > 0 && (
          <motion.span
            aria-hidden
            key={`marker-${runKey}`}
            className="absolute top-0 -ml-3.5 flex w-7 flex-col items-center"
            // Parked at the first stop; travels with x (a transform), not left.
            // Without effects the marker simply sits on the last stop (no transform at all).
            style={{ left: fx ? x(first) : x(last) }}
            initial={fx ? { x: 0, opacity: 0, y: -6 } : false}
            animate={fx ? { x: stops.map((i) => x(i) - x(first)), opacity: 1, y: 0 } : { opacity: 1 }}
            transition={{ x: hop, opacity: { duration: DUR.ui }, y: { duration: DUR.ui, ease: EASE.ui } }}
          >
            <span className={cn("grid size-7 place-items-center rounded-full shadow-[0_6px_16px_rgba(11,17,20,0.25)]", dark ? "bg-white text-ink" : "bg-ink text-white")}>
              {tour.marker === "dot" ? <span aria-hidden className="size-2.5 rounded-full bg-current" /> : <ToothMark className={USE_CUSTOM_ICONS ? "size-6" : "size-4"} />}
            </span>
            <span className={cn("h-3 w-px bg-gradient-to-b to-transparent", dark ? "from-white/60" : "from-ink/50")} />
          </motion.span>
        )}
      </div>
      <div className="relative mx-5 mt-3 hidden h-4 sm:mx-7 sm:block">
        {PHASES.map((p, i) => (
          <span
            key={p}
            className={cn(
              "absolute -translate-x-1/2 whitespace-nowrap text-[length:calc(11.5px*var(--fd-body-scale))] transition-colors duration-200",
              on[i] ? (dark ? "font-medium text-white" : "font-medium text-ink") : dark ? "text-white/35" : "text-ink-3",
            )}
            style={{ left: left(i) }}
          >
            {PHASE_SHORT[p]}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Phase meter (roadmap bar + plan drawer) ---------- */

export function PhaseMeter({ covered, className, height = "h-2" }: { covered: readonly string[]; className?: string; height?: string }) {
  const fx = useFx("meter");
  return (
    <div className={cn("grid grid-cols-7 gap-1", className)} role="img" aria-label={`${covered.length} of 7 phases planned`}>
      {PHASES.map((p) => {
        const on = covered.includes(p);
        return (
          <span key={p} title={p} className={cn("relative overflow-hidden rounded-full bg-line", height)}>
            <motion.span
              className="absolute inset-0 origin-left rounded-full bg-brand"
              initial={false}
              animate={{ scaleX: on ? 1 : 0 }}
              transition={fx ? SPRING.calm : { duration: 0 }}
            />
            {on && fx && (
              <motion.span
                key={`shine-${p}`}
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent"
                initial={{ x: "-120%" }}
                animate={{ x: "260%" }}
                transition={{ duration: 0.8, delay: 0.25, ease: EASE.ui }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}

/** A number that rolls up or down when it changes. */
export function RollingNumber({ value, className, format = String }: { value: number; className?: string; format?: (n: number) => string }) {
  const fx = useFx("number");
  // Track the direction of the last change (state adjusted during render, no effect needed).
  const [last, setLast] = React.useState({ value, dir: 1 });
  if (last.value !== value) setLast({ value, dir: value > last.value ? 1 : -1 });
  const dir = last.dir;
  if (!fx) return <span className={className}>{format(value)}</span>;
  return (
    <span className={cn("relative inline-grid overflow-hidden align-bottom", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: `${dir * 100}%`, opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: `${-dir * 100}%`, opacity: 0 }}
          transition={SPRING.snappy}
        >
          {format(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* ---------- Roadmap timeline ---------- */

/** Brand-colored line that fills as the roadmap scrolls past, with a glowing tip. */
export function TimelineProgress({ target, className }: { target: React.RefObject<HTMLElement | null>; className?: string }) {
  const fx = useFx("timeline");
  // Run the line from the centre of the first step marker to the centre of the last,
  // measured live so it stays exact whatever the text length or screen width.
  const [box, setBox] = React.useState<{ top: number; height: number; left: number } | null>(null);
  const lineRef = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    // The list this line sits in (the parent's ref isn't attached yet when this runs).
    const el = lineRef.current?.parentElement;
    if (!el) return;
    const measure = () => {
      const marks = el.querySelectorAll<HTMLElement>("[data-step-marker]");
      if (marks.length < 2) return;
      // Steps slide in on reveal, so measure each marker against its own list item
      // (layout offsets ignore that transform) instead of against the page.
      const centre = (m: HTMLElement) => {
        const li = (m.closest("li") ?? m) as HTMLElement;
        const inner = (li.firstElementChild ?? li).getBoundingClientRect();
        const r = m.getBoundingClientRect();
        return { y: li.offsetTop + r.top + r.height / 2 - inner.top, x: li.offsetLeft + r.left + r.width / 2 - inner.left };
      };
      const a = centre(marks[0]);
      const b = centre(marks[marks.length - 1]);
      setBox({ top: a.y, height: b.y - a.y, left: Math.round(a.x) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { scrollYProgress } = useScroll({ target, offset: ["start 70%", "end 55%"] });
  const progress = useSpring(scrollYProgress, SCROLL_SMOOTH);
  const top = useTransform(progress, (v) => `${v * 100}%`);
  const tipOpacity = useTransform(progress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]);

  return (
    <span
      ref={lineRef}
      aria-hidden
      className={cn("absolute w-px -translate-x-1/2 bg-line", !box && className)}
      style={box ? { top: box.top, height: box.height, left: box.left } : undefined}
    >
      {fx ? (
        <>
          <motion.span className="absolute inset-0 origin-top bg-brand" style={{ scaleY: progress }} />
          <motion.span
            className="absolute left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-glow shadow-[0_0_0_4px_color-mix(in_oklab,var(--fd-glow)_30%,transparent),0_0_18px_var(--fd-glow)]"
            style={{ top, opacity: tipOpacity }}
          />
        </>
      ) : null}
    </span>
  );
}

/** Roadmap marker: the phase icon (or number), turning into a tooth once it's in the plan. */
export function StepMarker({ n, on, className, icon: Icon }: { n: string; on: boolean; className?: string; icon?: React.ElementType }) {
  const fx = useFx("marker");
  const ref = React.useRef<HTMLSpanElement>(null);
  const reached = useInView(ref, { margin: "0px 0px -45% 0px" });
  const prev = React.useRef(on);
  const [burst, setBurst] = React.useState(0);

  React.useEffect(() => {
    if (on && !prev.current) setBurst((b) => b + 1);
    prev.current = on;
  }, [on]);

  return (
    <span
      ref={ref}
      data-step-marker
      className={cn(
        "grid size-11 place-items-center rounded-full border font-mono text-sm transition-[background-color,border-color,color,box-shadow] duration-500",
        on
          ? "border-brand bg-brand text-white"
          : reached || !fx
            ? "border-brand bg-surface text-brand shadow-[0_0_0_5px_color-mix(in_oklab,var(--fd-brand)_10%,transparent)]"
            : "border-line bg-surface text-ink-3",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {on ? (
          <motion.span
            key="tooth"
            initial={fx ? { scale: 0.5, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={SPRING.snappy}
            className="grid place-items-center"
          >
            <ToothMark draw={burst > 0} className="size-5" />
          </motion.span>
        ) : (
          <motion.span
            key="n"
            initial={fx ? { scale: 0.5, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            className="grid place-items-center"
          >
            {Icon ? <Icon className="size-[18px]" strokeWidth={1.75} aria-label={`Step ${n}`} /> : n}
          </motion.span>
        )}
      </AnimatePresence>
      {burst > 0 && fx && (
        <React.Fragment key={burst}>
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-brand"
            initial={{ scale: 1, opacity: 0.7 }}
            animate={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE.ui }}
          />
          <Sparkles radius={34} />
        </React.Fragment>
      )}
    </span>
  );
}

/* ---------- Fly to plan ---------- */

const FLY_EVENT = "fd:fly-to-plan";

/** Send a little tooth from an element to the visible "My Plan" button. */
export function flyToPlan(from: Element) {
  const r = from.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent(FLY_EVENT, { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }));
}

type Flight = { id: number; sx: number; sy: number; ex: number; ey: number; target: Element };

export function FlyLayer() {
  const fx = useFx("fly");
  const [flights, setFlights] = React.useState<Flight[]>([]);

  React.useEffect(() => {
    if (!fx) return;
    const on = (e: Event) => {
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      const target = Array.from(document.querySelectorAll("[data-plan-target]")).find((t) => {
        const r = t.getBoundingClientRect();
        return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
      });
      if (!target) return;
      const r = target.getBoundingClientRect();
      setFlights((f) => [...f, { id: Date.now() + Math.random(), sx: x, sy: y, ex: r.right - 24, ey: r.top + r.height / 2, target }]);
    };
    window.addEventListener(FLY_EVENT, on);
    return () => window.removeEventListener(FLY_EVENT, on);
  }, [fx]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80]">
      {flights.map((f) => {
        const mx = (f.sx + f.ex) / 2;
        const my = Math.min(f.sy, f.ey) - 140;
        return (
          <motion.span
            key={f.id}
            className="absolute left-0 top-0 -ml-5 -mt-5 grid size-10 place-items-center rounded-full bg-brand text-white shadow-[0_10px_30px_color-mix(in_oklab,var(--fd-brand)_45%,transparent)]"
            initial={{ x: f.sx, y: f.sy, scale: 0.4, opacity: 0 }}
            animate={{ x: [f.sx, mx, f.ex], y: [f.sy, my, f.ey], scale: [0.4, 1.1, 0.45], opacity: [0, 1, 1] }}
            transition={{ duration: 0.8, ease: EASE.inOut, times: [0, 0.45, 1] }}
            onAnimationComplete={() => {
              setFlights((all) => all.filter((x) => x.id !== f.id));
              f.target.animate(
                [{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(0.97)" }, { transform: "scale(1)" }],
                { duration: 420, easing: "ease-out" },
              );
            }}
          >
            <ToothMark className="size-5" />
          </motion.span>
        );
      })}
    </div>
  );
}

/* ---------- Scroll film (the one scroll-linked hero moment per page) ---------- */

/** Media that grows from 86% to full size, with its corners softening, as it scrolls into view. */
export function ScrollFilm({ children, className }: { children: React.ReactNode; className?: string }) {
  const fx = useFx("film");
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, SCROLL_SMOOTH);
  const scale = useTransform(p, [0, 1], [0.86, 1]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={fx ? { scale } : undefined} className="origin-center">
        {children}
      </motion.div>
    </div>
  );
}
