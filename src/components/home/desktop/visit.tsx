"use client";

import * as React from "react";
import { CalendarDays, Check, MonitorPlay, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlan } from "@/components/plan/plan-provider";
import { Reveal, Sample, SlideHighlight } from "@/components/site/shared";
import { useBookingState } from "../shared/home-state";
import { SectionHead } from "./section-head";

export const VISIT_TYPES = [
  { id: "showroom", icon: Store, t: "Showroom visit", d: "Orlando · 60 min" },
  { id: "call", icon: CalendarDays, t: "Planning call", d: "Video · 30 min" },
  { id: "demo", icon: MonitorPlay, t: "Digital demo", d: "Scanner and mill · 45 min" },
];
export const SLOTS = ["9:00 AM", "10:30 AM", "1:00 PM", "2:30 PM", "4:00 PM"];

/** Next 10 weekdays from today. */
export function nextWeekdays(count: number) {
  const out: Date[] = [];
  const d = new Date();
  while (out.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d));
  }
  return out;
}

export function ShowroomBooking() {
  const uid = React.useId();
  const plan = usePlan();
  // Choices are shared with the phone copy; the dates themselves are rebuilt per copy.
  const [{ typePick, day, slot, sent }, patch] = useBookingState();
  const type = typePick ?? VISIT_TYPES[0].id;
  const setType = (typePick: string) => patch({ typePick });
  const setDay = (day: number) => patch({ day });
  const setSlot = (slot: string | null) => patch({ slot });
  const setSent = (sent: boolean) => patch({ sent });
  const [days, setDays] = React.useState<Date[]>([]);

  // Dates depend on today, so build them after mount (server and client HTML match).
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only dates
    setDays(nextWeekdays(10));
  }, []);

  const visit = VISIT_TYPES.find((v) => v.id === type)!;
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", o);

  return (
    <section className="py-section">
      <div className="mx-auto max-w-[1100px] px-6">
        <SectionHead
          eyebrow="Book online"
          title="See it. Sit in it. Then decide."
          sub="Pick a time that works. No forms, no waiting for a rep to call back."
        />

        <Reveal className="mt-12">
          <div className="fd-card shadow-card overflow-hidden rounded-panel bg-surface ring-1 ring-line">
            {sent ? (
              <div className="flex flex-col items-center px-6 py-16 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-brand text-white">
                  <Check className="size-7" strokeWidth={2.5} />
                </span>
                <p className="mt-6 text-[length:calc(28px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">Request received</p>
                <p className="mt-2 max-w-md text-ink-2">
                  {visit.t}, {days[day] && fmt(days[day], { weekday: "long", month: "long", day: "numeric" })} at {slot}.
                  <Sample />
                  {plan.items.length > 0 && ` We’ll bring your plan (${plan.items.length} ${plan.items.length === 1 ? "item" : "items"}).`}
                </p>
                <p className="mt-1 text-sm text-ink-2">We’ll confirm your time by email.</p>
                <button onClick={() => setSent(false)} className="mt-6 min-h-11 text-brand">
                  Change time
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-[1fr_1.4fr]">
                {/* What */}
                <div className="space-y-2 border-line p-6 md:border-r md:p-8">
                  <p className="mb-3 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">What would you like?</p>
                  {VISIT_TYPES.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setType(v.id)}
                      aria-pressed={type === v.id}
                      className={cn(
                        "relative flex w-full items-center gap-4 rounded-card-sm border p-4 text-left transition-colors",
                        type === v.id ? "border-transparent" : "border-line hover:border-ink/25",
                      )}
                    >
                      {type === v.id && <SlideHighlight layoutId={`${uid}-type`} className="rounded-card-sm border border-brand bg-brand-tint" />}
                      <span className={cn("relative grid size-11 place-items-center rounded-xl", type === v.id ? "bg-brand text-white" : "bg-mist text-ink-2")}>
                        <v.icon className="size-5" strokeWidth={2} />
                      </span>
                      <span className="relative">
                        <span className="block font-semibold">{v.t}</span>
                        <span className="block text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">{v.d}</span>
                      </span>
                    </button>
                  ))}
                </div>

                {/* When */}
                <div className="p-6 md:p-8">
                  <p className="mb-3 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">Pick a day</p>
                  <div className="grid grid-cols-5 gap-2">
                    {(days.length ? days : Array.from({ length: 10 }, () => null)).map((d, i) => (
                      <button
                        key={i}
                        disabled={!d}
                        onClick={() => {
                          setDay(i);
                          setSlot(null);
                        }}
                        aria-pressed={day === i}
                        className={cn(
                          "relative flex min-h-16 flex-col items-center justify-center rounded-card-sm border text-center transition-colors",
                          day === i ? "border-transparent text-white" : "border-line hover:border-ink/25",
                        )}
                      >
                        {day === i && <SlideHighlight layoutId={`${uid}-day`} className="rounded-card-sm bg-brand" />}
                        <span className={cn("relative text-[11px] uppercase tracking-[0.08em]", day === i ? "text-white/80" : "text-ink-2")}>
                          {d ? fmt(d, { weekday: "short" }) : "—"}
                        </span>
                        <span className="relative text-[length:calc(18px*var(--fd-body-scale))] font-semibold tabular-nums">{d ? d.getDate() : ""}</span>
                      </button>
                    ))}
                  </div>

                  <p className="mb-3 mt-7 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">
                    Pick a time <span className="font-normal">(Eastern)</span>
                    <Sample />
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SLOTS.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSlot(s)}
                        aria-pressed={slot === s}
                        className={cn(
                          "relative min-h-11 rounded-full border px-4 text-[length:calc(14px*var(--fd-body-scale))] font-medium tabular-nums transition-colors",
                          slot === s ? "border-transparent text-white" : "border-line hover:border-ink/30",
                        )}
                      >
                        {slot === s && <SlideHighlight layoutId={`${uid}-slot`} className="rounded-full bg-brand" />}
                        <span className="relative">{s}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    disabled={!slot || !days.length}
                    onClick={() => setSent(true)}
                    className="mt-8 h-12 w-full rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:bg-ink-3/50"
                  >
                    {slot && days[day] ? `Request ${fmt(days[day], { weekday: "short", month: "short", day: "numeric" })}, ${slot}` : "Choose a day and time"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
