"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { useFxReduced } from "@/components/motion/fx";
import { cn } from "@/lib/utils";
import { IconBadge } from "@/components/site/icons";
import { Sample } from "@/components/site/shared";
import { AutoHeight, SectionTop, useStages, type JStage } from "./shared";

/*
  Simpler Journey variants (after V5 was judged too busy), compared on localhost from the "Journey options" panel:
    ?journey=6  S1 "Just the cards":       the four V4 cards are plain links to each stage's section.
    ?journey=7  S2 "Cards + one answer":   tapping a card highlights it and opens one small answer (sentence, meta line, one button).
    ?journey=8  S3 "S2 + step names":      the same answer plus the step names as one quiet line.
  Cards keep the V4 look (icon badge, name, one line, arrow; 2×2 from sm, stacked below). Nothing is open at first and no
  choice is restored. The answer sits under the grid from sm, and directly under the tapped card when the cards are stacked.
*/
export type SimpleMode = "links" | "answer" | "steps";

const CTA: Record<string, string> = {
  opening: "Plan my opening",
  acquiring: "Plan my purchase",
  expanding: "Plan my expansion",
  service: "Request service",
};
/** The answer's one sentence (draft). Not the card's own line, which sits right above it on phones. */
const ANSWER: Record<string, string> = {
  opening: "One team takes you from the lease to your first patient.",
  acquiring: "We check the lease and the equipment before you buy, then plan the upgrades.",
  expanding: "We plan the new rooms or site, then equip and fund them.",
  service: "Call us and a technician joins you on video, then on site if needed.",
};
/** Short step names for S3 (plan item id → name). */
const SHORT: Record<string, string> = {
  lease: "Lease",
  design: "Design",
  equipment: "Equipment",
  finance: "Financing",
  software: "Software",
  marketing: "Marketing",
  warranty: "After-care",
};

const CARD = "group flex min-h-[112px] w-full items-center gap-5 rounded-card border p-5 text-left transition-colors duration-300 hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function CardBody({ s }: { s: JStage }) {
  return (
    <>
      <IconBadge icon={s.Icon} size="lg" />
      <span className="min-w-0 flex-1">
        <span className="block text-[length:calc(19px*var(--fd-body-scale))] font-semibold leading-snug">{s.name}</span>
        <span className="mt-0.5 block text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-ink-2">{s.line}</span>
      </span>
      <ArrowRight aria-hidden className="size-5 shrink-0 text-ink-2 transition-transform duration-300 group-hover:translate-x-0.5" />
    </>
  );
}

/** AutoHeight (300 ms fade + height), or an instant show / hide when the visitor prefers reduced motion. */
function Reveal({ k, open, children }: { k: string; open: boolean; children: React.ReactNode }) {
  const reduced = useFxReduced();
  if (reduced) return open ? <div key={k}>{children}</div> : null;
  return (
    <AutoHeight k={k} open={open}>
      {children}
    </AutoHeight>
  );
}

/** The one answer: a sentence, a meta line, one button. S3 adds the step names as a quiet line. */
function Answer({ s, steps }: { s: JStage; steps: boolean }) {
  const meta = s.id === "service" ? "Same-week service" : `${s.steps.length} steps · about ${s.time}`;
  return (
    <div className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5 md:flex-row md:items-center md:justify-between md:gap-8">
      <div className="min-w-0">
        <p className="text-[length:calc(16px*var(--fd-body-scale))] leading-snug text-ink">{ANSWER[s.id] ?? s.line}</p>
        <p className="mt-1.5 text-[length:calc(14px*var(--fd-body-scale))] font-semibold leading-snug text-ink">
          {meta}
          <Sample />
        </p>
        {steps && (
          <p className="mt-1.5 text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-ink-2">
            {s.steps.map((x, i) => (
              <React.Fragment key={x.id}>
                {i > 0 && " · "}
                <span className="whitespace-nowrap">{SHORT[x.id] ?? x.name}</span>
              </React.Fragment>
            ))}
          </p>
        )}
      </div>
      <a
        href={s.href}
        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand px-6 text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white hover:bg-brand-hover"
      >
        {CTA[s.id] ?? s.cta}
        <ArrowRight aria-hidden className="size-4" />
      </a>
    </div>
  );
}

export function JourneySimple({ mode }: { mode: SimpleMode }) {
  const stages = useStages();
  const uid = React.useId();
  const [open, setOpen] = React.useState<string | null>(null);
  const current = stages.find((s) => s.id === open) ?? null;
  const steps = mode === "steps";
  const gridAnswer = `${uid}-answer`;
  return (
    <section className="bg-mist py-14 md:py-section">
      <div className="mx-auto max-w-[1200px] px-5 md:px-6">
        <SectionTop />
        <div className="mx-auto mt-10 max-w-[860px]">
          {mode === "links" ? (
            <nav aria-label="Where are you today?" className="grid gap-4 sm:grid-cols-2">
              {stages.map((s, n) => (
                <a key={s.id} href={s.href} data-fd-reveal style={{ ["--fd-i" as string]: n }} className={cn(CARD, "border-line bg-surface")}>
                  <CardBody s={s} />
                </a>
              ))}
            </nav>
          ) : (
            <>
              <div role="group" aria-label="Where are you today?" className="grid gap-4 sm:grid-cols-2">
                {stages.map((s, n) => {
                  const on = s.id === open;
                  const cardAnswer = `${uid}-${s.id}-answer`;
                  return (
                    <div key={s.id} data-fd-reveal style={{ ["--fd-i" as string]: n }}>
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-controls={`${cardAnswer} ${gridAnswer}`}
                        onClick={() => setOpen(on ? null : s.id)}
                        className={cn(CARD, on ? "border-brand bg-[color-mix(in_oklab,var(--color-brand)_5%,var(--color-surface))]" : "border-line bg-surface")}
                      >
                        <CardBody s={s} />
                      </button>
                      {/* Stacked cards (below sm): the answer opens directly under the tapped card. */}
                      <div id={cardAnswer} className="sm:hidden">
                        <Reveal k={s.id} open={on}>
                          <div className="pt-3">
                            <Answer s={s} steps={steps} />
                          </div>
                        </Reveal>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* 2×2 grid (sm and up): the answer sits under the grid, the same width, so its edges line up with the cards. */}
              <div id={gridAnswer} aria-live="polite" className="hidden sm:block">
                <Reveal k={current?.id ?? "none"} open={!!current}>
                  <div className="pt-4">{current && <Answer s={current} steps={steps} />}</div>
                </Reveal>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export const JourneyS1 = () => <JourneySimple mode="links" />;
export const JourneyS2 = () => <JourneySimple mode="answer" />;
export const JourneyS3 = () => <JourneySimple mode="steps" />;
