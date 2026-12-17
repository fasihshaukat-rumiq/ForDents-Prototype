"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { HeadingReveal } from "@/components/motion/heading-reveal";
import { Reveal } from "@/components/site/shared";

export function SectionHead({ eyebrow, title, sub, center = true, subClass }: { eyebrow?: string; title: string; sub?: React.ReactNode; center?: boolean; subClass?: string }) {
  return (
    <Reveal className={center ? "text-center" : ""}>
      {eyebrow && <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold text-brand">{eyebrow}</p>}
      <HeadingReveal className="mt-2 text-balance text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
        {title}
      </HeadingReveal>
      {sub && (
        <p className={cn("mt-4 max-w-[680px] text-[length:calc(19px*var(--fd-body-scale))] leading-relaxed text-ink-2 md:text-[length:calc(21px*var(--fd-body-scale))]", center && "mx-auto", subClass)}>
          {sub}
        </p>
      )}
    </Reveal>
  );
}
