"use client";

import { shine } from "@/components/motion/fx";
import * as React from "react";
import { cn } from "@/lib/utils";
import { useFinance, usePacks } from "@/components/devtools/tweaks-provider";
import { Reveal, Sample } from "@/components/site/shared";
import { useCalcState } from "../shared/home-state";
import { usd } from "../shared/format";
import { CrownsCard, PackCards, RangeField, RepayBar, SwitchRow, TermTotal, Timeline, Tween, calcResults } from "../shared/finance-parts";
import { HeadingReveal } from "@/components/motion/heading-reveal";
import { SectionHead } from "./section-head";
import { CompactCalc } from "../shared/finance-compact";
import { PremiumCalc } from "../shared/finance-premium";
import { useFinanceStyle } from "@/lib/finance-style";

const TERMS = [5, 7, 10, 15];

export function PaymentCalculator() {
  const PACKS = usePacks();
  const FIN = useFinance();
  // Visitor choices; until one is made, the defaults follow the Dev Tools content settings.
  // Shared with the phone copy, so a resize or rotation keeps the numbers.
  const [{ amountPick, yearsPick, ratePick, defer }, patch] = useCalcState();
  const uid = React.useId();
  const amount = amountPick ?? PACKS[1].min;
  const years = yearsPick ?? FIN.years;
  const rate = ratePick ?? FIN.rate;
  const r = calcResults({ amount, rate, years, defer, deferMonths: FIN.deferMonths, crownFee: FIN.crownFee });

  return (
    <section className="bg-mist py-section">
      <div className="mx-auto max-w-[1100px] px-6">
        <SectionHead
          eyebrow="Financing"
          title="What will it cost each month?"
          sub="See what monthly payments could look like. Financing guidance only, not a loan offer."
          subClass="md:max-w-[900px]"
        />

        <Reveal className="mt-6">
          <div className="fd-card shadow-card grid overflow-hidden rounded-panel bg-surface md:grid-cols-[1.1fr_1fr]">
            {/* Inputs */}
            <div className="space-y-4 p-7 md:px-9 md:py-7">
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
                      className={cn(
                        "min-h-11 rounded-full text-[length:calc(14px*var(--fd-body-scale))] font-medium transition-colors",
                        years === t ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink",
                      )}
                    >
                      {t} yrs
                    </button>
                  ))}
                </div>
              </div>

              <RangeField id={`${uid}-rate`} label="Interest rate" value={rate} display={`${rate.toFixed(2)}%`} min={4} max={12} step={0.25} onChange={(v) => patch({ ratePick: v })} ends={["4%", "12%"]} />

              <SwitchRow checked={defer} onChange={(v) => patch({ defer: v })}>
                Interest-only for the first {FIN.deferMonths} months while you open
              </SwitchRow>
            </div>

            {/* Result */}
            <div className="flex flex-col gap-4 bg-night p-7 text-white md:px-9 md:py-7">
              <div>
                <p className="text-[length:calc(14px*var(--fd-body-scale))] text-white/70">Estimated monthly payment</p>
                <p className="mt-2 font-semibold tracking-[-0.03em] tabular-nums">
                  <span className="text-[length:calc(48px*var(--fd-heading-scale))] leading-none">
                    <Tween value={r.monthly} />
                  </span>
                  <span className="text-[length:calc(19px*var(--fd-body-scale))] text-white/70">/mo</span>
                </p>
              </div>
              <Timeline r={r} years={years} deferMonths={FIN.deferMonths} />
              <RepayBar amount={amount} r={r} />
              <CrownsCard monthly={r.monthly} crownFee={FIN.crownFee} />
              <TermTotal r={r} years={years} deferMonths={FIN.deferMonths} />
              <a
                href="#visit"
                className={cn("mt-auto inline-flex h-11 w-full items-center justify-center rounded-full bg-brand px-6 text-[length:calc(14px*var(--fd-body-scale))] font-semibold text-white ring-1 ring-white/25 hover:bg-brand-hover", shine(true))}
              >
                Talk to a financing advisor
              </a>
            </div>
          </div>
        </Reveal>
        <p className="mt-3 text-center text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
          Estimate for planning only, not a loan offer. Real rates and terms come from our lending partners.
          <Sample />
        </p>
      </div>
    </section>
  );
}

/** Compact financing (Theme panel > Financing style): heading, one short card, footnote. Section target: 720px at 1440x900. */
export function PaymentCalculatorCompact() {
  return (
    <section className="bg-mist py-14">
      <div className="mx-auto max-w-[1100px] px-6">
        {/* Same heading as SectionHead, with a wider sub-line so it stays on one row (saves ~34px). */}
        <Reveal className="text-center">
          <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold text-brand">Financing</p>
          <HeadingReveal className="mt-2 text-balance text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            What will it cost each month?
          </HeadingReveal>
          <p className="mx-auto mt-3 max-w-[860px] text-[length:calc(19px*var(--fd-body-scale))] leading-relaxed text-ink-2">
            See what monthly payments could look like. Financing guidance only, not a loan offer.
          </p>
        </Reveal>
        <div className="mt-8">
          <CompactCalc />
        </div>
        <p className="mt-3 text-center text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
          Estimate for planning only, not a loan offer. Real rates and terms come from our lending partners.
          <Sample />
        </p>
      </div>
    </section>
  );
}

/** What the page mounts: the Current calculator or Compact, per the Theme panel switch (live). */
export function DesktopFinance() {
  const style = useFinanceStyle();
  return style === "premium" ? <PaymentCalculatorPremium /> : style === "compact" ? <PaymentCalculatorCompact /> : <PaymentCalculator />;
}

/** Premium financing (Theme panel > Financing style): Minimal-pack look, animated result. Section target: 760px at 1440x900. */
export function PaymentCalculatorPremium() {
  return (
    <section className="bg-mist py-14">
      <div className="mx-auto max-w-[1100px] px-6">
        <Reveal className="text-center">
          <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold text-brand">Financing</p>
          <HeadingReveal className="mt-2 text-balance text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            What will it cost each month?
          </HeadingReveal>
          <p className="mx-auto mt-3 max-w-[860px] text-[length:calc(19px*var(--fd-body-scale))] leading-relaxed text-ink-2">
            See what monthly payments could look like. Financing guidance only, not a loan offer.
          </p>
        </Reveal>
        <div className="mt-8">
          <PremiumCalc />
        </div>
        <p className="mt-3 text-center text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
          Estimate for planning only, not a loan offer. Real rates and terms come from our lending partners.
          <Sample />
        </p>
      </div>
    </section>
  );
}
