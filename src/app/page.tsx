import { redirect } from "next/navigation";
import { IS_SINGLE, SINGLE_HOME } from "@/lib/site-mode";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const VARIANTS = [
  {
    href: "/a",
    letter: "A",
    name: "Editorial",
    desc: "Clean white page. Big centered headline, founder film, roadmap cards and a comparison table, then each service.",
    swatch: "bg-surface ring-1 ring-line",
    ink: "text-ink",
  },
  {
    href: "/b",
    letter: "B",
    name: "Guided",
    desc: "Starts with “Where are you in your practice journey?”. Stage tabs, vertical roadmap with add buttons, pack comparison table.",
    swatch: "bg-mist ring-1 ring-line",
    ink: "text-ink",
  },
  {
    href: "/c",
    letter: "C",
    name: "Studio",
    desc: "Dark and premium. Oversized type, service tiles you can add straight to your plan, light equipment band.",
    swatch: "bg-night",
    ink: "text-white",
  },
  {
    href: "/d",
    letter: "D",
    name: "Apple-style",
    desc: "Inspired by apple.com. A film that grows as you scroll, a highlights gallery, full-bleed service tiles and plan cards.",
    recommended: true,
    swatch: "bg-surface ring-2 ring-brand",
    ink: "text-ink",
  },
];

export default function Home() {
  if (IS_SINGLE) redirect(SINGLE_HOME);
  return (
    <main className="min-h-screen bg-mist px-6 py-20 text-ink">
      <div className="mx-auto max-w-[1100px]">
        <p className="text-[length:calc(13px*var(--fd-body-scale))] font-medium uppercase tracking-[0.12em] text-brand">For Dents · Homepage prototype</p>
        <h1 className="mt-4 max-w-[720px] text-5xl font-semibold leading-[1.05] tracking-[-0.035em] md:text-6xl">
          Four directions for the homepage.
        </h1>
        <p className="mt-5 max-w-[620px] text-lg leading-relaxed text-ink-2">
          Each one has the same content and a working My Practice Plan drawer. Your plan carries across variants, and
          the bar at the top of each page switches between them.
        </p>

        <Link
          href="/home"
          className="group mt-12 flex flex-col gap-6 rounded-[28px] bg-night p-8 text-white transition-transform hover:-translate-y-1 md:flex-row md:items-center md:p-10"
        >
          <div className="flex-1">
            <span className="rounded-full bg-glow px-2.5 py-1 text-xs font-semibold text-ink">New · for review</span>
            <p className="mt-4 text-3xl font-semibold tracking-tight">The combined homepage</p>
            <p className="mt-2 max-w-[620px] text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-white/70">
              D’s Apple-style look with B’s journey tour, priced Starter Packs, a payment calculator, how we get paid, an
              after-care promise and online booking.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-glow">
            Open the homepage <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        <p className="mt-14 text-sm font-medium uppercase tracking-[0.12em] text-ink-2">The four directions</p>
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {VARIANTS.map((v) => (
            <Link
              key={v.href}
              href={v.href}
              className="group flex flex-col overflow-hidden rounded-[28px] bg-surface ring-1 ring-line transition-all hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(11,17,20,0.08)]"
            >
              <div className={`flex aspect-[4/3] flex-col justify-end p-7 ${v.swatch}`}>
                <span className={`text-[length:calc(88px*var(--fd-heading-scale))] font-semibold leading-none tracking-[-0.05em] ${v.ink}`}>{v.letter}</span>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <p className="flex items-center gap-2 text-xl font-semibold tracking-tight">
                  {v.name}
                  {"recommended" in v && (
                    <span className="rounded-full bg-brand-tint px-2 py-0.5 text-xs font-semibold tracking-normal text-brand">Recommended</span>
                  )}
                </p>
                <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">{v.desc}</p>
                <span className="mt-auto inline-flex items-center pt-6 gap-1 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-brand">
                  Open variant {v.letter} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <Link
          href="/heroes"
          className="group mt-8 mr-8 inline-flex min-h-11 items-center gap-1 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-brand"
        >
          Hero options for review <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link
          href="/styleguide"
          className="group mt-8 inline-flex min-h-11 items-center gap-1 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-brand"
        >
          Style guide <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>

        <p className="mt-6 text-sm text-ink-2">
          Values with an amber “Sample” tag are illustrative until confirmed. Photos and clips are stand-ins until the
          brand shoot.
        </p>
      </div>
    </main>
  );
}
