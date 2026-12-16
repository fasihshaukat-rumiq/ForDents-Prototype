"use client";

import * as React from "react";
import { IconBadge } from "@/components/site/icons";
import { cn } from "@/lib/utils";
import { Sample } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import { DAY_LEFT, NextChip, SLOTS, SummaryBox, Success, TrustRow, VISIT_TYPES, WhatYouGet, fmtDate, focusStep, useBooking, useRadioNav } from "../shared/booking-parts";
import { useIsBrand } from "../shared/section-style";
import { PhoneHead } from "./ui";
import { PhoneVisitPremium } from "../shared/booking-premium";
import { useBookingStyle } from "@/lib/booking-style";

const LABEL = "text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2";
const STEP_NO = "mr-1.5 font-semibold text-brand";

/**
 * Booking on phones: one column of steps (type, what you get, day, time, summary) and a button that sticks to the bottom
 * of the screen while this section is on screen (the global bottom bar steps aside here). Choices are shared with the desktop copy.
 */
export function PhoneVisit() {
  const brand = useIsBrand();
  const fx = useFx();
  const b = useBooking();
  const dayRef = React.useRef<HTMLDivElement>(null);
  const timeRef = React.useRef<HTMLDivElement>(null);
  const typeNav = useRadioNav(VISIT_TYPES.length, VISIT_TYPES.findIndex((v) => v.id === b.type), (i) => b.patch({ typePick: VISIT_TYPES[i].id }));
  const dayNav = useRadioNav(10, b.day, (i) => b.patch({ day: i }), (i) => !b.days.length || DAY_LEFT[i] === 0);
  const slotNav = useRadioNav(SLOTS.length, b.slot ? SLOTS.indexOf(b.slot) : -1, (i) => b.patch({ slot: SLOTS[i] }));
  // The success view is much shorter than the form, so bring it into view instead of leaving the visitor below the section.
  const successRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (b.sent) successRef.current?.scrollIntoView({ block: "center", behavior: fx ? "smooth" : "auto" });
  }, [b.sent, fx]);
  const onCta = () => {
    if (!b.date) focusStep(dayRef.current, fx);
    else if (!b.slot) focusStep(timeRef.current, fx);
    else b.patch({ sent: true });
  };

  return (
    <section className="px-5 pb-6 pt-14">
      <PhoneHead eyebrow="Book online" title={brand ? "Visit the Orlando showroom." : "See it. Sit in it. Then decide."} sub="Pick a time that works. No forms, no waiting for a rep to call back." />
      <TrustRow className="mt-5 flex-col gap-y-2" />

      {b.sent && b.date && b.slot && b.summary ? (
        <div ref={successRef} className="mt-8 rounded-panel bg-surface px-5 py-10 ring-1 ring-line">
          <Success summary={b.summary} date={b.date} slot={b.slot} title={b.visit.t} planCount={b.planCount} onChange={() => b.patch({ sent: false })} />
        </div>
      ) : (
        <div data-fd-reveal className="mt-8 flex flex-col gap-6">
          <div>
            <p className={LABEL}>
              <span className={STEP_NO}>1 ·</span>What would you like?
            </p>
            <div role="radiogroup" aria-label="Visit type" className="mt-3 grid gap-2">
              {VISIT_TYPES.map((v, i) => {
                const on = b.type === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    {...typeNav(i)}
                    onClick={() => b.patch({ typePick: v.id })}
                    className={cn("flex min-h-[68px] w-full items-center gap-4 rounded-2xl border-2 p-3.5 text-left", on ? "border-brand bg-brand-tint" : "border-line")}
                  >
                    <IconBadge icon={v.icon} size="md" tone={on ? "dark" : "light"} className={on ? "bg-brand ring-0" : undefined} />
                    <span>
                      <span className="block font-semibold">{v.t}</span>
                      <span className="block text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">{v.d}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <WhatYouGet type={b.type} />

          <div className="-mx-5">
            <div className="px-5">
              <p className={LABEL}>
                <span className={STEP_NO}>2 ·</span>Pick a day
                <Sample />
              </p>
              <div className="mt-2">
                <NextChip label={b.next?.label ?? null} onClick={b.pickNext} />
              </div>
            </div>
            <div ref={dayRef} data-lenis-prevent-horizontal role="radiogroup" aria-label="Pick a day" className="mt-3 flex snap-x gap-2 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(b.days.length ? b.days : Array.from({ length: 10 }, () => null)).map((d, i) => {
                const left = DAY_LEFT[i];
                const full = !d || left === 0;
                const on = b.day === i;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={full}
                    {...dayNav(i)}
                    onClick={() => b.patch({ day: i })}
                    aria-label={d ? `${fmtDate(d, { weekday: "long", month: "long", day: "numeric" })}, ${full ? "full" : `${left} left`}` : undefined}
                    className={cn(
                      "flex min-h-[92px] w-[68px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl border-2 text-center",
                      on ? "border-brand bg-brand text-white" : full ? "border-line bg-mist text-ink-2" : "border-line",
                    )}
                  >
                    <span className={cn("text-[11px] uppercase tracking-[0.08em]", on ? "text-white/85" : "text-ink-2")}>{d ? fmtDate(d, { weekday: "short" }) : "—"}</span>
                    <span className="text-[length:calc(20px*var(--fd-body-scale))] font-semibold leading-tight tabular-nums">{d ? d.getDate() : ""}</span>
                    <span className={cn("text-[12px] font-medium", on ? "text-white/90" : "text-ink-2", full && "line-through decoration-ink-2/50")}>{d ? (full ? "Full" : `${left} left`) : ""}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className={LABEL}>
              <span className={STEP_NO}>3 ·</span>Pick a time <span className="font-normal">(Eastern)</span>
            </p>
            <div ref={timeRef} role="radiogroup" aria-label="Pick a time" className="mt-3 grid grid-cols-3 gap-2">
              {SLOTS.map((s, i) => {
                const on = b.slot === s;
                return (
                  <button
                    key={s}
                    type="button"
                    {...slotNav(i)}
                    onClick={() => b.patch({ slot: s })}
                    className={cn("min-h-12 w-full rounded-xl border-2 text-[length:calc(14px*var(--fd-body-scale))] font-medium tabular-nums", on ? "border-brand bg-brand text-white" : "border-line")}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <SummaryBox summary={b.summary} />

          {/* Inline at the end of the flow (never floats over the site's bottom bar). */}
          <div>
            <button
              type="button"
              onClick={onCta}
              className="h-14 w-full rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(11,17,20,0.5)]"
            >
              {b.ctaLabel}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/** What the page mounts on phones: Current or Premium, per the Theme panel switch. */
export function PhoneVisitSwitch() {
  return useBookingStyle() === "premium" ? <PhoneVisitPremium /> : <PhoneVisit />;
}
