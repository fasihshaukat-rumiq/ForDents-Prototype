"use client";

import { FX_GRADIENTS } from "@/components/motion/fx";

import { IconBadge } from "@/components/site/icons";
import { PHASE_ICONS } from "@/lib/phase-icons";
import { cn } from "@/lib/utils";
import { SERVICES } from "@/lib/data";
import { AddToPlanButton } from "@/components/plan/plan-controls";
import { HighlightVisual } from "@/components/variants/highlight-visuals";
import { PhoneHead, useSnap } from "./ui";

/**
 * "Get the highlights" on phones: the seven phases as a snap row with the next card peeking, "2 / 7" as the
 * position marker (seven dots are too many) and no autoplay, so reading is never interrupted.
 */
export function PhoneServices() {
  const n = SERVICES.length;
  const { ref, index, onScroll, go } = useSnap(n);
  return (
    <section className="bg-mist py-14">
      <div className="px-5">
        <PhoneHead title="Get the highlights." sub="Seven phases, one team. Swipe through them." />
      </div>
      <div
        ref={ref}
        data-fd-reveal
        onScroll={onScroll}
        role="group"
        aria-roledescription="carousel"
        aria-label="Services by phase"
        data-lenis-prevent-horizontal className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-3 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SERVICES.map((s, i) => (
          <article
            key={s.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${s.phase}`}
            className="relative flex w-[86vw] shrink-0 snap-center flex-col overflow-hidden rounded-panel bg-night text-white"
          >
            {FX_GRADIENTS && (
            <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(60% 70% at 78% 100%, var(--fd-night-wash, color-mix(in oklab, var(--fd-brand) 55%, transparent)), transparent 70%), radial-gradient(35% 45% at 95% 0%, color-mix(in oklab, var(--fd-glow) 14%, transparent), transparent 70%)",
                }}
              />
            )}
            <div className="relative flex flex-1 flex-col p-5">
              <p className="flex items-center gap-3 text-[length:calc(12px*var(--fd-body-scale))] font-semibold uppercase tracking-[0.14em] text-glow">
                <IconBadge icon={PHASE_ICONS[s.group]} size="sm" tone="dark" />
                Phase {s.n} · {s.group}
              </p>
              <p className="mt-3 line-clamp-2 text-[length:calc(19px*var(--fd-body-scale))] font-semibold leading-snug">{s.headline}.</p>
              <p className="mt-2 line-clamp-2 text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-white/65">{s.desc}</p>
              <p className="mt-3 text-[length:calc(13px*var(--fd-body-scale))] text-white/60">{s.note}</p>
              <div className="mt-auto pt-4">
                <AddToPlanButton id={s.id} tone="appleDark" pill label="Add to plan" shortLabel="In your plan" className="h-12" />
              </div>
            </div>
            {/* illustration sits fully inside the card (no clipped text) */}
            {/* Mock-up hidden on phones (cards stay short); desktop keeps its own visual. Kept for later. */}
            <div className="relative mx-4 mb-5 hidden h-[410px] shrink-0 overflow-hidden">
              {/* shown at 85% so the tallest mock-up (financing) fits whole */}
              <div className="h-[482px] w-[117.65%] origin-top-left scale-[0.85]">
                <HighlightVisual id={s.id} />
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="flex items-center justify-center gap-1 pt-1">
        <button onClick={() => go(Math.max(0, index - 1))} disabled={index === 0} aria-label="Previous phase" className="grid size-11 place-items-center text-xl disabled:opacity-30">
          ‹
        </button>
        <p aria-live="polite" className={cn("min-w-14 text-center text-[length:calc(15px*var(--fd-body-scale))] font-medium tabular-nums text-ink-2")}>
          <span className="text-ink">{index + 1}</span> / {n}
        </p>
        <button onClick={() => go(Math.min(n - 1, index + 1))} disabled={index === n - 1} aria-label="Next phase" className="grid size-11 place-items-center text-xl disabled:opacity-30">
          ›
        </button>
      </div>
    </section>
  );
}
