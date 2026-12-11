"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { monthlyPayment } from "@/lib/data";
import { useFinance, usePacks } from "@/components/devtools/tweaks-provider";
import { PlusMinus, Sample } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import { DUR, EASE } from "@/lib/motion";
import { usd } from "../shared/format";
import { useCalcState } from "../shared/home-state";
import { PhoneHead } from "./ui";

const TERMS = [5, 7, 10, 15];

/**
 * Financing on phones. The payment sits on top and stays under the header while the inputs scroll past, so the
 * number is always in view while a slider moves. Rate and interest-only are folded away (the defaults suit most visitors).
 */
export function PhoneFinance() {
  const PACKS = usePacks();
  const FINANCE = useFinance();
  const [{ amountPick, yearsPick, ratePick, defer }, patch] = useCalcState();
  const amount = amountPick ?? PACKS[1].min;
  const years = yearsPick ?? FINANCE.years;
  const rate = ratePick ?? FINANCE.rate;
  const monthly = monthlyPayment(amount, rate, years);
  const interestOnly = (amount * rate) / 100 / 12;
  const total = monthly * years * 12 + (defer ? interestOnly * FINANCE.deferMonths : 0);
  const activePack = PACKS.find((p) => p.min === amount);
  const fx = useFx();
  const [adjust, setAdjust] = React.useState(false);
  const adjustId = React.useId();

  return (
    <section className="bg-mist px-5 py-14">
      <PhoneHead eyebrow="Financing" title="What will it cost each month?" sub="See what monthly payments could look like. Financing guidance only, not a loan offer." />

      <div className="fd-card shadow-card mt-8 rounded-panel bg-surface">
        {/* No overflow-hidden on the card or its parents: the payment strip below must stick to the viewport. */}
        <div className="sticky top-13 z-10 rounded-t-panel bg-night px-5 py-4 text-white">
          <p className="text-[length:calc(13px*var(--fd-body-scale))] text-white/60">Estimated monthly payment</p>
          <p className="font-semibold tracking-[-0.03em] tabular-nums">
            <span className="text-[length:calc(44px*var(--fd-heading-scale))] leading-none">{usd(monthly)}</span>
            <span className="text-[length:calc(17px*var(--fd-body-scale))] text-white/60">/mo</span>
          </p>
          <p className="mt-1 text-[length:calc(13px*var(--fd-body-scale))] text-white/70">
            {years} years{defer && FINANCE.deferMonths > 0 ? ` + ${FINANCE.deferMonths} months interest-only` : ""} · {usd(total)} total repaid
            {defer && <> · about {usd(interestOnly)}/mo for the first {FINANCE.deferMonths} months</>}
          </p>
        </div>

        <div className="space-y-7 p-5">
          <div>
            <p className="text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">Start from a pack</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PACKS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => patch({ amountPick: p.min })}
                  aria-pressed={activePack?.id === p.id}
                  className={cn(
                    "min-h-11 rounded-full border px-4 text-[length:calc(14px*var(--fd-body-scale))] font-medium",
                    activePack?.id === p.id ? "border-brand bg-brand text-white" : "border-line",
                  )}
                >
                  {p.name.replace(" Starter Pack", "")}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="flex items-baseline justify-between text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">
              Amount to finance <span className="text-[length:calc(19px*var(--fd-body-scale))] font-semibold text-ink">{usd(amount)}</span>
            </span>
            <input
              type="range"
              min={25000}
              max={600000}
              step={5000}
              value={amount}
              onChange={(e) => patch({ amountPick: Number(e.target.value) })}
              className="mt-1 h-11 w-full accent-[var(--fd-brand)]"
            />
            <span className="flex justify-between text-xs text-ink-3">
              <span>$25k</span>
              <span>$600k</span>
            </span>
          </label>

          <div>
            <p className="text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">Term</p>
            <div role="radiogroup" aria-label="Loan term" className="mt-2 grid grid-cols-4 gap-1 rounded-full bg-mist p-1">
              {TERMS.map((t) => (
                <button
                  key={t}
                  role="radio"
                  aria-checked={years === t}
                  onClick={() => patch({ yearsPick: t })}
                  className={cn("min-h-11 rounded-full text-[length:calc(14px*var(--fd-body-scale))] font-medium", years === t ? "bg-surface text-ink shadow-sm" : "text-ink-2")}
                >
                  {t} yrs
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line">
            <button
              aria-expanded={adjust}
              aria-controls={adjustId}
              onClick={() => setAdjust((o) => !o)}
              className="flex min-h-12 w-full items-center justify-between px-4 text-left text-[length:calc(15px*var(--fd-body-scale))] font-medium"
            >
              Adjust rate and interest-only
              <PlusMinus open={adjust} />
            </button>
            <AnimatePresence initial={false}>
              {adjust && (
                <motion.div
                  id={adjustId}
                  initial={fx ? { height: 0, opacity: 0 } : false}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={fx ? { height: 0, opacity: 0 } : undefined}
                  transition={{ duration: DUR.ui, ease: EASE.ui }}
                  className="overflow-hidden"
                >
            <div className="space-y-4 px-4 pb-4">
              <label className="block">
                <span className="flex items-baseline justify-between text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">
                  Interest rate <span className="font-semibold text-ink">{rate.toFixed(2)}%</span>
                </span>
                <input
                  type="range"
                  min={4}
                  max={12}
                  step={0.25}
                  value={rate}
                  onChange={(e) => patch({ ratePick: Number(e.target.value) })}
                  className="mt-1 h-11 w-full accent-[var(--fd-brand)]"
                />
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[length:calc(15px*var(--fd-body-scale))]">
                <input type="checkbox" checked={defer} onChange={(e) => patch({ defer: e.target.checked })} className="size-5 shrink-0 accent-[var(--fd-brand)]" />
                Interest-only for the first {FINANCE.deferMonths} months while you open
              </label>
            </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <a href="#visit" className="flex h-12 items-center justify-center rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white">
            Talk to a financing advisor
          </a>
        </div>
      </div>
      <p className="mt-4 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
        Estimate for planning only, not a loan offer. Real rates and terms come from our lending partners.
        <Sample />
      </p>
    </section>
  );
}
