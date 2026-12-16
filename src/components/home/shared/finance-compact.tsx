"use client";

import { shine } from "@/components/motion/fx";
import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { useFinance, usePacks } from "@/components/devtools/tweaks-provider";
import { Sample } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import { useCardRise } from "../desktop/packs";
import { useCalcState } from "./home-state";
import { usd } from "./format";
import { RangeField, SwitchRow, calcResults } from "./finance-parts";

/*
  Compact financing (Theme panel > Financing style). Same maths (calcResults), same data and same defaults as the
  Current calculator; it only shows the essentials. Hidden here, kept in finance-parts.tsx: payment timeline, "What you
  repay" bar, the big crown card, the Term / Total rows.
*/
const TERMS = [5, 7, 10, 15];

/** Counts from the old value to the new one in 0.5s (ease-out). Instant when motion is reduced. */
export function CountUp({ value }: { value: number }) {
  const fx = useFx();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => usd(v));
  React.useEffect(() => {
    if (!fx) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.5, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, fx, mv]);
  return <motion.span>{text}</motion.span>;
}

export function CompactCalc({ phone }: { phone?: boolean }) {
  const PACKS = usePacks();
  const FIN = useFinance();
  const [{ amountPick, yearsPick, ratePick, defer }, patch] = useCalcState();
  const amount = amountPick ?? PACKS[1].min;
  const years = yearsPick ?? FIN.years;
  const rate = ratePick ?? FIN.rate;
  const r = calcResults({ amount, rate, years, defer, deferMonths: FIN.deferMonths, crownFee: FIN.crownFee });
  const uid = React.useId();
  const adjustId = React.useId();
  const fx = useFx();
  const [adjust, setAdjust] = React.useState(false);
  const rise = useCardRise(0);
  const activeId = PACKS.find((p) => p.min === amount)?.id;

  const inputs = (
    <div className={cn("flex flex-col", phone ? "gap-5 p-5" : "gap-6 p-8")}>
      {/* Pack chips: name + range, small. Phone stacks the two so three fit the width. */}
      <div className="grid grid-cols-3 gap-2">
        {PACKS.map((p) => {
          const on = activeId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              onClick={() => patch({ amountPick: p.min })}
              className={cn(
                "flex w-full items-center justify-center whitespace-nowrap rounded-full border-2 text-[length:calc(13px*var(--fd-body-scale))] transition-colors",
                phone ? "min-h-[52px] flex-col gap-0 px-1 leading-tight" : "min-h-11 gap-1.5 px-2",
                on ? "border-brand bg-brand-tint/50" : "border-line hover:border-ink/30",
              )}
            >
              <span className="font-semibold">{p.name.replace(" Starter Pack", "")}</span>
              <span className="tabular-nums text-ink-2">
                ${Math.round(p.min / 1000)}–{Math.round(p.max / 1000)}k
              </span>
            </button>
          );
        })}
      </div>

      <RangeField id={`${uid}-amount`} label="Amount to finance" value={amount} display={usd(amount)} min={25000} max={600000} step={5000} onChange={(v) => patch({ amountPick: v })} ends={["$25k", "$600k"]} />

      <div role="radiogroup" aria-label="Loan term" className="grid grid-cols-4 gap-1 rounded-full bg-mist p-1">
        {TERMS.map((t) => (
          <button
            key={t}
            role="radio"
            aria-checked={years === t}
            onClick={() => patch({ yearsPick: t })}
            className={cn("min-h-11 rounded-full text-[length:calc(14px*var(--fd-body-scale))] font-medium transition-colors", years === t ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink")}
          >
            {t} yrs
          </button>
        ))}
      </div>

      <div>
        <button
          type="button"
          aria-expanded={adjust}
          aria-controls={adjustId}
          onClick={() => setAdjust((o) => !o)}
          className="inline-flex min-h-11 items-center gap-1 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-brand underline-offset-4 hover:underline"
        >
          Adjust rate
          <span aria-hidden className={cn("inline-block transition-transform duration-200", adjust && "rotate-180")}>
            ▾
          </span>
        </button>
        <AnimatePresence initial={false}>
          {adjust && (
            <motion.div
              id={adjustId}
              initial={fx ? { height: 0, opacity: 0 } : false}
              animate={{ height: "auto", opacity: 1 }}
              exit={fx ? { height: 0, opacity: 0 } : undefined}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="space-y-4 pt-3">
                <RangeField id={`${uid}-rate`} label="Interest rate" value={rate} display={`${rate.toFixed(2)}%`} min={4} max={12} step={0.25} onChange={(v) => patch({ ratePick: v })} ends={["4%", "12%"]} />
                <SwitchRow checked={defer} onChange={(v) => patch({ defer: v })}>
                  Interest-only for the first {FIN.deferMonths} months while you open
                </SwitchRow>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  const result = (
    <div className={cn("flex flex-col bg-night text-white", phone ? "gap-3 p-5" : "gap-4 p-8")}>
      <div>
        <p className="text-[length:calc(14px*var(--fd-body-scale))] text-white/70">Estimated monthly payment</p>
        <p className="mt-1 font-semibold tracking-[-0.03em] tabular-nums">
          <span className={cn("leading-none", phone ? "text-[length:calc(44px*var(--fd-heading-scale))]" : "text-[length:calc(56px*var(--fd-heading-scale))]")}>
            <CountUp value={r.monthly} />
          </span>
          <span className="text-[length:calc(19px*var(--fd-body-scale))] text-white/70">/mo</span>
        </p>
      </div>
      <p className="text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-white/85">
        {years} yrs · {usd(r.total)} total{defer && <> · {usd(r.interestOnly)}/mo for the first {FIN.deferMonths} months</>}
      </p>
      <p className="text-[length:calc(13px*var(--fd-body-scale))] leading-snug text-white/70">
        About {(r.monthly / FIN.crownFee).toFixed(1)} crowns a month at a {usd(FIN.crownFee)} average fee
        <Sample dark />
      </p>
      <a
        href="#visit"
        className={cn("mt-auto inline-flex h-12 w-full items-center justify-center rounded-full bg-brand px-6 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-white ring-1 ring-white/25 hover:bg-brand-hover", shine(true))}
      >
        Talk to a financing advisor
      </a>
    </div>
  );

  return (
    <motion.div {...rise} className={cn("fd-card shadow-card grid overflow-hidden rounded-panel bg-surface", !phone && "md:grid-cols-[1.15fr_1fr]")}>
      {/* Phone: the answer first (number, summary, button), the inputs right under it. */}
      {phone ? (
        <>
          {result}
          {inputs}
        </>
      ) : (
        <>
          {inputs}
          {result}
        </>
      )}
    </motion.div>
  );
}
