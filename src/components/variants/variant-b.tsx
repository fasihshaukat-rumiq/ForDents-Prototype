"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, Phone, Truck, Video, Wrench } from "lucide-react";
import { usePacks, useRoutes } from "@/components/devtools/tweaks-provider";
import { LOCATIONS, NAV, PILLARS, SERVICES } from "@/lib/data";
import { AddToPlanButton, PlanFab } from "@/components/plan/plan-controls";
import { usePlan } from "@/components/plan/plan-provider";
import {
  Eyebrow,
  Logo,
  MediaPlaceholder,
  MobileMenu,
  Reveal,
  ZipLookup,
  Sample,
} from "@/components/site/shared";
import { Footer } from "@/components/site/footer";
import { JourneySelector } from "@/components/site/journey";
import { usePhaseIcons } from "@/lib/icon-set";
import { Faq } from "@/components/site/faq";
import {
  PhaseMeter,
  RollingNumber,
  StepMarker,
  TimelineProgress,
} from "@/components/motion/dental-motion";

const ROUTE_ICONS = [Video, Wrench, Truck, Phone];
export function VariantB() {
  const PHASE_ICONS = usePhaseIcons();
  const PACKS = usePacks();
  const ROUTES = useRoutes();
  const plan = usePlan();
  const roadmapRef = React.useRef<HTMLOListElement>(null);
  const next = SERVICES.find((x) => !plan.coveredPhases.includes(x.group));

  return (
    <div id="top" className="bg-mist text-ink">
      {/* HEADER */}
      <header className="mx-auto flex h-20 max-w-page items-center gap-6 px-6">
        <Logo />
        <nav className="hidden flex-1 justify-center gap-7 whitespace-nowrap text-sm text-ink/75 xl:flex">
          {NAV.slice(0, 5).map((n) => (
            <a
              key={n.label}
              href={n.href}
              className="inline-flex min-h-11 items-center hover:text-ink"
            >
              {n.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <a
            href="#aftercare"
            className="hidden min-h-11 items-center text-sm font-semibold text-red-700 md:inline-flex"
          >
            Need service?
          </a>
          <a
            href="#book"
            className="hidden h-11 items-center rounded-btn bg-ink px-5 text-sm font-medium text-white hover:bg-ink/85 sm:inline-flex"
          >
            Book a call
          </a>
          <MobileMenu />
        </div>
      </header>
      <main>
        {/* HERO — stage selector */}
        <section className="px-6 pt-16 pb-20 text-center md:pt-24">
          <Reveal instant>
            <Eyebrow>By Dents, For Dents</Eyebrow>
            <h1 className="mx-auto mt-6 max-w-[920px] text-[length:calc(42px*var(--fd-heading-scale))] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-6xl md:text-[length:calc(76px*var(--fd-heading-scale))]">
              Where are you in your practice journey?
            </h1>
            <p className="mx-auto mt-6 max-w-[600px] text-lg leading-relaxed text-ink-2">
              Pick your stage. We’ll show the steps, partners and decisions
              ahead, and build one plan for all of it.
            </p>
          </Reveal>

          <Reveal instant delay={0.1} className="mx-auto mt-12 max-w-[1200px] text-left">
            <JourneySelector />
          </Reveal>

          <Reveal
            instant
            delay={0.2}
            className="mx-auto mt-10 flex max-w-[880px] flex-wrap justify-center gap-x-3 gap-y-2 text-sm text-ink-2"
          >
            {PILLARS.map((p, i) => (
              <span key={p.t} className="inline-flex items-center gap-3">
                {p.t}
                {i < PILLARS.length - 1 && (
                  <ArrowRight className="size-3.5 text-ink-3" />
                )}
              </span>
            ))}
            <span className="font-semibold text-brand">
              · US-based technicians
            </span>
          </Reveal>
        </section>

        {/* ROADMAP — vertical */}
        <section id="roadmap" className="bg-surface py-section">
          <div className="mx-auto max-w-[980px] px-6">
            <Reveal>
              <Eyebrow>Your roadmap to opening day</Eyebrow>
              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-[length:calc(50px*var(--fd-heading-scale))]">
                Add each step to your plan as you go.
              </h2>
            </Reveal>

            <div className="sticky top-4 z-10 mt-10 rounded-card-sm border border-line bg-white/90 p-4 backdrop-blur-xl fd-card shadow-card">
              <div className="flex items-center gap-4">
                <PhaseMeter covered={plan.coveredPhases} className="flex-1" />
                <span className="whitespace-nowrap text-sm text-ink-2">
                  <RollingNumber
                    value={plan.coveredPhases.length}
                    className="font-semibold text-ink"
                  />{" "}
                  of 7 phases planned
                </span>
              </div>
              <p className="mt-2 text-[length:calc(12px*var(--fd-body-scale))] text-ink-2">
                {next ? (
                  <>
                    Next up:{" "}
                    <span className="font-medium text-ink">{next.phase}</span>
                  </>
                ) : (
                  <span className="font-medium text-brand">
                    Every phase is in your plan. Ready to request it.
                  </span>
                )}
              </p>
            </div>

            <ol
              id="services"
              ref={roadmapRef}
              className="relative mt-6 scroll-mt-40"
            >
              <TimelineProgress
                target={roadmapRef}
                className="top-8 bottom-8 left-[21.5px]"
              />
              {SERVICES.map((s, i) => {
                const on = plan.has(s.id);
                return (
                  <li key={s.id}>
                    <Reveal
                      delay={i * 0.03}
                      className="relative flex flex-col gap-5 py-7 pl-16 md:flex-row md:items-center"
                    >
                      <StepMarker
                        icon={PHASE_ICONS[s.group]}
                        n={s.n}
                        on={on}
                        className="absolute top-7 left-0 md:top-1/2 md:-translate-y-1/2"
                      />
                      <div className="flex-1">
                        <p className="text-xl font-semibold tracking-tight">
                          {s.phase}
                        </p>
                        <p className="mt-1.5 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">
                          {s.desc}
                        </p>
                        <p className="mt-2 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
                          {s.name} · {s.note}
                        </p>
                      </div>
                      <AddToPlanButton
                        id={s.id}
                        tone="outline"
                        label="Add to plan"
                        shortLabel="Added"
                        pill
                        className="self-start md:self-auto"
                      />
                    </Reveal>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* PACKS — comparison table */}
        <section id="packs" className="py-section">
          <div className="mx-auto max-w-page px-6">
            <Reveal>
              <h2 className="text-4xl font-semibold tracking-[-0.03em] md:text-[length:calc(50px*var(--fd-heading-scale))]">
                Compare Starter Packs
              </h2>
              <p className="mt-3 text-lg text-ink-2">
                Every pack includes installation, training, warranty and US
                support.
              </p>
            </Reveal>
            <Reveal
              delay={0.05}
              className="mt-10 overflow-x-auto rounded-card border border-line bg-surface fd-card shadow-card"
            >
              {/* Fixed layout: the three pack columns are always the same width,
                  so prices, rows and buttons line up. The middle pack is highlighted. */}
              <table className="w-full min-w-[760px] table-fixed border-collapse text-[length:calc(15px*var(--fd-body-scale))]">
                <colgroup>
                  <col className="w-[22%]" />
                  <col />
                  <col />
                  <col />
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col" className="p-6 text-left align-bottom">
                      <span className="text-[length:calc(13px*var(--fd-body-scale))] font-medium uppercase tracking-[0.12em] text-ink-2">
                        Compare
                      </span>
                    </th>
                    {PACKS.map((p, i) => (
                      <th
                        key={p.id}
                        scope="col"
                        className={cn(
                          "px-6 pb-6 pt-6 text-left align-top font-normal",
                          i === 1 && "bg-brand-tint/60",
                        )}
                      >
                        <span
                          className={cn(
                            "mb-3 inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold",
                            i === 1 ? "bg-brand text-white" : "invisible",
                          )}
                        >
                          Most chosen
                        </span>
                        <span className="block text-lg font-semibold leading-snug">
                          {p.name}
                        </span>
                        <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="whitespace-nowrap text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">
                            {p.price}
                          </span>
                          <Sample className="ml-0" />
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { k: "Best for", v: PACKS.map((p) => p.bestFor) },
                    { k: "Core equipment", v: PACKS.map((p) => p.core) },
                    { k: "Installed in", v: PACKS.map((p) => p.lead), sample: true },
                    { k: "Installation and training", v: PACKS.map(() => true) },
                    { k: "Warranty and US support", v: PACKS.map(() => true) },
                    { k: "Financing guidance", v: PACKS.map(() => true) },
                  ].map((r) => (
                    <tr key={r.k} className="border-t border-line">
                      <th
                        scope="row"
                        className="px-6 py-4 text-left align-top font-medium"
                      >
                        {r.k}
                        {r.sample && <Sample />}
                      </th>
                      {r.v.map((x, i) => (
                        <td
                          key={i}
                          className={cn(
                            "px-6 py-4 align-top text-ink-2",
                            i === 1 && "bg-brand-tint/60",
                          )}
                        >
                          {x === true ? (
                            <Check
                              className="size-5 text-brand"
                              strokeWidth={2.25}
                              aria-label="Included"
                            />
                          ) : (
                            x
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-t border-line">
                    <td className="p-6" />
                    {PACKS.map((p, i) => (
                      <td
                        key={p.id}
                        className={cn("p-6", i === 1 && "bg-brand-tint/60")}
                      >
                        <AddToPlanButton
                          id={p.id}
                          tone={i === 1 ? "brand" : "outline"}
                          label="Add to plan"
                          shortLabel="Added"
                          pill
                          className="h-12 w-full"
                        />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </Reveal>
            <p className="mt-5 text-sm text-ink-2">
              Need a single item?{" "}
              <a
                href="#packs"
                data-demo="The full equipment catalog"
                className="inline-flex min-h-11 items-center font-medium text-brand hover:underline"
              >
                Browse 14 equipment categories →
              </a>
            </p>
          </div>
        </section>

        {/* AFTER-CARE */}
        <section id="aftercare" className="bg-surface py-section">
          <div className="mx-auto max-w-page px-6">
            <div className="grid gap-10 md:grid-cols-2 md:items-end">
              <Reveal>
                <p className="text-[length:calc(13px*var(--fd-body-scale))] font-medium uppercase tracking-[0.12em] text-red-700">
                  Urgent after-care
                </p>
                <h2 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-[length:calc(50px*var(--fd-heading-scale))]">
                  Get help the way that’s fastest for you.
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <ZipLookup id="zip-b" />
              </Reveal>
            </div>
            <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ROUTES.map((r, i) => {
                const Icon = ROUTE_ICONS[i];
                return (
                  <Reveal key={r.t} delay={i * 0.05}>
                    <a
                      href="#aftercare"
                      data-demo={r.t}
                      className="group flex h-full min-h-[190px] flex-col rounded-card border border-line bg-mist p-6 transition-all hover:-translate-y-0.5 hover:border-ink/15 hover:bg-surface hover:shadow-[0_12px_30px_rgba(11,17,20,0.06)] fd-card shadow-card"
                    >
                      <span className="grid size-10 place-items-center rounded-full bg-surface ring-1 ring-line">
                        <Icon className="size-4.5 text-brand" />
                      </span>
                      <span className="mt-5 text-lg font-semibold">{r.t}</span>
                      <span className="mt-1.5 text-sm leading-relaxed text-ink-2">
                        {r.d}
                      </span>
                      <span className="mt-auto pt-4 text-sm font-semibold text-brand">
                        {r.cta} →{r.sample && <Sample />}
                      </span>
                    </a>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* FOUNDER / LOCATIONS / REFERRAL bento */}
        <section id="resources" className="py-section">
          <div className="mx-auto grid max-w-page gap-5 px-6 lg:grid-cols-3">
            <Reveal className="lg:row-span-2">
              <div
                id="about"
                className="flex h-full flex-col gap-6 rounded-panel bg-night p-8 text-white"
              >
                <MediaPlaceholder
                  dark
                  kind="video"
                  label="Dr. Sheryar Khan — founder video"
                  media="filmClinic"
                  caption="Sample footage"
                  className="aspect-[4/3] rounded-card"
                />
                <p className="font-serif text-[length:calc(28px*var(--fd-heading-scale))] italic leading-snug">
                  “Built by a dentist who did it the hard way.”
                </p>
                <p className="mt-auto text-sm text-white/60">
                  Dr. Sheryar Khan, Co-founder
                  <Sample dark />
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.05} className="lg:col-span-2">
              <div className="h-full rounded-panel border border-line bg-surface p-8 fd-card shadow-card">
                <h2 className="text-2xl font-semibold tracking-tight">
                  Where we work
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {LOCATIONS.map((l) => (
                    <div key={l.t} className="rounded-card-sm bg-mist p-5">
                      <p className="text-xs font-medium text-brand">
                        {l.status}
                        {l.sample && <Sample />}
                      </p>
                      <p className="mt-2 text-lg font-semibold">{l.t}</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-2">
                        {l.d}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="flex h-full flex-col rounded-panel bg-brand-tint p-8">
                <h2 className="text-2xl font-semibold tracking-tight">
                  Refer a dentist, get 10% off
                </h2>
                <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">
                  Your next purchase is 10% off when a dentist you refer places
                  their first order, up to $5,000.
                  <Sample />
                </p>
                <a
                  href="#resources"
                  data-demo="Referral links"
                  className="mt-auto inline-flex min-h-11 items-center self-start pt-5 font-semibold text-brand hover:underline"
                >
                  Get my referral link →
                </a>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <div
                id="book"
                className="flex h-full flex-col rounded-panel bg-brand p-8 text-white"
              >
                <h2 className="text-2xl font-semibold tracking-tight">
                  Talk it through with a dentist
                </h2>
                <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-white/75">
                  A short planning call. No obligation.
                </p>
                <a
                  href="#book"
                  data-demo="Call booking"
                  className="mt-auto inline-flex h-12 items-center justify-center rounded-control bg-surface pt-0 font-semibold text-brand hover:bg-white/90"
                >
                  Book a call
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        <Faq />
      </main>
      <Footer />
      <PlanFab />
    </div>
  );
}
