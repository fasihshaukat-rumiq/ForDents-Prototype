import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Phone, Truck, Video, Wrench } from "lucide-react";
import { PHASES } from "@/lib/data";
import { PHASE_ICONS } from "@/lib/phase-icons";
import { Eyebrow, Logo, Sample } from "@/components/site/shared";
import { StyleguidePacks } from "./packs";

export const metadata: Metadata = { title: "For Dents — Style guide" };

/*
  Every colour, type style, component and icon, drawn with the live --fd-* settings.
  Change anything in Dev Tools (Alt+D) and this page follows.
*/

const COLORS = [
  { n: "brand", c: "bg-brand", t: "text-white", note: "Buttons, links" },
  { n: "brand-hover", c: "bg-brand-hover", t: "text-white", note: "Button hover" },
  { n: "brand-tint", c: "bg-brand-tint", t: "text-ink", note: "Light brand fills" },
  { n: "glow", c: "bg-glow", t: "text-ink", note: "Accent on dark" },
  { n: "ink", c: "bg-ink", t: "text-white", note: "Text" },
  { n: "ink-2", c: "bg-ink-2", t: "text-white", note: "Secondary text" },
  { n: "ink-3", c: "bg-ink-3", t: "text-white", note: "Muted text" },
  { n: "line", c: "bg-line", t: "text-ink", note: "Borders" },
  { n: "mist", c: "bg-mist ring-1 ring-line", t: "text-ink", note: "Soft background" },
  { n: "surface", c: "bg-surface ring-1 ring-line", t: "text-ink", note: "Page background" },
  { n: "night", c: "bg-night", t: "text-white", note: "Dark sections" },
  { n: "night-2", c: "bg-night-2", t: "text-white", note: "Dark cards" },
  { n: "night-line", c: "bg-night-line", t: "text-white", note: "Dark borders" },
];

const H = "tracking-[-0.02em] font-semibold";
const TYPE: { name: string; spec: string; cls: string; text: string }[] = [
  { name: "Heading 1", spec: "56px · semibold", cls: `text-[length:calc(56px*var(--fd-heading-scale))] leading-[1.05] ${H}`, text: "Where are you today?" },
  { name: "Heading 2", spec: "40px · semibold", cls: `text-[length:calc(40px*var(--fd-heading-scale))] ${H}`, text: "Every operatory, priced up front." },
  { name: "Heading 3", spec: "24px · semibold", cls: `text-[length:calc(24px*var(--fd-heading-scale))] ${H}`, text: "Essential Starter Pack" },
  { name: "Body large", spec: "19px · regular", cls: "text-[length:calc(19px*var(--fd-body-scale))] leading-relaxed text-ink-2", text: "Pick your stage to see the phases ahead. One team covers all of them." },
  { name: "Body", spec: "15px · regular", cls: "text-[length:calc(15px*var(--fd-body-scale))]", text: "Installation, staff training and warranty included in every pack." },
  { name: "Small", spec: "14px · regular", cls: "text-[length:calc(14px*var(--fd-body-scale))] text-ink-2", text: "Best for: first practice, 2 operatories" },
  { name: "Caption", spec: "13px · regular", cls: "text-[length:calc(13px*var(--fd-body-scale))] text-ink-3", text: "Free PDF · 12 pages" },
  { name: "Section label", spec: "13px · uppercase", cls: "fd-eyebrow text-[length:calc(13px*var(--fd-body-scale))] font-medium uppercase tracking-[0.12em] text-brand", text: "Financing" },
];

function Block({ title, children, id }: { title: string; children: React.ReactNode; id: string }) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-line pt-10">
      <h2 className="text-[length:calc(28px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em]">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function StyleGuide() {
  return (
    <main className="min-h-screen bg-surface px-6 py-14 text-ink">
      <div className="mx-auto max-w-[1100px] space-y-12">
        <header>
          <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-[length:calc(14px*var(--fd-body-scale))] text-brand hover:underline">
            <ArrowLeft className="size-4" /> All pages
          </Link>
          <Eyebrow className="mt-4">For Dents · Style guide</Eyebrow>
          <h1 className="mt-3 text-[length:calc(48px*var(--fd-heading-scale))] font-semibold leading-[1.05] tracking-[-0.03em]">Every style, as it is right now.</h1>
          <p className="mt-4 max-w-[640px] text-[length:calc(17px*var(--fd-body-scale))] leading-relaxed text-ink-2">
            Open Dev Tools (Alt+D) and change colours, type, shape or content. This page updates with you.
          </p>
          <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[length:calc(14px*var(--fd-body-scale))]">
            {["Colours", "Type", "Buttons", "Cards", "Badges", "Inputs", "Icons", "Shape and depth"].map((l) => (
              <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`} className="inline-flex min-h-11 items-center text-brand hover:underline">
                {l}
              </a>
            ))}
          </nav>
        </header>

        <Block id="colours" title="Colours">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {COLORS.map((c) => (
              <div key={c.n} className="overflow-hidden rounded-card-sm ring-1 ring-line">
                <div className={`flex h-20 items-end p-3 ${c.c} ${c.t}`}>
                  <span className="font-mono text-[12px]">{c.n}</span>
                </div>
                <p className="px-3 py-2 text-[length:calc(12px*var(--fd-body-scale))] text-ink-2">{c.note}</p>
              </div>
            ))}
          </div>
        </Block>

        <Block id="type" title="Type">
          <div className="divide-y divide-line rounded-card ring-1 ring-line">
            {TYPE.map((t) => (
              <div key={t.name} className="grid gap-2 p-5 md:grid-cols-[180px_1fr] md:items-baseline md:gap-6">
                <div>
                  <p className="text-[length:calc(13px*var(--fd-body-scale))] font-semibold">{t.name}</p>
                  <p className="font-mono text-[11px] text-ink-3">{t.spec}</p>
                </div>
                <p className={t.cls}>{t.text}</p>
              </div>
            ))}
            <div className="grid gap-2 p-5 md:grid-cols-[180px_1fr] md:items-baseline md:gap-6">
              <div>
                <p className="text-[length:calc(13px*var(--fd-body-scale))] font-semibold">Link</p>
                <p className="font-mono text-[11px] text-ink-3">brand · hover underline</p>
              </div>
              <a href="#type" className="inline-flex min-h-11 items-center gap-1 text-[length:calc(17px*var(--fd-body-scale))] text-brand hover:underline">
                Browse all 14 equipment categories <ChevronRight className="size-4" />
              </a>
            </div>
            <div className="grid gap-2 p-5 md:grid-cols-[180px_1fr] md:items-baseline md:gap-6">
              <div>
                <p className="text-[length:calc(13px*var(--fd-body-scale))] font-semibold">Number</p>
                <p className="font-mono text-[11px] text-ink-3">28px · tabular</p>
              </div>
              <p className="text-[length:calc(28px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] tabular-nums">$85k – $120k</p>
            </div>
          </div>
        </Block>

        <Block id="buttons" title="Buttons">
          <div className="flex flex-wrap items-center gap-4">
            <button className="inline-flex h-11 items-center rounded-full bg-brand px-6 text-[length:calc(17px*var(--fd-body-scale))] font-medium text-white hover:bg-brand-hover">Primary</button>
            <button className="inline-flex h-11 items-center rounded-full border border-line px-6 text-[length:calc(17px*var(--fd-body-scale))] font-medium hover:border-ink/30">Secondary</button>
            <button className="inline-flex min-h-11 items-center gap-1 text-[length:calc(17px*var(--fd-body-scale))] text-brand hover:underline">
              Text button <ChevronRight className="size-4" />
            </button>
            <button disabled className="inline-flex h-11 items-center rounded-full bg-ink-3/60 px-6 text-[length:calc(17px*var(--fd-body-scale))] font-medium text-white disabled:cursor-not-allowed">Disabled</button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-card bg-night p-6">
            <button className="inline-flex h-11 items-center rounded-full bg-glow px-6 text-[length:calc(17px*var(--fd-body-scale))] font-medium text-ink">On dark</button>
            <button className="inline-flex h-11 items-center rounded-full border border-white/25 px-6 text-[length:calc(17px*var(--fd-body-scale))] font-medium text-white">Secondary on dark</button>
          </div>
        </Block>

        <Block id="cards" title="Cards">
          <StyleguidePacks />
        </Block>

        <Block id="badges" title="Badges">
          <div className="flex flex-wrap items-center gap-4">
            <span className="rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Most chosen</span>
            <span className="rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">Launch market</span>
            <span className="inline-flex items-center">
              <span className="text-[length:calc(15px*var(--fd-body-scale))]">Priced value</span>
              <Sample />
            </span>
            <span className="rounded-md bg-night p-2">
              <Sample dark />
            </span>
          </div>
          <p className="mt-3 text-[length:calc(13px*var(--fd-body-scale))] text-ink-3">The Sample tag disappears only when “Presenting” is on (Dev Tools &gt; Content).</p>
        </Block>

        <Block id="inputs" title="Inputs">
          <div className="grid max-w-[520px] gap-4">
            <div>
              <label htmlFor="sg-zip" className="text-sm text-ink-2">Practice ZIP code</label>
              <input id="sg-zip" placeholder="e.g. 32801" className="mt-2 h-13 w-full rounded-control border border-line bg-surface px-4 text-base outline-none transition focus:border-brand focus:ring-3 focus:ring-glow/40" />
            </div>
            <div>
              <label htmlFor="sg-err" className="text-sm text-ink-2">With an error</label>
              <input id="sg-err" aria-invalid defaultValue="123" aria-describedby="sg-err-msg" className="mt-2 h-13 w-full rounded-control border border-red-600 bg-surface px-4 text-base outline-none" />
              <p id="sg-err-msg" className="mt-2 text-sm text-red-700">Enter a 5-digit ZIP code.</p>
            </div>
          </div>
        </Block>

        <Block id="icons" title="Icons">
          <p className="mb-4 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">One icon per phase, used on the path, cards and roadmap.</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {PHASES.map((p) => {
              const Icon = PHASE_ICONS[p];
              return (
                <li key={p} className="flex flex-col items-center gap-2 rounded-card-sm bg-mist p-4 text-center">
                  <Icon className="size-6 text-brand" strokeWidth={1.75} />
                  <span className="text-[length:calc(13px*var(--fd-body-scale))]">{p}</span>
                </li>
              );
            })}
          </ul>
          <ul className="mt-3 flex flex-wrap gap-3">
            {[Video, Wrench, Truck, Phone].map((Icon, i) => (
              <li key={i} className="grid size-12 place-items-center rounded-card-sm bg-brand-tint">
                <Icon className="size-5 text-brand" strokeWidth={1.75} />
              </li>
            ))}
          </ul>
        </Block>

        <Block id="shape-and-depth" title="Shape and depth">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { n: "Small card", c: "rounded-card-sm" },
              { n: "Card", c: "rounded-card" },
              { n: "Panel", c: "rounded-panel" },
            ].map((s) => (
              <div key={s.n} className={`fd-card shadow-card ${s.c} flex h-28 items-end bg-surface p-4 ring-1 ring-line`}>
                <span className="text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">{s.n}</span>
              </div>
            ))}
          </div>
        </Block>

        <footer className="flex items-center justify-between border-t border-line pt-8">
          <Logo />
          <p className="text-[length:calc(13px*var(--fd-body-scale))] text-ink-3">Prototype only. Not for launch.</p>
        </footer>
      </div>
    </main>
  );
}
