"use client";

import { shine } from "@/components/motion/fx";
import * as React from "react";
import { AnimatePresence, animate, motion, useAnimationControls, useMotionValue, useTransform } from "motion/react";
import { CircleCheck, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFinance, usePacks } from "@/components/devtools/tweaks-provider";
import { Sample } from "@/components/site/shared";
import { ToothMark, useFx } from "@/components/motion/dental-motion";
import { useCardRise } from "../desktop/packs";
import { useCalcState } from "./home-state";
import { usd } from "./format";
import { RangeField, calcResults } from "./finance-parts";

/*
  Premium financing (Theme panel > Financing style > Premium). Same maths (calcResults), data and defaults as Current and
  Compact; styled like the Minimal Starter Packs, with animated parts on the result side: rolling digits, a repayment
  ring, summary rows that slide, a blur-to-sharp on pack change, and a crown count that rolls.
  All of it is instant when motion is reduced (useFx is false).
*/
const TERMS = [5, 7, 10, 15];
const EASE = [0.22, 1, 0.36, 1] as const;
const ROW = "1.1em";

/* ---- 1. Rolling digits: each digit is a 0-9 strip in an overflow-hidden mask; digits stagger 30ms, right to left. ---- */
function RollDigit({ d, fromRight, fx }: { d: number; fromRight: number; fx: boolean }) {
  const y = `${-d * 10}%`;
  return (
    <span aria-hidden className="relative inline-block overflow-hidden align-top" style={{ height: ROW }}>
      <motion.span
        className="flex flex-col"
        initial={{ y }}
        animate={{ y }}
        transition={fx ? { duration: 0.5, ease: EASE, delay: fromRight * 0.03 } : { duration: 0 }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="block" style={{ height: ROW, lineHeight: ROW }}>
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function RollingNumber({ text, className }: { text: string; className?: string }) {
  const fx = useFx();
  const chars = [...text];
  return (
    <span className={cn("inline-flex tabular-nums", className)} style={{ lineHeight: ROW }}>
      <span className="sr-only">{text}</span>
      {chars.map((c, i) => {
        const fromRight = chars.length - 1 - i;
        return /\d/.test(c) ? <RollDigit key={fromRight} d={Number(c)} fromRight={fromRight} fx={fx} /> : (
          <span key={fromRight} aria-hidden style={{ height: ROW, lineHeight: ROW }}>
            {c}
          </span>
        );
      })}
    </span>
  );
}

/* ---- 2. Repayment ring: equipment vs interest. Both arcs tween (0.6s) to the new split. ---- */
function Ring({ equipment, interest, size, total }: { equipment: number; interest: number; size: number; total: number }) {
  const fx = useFx();
  const share = equipment / Math.max(equipment + interest, 1);
  const stroke = size >= 130 ? 16 : 13;
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const mv = useMotionValue(share);
  React.useEffect(() => {
    if (!fx) {
      mv.set(share);
      return;
    }
    const c = animate(mv, share, { duration: 0.6, ease: EASE });
    return () => c.stop();
  }, [share, fx, mv]);
  const eqDash = useTransform(mv, (p) => `${Math.max(p * C - 1, 0)} ${C}`);
  const inDash = useTransform(mv, (p) => `${Math.max((1 - p) * C - 1, 0)} ${C}`);
  const inOff = useTransform(mv, (p) => -p * C);
  const common = { cx: size / 2, cy: size / 2, r, fill: "none", strokeWidth: stroke } as const;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
        <circle {...common} stroke="color-mix(in oklab, var(--color-ink) 8%, white)" />
        <motion.circle {...common} stroke="var(--color-brand)" style={{ strokeDasharray: eqDash }} />
        <motion.circle {...common} stroke="color-mix(in oklab, var(--color-ink) 42%, white)" style={{ strokeDasharray: inDash, strokeDashoffset: inOff }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <RollingNumber text={usd(total)} className={size >= 130 ? "text-[17px] font-semibold" : "text-[14px] font-semibold"} />
          <p className="text-[11px] leading-tight text-ink-2">total repaid</p>
        </div>
      </div>
    </div>
  );
}

/* ---- 3. A value that slides out up while the new one slides in from below (0.35s). ---- */
function SlideValue({ value, className }: { value: string; className?: string }) {
  const fx = useFx();
  return (
    <span className={cn("grid overflow-hidden justify-items-end", className)}>
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          className="col-start-1 row-start-1 whitespace-nowrap tabular-nums"
          initial={fx ? { y: "100%", opacity: 0 } : false}
          animate={{ y: 0, opacity: 1 }}
          exit={fx ? { y: "-100%", opacity: 0 } : { opacity: 0, transition: { duration: 0 } }}
          transition={{ duration: fx ? 0.35 : 0, ease: EASE }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-[length:calc(13px*var(--fd-body-scale))] max-md:leading-[18px]">
      <span className="text-ink-2">{label}</span>
      <SlideValue value={value} className="font-medium text-ink" />
    </div>
  );
}

export function PremiumCalc({ phone }: { phone?: boolean }) {
  const PACKS = usePacks();
  const FIN = useFinance();
  const fx = useFx();
  const [{ amountPick, yearsPick, ratePick, defer }, patch] = useCalcState();
  const amount = amountPick ?? PACKS[1].min;
  const years = yearsPick ?? FIN.years;
  const rate = ratePick ?? FIN.rate;
  const live = calcResults({ amount, rate, years, defer, deferMonths: FIN.deferMonths, crownFee: FIN.crownFee });
  // The heavy, animated side follows the inputs one render behind, so dragging a slider is never held up by it.
  const r = React.useDeferredValue(live);
  const dAmount = React.useDeferredValue(amount);
  const dYears = React.useDeferredValue(years);
  const dDefer = React.useDeferredValue(defer);
  const uid = React.useId();
  const adjustId = React.useId();
  const [adjust, setAdjust] = React.useState(false);
  const rise = useCardRise(0);
  const blur = useAnimationControls();
  const activeId = PACKS.find((p) => p.min === amount)?.id;
  const ringSize = phone ? 112 : 140;

  const pickPack = (min: number) => {
    patch({ amountPick: min });
    // 4. Pack change: the result side goes from blur(6px) + faded to sharp.
    if (fx) void blur.start({ opacity: [0.35, 1], filter: ["blur(6px)", "blur(0px)"], transition: { duration: 0.35, ease: EASE } });
  };

  const inputs = (
    <div className={cn("flex flex-col", phone ? "gap-3 p-5" : "gap-6 p-10")}>
      <div>
        <p className={cn("text-[length:calc(14px*var(--fd-body-scale))] text-ink-2", phone ? "mb-2" : "mb-3")}>Start from a pack</p>
        <div className="grid grid-cols-3 gap-2">
          {PACKS.map((p) => {
            const on = activeId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                onClick={() => pickPack(p.min)}
                className={cn(
                  "relative flex min-h-16 flex-col items-start justify-center whitespace-nowrap rounded-2xl py-2 text-left transition-shadow", phone ? "px-2.5" : "px-3",
                  on ? "ring-[1.5px] ring-brand" : "ring-1 ring-line hover:ring-ink/30",
                )}
              >
                <CircleCheck aria-hidden className={cn("absolute right-2 top-2 size-4 text-brand transition-opacity", on ? "opacity-100" : "opacity-0")} strokeWidth={1.5} />
                <span className="text-[length:calc(14px*var(--fd-body-scale))] font-semibold leading-tight">{p.name.replace(" Starter Pack", "")}</span>
                <span className="mt-0.5 text-[length:calc(13px*var(--fd-body-scale))] tabular-nums text-ink-2">
                  ${Math.round(p.min / 1000)}–{Math.round(p.max / 1000)}k
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="fd-prem">
        <RangeField id={`${uid}-amount`} label="Amount to finance" value={amount} display={usd(amount)} min={25000} max={600000} step={5000} onChange={(v) => patch({ amountPick: v })} ends={["$25k", "$600k"]} />
      </div>

      <div role="radiogroup" aria-label="Loan term" className="grid grid-cols-4 gap-2">
        {TERMS.map((t) => (
          <button
            key={t}
            role="radio"
            aria-checked={years === t}
            onClick={() => patch({ yearsPick: t })}
            className={cn(
              "min-h-11 rounded-full text-[length:calc(14px*var(--fd-body-scale))] font-medium transition-shadow",
              years === t ? "text-brand ring-[1.5px] ring-brand" : "text-ink-2 ring-1 ring-line hover:text-ink",
            )}
          >
            {t} yrs
          </button>
        ))}
      </div>

      {/* Rate & interest-only: a row in the pack-card style, current settings on the right, chevron that turns. */}
      <div className={cn("rounded-2xl transition-shadow", adjust ? "ring-[1.5px] ring-brand" : "ring-1 ring-line hover:ring-ink/30")}>
        <button
          type="button"
          aria-expanded={adjust}
          aria-controls={adjustId}
          onClick={() => setAdjust((o) => !o)}
          className={cn("flex min-h-12 w-full items-center gap-3 text-left", phone ? "px-3" : "px-4")}
        >
          {/* Phone: shorter words so label and settings stay on one line at 375. */}
          <span className="whitespace-nowrap text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink">{phone ? "Rate" : "Rate & interest-only"}</span>
          <span className="ml-auto truncate text-[length:calc(13px*var(--fd-body-scale))] tabular-nums text-ink-2">
            {rate.toFixed(2)}%{defer ? (phone ? " · interest-only" : ` · ${FIN.deferMonths} mo interest-only`) : ""}
          </span>
          <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full ring-1 ring-line transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]", adjust && "rotate-180")}>
            <ChevronDown className="size-4 text-brand" strokeWidth={1.75} />
          </span>
        </button>
        <AnimatePresence initial={false}>
          {adjust && (
            <motion.div
              id={adjustId}
              initial={fx ? { height: 0, opacity: 0 } : false}
              animate={{ height: "auto", opacity: 1 }}
              exit={fx ? { height: 0, opacity: 0 } : undefined}
              transition={{ duration: 0.3, ease: EASE }}
              className="overflow-hidden"
            >
              <div className={cn("space-y-3 border-t border-line pb-3 pt-3 fd-prem", phone ? "px-3" : "px-4")}>
                <RangeField id={`${uid}-rate`} label="Interest rate" value={rate} display={`${rate.toFixed(2)}%`} min={4} max={12} step={0.25} onChange={(v) => patch({ ratePick: v })} ends={["4%", "12%"]} />
                {/* Compact switch row (no tinted box), so opening adds little height. */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={defer}
                  onClick={() => patch({ defer: !defer })}
                  className="flex min-h-11 w-full items-center justify-between gap-4 text-left text-[length:calc(14px*var(--fd-body-scale))] text-ink"
                >
                  <span>Interest-only for the first {FIN.deferMonths} months</span>
                  <span aria-hidden className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", defer ? "bg-brand" : "bg-ink/25")}>
                    <span className={cn("absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-200", defer && "translate-x-4")} />
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  const result = (
    <div className={cn("flex flex-col bg-[color-mix(in_oklab,var(--color-brand)_6%,white)]", phone ? "p-5" : "p-10")}>
      <motion.div animate={blur} className={cn("flex flex-1 flex-col justify-center", phone ? "gap-3" : "gap-5")}>
        <div>
          <p className="text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Estimated monthly payment</p>
          <p className="mt-1 flex items-baseline gap-1 font-semibold tracking-[-0.03em] md:mt-2">
            <RollingNumber text={usd(r.monthly)} className={phone ? "text-[length:calc(36px*var(--fd-heading-scale))]" : "text-[length:calc(40px*var(--fd-heading-scale))]"} />
            <span className="text-[length:calc(16px*var(--fd-body-scale))] font-normal tracking-normal text-ink-2">/mo</span>
          </p>
        </div>

        <div className="flex items-center gap-5">
          <Ring equipment={dAmount} interest={r.interest} size={ringSize} total={r.total} />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="space-y-1">
              <Row label="Equipment" value={usd(dAmount)} />
              <Row label="Interest" value={usd(r.interest)} />
            </div>
            <div className="space-y-1 border-t border-line pt-2">
              <Row label="Term" value={`${dYears} yrs`} />
              <Row label="Total repaid" value={usd(r.total)} />
              <AnimatePresence initial={false}>
                {dDefer && (
                  <motion.div
                    key="first"
                    initial={fx ? { height: 0, opacity: 0 } : false}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={fx ? { height: 0, opacity: 0 } : { opacity: 0, transition: { duration: 0 } }}
                    transition={{ duration: fx ? 0.3 : 0, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <Row label={`First ${FIN.deferMonths} months`} value={`${usd(r.interestOnly)}/mo`} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <p className="flex items-center gap-2 text-[length:calc(13px*var(--fd-body-scale))] leading-snug text-ink-2">
          <ToothMark className="size-4 shrink-0 text-brand" />
          <span>
            About <RollingNumber text={(r.monthly / FIN.crownFee).toFixed(1)} className="font-medium text-ink" /> crowns a month at a {usd(FIN.crownFee)} average fee
            <Sample />
          </span>
        </p>

        <a
          href="#visit"
          className={cn("mt-auto inline-flex h-12 max-md:h-11 w-full items-center justify-center rounded-full bg-brand px-6 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-white hover:bg-brand-hover", shine())}
        >
          Talk to a financing advisor
        </a>
      </motion.div>
    </div>
  );

  return (
    <motion.div {...rise} className={cn("grid overflow-hidden rounded-[24px] bg-surface ring-1 ring-line", !phone && "md:grid-cols-[1.05fr_1fr]")}>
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
