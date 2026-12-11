"use client";

import { ArrowRight, ArrowUpRight, Check, Minus } from "lucide-react";
import { usePacks, useRoutes } from "@/components/devtools/tweaks-provider";
import { CLUSTERS, COMPARE, LOCATIONS, NAV, PILLARS, SERVICES, STAGES } from "@/lib/data";
import { AddToPlanButton, PlanButton } from "@/components/plan/plan-controls";
import { usePlan } from "@/components/plan/plan-provider";
import { Eyebrow, Logo, MediaPlaceholder, MobileMenu, Reveal, ZipLookup , Sample } from "@/components/site/shared";
import { PACK_MEDIA } from "@/lib/media";
import { Footer } from "@/components/site/footer";
import { Faq } from "@/components/site/faq";
import { ScrollFilm } from "@/components/motion/dental-motion";

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-page items-center gap-6 whitespace-nowrap px-6">
        <div className="shrink-0">
          <Logo />
        </div>
        <nav className="hidden flex-1 items-center gap-5 whitespace-nowrap text-sm text-ink/80 xl:flex">
          {NAV.map((n) => (
            <a key={n.label} href={n.href} className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
          <a href="#aftercare" className="hidden min-h-11 items-center px-2 text-sm font-semibold text-red-700 hover:text-red-800 md:inline-flex">
            Need service?
          </a>
          <PlanButton />
          <a
            href="#book"
            className="hidden h-11 items-center rounded-btn bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink/85 sm:inline-flex"
          >
            Book a call
          </a>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

export function VariantA() {
  const PACKS = usePacks();
  const ROUTES = useRoutes();
  const plan = usePlan();
  return (
    <div id="top" className="bg-surface text-ink">
      <Header />
      <main>

      {/* HERO */}
      <section className="mx-auto max-w-page px-6 pt-20 pb-16 text-center md:pt-28">
        <Reveal instant>
          <Eyebrow>By Dents, For Dents</Eyebrow>
          <h1 className="mx-auto mt-6 max-w-[980px] text-[length:calc(44px*var(--fd-heading-scale))] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-6xl md:text-[length:calc(84px*var(--fd-heading-scale))]">
            Open your practice.
            <br />
            <span className="text-ink-3">One team, built by dentists.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-[620px] text-lg leading-relaxed text-ink-2 md:text-xl">
            Equipment, lease, design, financing, marketing and software, planned together with one point of contact
            from first idea to opening day.
          </p>
        </Reveal>
        <Reveal instant delay={0.1} className="mx-auto mt-10 grid max-w-[860px] grid-cols-2 gap-2 md:grid-cols-4">
          {STAGES.map((s) => (
            <a
              key={s.id}
              href={s.href}
              className="group rounded-card-sm border border-line bg-surface p-4 text-left transition-all hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-[0_8px_24px_rgba(11,17,20,0.06)] fd-card shadow-card"
            >
              <span className="block text-xs text-ink-2">I am</span>
              <span className="mt-1 flex items-center justify-between text-[length:calc(15px*var(--fd-body-scale))] font-semibold">
                {s.full.replace("I need equipment service", "Needing service")}
                <ArrowRight className="size-4 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
              </span>
            </a>
          ))}
        </Reveal>
      </section>

      <Reveal instant className="mx-auto max-w-page px-6">
        <ScrollFilm>
          <MediaPlaceholder dark kind="video" label="Founder film — Dr. Sheryar Khan · 90 seconds" media="filmOperatory" caption="Sample footage · founder film in production" priority className="aspect-[16/9] md:aspect-[21/9]" />
          </ScrollFilm>
      </Reveal>

      {/* PILLARS */}
      <section aria-label="Included with every purchase" className="mx-auto max-w-page px-6 py-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
          {PILLARS.map((p, i) => (
            <Reveal key={p.n} delay={i * 0.06}>
              <span className="font-mono text-[length:calc(13px*var(--fd-body-scale))] text-brand">{p.n}</span>
              <p className="mt-2 text-lg font-semibold">{p.t}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">{p.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ROADMAP */}
      <section id="roadmap" className="border-t border-line bg-mist py-section">
        <div className="mx-auto max-w-page px-6">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow>The Opening Day Roadmap</Eyebrow>
              <h2 className="mt-4 max-w-[720px] text-4xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-[length:calc(52px*var(--fd-heading-scale))]">
                Seven phases. One plan. One team accountable for all of it.
              </h2>
            </div>
            <p className="text-sm text-ink-2">
              Your plan covers <span className="font-semibold text-ink">{plan.coveredPhases.length} of 7</span> phases
            </p>
          </Reveal>
          <ol className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {SERVICES.map((s, i) => {
              const on = plan.coveredPhases.includes(s.group);
              return (
                <li key={s.id}>
                <Reveal delay={i * 0.05} className="h-full">
                  <div
                    className={`fd-card shadow-card flex h-full flex-col rounded-card lg:min-h-[220px] border p-5 transition-colors ${
                      on ? "border-brand/40 bg-brand-tint" : "border-line bg-surface"
                    }`}
                  >
                    <span className="flex items-center justify-between font-mono text-[length:calc(13px*var(--fd-body-scale))] text-brand">
                      {s.n}
                      {on && <Check className="size-4" />}
                    </span>
                    <span className="mt-4 text-[length:calc(17px*var(--fd-body-scale))] font-semibold leading-snug">{s.phase}</span>
                    <span className="mt-2 text-[length:calc(13px*var(--fd-body-scale))] leading-relaxed text-ink-2">{s.desc}</span>
                    <span className="mt-auto pt-4 text-xs text-ink-2">{s.partner}</span>
                  </div>
                </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* COMPARE */}
      <section className="mx-auto max-w-page px-6 py-section">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] md:text-[length:calc(44px*var(--fd-heading-scale))]">For Dents vs. doing it yourself</h2>
        </Reveal>
        <Reveal delay={0.05} className="mt-10 overflow-x-auto rounded-card border border-line fd-card shadow-card">
          <table className="w-full min-w-[640px] table-fixed text-[length:calc(15px*var(--fd-body-scale))]">
            <colgroup>
              <col className="w-1/3" />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="bg-mist text-left">
                <th scope="col" className="px-6 py-5 font-medium text-ink-2" />
                <th scope="col" className="bg-brand-tint/60 px-6 py-5 font-semibold text-brand">For Dents</th>
                <th scope="col" className="px-6 py-5 font-medium text-ink-2">Doing it yourself</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((r) => (
                <tr key={r.k} className="border-t border-line">
                  <th scope="row" className="px-6 py-5 text-left align-top font-medium">{r.k}</th>
                  <td className="bg-brand-tint/40 px-6 py-5 align-top">
                    <span className="inline-flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={2.25} />
                      {r.us}
                    </span>
                  </td>
                  <td className="px-6 py-5 align-top text-ink-2">
                    <span className="inline-flex items-start gap-2">
                      <Minus className="mt-0.5 size-4 shrink-0 text-ink-3" />
                      {r.them}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      {/* STARTER PACKS */}
      <section id="packs" className="bg-mist py-section">
        <div className="mx-auto max-w-page px-6">
          <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Eyebrow>Dentist Starter Packs</Eyebrow>
              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-[length:calc(52px*var(--fd-heading-scale))]">
                Turnkey equipment, ready to customize.
              </h2>
            </div>
            <a href="#packs" data-demo="The full pack comparison" className="inline-flex min-h-11 items-center gap-1 text-[length:calc(15px*var(--fd-body-scale))] font-medium text-brand hover:underline">
              Compare all packs <ArrowRight className="size-4" />
            </a>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PACKS.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08}>
                <article className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow hover:shadow-[0_20px_50px_rgba(11,17,20,0.08)] fd-card shadow-card">
                  <MediaPlaceholder label="Pack image" media={PACK_MEDIA[p.id]} className="aspect-[16/11] rounded-none ring-0" />
                  <div className="flex flex-1 flex-col gap-4 p-7">
                    <div>
                      <h3 className="text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-tight">{p.name}</h3>
                      <p className="mt-1.5 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">{p.note}</p>
                    </div>
                    <p className="font-mono text-[length:calc(15px*var(--fd-body-scale))]">{p.price}<Sample /></p>
                    <div className="flex flex-wrap gap-1.5">
                      {["Install", "Training", "Warranty", "US support"].map((x) => (
                        <span key={x} className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-medium text-brand">
                          {x}
                        </span>
                      ))}
                    </div>
                    <AddToPlanButton id={p.id} className="mt-auto h-12 w-full" />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-24">
            <h3 className="text-2xl font-semibold tracking-tight">Browse 14 equipment categories</h3>
          </Reveal>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c, i) => (
              <Reveal key={c.t} delay={i * 0.06}>
                <div className="flex h-full flex-col rounded-card border border-line bg-surface p-6 fd-card shadow-card">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-brand">{c.t}</p>
                  <ul className="mt-5 space-y-1">
                    {c.items.map((x) => (
                      <li key={x}>
                        <a
                          href="#packs"
                          data-demo={`The ${x} page`}
                          className="group flex items-center justify-between rounded-lg py-1.5 text-[length:calc(15px*var(--fd-body-scale))] hover:text-brand"
                        >
                          {x}
                          <ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                        </a>
                      </li>
                    ))}
                  </ul>
                  <a href="#packs" data-demo={`The ${c.t} category`} className="mt-auto inline-flex min-h-11 items-center gap-1 pt-5 text-sm font-semibold text-brand hover:underline">
                    See all <ArrowRight className="size-4" />
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FOUNDER */}
      <section id="about" className="mx-auto grid max-w-page items-center gap-14 px-6 py-section md:grid-cols-2">
        <Reveal>
          <MediaPlaceholder kind="video" label="Dr. Sheryar Khan in clinic" media="filmTeam" caption="Sample footage" className="aspect-[4/3]" />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="font-serif text-[length:calc(34px*var(--fd-heading-scale))] italic leading-[1.2] md:text-[length:calc(44px*var(--fd-heading-scale))]">
            “I built For Dents because opening my own practice meant juggling six vendors who never talked to each
            other.”
          </p>
          <p className="mt-6 text-[length:calc(15px*var(--fd-body-scale))] text-ink-2">Dr. Sheryar Khan, Co-founder<Sample /></p>
          <div className="mt-8 flex gap-6 text-[length:calc(15px*var(--fd-body-scale))] font-medium">
            <a href="#resources" data-demo="The founder video" className="inline-flex min-h-11 items-center gap-1 text-brand hover:underline">
              Watch on YouTube <ArrowUpRight className="size-4" />
            </a>
            <a href="#resources" data-demo="LinkedIn" className="inline-flex min-h-11 items-center gap-1 text-brand hover:underline">
              Read on LinkedIn <ArrowUpRight className="size-4" />
            </a>
          </div>
        </Reveal>
      </section>

      {/* SERVICES */}
      <section id="services" className="bg-mist py-section">
        <div className="mx-auto max-w-page px-6">
          <Reveal>
            <Eyebrow>Services</Eyebrow>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-[length:calc(52px*var(--fd-heading-scale))]">Everything beyond the equipment.</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.filter((s) => s.id !== "equipment").map((s, i) => (
              <Reveal key={s.id} delay={i * 0.05}>
                <article className="flex h-full flex-col gap-3 rounded-card border border-line bg-surface p-7 fd-card shadow-card">
                  <p className="text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">{s.group}</p>
                  <h3 className="text-[length:calc(21px*var(--fd-body-scale))] font-semibold leading-snug tracking-tight md:min-h-[2lh]">{s.name}</h3>
                  <p className="text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">{s.desc}</p>
                  <p className="text-xs text-ink-2">{s.note}</p>
                  <AddToPlanButton id={s.id} tone="outline" className="mt-auto w-full" />
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AFTER-CARE */}
      <section id="aftercare" className="bg-night py-section text-white">
        <div className="mx-auto max-w-page px-6">
          <div className="grid gap-12 md:grid-cols-2 md:items-end">
            <Reveal>
              <Eyebrow dark>US After-care</Eyebrow>
              <h2 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-[length:calc(52px*var(--fd-heading-scale))]">
                Equipment down? Find a technician near you.
              </h2>
              <p className="mt-5 max-w-md text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed text-white/65">
                Florida, Georgia, North & South Carolina. Response times will be shown once coverage is confirmed.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <ZipLookup dark id="zip-a" />
            </Reveal>
          </div>
          <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ROUTES.map((r, i) => (
              <Reveal key={r.t} delay={i * 0.05}>
                <a
                  href="#aftercare"
                  data-demo={r.t}
                  className="group flex h-full min-h-[170px] flex-col rounded-card border border-night-line bg-night-2 p-6 transition-colors hover:border-glow/50 fd-card shadow-card"
                >
                  <span className="text-lg font-semibold">{r.t}</span>
                  <span className="mt-2 text-sm leading-relaxed text-white/60">{r.d}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-glow">
                    {r.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    {r.sample && <Sample dark />}
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* LOCATIONS + RESOURCES */}
      <section id="resources" className="mx-auto max-w-page px-6 py-section">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] md:text-[length:calc(44px*var(--fd-heading-scale))]">Where we work</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {LOCATIONS.map((l, i) => (
            <Reveal key={l.t} delay={i * 0.06}>
              <a href="#resources" data-demo={`The ${l.t} page`} className="group block h-full rounded-card border border-line p-7 transition-colors hover:border-ink/20 fd-card shadow-card">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    l.status === "Coming soon" ? "bg-mist text-ink-2" : "bg-brand-tint text-brand"
                  }`}
                >
                  {l.status}
                </span>
                {l.sample && <Sample />}
                <p className="mt-5 text-2xl font-semibold tracking-tight">{l.t}</p>
                <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">{l.d}</p>
              </a>
            </Reveal>
          ))}
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="flex h-full flex-col rounded-panel bg-brand-tint p-10">
              <h3 className="text-[length:calc(28px*var(--fd-heading-scale))] font-semibold leading-tight tracking-tight md:min-h-[3lh] lg:min-h-[2lh]">Refer a dentist. Get 10% off your next purchase.</h3>
              <p className="mt-3 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">
                Share your link. When their first order ships, your next order is 10% off, up to $5,000 per referral.<Sample />
              </p>
              <a href="#resources" data-demo="Referral links" className="mt-auto inline-flex min-h-11 items-center gap-1 self-start pt-6 font-semibold text-brand hover:underline">
                Get my referral link <ArrowRight className="size-4" />
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.06}>
            <div className="flex h-full flex-col rounded-panel bg-mist p-10">
              <h3 className="text-[length:calc(28px*var(--fd-heading-scale))] font-semibold leading-tight tracking-tight md:min-h-[3lh] lg:min-h-[2lh]">Startup guides by state</h3>
              <p className="mt-3 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">
                Licensing, permits, lease markets and real costs, written by dentists for Florida, Georgia and the Carolinas.
              </p>
              <a href="#resources" data-demo="The resource library" className="mt-auto inline-flex min-h-11 items-center gap-1 self-start pt-6 font-semibold text-brand hover:underline">
                Browse resources <ArrowRight className="size-4" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section id="book" className="bg-brand px-6 py-section text-center text-white">
        <Reveal>
          <h2 className="mx-auto max-w-[780px] text-4xl font-semibold leading-[1.05] tracking-[-0.03em] md:text-[length:calc(60px*var(--fd-heading-scale))]">
            Build your Practice Plan. We’ll handle the rest.
          </h2>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={() => plan.setOpen(true)}
              className="h-13 rounded-btn bg-surface px-7 text-base font-semibold text-brand transition-colors hover:bg-white/90"
            >
              Open my Practice Plan
            </button>
            <a
              href="#book"
              data-demo="Call booking"
              className="inline-flex h-13 items-center justify-center rounded-btn border border-white/40 px-7 text-base font-medium hover:bg-white/10"
            >
              Book a call
            </a>
          </div>
        </Reveal>
      </section>

      <Faq />
      </main>
      <Footer />

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-white/90 p-3 backdrop-blur-xl md:hidden">
        <button
          onClick={() => plan.setOpen(true)}
          className="h-12 flex-1 rounded-control border border-line text-sm font-semibold"
        >
          My Plan ({plan.items.length})
        </button>
        <a href="#book" className="flex h-12 flex-1 items-center justify-center rounded-control bg-ink text-sm font-semibold text-white">
          Book a call
        </a>
      </div>
    </div>
  );
}
