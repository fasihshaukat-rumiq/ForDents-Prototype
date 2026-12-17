"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, animate, motion } from "motion/react";
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, CircleCheck } from "lucide-react";
import { IconBadge } from "@/components/site/icons";
import { cn } from "@/lib/utils";
import { Reveal, Sample } from "@/components/site/shared";
import { HeadingReveal } from "@/components/motion/heading-reveal";
import { useFxReduced } from "@/components/motion/fx";
import { useCardRise } from "../desktop/packs";
import { DAY_LEFT, GET, SLOTS, Success, VISIT_TYPES, fmtDate, useBooking, useRadioNav } from "./booking-parts";
import { useIsBrand } from "./section-style";

/*
  Premium booking (Theme panel > Booking style > Premium). Same data and logic as the Current section: VISIT_TYPES, SLOTS,
  GET, useBooking, useRadioNav and Success all come from booking-parts.tsx. Desktop: one card, two columns (the visit | the
  schedule). Phone: one step at a time. The contact step is new here: the Current section has none (it goes straight to
  "You're booked"), and nothing is stored or sent, since there is no booking backend.
*/
const EASE = [0.22, 1, 0.36, 1] as const;
type Booking = ReturnType<typeof useBooking>;

/* ---------------- Premium booking state ---------------- */
/**
 * useBooking plus one Premium-only rule: with no day picked yet, the first open day counts as selected, so its times show
 * straight away (no empty state). Nothing is written to the shared state, so Current is not affected; times are never
 * pre-selected, so the summary bar still waits for a pick.
 */
function usePremiumBooking() {
  const b = useBooking();
  if (b.day >= 0 || !b.days.length) return b;
  const day = DAY_LEFT.findIndex((n) => n > 0);
  const date = b.days[day];
  if (!date) return b;
  const ready = Boolean(b.slot);
  const summary = b.slot ? `${b.visit.t} · ${fmtDate(date, { weekday: "short", month: "short", day: "numeric" })} · ${b.slot.replace(" ", "\u00A0")}\u00A0ET` : null;
  return { ...b, day, date, ready, summary };
}

/* ---------------- small helpers ---------------- */
const dayLabel = (d: Date) => {
  const a = new Date();
  a.setHours(0, 0, 0, 0);
  const b = new Date(d);
  b.setHours(0, 0, 0, 0);
  const diff = Math.round((b.getTime() - a.getTime()) / 86400000);
  return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : fmtDate(d, { weekday: "short" });
};
const dayTitle = (d: Date) => `${fmtDate(d, { weekday: "short" })} ${d.getDate()}`;
const period = (s: string) => (s.includes("AM") ? "Morning" : "Afternoon");
// Same availability as the Current section (DAY_LEFT = 0 means full).
const isFull = (i: number, b: Booking) => !b.days.length || !b.days[i] || DAY_LEFT[i] === 0;

/** The gliding selection outline: one element per group, sliding to whichever option is selected (shared layout animation). */
function Glide({ id }: { id: string }) {
  const reduced = useFxReduced();
  return <motion.span layoutId={id} aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-[1.5px] ring-brand" transition={{ duration: reduced ? 0 : 0.35, ease: EASE }} />;
}

/** A value that slides up into place when it changes. */
function Slide({ value, className }: { value: string; className?: string }) {
  const reduced = useFxReduced();
  return (
    <span className={cn("inline-grid overflow-hidden align-bottom", className)}>
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          className="col-start-1 row-start-1 whitespace-nowrap"
          initial={reduced ? false : { y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { y: "-100%", opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.3, ease: EASE }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const LABEL = "text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2";

/* ---------------- 1 · visit types ---------------- */
function VisitRows({ b, uid, phone }: { b: Booking; uid: string; phone?: boolean }) {
  const nav = useRadioNav(VISIT_TYPES.length, VISIT_TYPES.findIndex((v) => v.id === b.type), (i) => b.patch({ typePick: VISIT_TYPES[i].id }));
  return (
    <div role="radiogroup" aria-label="Visit type" className="grid gap-2">
      {VISIT_TYPES.map((v, i) => {
        const on = b.type === v.id;
        return (
          <button
            key={v.id}
            type="button"
            {...nav(i)}
            onClick={() => b.patch({ typePick: v.id })}
            className={cn("relative flex w-full items-center gap-4 rounded-2xl px-4 text-left ring-1 ring-line transition-shadow hover:ring-ink/25", phone ? "min-h-16" : "min-h-[52px]")}
          >
            {on && <Glide id={`${uid}-visit`} />}
            <IconBadge icon={v.icon} size="md" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-snug">{v.t}</span>
              <span className="block text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">{v.d}</span>
            </span>
            <CircleCheck aria-hidden className={cn("size-5 shrink-0 text-brand transition-opacity duration-200", on ? "opacity-100" : "opacity-0")} strokeWidth={1.5} />
          </button>
        );
      })}
    </div>
  );
}

function Includes({ type }: { type: string }) {
  const reduced = useFxReduced();
  return (
    <div>
      <p className={LABEL}>Your visit includes:</p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.ul key={type} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }} className="mt-2.5 space-y-2">
          {GET[type].map((g) => (
            <li key={g} className="flex gap-3 text-[length:calc(15px*var(--fd-body-scale))]">
              <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" strokeWidth={1.5} />
              {g}
            </li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </div>
  );
}

/* ---------------- 2 · day strip ---------------- */
function DayStrip({ b, uid, phone }: { b: Booking; uid: string; phone?: boolean }) {
  const nav = useRadioNav(10, b.day, (i) => b.patch({ day: i }), (i) => isFull(i, b));
  const scroller = React.useRef<HTMLDivElement>(null);
  const [edge, setEdge] = React.useState({ start: true, end: false });
  const drag = React.useRef({ down: false, x: 0, left: 0, moved: false, samples: [] as { t: number; x: number }[] });
  const measure = () => {
    const el = scroller.current;
    if (el) setEdge({ start: el.scrollLeft <= 6, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  };
  React.useEffect(() => {
    measure();
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [b.days.length]);

  const stepBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const w = (el.children[0] as HTMLElement | undefined)?.offsetWidth ?? 68;
    el.scrollBy({ left: dir * (w + 8) * 3, behavior: "smooth" });
  };
  // Mouse drag with momentum (desktop). Touch uses native scrolling; the CSS snap settles on a day either way.
  const snapTo = (el: HTMLElement, from: number, to: number, reduced: boolean) => {
    el.style.scrollSnapType = "none";
    animate(from, to, { duration: reduced ? 0 : 0.55, ease: EASE, onUpdate: (v) => (el.scrollLeft = v), onComplete: () => (el.style.scrollSnapType = "") });
  };
  const reduced = useFxReduced();
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = e.currentTarget;
    drag.current = { down: true, x: e.clientX, left: el.scrollLeft, moved: false, samples: [{ t: performance.now(), x: e.clientX }] };
    el.style.scrollSnapType = "none";
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.down) return;
    const el = e.currentTarget;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      el.setPointerCapture(e.pointerId);
    }
    if (d.moved) {
      el.scrollLeft = d.left - dx;
      d.samples.push({ t: performance.now(), x: e.clientX });
      if (d.samples.length > 6) d.samples.shift();
    }
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.down) return;
    d.down = false;
    const el = e.currentTarget;
    if (!d.moved) {
      el.style.scrollSnapType = "";
      return;
    }
    const s = d.samples;
    const v = s.length > 1 ? (s[s.length - 1].x - s[0].x) / Math.max(s[s.length - 1].t - s[0].t, 1) : 0; // px/ms, + = dragged right
    const max = el.scrollWidth - el.clientWidth;
    const projected = Math.min(Math.max(el.scrollLeft - v * 260, 0), max);
    const base = el.getBoundingClientRect().left;
    const lefts = Array.from(el.children).map((c) => (c as HTMLElement).getBoundingClientRect().left - base + el.scrollLeft);
    const target = Math.min(lefts.reduce((a, l) => (Math.abs(l - projected) < Math.abs(a - projected) ? l : a), lefts[0] ?? 0), max);
    snapTo(el, el.scrollLeft, target, reduced);
  };
  const arrow = "absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-surface ring-1 ring-line hover:ring-ink/30";
  // Soft 32px fade (card background to clear) only on an edge where more days are hidden; the arrows sit on top of it.
  const fade = "pointer-events-none absolute inset-y-0 z-[5] w-8 transition-opacity duration-200";

  return (
    <div className="relative">
      <span aria-hidden className={cn(fade, "left-0 bg-gradient-to-r from-surface to-transparent", edge.start ? "opacity-0" : "opacity-100")} />
      <span aria-hidden className={cn(fade, "right-0 bg-gradient-to-l from-surface to-transparent", edge.end ? "opacity-0" : "opacity-100")} />
      {!phone && !edge.start && (
        <button type="button" onClick={() => stepBy(-1)} aria-label="Earlier days" className={cn(arrow, "left-0")}>
          <ChevronLeft className="size-4" />
        </button>
      )}
      <div
        ref={scroller}
        role="radiogroup"
        aria-label="Pick a day"
        data-lenis-prevent-horizontal
        onScroll={measure}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        className={cn("flex min-w-0 snap-x snap-mandatory gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", !phone && "cursor-grab active:cursor-grabbing", "scroll-px-1")}
      >
        {(b.days.length ? b.days : Array.from({ length: 10 }, () => null)).map((d, i) => {
          const full = isFull(i, b);
          const on = b.day === i;
          return (
            <button
              key={i}
              type="button"
              disabled={full}
              {...nav(i)}
              onClick={() => b.patch({ day: i })}
              aria-label={d ? `${fmtDate(d, { weekday: "long", month: "long", day: "numeric" })}${full ? ", full" : ""}` : undefined}
              className={cn(
                "relative flex min-h-14 w-[64px] shrink-0 snap-start select-none flex-col items-center justify-center rounded-2xl text-center ring-1 ring-line transition-[box-shadow,color] hover:ring-ink/25",
                full && "cursor-not-allowed text-ink/35 hover:ring-line",
                phone && "min-h-[60px] w-[72px]",
              )}
            >
              {on && <Glide id={`${uid}-day`} />}
              <span className={cn("text-[11px] leading-tight", full ? "" : on ? "font-semibold text-brand" : "text-ink-2")}>{d ? dayLabel(d) : "—"}</span>
              <span className={cn("text-[length:calc(18px*var(--fd-body-scale))] font-semibold leading-tight tabular-nums", on && "text-brand")}>{d ? d.getDate() : ""}</span>
            </button>
          );
        })}
      </div>
      {!phone && !edge.end && (
        <button type="button" onClick={() => stepBy(1)} aria-label="Later days" className={cn(arrow, "right-0")}>
          <ChevronRight className="size-4" />
        </button>
      )}
    </div>
  );
}

function NextAvailable({ b }: { b: Booking }) {
  return (
    <button
      type="button"
      onClick={b.pickNext}
      disabled={!b.next}
      className="inline-flex min-h-11 items-center gap-1 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-brand underline-offset-4 hover:underline md:min-h-9"
    >
      Next available{b.next ? `: ${b.next.label.replace(/,/, ",")}` : ""}
    </button>
  );
}

/* ---------------- 3 · times ---------------- */
function Times({ b, uid, phone }: { b: Booking; uid: string; phone?: boolean }) {
  const reduced = useFxReduced();
  const nav = useRadioNav(SLOTS.length, b.slot ? SLOTS.indexOf(b.slot) : -1, (i) => b.patch({ slot: SLOTS[i] }));
  if (b.day < 0) return <p className="text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Pick a day to see the times.</p>;
  const groups = ["Morning", "Afternoon"].map((g) => ({ g, items: SLOTS.map((s, i) => ({ s, i })).filter((x) => period(x.s) === g) }));
  let n = 0;
  return (
    <motion.div key={b.day} role="radiogroup" aria-label="Pick a time" className="space-y-3">
      {groups.map(({ g, items }) => (
        <div key={g}>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-2">{g}</p>
          <div className={cn("flex flex-wrap gap-2")}>
            {items.map(({ s, i }) => {
              const on = b.slot === s;
              const k = n++;
              return (
                <motion.button
                  key={s}
                  type="button"
                  {...nav(i)}
                  onClick={() => b.patch({ slot: s })}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduced ? 0 : 0.35, ease: EASE, delay: reduced ? 0 : k * 0.04 }}
                  className={cn("relative min-h-11 rounded-full px-5 text-[length:calc(14px*var(--fd-body-scale))] font-medium tabular-nums ring-1 ring-line hover:ring-ink/25", phone && "px-3.5")}
                >
                  {on && <Glide id={`${uid}-time`} />}
                  <span className={cn("relative", on && "text-brand")}>{s}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      ))}
    </motion.div>
  );
}

/* ---------------- summary bar ---------------- */
function SummaryBar({ b, onBook, phone, className }: { b: Booking; onBook: () => void; phone?: boolean; className?: string }) {
  const reduced = useFxReduced();
  return (
    <div aria-live="polite" className={className}>
      <AnimatePresence>
        {b.ready && b.date && b.slot && (
          <motion.div
            key="bar"
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 16 }}
            transition={{ duration: reduced ? 0 : 0.35, ease: EASE }}
            className={cn("flex items-center justify-between gap-4 bg-surface", phone ? "flex-col items-stretch rounded-2xl p-4 ring-1 ring-line" : "border-t border-line px-8 py-4")}
          >
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-2 text-[length:calc(15px*var(--fd-body-scale))] font-semibold max-md:gap-x-1.5 max-md:text-[length:calc(14px*var(--fd-body-scale))]">
                <Slide value={b.visit.t} />
                <span aria-hidden className="text-ink-2">·</span>
                <Slide value={dayTitle(b.date)} />
                <span aria-hidden className="text-ink-2">·</span>
                <Slide value={b.slot} />
              </p>
              <p className="text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">Free, no obligation · Reschedule anytime</p>
            </div>
            <button type="button" onClick={onBook} className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-brand px-7 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-white hover:bg-brand-hover">
              Book visit
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- contact step ---------------- */
export function Field({ id, label, type = "text", autoComplete, required }: { id: string; label: string; type?: string; autoComplete?: string; required?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className={cn(LABEL, "mb-1.5 block")}>
        {label}
        {!required && <span className="font-normal"> (optional)</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        required={required}
        // Slimmer than before (56px pill): 52px on phone for touch, 48px on desktop, 12px corners. fd-field keeps
        // browser autofill from painting the field blue (globals.css).
        className="fd-field h-13 w-full rounded-xl border border-line bg-surface px-4 text-[length:calc(16px*var(--fd-body-scale))] outline-none transition-[border-color,box-shadow] duration-200 focus:border-brand focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-brand)_16%,transparent)] md:h-12 md:text-[length:calc(15px*var(--fd-body-scale))]"
      />
    </div>
  );
}

/** Phone with a country code picker inside the field (native select: easy to tap, the phone's own picker, screen-reader
    friendly). US +1 by default, since the practices are in the US. */
const DIAL_CODES = [
  { v: "+1", l: "US +1" },
  { v: "+1", l: "CA +1" },
  { v: "+44", l: "UK +44" },
  { v: "+61", l: "AU +61" },
  { v: "+971", l: "AE +971" },
  { v: "+966", l: "SA +966" },
  { v: "+91", l: "IN +91" },
  { v: "+92", l: "PK +92" },
] as const;
export function PhoneField({ id }: { id: string }) {
  return (
    <div>
      <label htmlFor={id} className={cn(LABEL, "mb-1.5 block")}>
        Phone<span className="font-normal"> (optional)</span>
      </label>
      <div className="flex h-13 w-full items-stretch overflow-hidden rounded-xl border border-line bg-surface transition-[border-color,box-shadow] duration-200 focus-within:border-brand focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-brand)_16%,transparent)] md:h-12">
        <div className="relative shrink-0 border-r border-line">
          <select
            aria-label="Country code"
            name={`${id}-cc`}
            defaultValue="US +1"
            autoComplete="tel-country-code"
            className="h-full appearance-none bg-transparent pl-4 pr-8 text-[length:calc(15px*var(--fd-body-scale))] tabular-nums text-ink outline-none"
          >
            {DIAL_CODES.map((c) => (
              <option key={c.l} value={c.l}>
                {c.l}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-2" strokeWidth={1.75} />
        </div>
        <input
          id={id}
          name={id}
          type="tel"
          autoComplete="tel-national"
          inputMode="tel"
          className="fd-field min-w-0 flex-1 bg-transparent px-4 text-[length:calc(16px*var(--fd-body-scale))] outline-none md:text-[length:calc(15px*var(--fd-body-scale))]"
        />
      </div>
    </div>
  );
}

/** Check that draws itself (stroke 0 to 1, ~0.5s). */
function DrawnCheck() {
  const reduced = useFxReduced();
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-7" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : 0.5, ease: EASE }} />
    </svg>
  );
}

/** The contact step ("Your details"). Used by Premium and, with the same pieces, by the Current booking. */
export function ContactStep({ b, onBack, onDone, headingRef }: { b: Booking; onBack: () => void; onDone: () => void; headingRef?: React.Ref<HTMLHeadingElement> }) {
  const reduced = useFxReduced();
  const uid = React.useId();
  const [busy, setBusy] = React.useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    // The button becomes a check that draws itself; then the card switches to the booked state.
    window.setTimeout(onDone, reduced ? 0 : 1100);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div>
        {/* "Change" sits on the heading row (always room), so the summary never wraps it onto its own line at 375. */}
        <div className="flex items-center justify-between gap-4">
          <h3 ref={headingRef} tabIndex={-1} className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em] outline-none">
            Your details
          </h3>
          {b.date && b.slot && (
            <button type="button" onClick={onBack} aria-label="Change visit, day or time" className="inline-flex min-h-11 shrink-0 items-center text-[length:calc(14px*var(--fd-body-scale))] font-medium text-brand underline underline-offset-4">
              Change
            </button>
          )}
        </div>
        {b.date && b.slot && (
          <p className="text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">
            {b.visit.t} · {dayTitle(b.date)} · {b.slot} ET
          </p>
        )}
      </div>
      {/* Desktop: name and email side by side (the column is wide); phone: stacked. */}
      <div className="grid gap-4 md:grid-cols-2 md:gap-3">
        <Field id={`${uid}-name`} label="Full name" autoComplete="name" required />
        <Field id={`${uid}-email`} label="Email" type="email" autoComplete="email" required />
      </div>
      <PhoneField id={`${uid}-phone`} />
      <button
        type="submit"
        disabled={busy}
        aria-label={busy ? "Booking" : undefined}
        className="mt-1 inline-flex h-13 w-full items-center justify-center rounded-full bg-brand md:h-12 text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white transition-colors hover:bg-brand-hover disabled:hover:bg-brand"
      >
        {busy ? <DrawnCheck /> : "Confirm booking"}
      </button>
      {/* Phone: two deliberate centred lines instead of an awkward wrap; desktop: one line with a dot. */}
      <p className="flex flex-col items-center gap-0.5 text-center text-[length:calc(13px*var(--fd-body-scale))] text-ink-2 md:block">
        <span>Free, no obligation</span>
        <span aria-hidden className="hidden md:inline"> · </span>
        <span className="max-md:inline-flex max-md:min-h-11 max-md:items-center max-md:gap-1">Powered by <a href="https://rumiq.ai/" target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-2 hover:no-underline max-md:inline-flex max-md:min-h-11 max-md:items-center">Rumiq Technologies</a></span>
      </p>
    </form>
  );
}

/* ---------------- desktop ---------------- */
function Glow() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-[140%] -translate-y-1/2 bg-[radial-gradient(55%_50%_at_50%_55%,color-mix(in_oklab,var(--color-brand)_8%,transparent),transparent_75%)]"
    />
  );
}

export function ShowroomBookingPremium() {
  const brand = useIsBrand();
  const b = usePremiumBooking();
  const uid = React.useId();
  const rise = useCardRise(0);
  const reduced = useFxReduced();
  const [stage, setStage] = React.useState<"pick" | "contact">("pick");
  const booked = b.sent && Boolean(b.date && b.slot);

  return (
    <section className="relative isolate overflow-hidden py-10">
      <Glow />
      <div className="mx-auto max-w-[1100px] px-6">
        <Reveal className={cn(!brand && "text-center")}>
          <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold text-brand">Book online</p>
          <HeadingReveal className="mt-2 text-balance text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            {brand ? "Visit the Orlando showroom." : "See it. Sit in it. Then decide."}
          </HeadingReveal>
          <p className={cn("mt-3 max-w-[860px] text-[length:calc(19px*var(--fd-body-scale))] leading-relaxed text-ink-2", !brand && "mx-auto")}>
            Pick a time that works. No waiting for a rep to call back.
          </p>
        </Reveal>

        <LayoutGroup id={uid}>
          <motion.div {...rise} className="relative mt-6 grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[24px] bg-surface ring-1 ring-line">
            {/* Booking form and booked state share one grid cell, so the card keeps its size. */}
            {booked && b.date && b.slot && b.summary && (
              <motion.div initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.5, ease: EASE }} className="col-start-1 row-start-1 grid place-items-center p-10">
                <Success summary={b.summary} date={b.date} slot={b.slot} title={b.visit.t} planCount={b.planCount} onChange={() => { setStage("pick"); b.patch({ sent: false }); }} />
              </motion.div>
            )}
            <div className={cn("col-start-1 row-start-1 grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]", booked && "invisible")} inert={booked}>
              {/* The visit */}
              <div className="flex flex-col gap-4 p-6 pb-[88px] md:border-r md:border-line">
                <div>
                  <p className={cn(LABEL, "mb-3")}>What would you like?</p>
                  <VisitRows b={b} uid={uid} />
                </div>
                <Includes type={b.type} />
                <p className="mt-auto text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">Powered by <a href="https://rumiq.ai/" target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-2 hover:no-underline">Rumiq Technologies</a></p>
              </div>

              {/* The schedule / contact */}
              <div className="relative p-6 pb-[76px]">
                {/* No initial={false} here: it would be inherited by the pills inside and switch off their rise-in. */}
                <AnimatePresence mode="wait">
                  {stage === "pick" ? (
                    <motion.div key="pick" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }} className="flex flex-col gap-5">
                      <div>
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <p className={LABEL}>
                            Pick a day
                            <Sample />
                          </p>
                          <NextAvailable b={b} />
                        </div>
                        <DayStrip b={b} uid={uid} />
                      </div>
                      <div className="min-h-[130px]">
                        <p className={cn(LABEL, "mb-3")}>
                          Pick a time <span className="font-normal">(Eastern)</span>
                        </p>
                        <Times b={b} uid={uid} />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div key="contact" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
                      <ContactStep b={b} onBack={() => setStage("pick")} onDone={() => b.patch({ sent: true })} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            {/* Summary bar: rises at the bottom of the card once a day and a time are chosen. */}
            {!booked && stage === "pick" && <SummaryBar b={b} onBook={() => setStage("contact")} className="absolute inset-x-0 bottom-0" />}
          </motion.div>
        </LayoutGroup>
      </div>
    </section>
  );
}

/* ---------------- phone ---------------- */
const STEP_TITLES = ["What would you like?", "Pick a day and time"];

export function PhoneVisitPremium() {
  const brand = useIsBrand();
  const b = usePremiumBooking();
  const uid = React.useId();
  const reduced = useFxReduced();
  const rise = useCardRise(0);
  const [step, setStep] = React.useState(1); // 1..2, then contact
  const [contact, setContact] = React.useState(false);
  const [dir, setDir] = React.useState(1);
  const moved = React.useRef(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const booked = b.sent && Boolean(b.date && b.slot);
  const go = (n: number) => {
    moved.current = true;
    setDir(n > step ? 1 : -1);
    setStep(n);
    setContact(false);
  };
  const toContact = () => {
    moved.current = true;
    setDir(1);
    setContact(true);
  };
  // Focus moves to the new step's heading (not on first load).
  React.useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [step, contact]);
  const slide = {
    enter: (d: number) => ({ x: reduced ? 0 : d * 36, opacity: reduced ? 1 : 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: reduced ? 0 : d * -36, opacity: reduced ? 0 : 0 }),
  };

  return (
    <section className="relative isolate overflow-hidden px-5 pb-6 pt-10">
      <Glow />
      <Reveal>
        <p className="text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-brand">Book online</p>
        <HeadingReveal className="mt-1.5 text-[length:calc(32px*var(--fd-heading-scale))] font-semibold leading-[1.1] tracking-[-0.02em]">
          {brand ? "Visit the Orlando showroom." : "See it. Sit in it. Then decide."}
        </HeadingReveal>
        <p className="mt-3 text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed text-ink-2">Pick a time that works. No waiting for a rep to call back.</p>
      </Reveal>

      <LayoutGroup id={uid}>
        <motion.div {...rise} className="relative mt-6 overflow-hidden rounded-[24px] bg-surface ring-1 ring-line">
          {booked && b.date && b.slot && b.summary ? (
            <motion.div initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.5, ease: EASE }} className="px-5 py-10">
              <Success summary={b.summary} date={b.date} slot={b.slot} title={b.visit.t} planCount={b.planCount} onChange={() => { setContact(false); b.patch({ sent: false }); }} />
            </motion.div>
          ) : (
            <div className="p-5">
              {/* Progress: "1 of 3", a thin line, and a back arrow from step 2 on. */}
              <div className="flex items-center gap-3">
                {step > 1 || contact ? (
                  <button type="button" onClick={() => (contact ? go(2) : go(step - 1))} aria-label="Back" className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full">
                    <ArrowLeft className="size-5" />
                  </button>
                ) : null}
                <p className="text-[length:calc(13px*var(--fd-body-scale))] font-medium text-ink-2" aria-live="polite">
                  {contact ? "Your details" : `${step} of 2`}
                </p>
              </div>
              <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-line">
                <motion.div className="h-full origin-left bg-brand" initial={false} animate={{ scaleX: contact ? 1 : step / 2 }} transition={{ duration: reduced ? 0 : 0.35, ease: EASE }} />
              </div>

              <div className="relative mt-5 min-h-[240px]">
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.div key={contact ? "contact" : step} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: reduced ? 0 : 0.35, ease: EASE }}>
                    {contact ? (
                      <ContactStep b={b} onBack={() => go(2)} onDone={() => b.patch({ sent: true })} headingRef={heading} />
                    ) : step === 1 ? (
                      <div className="flex flex-col gap-4">
                        <h3 ref={heading} tabIndex={-1} className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em] outline-none">{STEP_TITLES[0]}</h3>
                        <VisitRows b={b} uid={uid} phone />
                        <Includes type={b.type} />
                        <button type="button" onClick={() => go(2)} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-white hover:bg-brand-hover">
                          Continue
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <h3 ref={heading} tabIndex={-1} className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em] outline-none">{STEP_TITLES[1]}</h3>
                        <div className="-mx-5 px-5">
                          <DayStrip b={b} uid={uid} phone />
                        </div>
                        <div className="flex items-center gap-1">
                          <NextAvailable b={b} />
                          <Sample />
                        </div>
                        <div>
                          <p className={cn(LABEL, "mb-3")}>
                            Pick a time <span className="font-normal">(Eastern)</span>
                          </p>
                          <Times b={b} uid={uid} phone />
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
          {!booked && !contact && (
            <SummaryBar
              b={b}
              phone
              onBook={toContact}
              className="px-5 pb-5"
            />
          )}
        </motion.div>
      </LayoutGroup>
    </section>
  );
}
