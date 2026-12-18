"use client";

import { shine } from "@/components/motion/fx";
import * as React from "react";
import { createPortal } from "react-dom";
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

type Results = ReturnType<typeof calcResults>;

/** Header height on phones (h-14) plus the 12px gap: where the slim price bar sits. */
const BAR_TOP = 56 + 12;
/** The slim bar's bottom edge (it is 80px tall). */
const BAR_BOTTOM = BAR_TOP + 80;

/** The results card's own price: label, big price, one summary line. */
function PriceBlock({ years, r, defer, deferMonths }: { years: number; r: Results; defer: boolean; deferMonths: number }) {
  return (
    <>
      <p className="text-[length:calc(13px*var(--fd-body-scale))] text-white/70">Estimated monthly payment</p>
      <p className="font-semibold tracking-[-0.03em] tabular-nums">
        <span className="text-[length:calc(44px*var(--fd-heading-scale))] leading-none">
          <Tween value={r.monthly} />
        </span>
        <span className="text-[length:calc(17px*var(--fd-body-scale))] text-white/70">/mo</span>
      </p>
      <p className="mt-1 text-[length:calc(13px*var(--fd-body-scale))] text-white/75">
        {years} years{r.deferred ? ` + ${deferMonths} months interest-only` : ""} · {usd(r.total)} total repaid
        {defer && <> · about {usd(r.interestOnly)}/mo for the first {deferMonths} months</>}
      </p>
    </>
  );
}

/**
 * Slim price bar, pinned 12px under the header while the controls are on screen and the card's own price is not. Portalled to <body> so no transformed ancestor can break position: fixed. Shown and hidden by one
 * class toggle (opacity + an 8px slide, 200ms; reduced motion: fade only) on its own layer: nothing is written per
 * scroll frame, so it cannot jitter. aria-hidden: it repeats the price the card already gives.
 */
function SlimPriceBar({ show, monthly, years, total }: { show: boolean; monthly: number; years: number; total: number }) {
  const [root, setRoot] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- document.body only exists in the browser
    setRoot(document.body);
  }, []);
  if (!root) return null;
  return createPortal(
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-x-5 z-30 rounded-panel bg-night px-4 py-3 text-white will-change-transform md:hidden",
        "transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        show ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0 motion-reduce:translate-y-0 [html[data-fd-reduced]_&]:translate-y-0",
      )}
      style={{ top: BAR_TOP }}
      data-fd-price-bar={show ? "shown" : "hidden"}
    >
      <div className="flex items-baseline justify-between gap-3 text-[length:calc(13px*var(--fd-body-scale))]">
        <span className="text-white/70">Estimated monthly</span>
        <span className="whitespace-nowrap text-white/75 tabular-nums">
          {years} yrs · {usd(total)} total
        </span>
      </div>
      <p className="mt-1 font-semibold tracking-[-0.03em] tabular-nums">
        <span className="text-[length:calc(30px*var(--fd-heading-scale))] leading-none">
          <Tween value={monthly} />
        </span>
        <span className="text-[length:calc(15px*var(--fd-body-scale))] text-white/70">/mo</span>
      </p>
    </div>,
    root,
  );
}

/**
 * Financing on phones. The results card carries its own price on top. While the visitor works the controls above
 * it and that price is out of view, a slim price bar sits under the header so the number stays in view while a
 * slider moves. Rate and interest-only are folded away (the defaults suit most visitors).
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
  const sectionTopRef = React.useRef<HTMLDivElement>(null);
  const controlsRef = React.useRef<HTMLDivElement>(null);
  const packsRef = React.useRef<HTMLDivElement>(null);
  const priceRef = React.useRef<HTMLDivElement>(null);
  // The slim bar shows while any part of the controls is on screen and the card's own price is not (below the fold
  // or scrolled past), except while it would sit over the pack buttons (they overlap the bar's band, 68 to 148px)
  // and until this section's top has reached the bar line (so it never covers the previous section's buttons).
  // IntersectionObservers only, no scroll listener: state changes only when a boundary is crossed.
  const [sectionIn, setSectionIn] = React.useState(false);
  const [controlsOn, setControlsOn] = React.useState(false);
  const [priceOn, setPriceOn] = React.useState(true);
  const [packsUnder, setPacksUnder] = React.useState(false);

  React.useEffect(() => {
    const sectionTop = sectionTopRef.current, controls = controlsRef.current, packs = packsRef.current, price = priceRef.current;
    if (!sectionTop || !controls || !packs || !price) return;
    let ios: IntersectionObserver[] = [];
    const setup = () => {
      ios.forEach((io) => io.disconnect());
      const band = `-${BAR_TOP}px 0px -${Math.max(0, window.innerHeight - BAR_BOTTOM)}px 0px`; // the bar's own band
      ios = [
        new IntersectionObserver(([e]) => setControlsOn(e.isIntersecting)),
        new IntersectionObserver(([e]) => setPriceOn(e.isIntersecting), { rootMargin: `-${BAR_TOP}px 0px 0px 0px` }),
        new IntersectionObserver(([e]) => setPacksUnder(e.isIntersecting), { rootMargin: band }),
        new IntersectionObserver(([e]) => setSectionIn(!e.isIntersecting && e.boundingClientRect.top < BAR_TOP), {
          rootMargin: `-${BAR_TOP}px 0px 0px 0px`,
        }),
      ];
      ios[0].observe(controls);
      ios[1].observe(price);
      ios[2].observe(packs);
      ios[3].observe(sectionTop);
    };
    setup();
    window.addEventListener("resize", setup); // the band depends on the viewport height
    return () => {
      window.removeEventListener("resize", setup);
      ios.forEach((io) => io.disconnect());
    };
  }, []);

  return (
    <section className="relative bg-mist px-5 py-14">
      {/* Marks the section's top for the slim bar's observer. */}
      <div ref={sectionTopRef} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px" />
      <PhoneHead eyebrow="Financing" title="What will it cost each month?" sub="See what monthly payments could look like. Financing guidance only, not a loan offer." />
      <SlimPriceBar show={sectionIn && controlsOn && !priceOn && !packsUnder} monthly={r.monthly} years={years} total={r.total} />

      <div className="fd-card shadow-card mt-8 rounded-panel bg-surface" data-fd-hide-pill>
        <div ref={controlsRef} className="space-y-7 p-5">
          <div>
            <p className="text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2">Start from a pack</p>
            <div ref={packsRef} className="mt-2">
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

        <div className="flex flex-col gap-7 rounded-panel bg-night p-5 text-white">
          <div ref={priceRef}>
            <PriceBlock years={years} r={r} defer={defer} deferMonths={FIN.deferMonths} />
          </div>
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
