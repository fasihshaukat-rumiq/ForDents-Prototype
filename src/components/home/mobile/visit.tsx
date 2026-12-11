"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlan } from "@/components/plan/plan-provider";
import { Sample, SlideHighlight } from "@/components/site/shared";
import { SLOTS, VISIT_TYPES, nextWeekdays } from "../desktop/visit";
import { useBookingState } from "../shared/home-state";
import { PhoneHead } from "./ui";

/**
 * Booking on phones, built as three short steps on one screen: what, day (a snap row), time (3 columns).
 * The request button sticks to the bottom of the screen while this section is on screen. The global bottom bar
 * steps aside here so the two never stack. Choices are shared with the desktop copy.
 */
export function PhoneVisit() {
  const uid = React.useId();
  const plan = usePlan();
  const [{ typePick, day, slot, sent }, patch] = useBookingState();
  const type = typePick ?? VISIT_TYPES[0].id;
  const [days, setDays] = React.useState<Date[]>([]);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only dates
    setDays(nextWeekdays(10));
  }, []);
  const visit = VISIT_TYPES.find((v) => v.id === type)!;
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", o);

  return (
    <section className="px-5 pb-6 pt-14">
      <PhoneHead eyebrow="Book online" title="See it. Sit in it. Then decide." sub="Pick a time that works. No forms, no waiting for a rep to call back." />

      {sent ? (
        <div className="mt-8 flex flex-col items-center rounded-panel bg-surface px-5 py-12 text-center ring-1 ring-line">
          <span className="grid size-14 place-items-center rounded-full bg-brand text-white">
            <Check className="size-7" strokeWidth={2.5} />
          </span>
          <p className="mt-5 text-[length:calc(26px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">Request received</p>
          <p className="mt-2 text-ink-2">
            {visit.t}, {days[day] && fmt(days[day], { weekday: "long", month: "long", day: "numeric" })} at {slot}.
            <Sample />
            {plan.items.length > 0 && ` We’ll bring your plan (${plan.items.length} ${plan.items.length === 1 ? "item" : "items"}).`}
          </p>
          <p className="mt-1 text-sm text-ink-2">We’ll confirm your time by email.</p>
          <button onClick={() => patch({ sent: false })} className="mt-4 min-h-11 text-brand">
            Change time
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8">
            <p className="text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">What would you like?</p>
            <div role="radiogroup" aria-label="Visit type" className="mt-2 grid grid-cols-3 gap-1 rounded-2xl bg-mist p-1">
              {VISIT_TYPES.map((v) => (
                <button
                  key={v.id}
                  role="radio"
                  aria-checked={type === v.id}
                  onClick={() => patch({ typePick: v.id })}
                  className="relative flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-center"
                >
                  {type === v.id && <SlideHighlight layoutId={`${uid}-type`} className="rounded-xl bg-surface shadow-sm ring-1 ring-brand" />}
                  <v.icon className={cn("relative size-5", type === v.id ? "text-brand" : "text-ink-2")} strokeWidth={2} />
                  <span className="relative text-[length:calc(13px*var(--fd-body-scale))] font-semibold leading-tight">{v.t}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">{visit.d}</p>
          </div>

          <div className="-mx-5 mt-7">
            <p className="px-5 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">Pick a day</p>
            <div role="group" aria-label="Pick a day" className="mt-2 flex snap-x gap-2 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(days.length ? days : Array.from({ length: 10 }, () => null)).map((d, i) => (
                <button
                  key={i}
                  disabled={!d}
                  onClick={() => patch({ day: i, slot: null })}
                  aria-pressed={day === i}
                  className={cn(
                    "relative flex min-h-[68px] w-[62px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl border text-center",
                    day === i ? "border-transparent text-white" : "border-line",
                  )}
                >
                  {day === i && <SlideHighlight layoutId={`${uid}-day`} className="rounded-2xl bg-brand" />}
                  <span className={cn("relative text-[11px] uppercase tracking-[0.08em]", day === i ? "text-white/80" : "text-ink-2")}>{d ? fmt(d, { weekday: "short" }) : "—"}</span>
                  <span className="relative text-[length:calc(20px*var(--fd-body-scale))] font-semibold tabular-nums">{d ? d.getDate() : ""}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="mb-2 mt-7 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">
            Pick a time <span className="font-normal">(Eastern)</span>
            <Sample />
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SLOTS.map((s) => (
              <button
                key={s}
                onClick={() => patch({ slot: s })}
                aria-pressed={slot === s}
                className={cn(
                  "relative min-h-12 rounded-full border text-[length:calc(14px*var(--fd-body-scale))] font-medium tabular-nums",
                  slot === s ? "border-transparent text-white" : "border-line",
                )}
              >
                {slot === s && <SlideHighlight layoutId={`${uid}-slot`} className="rounded-full bg-brand" />}
                <span className="relative">{s}</span>
              </button>
            ))}
          </div>

          {/* Sticks to the bottom of the screen while this section is on screen. */}
          <div className="sticky bottom-[max(12px,env(safe-area-inset-bottom))] z-30 mt-8">
            <button
              disabled={!slot || !days.length}
              onClick={() => patch({ sent: true })}
              className="h-14 w-full rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(11,17,20,0.5)] disabled:cursor-not-allowed disabled:bg-ink-3 disabled:shadow-none"
            >
              {slot && days[day] ? `Request ${fmt(days[day], { weekday: "short", month: "short", day: "numeric" })}, ${slot}` : "Choose a day and time"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
