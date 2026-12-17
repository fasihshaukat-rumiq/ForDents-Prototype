"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { SERVICE_ICONS } from "@/components/site/icons";
import { cn } from "@/lib/utils";
import { DUR, EASE } from "@/lib/motion";
import { Sample } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import { usePlan } from "@/components/plan/plan-provider";
import { useBookingState } from "./home-state";

/* Shared by the desktop and phone booking sections. Sample data only: there is no booking backend. */

export const VISIT_TYPES = [
  { id: "showroom", icon: SERVICE_ICONS.showroom, t: "Showroom visit", d: "Orlando · 60 min" },
  { id: "call", icon: SERVICE_ICONS.call, t: "Planning call", d: "Video · 30 min" },
  { id: "demo", icon: SERVICE_ICONS.software, t: "Digital demo", d: "Scanner and mill · 45 min" },
];
export const SLOTS = ["9:00 AM", "10:30 AM", "1:00 PM", "2:30 PM", "4:00 PM"];

/** Next `count` weekdays from tomorrow. */
export function nextWeekdays(count: number) {
  const out: Date[] = [];
  const d = new Date();
  while (out.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d));
  }
  return out;
}

/** Sample availability per day (index into the next ten weekdays). 0 = full. */
export const DAY_LEFT = [5, 2, 0, 4, 3, 0, 5, 1, 4, 3];

export const GET: Record<string, string[]> = {
  showroom: ["Sit in 3 operatory set-ups", "Try the scanner and mill live", "Get a priced Starter Pack quote"],
  call: ["Walk through your timeline", "Lease and budget questions", "Next steps in writing"],
  demo: ["Scan-to-crown workflow", "Software walkthrough", "Same-day dentistry costs"],
};

export const fmtDate = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", o);

/** Booking state plus the derived values both copies need. Day -1 = none picked yet. */
export function useBooking() {
  const [{ typePick, day, slot, sent }, patch] = useBookingState();
  const plan = usePlan();
  const [days, setDays] = React.useState<Date[]>([]);
  // Dates depend on today, so build them after mount (server and client HTML match).
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only dates
    setDays(nextWeekdays(10));
  }, []);
  const type = typePick ?? VISIT_TYPES[0].id;
  const visit = VISIT_TYPES.find((v) => v.id === type)!;
  const date = day >= 0 ? days[day] : undefined;
  const ready = Boolean(date && slot);
  const firstOpen = DAY_LEFT.findIndex((n) => n > 0);
  const next = days[firstOpen] ? { index: firstOpen, label: `${fmtDate(days[firstOpen], { weekday: "short" })} ${days[firstOpen].getDate()}, ${SLOTS[0]}` } : null;
  const pickNext = () => next && patch({ day: next.index, slot: SLOTS[0] });
  // Non-breaking spaces keep "9:00 AM ET" together, so "ET" never sits alone on a second line.
  const summary = date && slot ? `${visit.t} · ${fmtDate(date, { weekday: "short", month: "short", day: "numeric" })} · ${slot.replace(" ", "\u00A0")}\u00A0ET` : null;
  const ctaLabel = ready ? `Book ${fmtDate(date!, { weekday: "short" })} ${date!.getDate()}, ${slot}` : "Pick a time to continue";
  return { type, visit, days, day, slot, sent, date, ready, next, pickNext, summary, ctaLabel, patch, planCount: plan.items.length };
}

/** Roving-tabindex radio group: arrow keys move the choice and focus, skipping disabled items. */
export function useRadioNav(count: number, selected: number, onSelect: (i: number) => void, disabled?: (i: number) => boolean) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const off = (i: number) => disabled?.(i) ?? false;
  const firstEnabled = Array.from({ length: count }, (_, i) => i).find((i) => !off(i)) ?? 0;
  const tabbable = selected >= 0 && !off(selected) ? selected : firstEnabled;
  const props = (i: number) => ({
    ref: (el: HTMLButtonElement | null) => {
      refs.current[i] = el;
    },
    role: "radio" as const,
    "aria-checked": i === selected,
    tabIndex: i === tabbable ? 0 : -1,
    onKeyDown: (e: React.KeyboardEvent) => {
      const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      let n = i;
      for (let s = 0; s < count; s++) {
        n = (n + d + count) % count;
        if (!off(n)) break;
      }
      if (off(n)) return;
      onSelect(n);
      refs.current[n]?.focus();
    },
  });
  return props;
}

const TRUST = [
  { icon: SERVICE_ICONS.warranty, t: "Free, no obligation" },
  { icon: SERVICE_ICONS.booking, t: "Reschedule anytime" },
  { icon: SERVICE_ICONS.dentist, t: "Hosted by a dentist" },
];

export function TrustRow({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-2", className)}>
      {TRUST.map((x) => (
        <li key={x.t} className="inline-flex min-h-6 items-center gap-2 text-[length:calc(15px*var(--fd-body-scale))] text-ink-2">
          <x.icon aria-hidden className="size-4 shrink-0 text-brand" strokeWidth={1.5} />
          {x.t}
        </li>
      ))}
      <li className="inline-flex items-center">
        <Sample className="ml-0" />
      </li>
    </ul>
  );
}

/** Soft grey box with three check bullets that change with the visit type. */
export function WhatYouGet({ type, className }: { type: string; className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-mist p-4", className)}>
      <p className="font-mono text-[length:calc(11px*var(--fd-body-scale))] font-medium uppercase tracking-[0.14em] text-ink-2">What you’ll get</p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.ul
          key={type}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DUR.fast, ease: EASE.ui }}
          className="mt-3 space-y-2"
        >
          {GET[type].map((g) => (
            <li key={g} className="flex gap-3 text-[length:calc(15px*var(--fd-body-scale))] leading-snug">
              <Check aria-hidden className="mt-1 size-4 shrink-0 text-brand" strokeWidth={1.5} />
              {g}
            </li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </div>
  );
}

/** "Next available: Mon 14, 9:00 AM": picks the first open day and the first time. */
export function NextChip({ label, onClick }: { label: string | null; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!label}
      className="inline-flex min-h-9 items-center rounded-full border border-brand/30 bg-brand-tint px-3.5 text-[length:calc(13px*var(--fd-body-scale))] font-semibold text-brand transition-colors hover:border-brand max-md:min-h-11"
    >
      Next available{label ? `: ${label}` : ""}
    </button>
  );
}

/** Live summary, shown only once a time is picked. */
export function SummaryBox({ summary, reserve, compact, pending }: { summary: string | null; reserve?: boolean; compact?: boolean; pending?: { visit: string; day: string | null } }) {
  const fx = useFx();
  // Only shown once a time is picked (no empty placeholder); the live region stays so the first summary is announced.
  return (
    // reserve: keep the box's height when empty (desktop), so picking a time never moves the card.
    <div aria-live="polite" className={reserve ? "min-h-16" : undefined}>
      {/* pending (desktop): before a time is picked, show the booking taking shape instead of a blank gap:
          the visit in ink, the missing day/time muted. Same box, so nothing moves when the summary arrives. */}
      {!summary && pending && (
        <div aria-hidden className={cn("flex flex-col justify-center rounded-2xl bg-mist py-2", compact ? "min-h-14 px-4" : "min-h-16 px-5")}>
          <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold leading-snug">
            {pending.visit} · <span className={pending.day ? undefined : "font-normal text-ink-2"}>{pending.day ?? "Pick a day"}</span> · <span className="font-normal text-ink-2">Pick a time</span>
          </p>
          <p className="text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-ink-2">Confirmation and calendar invite by email</p>
        </div>
      )}
      {summary && (
        <motion.div
          key={summary}
          initial={fx ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: DUR.ui, ease: EASE.ui }}
          className={cn("flex flex-col justify-center rounded-2xl bg-mist py-2", compact ? "min-h-14 px-4" : "min-h-16 px-5")}
        >
          <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold leading-snug">{summary}</p>
          <p className="text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-ink-2">Confirmation and calendar invite by email</p>
        </motion.div>
      )}
    </div>
  );
}

/** A downloadable .ics (Eastern time) so "Add to calendar" really does something in the prototype. */
export function icsHref(date: Date, slot: string, title: string) {
  const m = slot.match(/(\d+):(\d+) (AM|PM)/);
  if (!m) return "#";
  let h = Number(m[1]) % 12;
  if (m[3] === "PM") h += 12;
  const p = (n: number) => String(n).padStart(2, "0");
  const start = `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}T${p(h)}${m[2]}00`;
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//For Dents//Prototype//EN", "BEGIN:VEVENT", `UID:${start}@fordents.example`, `DTSTART;TZID=America/New_York:${start}`, "DURATION:PT1H", `SUMMARY:${title} (sample booking)`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}

/** Booking confirmed: the tick draws itself (stroke pathLength 0 to 1, 400ms). Reduced motion: drawn at once. */
function DrawCheck() {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-7" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 0.4, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : 0.1 }} />
    </svg>
  );
}

/** Inline success state after booking. */
export function Success({ summary, date, slot, title, planCount, onChange, className }: { summary: string; date: Date; slot: string; title: string; planCount: number; onChange: () => void; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center", className)} role="status">
      <span className="grid size-14 place-items-center rounded-full bg-brand text-white">
        <DrawCheck />
      </span>
      <p className="mt-5 text-[length:calc(26px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">You’re booked</p>
      <p className="mt-2 text-[length:calc(17px*var(--fd-body-scale))] font-medium">
        {summary}
        <Sample />
      </p>
      <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">
        Confirmation and calendar invite by email.
        {planCount > 0 && ` We’ll bring your plan (${planCount} ${planCount === 1 ? "item" : "items"}).`}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6">
        <a href={icsHref(date, slot, title)} download="for-dents-visit.ics" className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4">
          Add to calendar
        </a>
        <button type="button" onClick={onChange} className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4">
          Change
        </button>
      </div>
    </div>
  );
}

/** Focus the first enabled button of a step and bring it into view (used by the CTA while a step is missing). */
export function focusStep(el: HTMLElement | null, smooth: boolean) {
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
  (el.querySelector<HTMLElement>('button[tabindex="0"]:not([disabled])') ?? el.querySelector<HTMLElement>("button:not([disabled])"))?.focus({ preventScroll: true });
}
