"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { monthlyPayment } from "@/lib/data";
import { useFinance, usePacks } from "@/components/devtools/tweaks-provider";
import { Reveal, Sample } from "@/components/site/shared";
import { useCalcState } from "../shared/home-state";
import { usd } from "../shared/format";
import { SectionHead } from "./section-head";

const TERMS = [5, 7, 10, 15];

export function PaymentCalculator() {
  const PACKS = usePacks();
  const FINANCE_SAMPLE = useFinance();
  // Visitor choices; until one is made, the defaults follow the Dev Tools content settings.
  // Shared with the phone copy, so a resize or rotation keeps the numbers.
  const [{ amountPick, yearsPick, ratePick, defer }, patch] = useCalcState();
  const setAmount = (amountPick: number) => patch({ amountPick });
  const setYears = (yearsPick: number) => patch({ yearsPick });
  const setRate = (ratePick: number) => patch({ ratePick });
  const setDefer = (defer: boolean) => patch({ defer });
  const amount = amountPick ?? PACKS[1].min;
  const years = yearsPick ?? FINANCE_SAMPLE.years;
  const rate = ratePick ?? FINANCE_SAMPLE.rate;

  const monthly = monthlyPayment(amount, rate, years);
  const interestOnly = (amount * rate) / 100 / 12;
  const total = monthly * years * 12 + (defer ? interestOnly * FINANCE_SAMPLE.deferMonths : 0);
  const activePack = PACKS.find((p) => p.min === amount);

  return (
    <section className="bg-mist py-section">
      <div className="mx-auto max-w-[1100px] px-6">
        <SectionHead
          eyebrow="Financing"
          title="What will it cost each month?"
          sub="See what monthly payments could look like. Financing guidance only, not a loan offer."
        />

        <Reveal className="mt-12">
          <div className="fd-card shadow-card grid overflow-hidden rounded-panel bg-surface md:grid-cols-[1.25fr_1fr]">
            {/* Inputs */}
            <div className="space-y-8 p-7 md:p-10">
              <div>
                <p className="text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">Start from a pack</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {PACKS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setAmount(p.min)}
                      aria-pressed={activePack?.id === p.id}
                      className={cn(
                        "min-h-11 rounded-full border px-4 text-[length:calc(14px*var(--fd-body-scale))] font-medium transition-colors",
                        activePack?.id === p.id ? "border-brand bg-brand text-white" : "border-line hover:border-ink/30",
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
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="-mb-1 mt-2 h-6 w-full accent-[var(--fd-brand)]"
                />
                <span className="mt-1 flex justify-between text-xs text-ink-3">
                  <span>$25k</span>
                  <span>$600k</span>
                </span>
              </label>

              <div>
                <p className="text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">Term</p>
                <div role="radiogroup" aria-label="Loan term" className="mt-3 grid grid-cols-4 gap-1 rounded-full bg-mist p-1">
                  {TERMS.map((t) => (
                    <button
                      key={t}
                      role="radio"
                      aria-checked={years === t}
                      onClick={() => setYears(t)}
                      className={cn(
                        "min-h-10 rounded-full text-[length:calc(14px*var(--fd-body-scale))] font-medium transition-colors",
                        years === t ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink",
                      )}
                    >
                      {t} yrs
                    </button>
                  ))}
                </div>
              </div>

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
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="-mb-1 mt-2 h-6 w-full accent-[var(--fd-brand)]"
                />
              </label>

              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[length:calc(15px*var(--fd-body-scale))]">
                <input type="checkbox" checked={defer} onChange={(e) => setDefer(e.target.checked)} className="size-5 accent-[var(--fd-brand)]" />
                Interest-only for the first {FINANCE_SAMPLE.deferMonths} months while you open
              </label>
            </div>

            {/* Result */}
            <div className="flex flex-col bg-night p-7 text-white md:p-10">
              <p className="text-[length:calc(14px*var(--fd-body-scale))] text-white/60">Estimated monthly payment</p>
              <p className="mt-2 font-semibold tracking-[-0.03em] tabular-nums">
                <span className="text-[length:calc(56px*var(--fd-heading-scale))] leading-none">{usd(monthly)}</span>
                <span className="text-[length:calc(19px*var(--fd-body-scale))] text-white/60">/mo</span>
              </p>
              {defer && (
                <p className="mt-3 text-[length:calc(15px*var(--fd-body-scale))] text-white/75">
                  About <span className="font-semibold text-white tabular-nums">{usd(interestOnly)}/mo</span> for the first {FINANCE_SAMPLE.deferMonths} months
                </p>
              )}
              <dl className="mt-8 space-y-3 border-t border-white/10 pt-6 text-[length:calc(15px*var(--fd-body-scale))]">
                <div className="flex justify-between">
                  <dt className="text-white/60">Term</dt>
                  <dd className="text-right tabular-nums">{defer && FINANCE_SAMPLE.deferMonths > 0 ? `${years} years + ${FINANCE_SAMPLE.deferMonths} months interest-only` : `${years} years`}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-white/60">Total repaid</dt>
                  <dd className="tabular-nums">{usd(total)}</dd>
                </div>
              </dl>
              <a
                href="#visit"
                className="mt-auto inline-flex h-12 items-center justify-center rounded-full bg-glow px-6 pt-0 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-ink hover:bg-glow/90 max-md:mt-8"
              >
                Talk to a financing advisor
              </a>
            </div>
          </div>
        </Reveal>
        <p className="mt-4 text-center text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
          Estimate for planning only, not a loan offer. Real rates and terms come from our lending partners.
          <Sample />
        </p>
      </div>
    </section>
  );
}
