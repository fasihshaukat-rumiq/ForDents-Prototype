import { redirect } from "next/navigation";
import { IS_SINGLE, SINGLE_HOME } from "@/lib/site-mode";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScaledFrame } from "./scaled-frame";

export const metadata = { title: "Hero options for review", robots: { index: false, follow: false } };

const OPTIONS = [
  {
    id: "a",
    name: "A · Apple with a price tag",
    recommended: true,
    why: ["Follows the research best practice: a plain headline, one clear button, a price you can see, trust checks and the film.", "Keeps our look and the scroll-zoom film, and still follows the Dev Tools hero layout."],
  },
  {
    id: "b",
    name: "B · Pick your path",
    why: ["Lets dentists self-select (Opening, Buying, Expanding) without a gate; the choice also sets the journey section.", "Can duplicate the journey section below it, so it earns its place only if people use the chips."],
  },
  {
    id: "c",
    name: "C · Founder-led",
    why: ["The strongest trust signal: a dentist founder, a quote and a planning call as the main action.", "Needs a photo shoot before it can ship; today it shows a placeholder."],
  },
  {
    id: "d",
    name: "D · Calculator first",
    why: ["The most self-serve: a visitor sees a monthly figure before talking to anyone, and the choice carries down to the calculator.", "Heavier on the first screen, and the film moves below the card."],
  },
] as const;

export default function HeroesPage() {
  if (IS_SINGLE) redirect(SINGLE_HOME);
  return (
    <main className="min-h-screen bg-mist px-6 py-16 text-ink">
      <div className="mx-auto max-w-[1280px]">
        <Link href="/" className="inline-flex min-h-11 items-center text-[length:calc(14px*var(--fd-body-scale))] font-medium text-brand">
          ← All variants
        </Link>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">Hero options for review</h1>
        <p className="mt-3 max-w-[680px] text-lg text-ink-2">
          Four versions of the top of the homepage. Each preview shows the first screen only. Values with an amber “Sample” tag are illustrative until confirmed.
        </p>

        <div className="mt-12 space-y-16">
          {OPTIONS.map((o) => {
            const url = `/home?hero=${o.id}&demo=1`;
            return (
              <section key={o.id} aria-labelledby={`hero-${o.id}`}>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 id={`hero-${o.id}`} className="text-2xl font-semibold tracking-tight">{o.name}</h2>
                  {"recommended" in o && <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-xs font-semibold text-brand">Recommended</span>}
                </div>
                <ul className="mt-2 max-w-[760px] space-y-1 text-[length:calc(16px*var(--fd-body-scale))] text-ink-2">
                  {o.why.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
                <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_auto]">
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-[0.1em] text-ink-2">Desktop · 1440 × 900</p>
                    <ScaledFrame src={url} title={`Option ${o.id.toUpperCase()}, desktop`} w={1440} h={900} maxWidth={860} />
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-[0.1em] text-ink-2">Phone · 390 × 844</p>
                    <ScaledFrame src={url} title={`Option ${o.id.toUpperCase()}, phone`} w={390} h={844} maxWidth={300} />
                  </div>
                </div>
                <Link href={`/home?hero=${o.id}`} className="group mt-5 inline-flex min-h-11 items-center gap-1 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-brand">
                  Open full page <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
