"use client";

import { usePacks } from "@/components/devtools/tweaks-provider";
import { Sample } from "@/components/site/shared";

const k = (n: number) => `$${Math.round(n / 1000)}k`;

/** Pack cards drawn from the same editable content as the homepage. */
export function StyleguidePacks() {
  const packs = usePacks();
  return (
    <div className="grid gap-x-5 gap-y-5 md:grid-cols-3">
      {packs.map((p, i) => (
        <div
          key={p.id}
          className={`fd-card shadow-card row-span-3 grid grid-rows-subgrid gap-0 rounded-panel bg-surface p-7 ${i === 1 ? "ring-2 ring-brand" : "ring-1 ring-line"}`}
        >
          <div>
            <h3 className="text-[length:calc(24px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.name}</h3>
            <p className="mt-1 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">Best for: {p.bestFor}</p>
          </div>
          <p className="mt-5 flex flex-wrap items-center gap-x-2">
            <span className="whitespace-nowrap text-[length:calc(28px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em]">
              {k(p.min)} – {k(p.max)}
            </span>
            <Sample className="ml-0" />
          </p>
          <div className="mt-auto pt-6">
            <button className="inline-flex h-11 w-full items-center justify-center rounded-full bg-brand text-[length:calc(15px*var(--fd-body-scale))] font-medium text-white hover:bg-brand-hover">
              Add to my plan
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
