"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Reveal, Sample } from "@/components/site/shared";
import { PARTNERS } from "@/lib/brand-data";

/** Thin technical label: mono, small caps, wide tracking. */
export function TechLabel({ children, className, dark }: { children: React.ReactNode; className?: string; dark?: boolean }) {
  return (
    <span
      className={cn(
        "font-mono text-[length:calc(11px*var(--fd-body-scale))] font-medium uppercase tracking-[0.14em]",
        dark ? "text-white/75" : "text-ink-2",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Left-aligned section heading with an index line ("02 / After-care") above a hairline. */
export function BrandHead({
  index,
  eyebrow,
  title,
  sub,
  className,
  small,
}: {
  index: string;
  eyebrow: string;
  title: string;
  sub?: React.ReactNode;
  className?: string;
  small?: boolean;
}) {
  return (
    <Reveal className={className}>
      <div className="flex items-center gap-3 border-b border-line pb-3">
        <TechLabel className="text-brand">{index}</TechLabel>
        <TechLabel>{eyebrow}</TechLabel>
      </div>
      <h2
        style={{ lineHeight: 1.1 }}
        className={cn(
          "mt-5 text-balance font-semibold leading-[1.08] tracking-[-0.02em]",
          small
            ? "text-[length:calc(30px*var(--fd-heading-scale))]"
            : "text-[length:calc(32px*var(--fd-heading-scale))] md:text-[length:calc(44px*var(--fd-heading-scale))]",
        )}
      >
        {title}
      </h2>
      {sub && <p className="mt-4 max-w-[520px] text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed text-ink-2">{sub}</p>}
    </Reveal>
  );
}

/** One quiet line of partner names (plain text, no logos). Sample until partners confirm. */
export function PartnerStrip({ className }: { className?: string }) {
  return (
    <p className={cn("text-[length:calc(14px*var(--fd-body-scale))] leading-relaxed text-ink-2", className)}>
      Partners and suppliers: {PARTNERS.join(", ")}.
      <Sample />
    </p>
  );
}
