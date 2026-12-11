"use client";

import * as React from "react";
import { motion, useInView } from "motion/react";
import { Armchair, Check, Lightbulb, ScanLine, Wind, Wrench, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { DUR, DIST, EASE, SPRING } from "@/lib/motion";
import { Reveal, Sample } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import { BRAND_FLAGS, CHIPS, OPERATORY_PARTS, money, operatoryTotals, pct } from "@/lib/brand-data";
import { TechLabel } from "./parts";

const { showMargins } = BRAND_FLAGS;
const PARTS = OPERATORY_PARTS;
const ICONS: Record<number, LucideIcon> = { 5: ScanLine, 1: Armchair, 3: Wrench, 4: Wind, 2: Lightbulb };
/** On the little bars under each name, a 20% margin fills the whole track. */
const BAR_FULL = 0.2;

/** Which part the donut shows: null = the whole operatory. Mouse leave and blur reset it; a second tap on the same row (touch) resets it too. */
function useFocusPart() {
  const [active, setActive] = React.useState<number | null>(null);
  const pointer = React.useRef("mouse");
  const bind = {
    onPointerDownCapture: (e: React.PointerEvent) => void (pointer.current = e.pointerType),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && setActive(null),
    onBlurCapture: (e: React.FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive(null);
    },
  };
  const pick = (i: number | null) => setActive(i);
  const click = (i: number) => setActive((a) => (a === i && pointer.current !== "mouse" ? null : i));
  return { active, pick, click, bind };
}

/** Grey ring = manufacturers, teal arc = our share. The arc draws in when the panel scrolls into view and animates to whatever part is active. */
function Donut({ active, className }: { active: number | null; className?: string }) {
  const fx = useFx();
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const t = operatoryTotals();
  const part = active === null ? null : PARTS[active];
  const share = part ? part.margin / part.price : t.share;
  const shown = fx && !inView ? 0 : share;
  return (
    <div ref={ref} className={cn("relative mx-auto size-[200px] md:size-[240px]", className)}>
      <svg viewBox="0 0 240 240" aria-hidden className="size-full -rotate-90">
        <circle cx={120} cy={120} r={100} fill="none" strokeWidth={28} className="stroke-ink/20" />
        <motion.circle
          cx={120}
          cy={120}
          r={100}
          fill="none"
          strokeWidth={28}
          className="stroke-brand"
          initial={fx ? { pathLength: 0 } : false}
          animate={{ pathLength: shown }}
          transition={{ duration: DUR.draw, ease: EASE.inOut }}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center" aria-live="polite">
        <TechLabel className="block max-w-[120px] text-balance leading-tight md:max-w-[150px]">{part ? part.name : "All five parts"}</TechLabel>
        <span className="mt-1 block text-[length:calc(36px*var(--fd-heading-scale))] font-semibold leading-none tracking-[-0.02em] tabular-nums md:text-[length:calc(40px*var(--fd-heading-scale))]">
          {money(part ? part.margin : t.margin)}
        </span>
        <span className="mt-1.5 block text-[length:calc(13px*var(--fd-body-scale))] text-ink-2 tabular-nums">we keep · {(share * 100).toFixed(1)}%</span>
      </div>
    </div>
  );
}

/** Donut plus a two-item key, in a soft panel. The key follows the donut (all parts, or the active part). */
function Panel({ active }: { active: number | null }) {
  const t = operatoryTotals();
  const part = active === null ? null : PARTS[active];
  const mfr = part ? part.price - part.margin : t.supplier;
  const ours = part ? part.margin : t.margin;
  return (
    <div className="flex h-full flex-col justify-center rounded-card bg-mist p-6 md:p-7">
      <Donut active={active} />
      <ul className="mt-6 grid gap-2 text-[length:calc(15px*var(--fd-body-scale))]">
        <li className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2.5 text-ink-2">
            <span aria-hidden className="size-3 rounded-full bg-ink/20" /> Manufacturers
          </span>
          <span className="font-medium tabular-nums">{money(mfr)}</span>
        </li>
        <li className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2.5 text-ink-2">
            <span aria-hidden className="size-3 rounded-full bg-brand" /> For Dents
          </span>
          <span className="font-medium tabular-nums">
            {money(ours)}
            <Sample />
          </span>
        </li>
      </ul>
    </div>
  );
}

/** Five rows, all the same height, everything visible without hovering. Hover, focus or tap points the donut at that part. */
function Rows({ active, pick, click }: { active: number | null; pick: (i: number | null) => void; click: (i: number) => void }) {
  const fx = useFx();
  const ref = React.useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  return (
    <ul ref={ref} className="grid auto-rows-fr gap-3">
      {PARTS.map((p, i) => {
        const Icon = ICONS[p.n];
        const on = i === active;
        const share = p.margin / p.price;
        return (
          <motion.li
            key={p.n}
            initial={fx ? { opacity: 0, y: DIST.ui } : false}
            animate={fx && !inView ? { opacity: 0, y: DIST.ui } : { opacity: 1, y: 0 }}
            transition={{ duration: DUR.item, ease: EASE.out, delay: i * 0.05 }}
          >
            <button
              type="button"
              aria-pressed={showMargins ? on : undefined}
              onClick={() => showMargins && click(i)}
              onPointerEnter={(e) => showMargins && e.pointerType === "mouse" && pick(i)}
              onFocus={(e) => showMargins && e.currentTarget.matches(":focus-visible") && pick(i)}
              className={cn(
                "grid h-full min-h-[64px] w-full items-center gap-x-4 rounded-xl border bg-surface px-4 py-3.5 text-left transition-colors",
                showMargins ? "grid-cols-[24px_1fr_9.5rem] md:grid-cols-[24px_1fr_10.5rem]" : "grid-cols-[24px_1fr_auto] cursor-default",
                on ? "border-brand" : "border-line",
              )}
            >
              <Icon aria-hidden className="size-6 text-brand" strokeWidth={1.75} />
              <span className="min-w-0">
                <span className="block text-[length:calc(16px*var(--fd-body-scale))] font-medium leading-snug">{p.name}</span>
                {showMargins && (
                  <span aria-hidden className="mt-2 block h-1 w-full overflow-hidden rounded-full bg-ink/10">
                    <motion.span
                      className="block h-full origin-left rounded-full bg-brand"
                      style={{ width: `${Math.min(share / BAR_FULL, 1) * 100}%` }}
                      initial={fx ? { scaleX: 0 } : false}
                      animate={{ scaleX: fx && !inView ? 0 : 1 }}
                      transition={{ ...SPRING.calm, delay: 0.15 + i * 0.05 }}
                    />
                  </span>
                )}
              </span>
              <span className="text-right">
                <span className="block text-[length:calc(16px*var(--fd-body-scale))] font-medium tabular-nums">{money(p.price)}</span>
                {showMargins && (
                  <span className="mt-0.5 block whitespace-nowrap text-[length:calc(13px*var(--fd-body-scale))] tabular-nums text-brand">
                    we keep {money(p.margin)} · {pct(p.margin, p.price)}
                  </span>
                )}
              </span>
            </button>
          </motion.li>
        );
      })}
    </ul>
  );
}

function Headline({ small }: { small?: boolean }) {
  const t = operatoryTotals();
  return (
    <Reveal>
      <div className="flex items-center gap-3 border-b border-line pb-3">
        <TechLabel className="text-brand">01</TechLabel>
        <TechLabel>How we are paid</TechLabel>
      </div>
      <h2
        style={{ lineHeight: 1.08 }}
        className={cn(
          "mt-6 max-w-[18ch] text-balance font-semibold tracking-[-0.02em] md:max-w-[22ch] lg:max-w-none lg:whitespace-nowrap",
          small ? "text-[length:calc(32px*var(--fd-heading-scale))]" : "text-[length:calc(36px*var(--fd-heading-scale))] md:text-[length:calc(54px*var(--fd-heading-scale))] lg:text-[length:calc(44px*var(--fd-heading-scale))] xl:text-[length:calc(48px*var(--fd-heading-scale))]",
        )}
      >
        {showMargins ? (
          <>
            Of a {money(t.price)} operatory, we keep <span className="text-brand">{money(t.margin)}</span>.
          </>
        ) : (
          <>A {money(t.price)} operatory, priced part by part.</>
        )}
      </h2>
      <p className="mt-4 text-[length:calc(18px*var(--fd-body-scale))] leading-relaxed text-ink-2">
        {showMargins ? "The rest goes to the manufacturers. Every quote shows this split." : "Every part has its price on the page, and every quote shows it."}
        <Sample />
      </p>
    </Reveal>
  );
}

/** Three promises as one ruled strip spanning the full content width, so its edges match the panel and list above. */
function Promises() {
  const items = CHIPS.filter((c) => showMargins || !/^Margin/.test(c)).map((c) => c.replace("evaluation: $0", "evaluation $0"));
  return (
    <ul className={cn("grid overflow-hidden rounded-xl border border-line bg-surface md:divide-x md:divide-line", items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2", "divide-y divide-line md:divide-y-0")}>
      {items.map((c) => (
        <li key={c} className="flex items-center gap-3 px-5 py-4 text-[length:calc(15px*var(--fd-body-scale))] text-ink md:px-6">
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-tint text-brand">
            <Check className="size-4" strokeWidth={2.25} />
          </span>
          {c}
        </li>
      ))}
    </ul>
  );
}

export function BrandHowWePaidDesktop() {
  const f = useFocusPart();
  return (
    <section className="py-section">
      <div className="mx-auto max-w-[1100px] px-6">
        <Headline />
        <div {...f.bind} className={cn("mt-12 grid items-stretch gap-x-12 gap-y-8", showMargins ? "lg:grid-cols-[2fr_3fr]" : "max-w-[720px]")}>
          {showMargins && (
            <Reveal className="h-full">
              <Panel active={f.active} />
            </Reveal>
          )}
          <Rows active={f.active} pick={f.pick} click={f.click} />
        </div>
        <Reveal className="mt-12">
          <Promises />
        </Reveal>
      </div>
    </section>
  );
}

export function BrandHowWePaidMobile() {
  const f = useFocusPart();
  return (
    <section className="px-5 py-14">
      <Headline small />
      <div {...f.bind} className="mt-8 grid gap-6">
        {showMargins && <Panel active={f.active} />}
        <Rows active={f.active} pick={f.pick} click={f.click} />
      </div>
      <div className="mt-8">
        <Promises />
      </div>
    </section>
  );
}
