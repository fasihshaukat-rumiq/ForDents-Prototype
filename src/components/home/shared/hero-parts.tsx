"use client";

import * as React from "react";
import { Camera, Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { monthlyPayment } from "@/lib/data";
import { STAGES } from "@/lib/data";
import { useFinance, useLayout, usePacks } from "@/components/devtools/tweaks-provider";
import { Sample } from "@/components/site/shared";
import { IS_SINGLE } from "@/lib/site-mode";
import { RollingNumber } from "@/components/motion/dental-motion";
import { useCalcState, useJourneyState } from "./home-state";
import { k, usd } from "./format";

/* Shared pieces of the four /home hero options (desktop and phone). Every number comes from usePacks()/useFinance(). */

export type HeroOption = "a" | "b" | "c" | "d";

// ?hero=a|b|c|d previews one option for this visit only (nothing is saved). null on the server and during hydration.
function subscribeUrl(cb: () => void) {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
}
function readOverride(): HeroOption | null {
  const v = new URLSearchParams(window.location.search).get("hero");
  return v === "a" || v === "b" || v === "c" || v === "d" ? v : null;
}

/** The hero shown on /home: ?hero= first, then the Dev Tools setting, then option A. */
export function useHeroOption(): HeroOption {
  const override = React.useSyncExternalStore(subscribeUrl, readOverride, () => null);
  const setting = useLayout().heroOption;
  return (IS_SINGLE ? null : override) ?? setting ?? "a"; // ?hero= is ignored in single-site mode
}

/** "From" price = lowest pack minimum. Monthly = that amount at the finance sample's rate and years, rounded to $10. */
export function useHeroPrice() {
  const packs = usePacks();
  const fin = useFinance();
  const min = Math.min(...packs.map((p) => p.min));
  const monthly = Math.round(monthlyPayment(min, fin.rate, fin.years) / 10) * 10;
  return { min, from: k(min), monthly: usd(monthly), digital: k(packs[1]?.min ?? min) };
}

export const H1_TEXT = "Open your practice with a dentist-led team";
export const SUB_TEXT = "Lease, design, equipment, financing, software, marketing and after‑care, from first dream to first patient.";

export function PriceLine({ children, className, dark }: { children?: React.ReactNode; className?: string; dark?: boolean }) {
  const p = useHeroPrice();
  return (
    <p className={cn("font-semibold tabular-nums text-ink", dark && "text-white", className)}>
      {children ?? (
        <>
          Starter Packs from {p.from} <span aria-hidden className={cn("mx-1", dark ? "text-white/70" : "text-ink-3")}>·</span> about {p.monthly}/mo
        </>
      )}
      <Sample dark={dark} />
    </p>
  );
}

/** Three trust checks. On phones the labels are short enough to share one row. */
export function ProofStrip({
  className,
  center,
  dark,
  short,
  tickClass,
  sampleAtEnd,
}: {
  className?: string;
  center?: boolean;
  dark?: boolean;
  /** Short labels at every width, one row that never wraps (the calm video hero). */
  short?: boolean;
  /** Colour class for the ticks, e.g. "text-glow" on a dark photo. */
  tickClass?: string;
  /** One Sample tag at the end of the row instead of inside the item it belongs to. */
  sampleAtEnd?: boolean;
}) {
  const items: { full: string; short: string; sample?: boolean }[] = [
    { full: "Founded by a practicing dentist", short: "Dentist-founded" },
    { full: "US technicians, next-day service", short: "Next-day service", sample: true },
    { full: "Orlando showroom · FL, GA, NC & SC", short: "Orlando showroom" },
  ];
  return (
    <ul
      aria-label="Why For Dents"
      className={cn(
        "flex flex-wrap gap-x-6 gap-y-2 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2 max-md:justify-center max-md:flex-nowrap max-md:gap-x-2 max-md:text-[length:calc(11px*var(--fd-body-scale))]",
        center && "justify-center",
        short && "flex-nowrap items-center gap-x-6 md:flex-nowrap",
        dark && "text-white/80",
        className,
      )}
    >
      {items.map((it) => (
        <li key={it.full} className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <Check aria-hidden className={cn("size-4 shrink-0 max-md:hidden", tickClass ?? "text-brand", short && "stroke-[3]")} />
          {short ? (
            <span>{it.short}</span>
          ) : (
            <>
              <span className="max-md:hidden">{it.full}</span>
              <span className="md:hidden">{it.short}</span>
            </>
          )}
          {it.sample && !sampleAtEnd && <Sample dark={dark} className="max-md:ml-0.5 max-md:px-1 max-md:text-[8px]" />}
        </li>
      ))}
      {sampleAtEnd && (
        <li className="inline-flex items-center">
          <Sample dark={dark} className="ml-0" />
        </li>
      )}
    </ul>
  );
}

/** Link-styled secondary action: a quiet text link with a chevron. */
export function SecondaryLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} className={cn("group inline-flex min-h-11 items-center gap-0.5 text-[length:calc(17px*var(--fd-body-scale))] text-brand", className)}>
      {children}
      <ChevronRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
    </a>
  );
}

export function PrimaryButton({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex h-12 items-center justify-center rounded-full bg-brand px-7 text-[length:calc(17px*var(--fd-body-scale))] font-medium text-white hover:bg-brand-hover md:h-11 md:px-6",
        className,
      )}
    >
      {children}
    </a>
  );
}

/* ---------- Option B: three optional chips, kept in step with the journey section ---------- */

export const PATHS = [
  { id: "opening", stage: "opening", label: "Opening", line: null, cta: "See Starter Packs & prices", href: "#packs" },
  { id: "buying", stage: "acquiring", label: "Buying", line: "Equipment audit and upgrade plan", cta: "Book a practice review", href: "#visit" },
  { id: "expanding", stage: "expanding", label: "Expanding", line: "digital", cta: "Compare Starter Packs", href: "#packs" },
] as const;

/** The current path comes from the journey's stage, so the chips and the journey always agree. Never a gate. */
export function useHeroPath() {
  const { stageId, setStageId, setTouring } = useJourneyState();
  const current = PATHS.find((p) => p.stage === (stageId ?? STAGES[0].id)) ?? null;
  const choose = (id: (typeof PATHS)[number]["id"]) => {
    const next = PATHS.find((p) => p.id === id)!;
    setTouring(false); // a visitor's choice stops the journey's auto-tour, as a tap on its tabs does
    setStageId(next.stage);
  };
  return { current, choose, active: current ?? PATHS[0] };
}

export function PathChips({ className }: { className?: string }) {
  const { current, choose } = useHeroPath();
  return (
    <div role="group" aria-label="Where are you? (optional)" className={cn("inline-flex gap-1 rounded-full bg-mist p-1", className)}>
      {PATHS.map((p) => {
        const on = current?.id === p.id;
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            onClick={() => choose(p.id)}
            className={cn(
              "min-h-11 rounded-full px-4 text-[length:calc(15px*var(--fd-body-scale))] font-medium transition-colors md:min-h-10",
              on ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink",
            )}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
}

/** Price line + primary button for option B, following the chip. */
export function usePathCopy() {
  const price = useHeroPrice();
  const { active } = useHeroPath();
  const line =
    active.id === "opening" ? <>Starter Packs from {price.from}</> : active.id === "buying" ? <>{active.line}</> : <>Digital Starter Pack from {price.digital}</>;
  return { line, cta: active.cta, href: active.href, sample: active.id !== "buying" };
}

/* ---------- Option C: founder photo placeholder + quote ---------- */

export function FounderPhoto({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div
      role="img"
      aria-label="Founder photo placeholder: photo shoot needed"
      className={cn(
        "relative grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-[28px] bg-[color-mix(in_oklab,var(--fd-brand)_14%,var(--fd-surface))] text-brand ring-1 ring-brand/15",
        className,
      )}
    >
      <div className="flex flex-col items-center gap-1.5 px-6 text-center max-md:-mt-6 md:gap-3">
        <Camera aria-hidden className="size-7 md:size-10" />
        <p className="text-[length:calc(15px*var(--fd-body-scale))] font-medium">Founder photo · shoot needed</p>
      </div>
      {children}
    </div>
  );
}

export function QuoteCard({ className }: { className?: string }) {
  return (
    <figure className={cn("rounded-[22px] bg-surface p-5 shadow-card ring-1 ring-line", className)}>
      <blockquote className="text-[length:calc(17px*var(--fd-body-scale))] leading-snug text-ink">
        “I opened my own practice and saw how hard it is. For Dents is what I wish I’d had.”
        <Sample />
      </blockquote>
      <figcaption className="mt-3 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Dr. Sheryar Khan, co-founder</figcaption>
    </figure>
  );
}

/* ---------- Option D: estimator card, sharing state with the payment calculator ---------- */

const CARD_TERMS = [7, 10];

export function EstimatorCard({ className }: { className?: string }) {
  const packs = usePacks();
  const fin = useFinance();
  const [{ amountPick, yearsPick, ratePick }, patch] = useCalcState();
  const amount = amountPick ?? packs[1].min;
  const years = yearsPick ?? fin.years;
  const rate = ratePick ?? fin.rate;
  const monthly = Math.round(monthlyPayment(amount, rate, years));
  const activePack = packs.find((p) => p.min === amount);
  const seg = "min-h-11 flex-1 rounded-full px-3 text-[length:calc(14px*var(--fd-body-scale))] font-medium transition-colors md:min-h-10";
  return (
    <div className={cn("rounded-[28px] bg-surface p-4 text-left shadow-card ring-1 ring-line md:p-7", className)}>
      <p className="text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2 max-md:sr-only">Start from a pack</p>
      <div role="radiogroup" aria-label="Starter Pack" className="mt-2 flex max-md:mt-0 gap-1 rounded-full bg-mist p-1">
        {packs.map((p) => {
          const on = activePack?.id === p.id;
          return (
            <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => patch({ amountPick: p.min })} className={cn(seg, on ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink")}>
              {p.name.replace(" Starter Pack", "")}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-[length:calc(14px*var(--fd-body-scale))] font-medium text-ink-2 max-md:sr-only">Term</p>
      <div role="radiogroup" aria-label="Loan term" className="mt-2 flex max-md:mt-2 gap-1 rounded-full bg-mist p-1 md:max-w-[220px]">
        {CARD_TERMS.map((t) => (
          <button key={t} type="button" role="radio" aria-checked={years === t} onClick={() => patch({ yearsPick: t })} className={cn(seg, years === t ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink")}>
            {t} yrs
          </button>
        ))}
      </div>
      <p className="mt-3 flex items-baseline gap-1 font-semibold tracking-[-0.03em] tabular-nums md:mt-5" aria-live="polite">
        <span className="text-[length:calc(40px*var(--fd-heading-scale))] leading-none md:text-[length:calc(48px*var(--fd-heading-scale))]">
          <span aria-hidden>
            $<RollingNumber value={monthly} format={(n) => n.toLocaleString("en-US")} />
          </span>
          <span className="sr-only">{usd(monthly)}</span>
        </span>
        <span className="text-[length:calc(17px*var(--fd-body-scale))] text-ink-2">/mo</span>
        <Sample />
      </p>
      <p className="mt-2 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Financing guidance only, not a loan offer.</p>
      <div className="mt-3 flex flex-col items-stretch gap-0.5 md:mt-5 md:flex-row md:items-center md:gap-x-6">
        <PrimaryButton href="#finance">See full calculator</PrimaryButton>
        <SecondaryLink href="#visit" className="justify-center">Book a planning call</SecondaryLink>
      </div>
    </div>
  );
}
