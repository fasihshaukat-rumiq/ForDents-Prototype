"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { IconBadge, SERVICE_ICONS, type ServiceIconKey } from "@/components/site/icons";
import { cn } from "@/lib/utils";

const CARDS: { title: string; line: string; icon: ServiceIconKey }[] = [
  { title: "One contract", line: "Lease, build-out and equipment in one agreement.", icon: "contract" },
  { title: "One point of contact", line: "A named project lead from first call to opening day.", icon: "contact" },
  { title: "Vendor-neutral", line: "We recommend what fits your practice, not one brand.", icon: "neutral" },
  { title: "Fees up front", line: "Every partner fee disclosed before you sign.", icon: "fees" },
  { title: "Permits handled", line: "We coordinate permits and inspections with your contractor.", icon: "permits" },
  { title: "Installed & calibrated", line: "Every unit set up and tested before day one.", icon: "calibrated" },
];

const STRIDE = 276; // desktop default: card 260 + gap 16 (measured at runtime, phone cards are 78vw)
const REST = 2500;
const STEP = 700;
/** Continuous slow drift (boss preference) instead of rest-and-step. Speed in px per second. */
const CONTINUOUS = true;
const SPEED = 22;

function Cards({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className={"fd-hww-set flex shrink-0 gap-4 pr-4" + (hidden ? " fd-hww-dup" : "")}>
      {CARDS.map((c) => (
        <li
          key={c.title}
          className="fd-hww-card flex w-[78vw] shrink-0 md:w-[260px] flex-col gap-3 rounded-2xl border border-line bg-white p-5 transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-14px_rgba(11,17,20,0.28)]"
        >
          <IconBadge icon={SERVICE_ICONS[c.icon]} variant="hex" />
          <div>
            <p className="text-[12px] font-semibold uppercase leading-4 tracking-[0.08em] text-ink">{c.title}</p>
            <p className="mt-1 line-clamp-2 text-[14px] leading-5 text-ink-2">{c.line}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** "How we work" cards under the hero (single mode). Drifts slowly and continuously (CONTINUOUS); the older rest-and-step mode rests 2.5s, slides one card (700ms), repeats; the first card is
 *  recycled to the end so there is no jump. Pauses on hover/focus and with the Pause button. Reduced motion: static grid. */
export function HowWeWork() {
  const [paused, setPaused] = React.useState(false);
  const [hold, setHold] = React.useState(false); // hover / focus inside the cards
  const [i, setI] = React.useState(0);
  const [snap, setSnap] = React.useState(false); // jump back without animating
  const reduce = useReducedMotion();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [stride, setStride] = React.useState(STRIDE);
  React.useLayoutEffect(() => {
    // Real distance between two neighbouring cards (card width + gap, fractional), re-measured on every resize.
    const measure = () => {
      const cards = trackRef.current?.querySelectorAll<HTMLElement>(".fd-hww-card");
      if (cards && cards.length > 1) setStride(cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, []);
  const stop = paused || hold || !!reduce;
  const n = CARDS.length;

  React.useEffect(() => {
    if (stop || CONTINUOUS) return;
    const t = window.setTimeout(() => {
      setSnap(false);
      setI((v) => v + 1);
    }, REST);
    return () => window.clearTimeout(t);
  }, [stop, i]);

  // After sliding onto the first recycled card (index n) it looks identical to index 0: snap back silently.
  React.useEffect(() => {
    if (i < n) return;
    const t = window.setTimeout(() => {
      setSnap(true);
      setI(0);
    }, STEP + 30);
    return () => window.clearTimeout(t);
  }, [i, n]);

  const active = i % n;
  return (
    <section
      aria-labelledby="hww-h"
      data-paused={paused}
      className="fd-hww relative border-b border-line py-10 bg-[color-mix(in_oklab,var(--color-brand)_12%,var(--color-mist))]"
      style={{ backgroundImage: "radial-gradient(color-mix(in oklab, var(--color-ink) 5%, transparent) 1px, transparent 1px)", backgroundSize: "16px 16px" }}
    >
      <h2 id="hww-h" className="sr-only">
        How we work
      </h2>
      <div
        className="fd-hww-view overflow-hidden py-3"
        onMouseEnter={() => setHold(true)}
        onMouseLeave={() => setHold(false)}
        onFocus={() => setHold(true)}
        onBlur={() => setHold(false)}
      >
        <div
          ref={trackRef}
          className="fd-hww-track flex w-max max-md:pl-5"
          style={
            CONTINUOUS
              ? {
                  ["--hww-dist" as string]: `${n * stride}px`,
                  // Longhands only (mixing the shorthand with animationPlayState warns on re-render).
                  animationName: reduce ? "none" : "fd-hww-flow",
                  animationDuration: `${Math.round((n * stride) / SPEED)}s`,
                  animationTimingFunction: "linear",
                  animationIterationCount: "infinite",
                  animationPlayState: stop ? "paused" : "running",
                }
              : {
                  transform: `translateX(${-i * stride}px)`,
                  transition: snap || reduce ? "none" : `transform ${STEP}ms cubic-bezier(0.65, 0, 0.35, 1)`,
                }
          }
        >
          <Cards />
          <Cards hidden />
          <Cards hidden />
        </div>
      </div>
      {/* Pause sits inside the bottom padding (not below the cards), so the space above and below the cards is equal. */}
      <div className="absolute inset-x-0 bottom-1 mx-auto flex max-w-[1280px] items-center justify-end px-5 md:px-6">
        <div aria-hidden className="fd-hww-bars hidden items-center gap-2">{/* step bars hidden (boss feedback); kept in code */}
          {CARDS.map((c, k) => (
            <span key={c.title} className={cn("h-0.5 w-8 rounded-full transition-colors duration-300", k === active ? "bg-brand" : "bg-ink/55")} />
          ))}
        </div>
        <div className="fd-hww-pause">
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((v) => !v)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-[14px] font-medium text-ink underline underline-offset-4 hover:text-brand"
          >
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> the sliding cards</span>
          </button>
        </div>
      </div>
    </section>
  );
}
