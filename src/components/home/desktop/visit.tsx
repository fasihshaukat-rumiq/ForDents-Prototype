"use client";

import * as React from "react";
import { IconBadge } from "@/components/site/icons";
import { cn } from "@/lib/utils";
import { Reveal, Sample } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import { DAY_LEFT, NextChip, SLOTS, SummaryBox, Success, TrustRow, VISIT_TYPES, WhatYouGet, fmtDate, focusStep, nextWeekdays, useBooking, useRadioNav } from "../shared/booking-parts";
import { SectionHead } from "./section-head";
import { useIsBrand } from "../shared/section-style";
import { ContactStep, ShowroomBookingPremium } from "../shared/booking-premium";
import { useBookingStyle } from "@/lib/booking-style";

// The phone copy and anything else importing these keeps working.
export { SLOTS, VISIT_TYPES, nextWeekdays };

const LABEL = "flex h-8 items-center justify-between gap-3 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2";
const STEP_NO = "mr-1.5 font-semibold text-brand";

export function ShowroomBooking() {
  const brand = useIsBrand();
  const fx = useFx();
  const b = useBooking();
  const dayRef = React.useRef<HTMLDivElement>(null);
  const timeRef = React.useRef<HTMLDivElement>(null);
  const typeNav = useRadioNav(VISIT_TYPES.length, VISIT_TYPES.findIndex((v) => v.id === b.type), (i) => b.patch({ typePick: VISIT_TYPES[i].id }));
  const dayNav = useRadioNav(10, b.day, (i) => b.patch({ day: i }), (i) => !b.days.length || DAY_LEFT[i] === 0);
  const slotNav = useRadioNav(SLOTS.length, b.slot ? SLOTS.indexOf(b.slot) : -1, (i) => b.patch({ slot: SLOTS[i] }));

  const booked = b.sent && Boolean(b.date && b.slot);
  // After "Book <day>, <time>" the contact step ("Your details") takes the place of the schedule; Confirm then shows the booked state.
  const [stage, setStage] = React.useState<"pick" | "contact">("pick");
  const contact = stage === "contact" && !booked && b.ready;
  const contactHead = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    if (contact) contactHead.current?.focus({ preventScroll: true });
  }, [contact]);
  const onCta = () => {
    if (!b.date) focusStep(dayRef.current, fx);
    else if (!b.slot) focusStep(timeRef.current, fx);
    else setStage("contact");
  };

  return (
    <section className="py-16">
      <div className="mx-auto max-w-[1100px] px-6">
        <SectionHead
          eyebrow="Book online"
          center={!brand}
          title={brand ? "Visit the Orlando showroom." : "See it. Sit in it. Then decide."}
          sub="Pick a time that works. No waiting for a rep to call back."
        />
        <Reveal className="mt-6">
          <TrustRow className={cn(!brand && "justify-center")} />
        </Reveal>

        <Reveal className="mt-9">
          <div className="fd-card shadow-card overflow-hidden rounded-panel bg-surface ring-1 ring-line">
            <div className="grid md:grid-cols-[1fr_1.4fr]">
              {/* 1 · What */}
              <div className="flex flex-col gap-5 p-5 md:border-r md:border-line md:p-6">
                <div>
                  <p className={LABEL}>
                    <span className="flex h-5 items-center">
                      <span className={STEP_NO}>1 ·</span>What would you like?
                    </span>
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
                          className={cn("flex min-h-16 w-full items-center gap-4 rounded-card-sm border-2 px-4 py-2.5 text-left transition-colors", on ? "border-brand bg-brand-tint" : "border-line hover:border-ink/25")}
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
                <WhatYouGet type={b.type} className="flex-1" />
              </div>

              {/* 2 · When */}
              <div className="flex flex-col gap-5 p-5 md:p-6">
                {/* Form and success share one grid cell, so the box keeps the same height whichever shows. The hidden one is invisible and inert. */}
                <div className="grid flex-1">
                  {booked && b.date && b.slot && b.summary && (
                    <Success className="col-start-1 row-start-1" summary={b.summary} date={b.date} slot={b.slot} title={b.visit.t} planCount={b.planCount} onChange={() => { setStage("pick"); b.patch({ sent: false }); }} />
                  )}
                  {contact && (
                    <div className="col-start-1 row-start-1 -mt-1.5">
                      <ContactStep b={b} onBack={() => setStage("pick")} onDone={() => b.patch({ sent: true })} headingRef={contactHead} />
                    </div>
                  )}
                  <div className={cn("col-start-1 row-start-1 flex flex-col gap-4", (booked || contact) && "invisible")} inert={booked || contact}>
                    <div>
                      <div className={LABEL}>
                        <span className="flex h-5 items-center">
                          <span className={STEP_NO}>2 ·</span>Pick a day
                          <Sample />
                        </span>
                        <NextChip label={b.next?.label ?? null} onClick={b.pickNext} />
                      </div>
                      <div ref={dayRef} role="radiogroup" aria-label="Pick a day" className="mt-3 grid grid-cols-5 gap-2">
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
                                "flex min-h-[72px] w-full flex-col items-center justify-center rounded-card-sm border-2 text-center transition-colors",
                                on ? "border-brand bg-brand text-white" : full ? "cursor-not-allowed border-line bg-mist text-ink-2" : "border-line hover:border-ink/25",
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
                        <span className="flex h-5 items-center">
                          <span className={STEP_NO}>3 ·</span>Pick a time&nbsp;<span className="font-normal">(Eastern)</span>
                        </span>
                      </p>
                      <div ref={timeRef} role="radiogroup" aria-label="Pick a time" className="mt-3 grid grid-cols-5 gap-2">
                        {SLOTS.map((s, i) => {
                          const on = b.slot === s;
                          return (
                            <button
                              key={s}
                              type="button"
                              {...slotNav(i)}
                              onClick={() => b.patch({ slot: s })}
                              className={cn(
                                "min-h-11 w-full rounded-xl border-2 text-[length:calc(14px*var(--fd-body-scale))] font-medium tabular-nums transition-colors",
                                on ? "border-brand bg-brand text-white" : "border-line hover:border-ink/25",
                              )}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <SummaryBox summary={b.summary} reserve pending={{ visit: b.visit.t, day: b.date ? fmtDate(b.date, { weekday: "short", month: "short", day: "numeric" }) : null }} />

                    <button
                      type="button"
                      onClick={onCta}
                      className="mt-auto h-12 w-full rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white transition-colors hover:bg-brand-hover"
                    >
                      {b.ctaLabel}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** What the page mounts: the Current booking or Premium, per the Theme panel switch (live). */
export function DesktopBooking() {
  return useBookingStyle() === "premium" ? <ShowroomBookingPremium /> : <ShowroomBooking />;
}
