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

const STRIDE = 276; // card 260 + gap 16
const REST = 2500;
const STEP = 700;

function Cards({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className={"fd-hww-set flex shrink-0 gap-4 pr-4" + (hidden ? " fd-hww-dup" : "")}>
      {CARDS.map((c) => (
        <li
          key={c.title}
          className="fd-hww-card flex w-[260px] shrink-0 flex-col gap-3 rounded-2xl border border-line bg-white p-5 transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-14px_rgba(11,17,20,0.28)]"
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

/** "How we work" cards under the hero (single mode). Rests 2.5s, slides one card (700ms), repeats; the first card is
 *  recycled to the end so there is no jump. Pauses on hover/focus and with the Pause button. Reduced motion: static grid. */
export function HowWeWork() {
  const [paused, setPaused] = React.useState(false);
  const [hold, setHold] = React.useState(false); // hover / focus inside the cards
  const [i, setI] = React.useState(0);
  const [snap, setSnap] = React.useState(false); // jump back without animating
  const reduce = useReducedMotion();
  const stop = paused || hold || !!reduce;
  const n = CARDS.length;

  React.useEffect(() => {
    if (stop) return;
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
      className="fd-hww border-b border-line py-8 bg-[color-mix(in_oklab,var(--color-brand)_12%,var(--color-mist))]"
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
          className="fd-hww-track flex w-max"
          style={{
            transform: `translateX(${-i * STRIDE}px)`,
            transition: snap || reduce ? "none" : `transform ${STEP}ms cubic-bezier(0.65, 0, 0.35, 1)`,
          }}
        >
          <Cards />
          <Cards hidden />
          <Cards hidden />
        </div>
      </div>
      <div className="mx-auto mt-2 flex max-w-[1280px] items-center justify-between px-6">
        <div aria-hidden className="fd-hww-bars flex items-center gap-2">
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
