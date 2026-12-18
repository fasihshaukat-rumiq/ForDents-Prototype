"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { DUR, EASE } from "@/lib/motion";
import { monthlyPayment } from "@/lib/data";
import { Sample } from "@/components/site/shared";
import { ToothMark, useFx } from "@/components/motion/dental-motion";
import { USE_CUSTOM_ICONS } from "@/components/site/icons";
import { usd } from "./format";

/* Shared by the desktop and phone payment calculators. All the maths is the same as before; this only adds the extra results. */

// Teal tints that read on the dark result panel (bars need 3:1 against it; text on them passes AA).
// One accent family on the dark panel: the glow colour (same as the tooth circle) and a soft tint of it. Dark text on both.
const TEAL = "bg-glow";
const TEAL_LIGHT = "bg-[color-mix(in_oklab,var(--fd-glow)_30%,white)]";

export type CalcInput = { amount: number; rate: number; years: number; defer: boolean; deferMonths: number; crownFee: number };

export function calcResults({ amount, rate, years, defer, deferMonths, crownFee }: CalcInput) {
  const monthly = monthlyPayment(amount, rate, years);
  const interestOnly = (amount * rate) / 100 / 12;
  const deferred = defer && deferMonths > 0;
  const total = monthly * years * 12 + (defer ? interestOnly * deferMonths : 0);
  return { monthly, interestOnly, deferred, total, interest: Math.max(total - amount, 0), crowns: monthly / crownFee };
}
export type Results = ReturnType<typeof calcResults>;

/** A number that eases to its new value (instant with reduced motion). */
export function Tween({ value, format = usd }: { value: number; format?: (n: number) => string }) {
  const fx = useFx();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => format(v));
  React.useEffect(() => {
    if (!fx) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: DUR.drawer, ease: EASE.ui });
    return () => c.stop();
  }, [value, fx, mv]);
  return <motion.span>{text}</motion.span>;
}

/** Three equal small cards: pack name and price range. The chosen one has a 2px teal border (all cards keep a 2px border, so nothing shifts). */
export function PackCards({ packs, amount, onPick }: { packs: { id: string; name: string; min: number; max: number }[]; amount: number; onPick: (min: number) => void }) {
  const activeId = packs.find((p) => p.min === amount)?.id;
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${packs.length}, minmax(0, 1fr))` }}>
      {packs.map((p) => {
        const on = activeId === p.id;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p.min)}
            aria-pressed={on}
            className={cn(
              "flex min-h-16 w-full flex-col items-start justify-center whitespace-nowrap rounded-xl border-2 px-1.5 py-2 text-left transition-colors md:min-h-[60px] md:px-4",
              on ? "border-brand bg-brand-tint/50" : "border-line hover:border-ink/30",
            )}
          >
            <span className="text-[length:calc(14px*var(--fd-body-scale))] font-semibold leading-tight">{p.name.replace(" Starter Pack", "")}</span>
            <span className="mt-0.5 text-[length:calc(13px*var(--fd-body-scale))] tabular-nums text-ink-2">
              ${Math.round(p.min / 1000)}–{Math.round(p.max / 1000)}k
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Label row with the live value on the right, a styled slider, and optional min/max under it. */
export function RangeField({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
  ends,
  id,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  ends?: [string, string];
  id: string;
}) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">
        {label}
        <span className="text-[length:calc(19px*var(--fd-body-scale))] font-semibold tabular-nums text-ink">{display}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="fd-range mt-1"
        style={{ ["--p" as string]: `${p}%` }}
      />
      {ends && (
        <span className="-mt-2 flex justify-between text-xs text-ink-2">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </span>
      )}
    </div>
  );
}

/** Soft grey row: label left, switch right. The whole row is the 44px+ target. */
export function SwitchRow({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-16 w-full items-center justify-between gap-4 rounded-xl bg-mist md:min-h-[60px] px-4 py-3 text-left text-[length:calc(15px*var(--fd-body-scale))]"
    >
      <span>{children}</span>
      <span aria-hidden className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-brand" : "bg-ink/30")}>
        <span className={cn("absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow transition-transform duration-200", checked && "translate-x-5")} />
      </span>
    </button>
  );
}

const LABEL = "text-[length:calc(14px*var(--fd-body-scale))] text-white/70";

/** "Your payment timeline": one bar, interest-only months first when switched on. Fixed 28px high. */
export function Timeline({ r, years, deferMonths }: { r: Results; years: number; deferMonths: number }) {
  return (
    <div>
      <p className={LABEL}>Your payment timeline</p>
      <div className="mt-2 flex h-7 gap-0.5 overflow-hidden rounded-full text-[length:calc(13px*var(--fd-body-scale))] font-semibold leading-7 tabular-nums">
        {r.deferred && (
          <span className={cn("min-w-[88px] truncate px-3 text-ink", TEAL_LIGHT)} style={{ flex: `${deferMonths} 0 auto` }}>
            {deferMonths} mo · {usd(r.interestOnly)}
          </span>
        )}
        <span className={cn("min-w-0 flex-1 truncate px-3 text-ink", TEAL)} style={{ flexGrow: years * 12 }}>
          {years} yrs · {usd(r.monthly)}
          <span className="max-md:hidden">/mo</span>
        </span>
      </div>
    </div>
  );
}

/** "What you repay": equipment vs interest, from the same totals as before. */
export function RepayBar({ amount, r }: { amount: number; r: Results }) {
  const total = amount + r.interest;
  return (
    <div>
      <p className={LABEL}>What you repay</p>
      <div className="mt-2 flex h-2.5 gap-0.5 overflow-hidden rounded-full">
        <span className={TEAL} style={{ flex: `${amount} 1 0%` }} />
        <span className={TEAL_LIGHT} style={{ flex: `${Math.max(r.interest, 0.0001)} 1 0%` }} />
      </div>
      <dl className="mt-2 flex gap-1 text-[length:calc(14px*var(--fd-body-scale))] tabular-nums max-md:flex-col md:justify-between">
        <div className="flex items-center gap-2">
          <span aria-hidden className={cn("size-2.5 rounded-full", TEAL)} />
          <dt className="text-white/70">Equipment</dt>
          <dd className="font-medium max-md:ml-auto">{usd(amount)}</dd>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden className={cn("size-2.5 rounded-full", TEAL_LIGHT)} />
          <dt className="text-white/70">Interest</dt>
          <dd className="font-medium max-md:ml-auto" title={`${((r.interest / total) * 100).toFixed(0)}% of the total`}>{usd(r.interest)}</dd>
        </div>
      </dl>
    </div>
  );
}

/** Dentist lens: the monthly payment in crowns. */
export function CrownsCard({ monthly, crownFee }: { monthly: number; crownFee: number }) {
  return (
    <div className="flex min-h-16 items-center gap-4 rounded-xl bg-night-2 px-5 py-3 ring-1 ring-white/10">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-night">
        <ToothMark className={USE_CUSTOM_ICONS ? "size-10" : "size-6"} />
      </span>
      <div className="min-w-0">
        <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold leading-snug">
          Covered by about <span className="tabular-nums">{(monthly / crownFee).toFixed(1)}</span> crowns a month
        </p>
        <p className="mt-0.5 text-[length:calc(14px*var(--fd-body-scale))] text-white/70">
          at a {usd(crownFee)} average crown fee
          <Sample dark />
        </p>
      </div>
    </div>
  );
}

/** Term and total repaid, compact. */
export function TermTotal({ r, years, deferMonths }: { r: Results; years: number; deferMonths: number }) {
  return (
    <dl className="space-y-1.5 border-t border-white/10 pt-4 text-[length:calc(15px*var(--fd-body-scale))]">
      <div className="flex justify-between gap-4">
        <dt className="text-white/70">Term</dt>
        <dd className="text-right tabular-nums">{r.deferred ? `${years} years + ${deferMonths} months interest-only` : `${years} years`}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-white/70">Total repaid</dt>
        <dd className="tabular-nums">{usd(r.total)}</dd>
      </div>
    </dl>
  );
}
