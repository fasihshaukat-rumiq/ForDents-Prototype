"use client";

import { shine } from "@/components/motion/fx";
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useFinance, usePacks } from "@/components/devtools/tweaks-provider";
import { PlusMinus, Sample } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import { DUR, EASE } from "@/lib/motion";
import { usd } from "../shared/format";
import { useCalcState } from "../shared/home-state";
import { CrownsCard, PackCards, RangeField, RepayBar, SwitchRow, Timeline, Tween, calcResults } from "../shared/finance-parts";
import { PhoneHead } from "./ui";
import { CompactCalc } from "../shared/finance-compact";
import { PremiumCalc } from "../shared/finance-premium";
import { useFinanceStyle } from "@/lib/finance-style";

const TERMS = [5, 7, 10, 15];

/**
 * Financing on phones. The payment sits on top and stays under the header while the inputs scroll past, so the
 * number is always in view while a slider moves. Rate and interest-only are folded away (the defaults suit most visitors).
 * Results (timeline, what you repay, crowns) sit in a dark block under the controls.
 */
export function PhoneFinance() {
  const PACKS = usePacks();
  const FIN = useFinance();
  const [{ amountPick, yearsPick, ratePick, defer }, patch] = useCalcState();
  const amount = amountPick ?? PACKS[1].min;
  const years = yearsPick ?? FIN.years;
  const rate = ratePick ?? FIN.rate;
  const r = calcResults({ amount, rate, years, defer, deferMonths: FIN.deferMonths, crownFee: FIN.crownFee });
  const fx = useFx();
  const [adjust, setAdjust] = React.useState(false);
  const adjustId = React.useId();
  const uid = React.useId();

  return (
    <section className="bg-mist px-5 py-14">
      <PhoneHead eyebrow="Financing" title="What will it cost each month?" sub="See what monthly payments could look like. Financing guidance only, not a loan offer." />

      <div className="fd-card shadow-card mt-8 rounded-panel bg-surface">
        {/* No overflow-hidden on the card or its parents: the payment strip below must stick to the viewport. */}
        <div className="sticky top-14 z-10 rounded-t-panel bg-night p-5 text-white">
          <p className="text-[length:calc(13px*var(--fd-body-scale))] text-white/70">Estimated monthly payment</p>
          <p className="font-semibold tracking-[-0.03em] tabular-nums">
            <span className="text-[length:calc(44px*var(--fd-heading-scale))] leading-none">
              <Tween value={r.monthly} />
            </span>
            <span className="text-[length:calc(17px*var(--fd-body-scale))] text-white/70">/mo</span>
          </p>
          <p className="mt-1 text-[length:calc(13px*var(--fd-body-scale))] text-white/75">
            {years} years{r.deferred ? ` + ${FIN.deferMonths} months interest-only` : ""} · {usd(r.total)} total repaid
            {defer && <> · about {usd(r.interestOnly)}/mo for the first {FIN.deferMonths} months</>}
          </p>
        </div>

        <div className="space-y-7 p-5">
          <div>
            <p className="text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">Start from a pack</p>
            <div className="mt-2">
              <PackCards packs={PACKS} amount={amount} onPick={(min) => patch({ amountPick: min })} />
            </div>
          </div>

          <RangeField id={`${uid}-amount`} label="Amount to finance" value={amount} display={usd(amount)} min={25000} max={600000} step={5000} onChange={(v) => patch({ amountPick: v })} ends={["$25k", "$600k"]} />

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
                    <RangeField id={`${uid}-rate`} label="Interest rate" value={rate} display={`${rate.toFixed(2)}%`} min={4} max={12} step={0.25} onChange={(v) => patch({ ratePick: v })} />
                    <SwitchRow checked={defer} onChange={(v) => patch({ defer: v })}>
                      Interest-only for the first {FIN.deferMonths} months while you open
                    </SwitchRow>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex flex-col gap-7 rounded-b-panel bg-night p-5 text-white">
          <Timeline r={r} years={years} deferMonths={FIN.deferMonths} />
          <RepayBar amount={amount} r={r} />
          <CrownsCard monthly={r.monthly} crownFee={FIN.crownFee} />
          <a href="#visit" className={cn("flex h-12 items-center justify-center rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white ring-1 ring-white/25", shine(true))}>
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

/** Compact financing on phones: the result panel first (the answer, in view at once), the inputs right under it. */
export function PhoneFinanceCompact() {
  return (
    <section className="bg-mist px-5 py-12">
      <PhoneHead eyebrow="Financing" title="What will it cost each month?" sub="See what monthly payments could look like. Financing guidance only, not a loan offer." />
      <div className="mt-6">
        <CompactCalc phone />
      </div>
      <p className="mt-3 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
        Estimate for planning only, not a loan offer. Real rates and terms come from our lending partners.
        <Sample />
      </p>
    </section>
  );
}

/** What the page mounts on phones: Current or Compact, per the Theme panel switch. */
export function PhoneFinanceSwitch() {
  const style = useFinanceStyle();
  return style === "premium" ? <PhoneFinancePremium /> : style === "compact" ? <PhoneFinanceCompact /> : <PhoneFinance />;
}

/** Premium financing on phones: result first, inputs under it (same reason as Compact). Ring 112px. */
export function PhoneFinancePremium() {
  return (
    <section className="bg-mist px-5 py-10">
      <PhoneHead eyebrow="Financing" title="What will it cost each month?" sub="See what monthly payments could look like. Financing guidance only, not a loan offer." />
      <div className="mt-5">
        <PremiumCalc phone />
      </div>
      <p className="mt-3 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
        Estimate for planning only, not a loan offer. Real rates and terms come from our lending partners.
        <Sample />
      </p>
    </section>
  );
}
