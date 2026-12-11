"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePacks, useRoutes } from "@/components/devtools/tweaks-provider";
import { CLUSTERS, NAV, PILLARS, SERVICES } from "@/lib/data";
import { AddToPlanButton, PlanButton } from "@/components/plan/plan-controls";
import { usePlan } from "@/components/plan/plan-provider";
import { Eyebrow, Logo, MediaPlaceholder, MobileMenu, Reveal, ZipLookup , Sample } from "@/components/site/shared";
import { PACK_MEDIA } from "@/lib/media";
import { Footer } from "@/components/site/footer";
import { Faq } from "@/components/site/faq";
import { ScrollFilm } from "@/components/motion/dental-motion";

// Bento layout: which tiles are wide and which use the teal surface.
const TILE_STYLE: Record<string, { wide?: boolean; teal?: boolean }> = {
  lease: { wide: true },
  design: { teal: true },
  finance: {},
  software: {},
  marketing: { teal: true },
  warranty: { wide: true },
};

export function VariantC() {
  const PACKS = usePacks();
  const ROUTES = useRoutes();
  const plan = usePlan();
  const tiles = SERVICES.filter((s) => s.id !== "equipment");

  return (
    <div id="top" className="bg-night text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-night-line bg-night/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-page items-center gap-6 px-6">
          <Logo dark />
          <nav className="hidden flex-1 gap-7 whitespace-nowrap text-sm text-white/65 xl:flex">
            {NAV.map((n) => (
              <a key={n.label} href={n.href} className="inline-flex min-h-11 items-center transition-colors hover:text-white">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 xl:ml-0">
            <a href="#aftercare" className="hidden min-h-11 items-center px-2 text-sm font-semibold text-[#FF8A7A] md:inline-flex">
              Need service?
            </a>
            <PlanButton dark />
            <MobileMenu dark />
          </div>
        </div>
      </header>
      <main>

      {/* HERO */}
      <section className="mx-auto max-w-page px-6 pt-24 pb-16 md:pt-32">
        <Reveal instant>
          <Eyebrow dark>By Dents, For Dents</Eyebrow>
          <h1 className="mt-6 max-w-[1100px] text-[length:calc(48px*var(--fd-heading-scale))] font-semibold leading-[0.96] tracking-[-0.045em] sm:text-7xl md:text-[length:calc(112px*var(--fd-heading-scale))]">
            Your practice,
            <br />
            <span className="text-white/35">designed end to end.</span>
          </h1>
        </Reveal>
        <Reveal instant delay={0.1} className="mt-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <p className="max-w-[540px] text-lg leading-relaxed text-white/65 md:text-xl">
            Equipment, space, design, financing, marketing and software from one dentist-led team. Florida, Georgia, North & South Carolina.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="#services"
              className="inline-flex h-13 items-center justify-center gap-2 rounded-btn bg-glow px-7 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-ink transition-colors hover:bg-glow/90"
            >
              Start my Practice Plan <ArrowRight className="size-4" />
            </a>
            <a
              href="#about"
              className="inline-flex h-13 items-center justify-center rounded-btn border border-white/20 px-7 text-[length:calc(15px*var(--fd-body-scale))] font-medium hover:bg-white/5"
            >
              Watch Dr. Sheryar Khan
            </a>
          </div>
        </Reveal>
        <Reveal instant delay={0.15} className="mt-16">
          <ScrollFilm>
          <MediaPlaceholder dark label="Hero: operatory interior or rotating 3D equipment render" media="filmOperatory2" caption="Sample footage" priority className="aspect-[16/10] md:aspect-[21/9]" />
          </ScrollFilm>
        </Reveal>
      </section>

      {/* PILLARS */}
      <section aria-label="Included with every purchase" className="mx-auto max-w-page px-6 pb-section-sm">
        <div className="grid grid-cols-2 border-t border-night-line md:grid-cols-4">
          {PILLARS.map((p, i) => (
            <Reveal key={p.n} delay={i * 0.06} className="pt-8 pr-6">
              <span className="font-mono text-[length:calc(13px*var(--fd-body-scale))] text-glow">{p.n}</span>
              <p className="mt-2 text-lg font-semibold">{p.t}</p>
              <p className="mt-1 text-sm leading-relaxed text-white/55">{p.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SERVICES BENTO */}
      <section id="services" className="mx-auto max-w-page px-6 py-section-sm">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-[760px] text-4xl font-semibold leading-[1.04] tracking-[-0.035em] md:text-[length:calc(60px*var(--fd-heading-scale))]">
              Build your plan from any piece.
            </h2>
            <p className="mt-4 text-lg text-white/55">Each tile adds to one shared request. Seven phases, one team.</p>
          </div>
          <div className="flex items-center gap-1.5" aria-label={`${plan.coveredPhases.length} of 7 phases planned`}>
            {Array.from({ length: 7 }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 w-6 rounded-full transition-colors duration-500",
                  i < plan.coveredPhases.length ? "bg-glow" : "bg-white/15",
                )}
              />
            ))}
          </div>
        </Reveal>
        <div id="roadmap" className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tiles.map((s, i) => {
            const st = TILE_STYLE[s.id] ?? {};
            return (
              <Reveal key={s.id} delay={i * 0.05} className={cn(st.wide && "lg:col-span-2")}>
                <article
                  className={cn(
                    "group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-panel border p-8 transition-colors fd-card shadow-card",
                    st.teal ? "border-brand bg-brand" : "border-night-line bg-night-2 hover:border-white/15",
                  )}
                >
                  <div className={cn("flex justify-between text-[length:calc(13px*var(--fd-body-scale))]", st.teal ? "text-white/70" : "text-white/50")}>
                    <span>{s.group}</span>
                    <span className="font-mono">{s.n}</span>
                  </div>
                  <h3 className="mt-10 max-w-[440px] text-[length:calc(30px*var(--fd-heading-scale))] font-semibold leading-[1.1] tracking-[-0.025em] md:min-h-[2lh] lg:min-h-[3lh] xl:min-h-[2lh]">{s.headline}</h3>
                  <p className={cn("mt-3 max-w-[440px] text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed", st.teal ? "text-white/80" : "text-white/55")}>
                    {s.desc}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
                    <span className={cn("text-xs", st.teal ? "text-white/70" : "text-white/45")}>{s.note}</span>
                    <AddToPlanButton id={s.id} tone={st.teal ? "light" : "glass"} label="Add to plan" shortLabel="In plan" pill />
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* STARTER PACKS on light band */}
      <section id="packs" className="bg-mist py-section text-ink">
        <div className="mx-auto max-w-page px-6">
          <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="text-4xl font-semibold tracking-[-0.035em] md:text-[length:calc(60px*var(--fd-heading-scale))]">Starter Packs</h2>
            <a href="#packs" data-demo="The full equipment catalog" className="inline-flex min-h-11 items-center gap-1 font-medium text-brand hover:underline">
              Browse 14 categories <ArrowRight className="size-4" />
            </a>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PACKS.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08}>
                <article className="flex h-full flex-col overflow-hidden rounded-panel bg-surface ring-1 ring-line transition-shadow hover:shadow-[0_24px_60px_rgba(11,17,20,0.1)] shadow-card">
                  <MediaPlaceholder label="3D product view" media={PACK_MEDIA[p.id]} className="aspect-[4/3] rounded-none ring-0" />
                  <div className="flex flex-1 flex-col gap-3 p-7">
                    <h3 className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-tight">{p.name}</h3>
                    <p className="text-[length:calc(15px*var(--fd-body-scale))] text-ink-2">{p.note}</p>
                    <p className="font-mono text-[length:calc(15px*var(--fd-body-scale))]">{p.price}<Sample /></p>
                    <p className="text-xs font-medium text-brand">Includes install · training · warranty · US support</p>
                    <div className="mt-auto pt-4">
                      <AddToPlanButton id={p.id} tone="dark" pill className="w-full" />
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-16 grid gap-x-8 gap-y-6 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => (
              <div key={c.t}>
                <p className="text-sm font-semibold">{c.t}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{c.items.join(" · ")}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOUNDER */}
      <section id="about" className="mx-auto grid max-w-page items-center gap-14 px-6 py-section md:grid-cols-2">
        <Reveal>
          <p className="font-serif text-[length:calc(38px*var(--fd-heading-scale))] italic leading-[1.15] md:text-[length:calc(52px*var(--fd-heading-scale))]">
            “Dentists shouldn’t need six vendors to open one practice.”
          </p>
          <p className="mt-6 text-[length:calc(15px*var(--fd-body-scale))] text-white/55">Dr. Sheryar Khan, Co-founder<Sample dark /></p>
          <div className="mt-8 flex gap-6 text-[length:calc(15px*var(--fd-body-scale))] font-medium">
            <a href="#about" data-demo="The founder video" className="inline-flex min-h-11 items-center gap-1 text-glow hover:underline">
              YouTube <ArrowUpRight className="size-4" />
            </a>
            <a href="#about" data-demo="LinkedIn" className="inline-flex min-h-11 items-center gap-1 text-glow hover:underline">
              LinkedIn <ArrowUpRight className="size-4" />
            </a>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <MediaPlaceholder dark kind="video" label="Dr. Sheryar Khan — founder video" media="filmHandpieces" caption="Sample footage" className="aspect-[16/11]" />
        </Reveal>
      </section>

      {/* AFTER-CARE */}
      <section id="aftercare" className="mx-auto max-w-page px-6 pb-section">
        <Reveal>
          <div className="rounded-panel border border-glow/40 p-8 md:p-14 fd-card shadow-card">
            <div className="grid gap-10 md:grid-cols-2 md:items-end">
              <div>
                <Eyebrow dark>US After-care</Eyebrow>
                <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] md:text-[length:calc(52px*var(--fd-heading-scale))]">
                  Equipment down? US technicians, fast.
                </h2>
              </div>
              <ZipLookup dark id="zip-c" />
            </div>
            <div className="mt-10 flex flex-wrap gap-2">
              {ROUTES.map((r) => (
                <a
                  key={r.t}
                  href="#aftercare"
                  data-demo={r.t}
                  className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 py-2.5 text-sm text-white/80 transition-colors hover:border-glow hover:text-white"
                >
                  {r.t}
                </a>
              ))}
              <span className="rounded-full border border-dashed border-white/20 px-4 py-2.5 text-sm text-white/55">
                Extended plans from $99/mo<Sample dark />
              </span>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section id="resources" className="border-t border-night-line px-6 py-section text-center">
        <Reveal>
          <h2 className="mx-auto max-w-[820px] text-4xl font-semibold leading-[1.02] tracking-[-0.04em] md:text-[length:calc(72px*var(--fd-heading-scale))]">
            One plan. <span className="text-white/35">Every partner.</span>
          </h2>
          <div id="book" className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={() => plan.setOpen(true)}
              className="h-13 rounded-btn bg-glow px-7 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-ink hover:bg-glow/90"
            >
              Open my Practice Plan ({plan.items.length})
            </button>
            <a href="#book" data-demo="Call booking" className="inline-flex h-13 items-center justify-center rounded-btn border border-white/20 px-7 text-[length:calc(15px*var(--fd-body-scale))] font-medium hover:bg-white/5">
              Book a call
            </a>
          </div>
          <p className="mt-8 text-sm text-white/50">Refer a dentist and get 10% off your next purchase, up to $5,000 per referral.<Sample dark /></p>
        </Reveal>
      </section>

      <Faq dark />
      </main>
      <Footer dark />
    </div>
  );
}
