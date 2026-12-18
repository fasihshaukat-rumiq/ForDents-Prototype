"use client";

import * as React from "react";
import { Armchair, CalendarCheck, FileText, KeyRound, Scale, ShieldCheck, Stethoscope, UserRound, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { GLYPH_KEYS, GLYPHS, LabIcon, linePx, type GlyphKey, type Style, type Tone } from "./lab-icons";
import s from "./lab.module.css";
import { GLYPH_KEYS as ALL_KEYS, GLYPHS as ALL_GLYPHS } from "@/components/site/brand-icons/glyphs";

/* What the site uses today for the same eight ideas (lucide, stroke 1.5). Stethoscope stands in for the tooth: the site has no tooth. */
const TODAY: Record<GlyphKey, LucideIcon> = {
  tooth: Stethoscope,
  chair: Armchair,
  key: KeyRound,
  contract: FileText,
  contact: UserRound,
  neutral: Scale,
  visit: CalendarCheck,
  aftercare: ShieldCheck,
};

type StyleDef = { id: Style; name: string; role: string; where: string; sizes: number[]; home: number; bgs: string; line: string };

const STYLES: StyleDef[] = [
  {
    id: "A",
    name: "A · Fine line, gold detail",
    role: "Small, everyday UI",
    where: "Buttons, lists, header, footer, timeline, calculator, form rows",
    sizes: [16, 20, 24, 32],
    home: 24,
    bgs: "Cream, white, navy",
    line: "A navy line with round ends: 1.5px at 16, 2px at 20–32, so it weighs about as much as the label beside it. On navy, one glow line on the part that carries the meaning; on cream and white that detail is navy below 24px and a small solid gold shape from 24px. Drawn only at 16, 20, 24 and 32px; in a tile the glyph is about half the tile (20 in 32, 24 in 40, 32 in 48).",
  },
  {
    id: "B",
    name: "B · Duotone, gold body",
    role: "Medium icons on light sections",
    where: "Service cards, Starter Packs, booking options",
    sizes: [24, 32, 40, 48],
    home: 40,
    bgs: "Cream and white only",
    line: "The same navy line, all navy, over one solid gold body shape. Warmer and fuller; never below 24px.",
  },
  {
    id: "C",
    name: "C · Gold arch emblem",
    role: "Large feature icons",
    where: "Trust strip, big highlight cards, After-care promise",
    sizes: [40, 48, 64, 96],
    home: 64,
    bgs: "Navy first, cream allowed",
    line: "A thin gold arch with the A glyph, gold detail included, set at its optical centre. 48px on the trust strip, with the detailed 24px glyph (2px line, detail lines at least 1.5px). Never below 40px.",
  },
];

const SURFACES: { id: string; label: string; tone: Tone; cls: string; text: string }[] = [
  { id: "cream", label: "On cream", tone: "light", cls: "bg-mist", text: "text-ink-2" },
  { id: "white", label: "On white", tone: "light", cls: "bg-white ring-1 ring-inset ring-line/60", text: "text-ink-2" },
  { id: "navy", label: "On navy", tone: "dark", cls: "bg-night", text: "text-white/70" },
];

const EYEBROW = "text-xs font-semibold tracking-[0.12em] uppercase";

/** Plays the draw-on once when the block first scrolls into view; Replay plays it again. */
function useDrawOn() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [run, setRun] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setRun((n) => (n === 0 ? 1 : n));
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, run, replay: () => setRun((n) => n + 1) };
}

export function IconsLab() {
  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-10 md:px-8 md:py-16">
      <header className="max-w-2xl">
        <p className={cn(EYEBROW, "tracking-[0.14em] text-ink-3")}>Local preview · not linked</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink md:text-4xl">Icons lab</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-2">
          One For Dents icon system in three treatments. Each place on the site always gets the same one. Every icon is drawn twice: a
          simple version for 16–20px and a detailed one for 40px and up.
        </p>
      </header>

      <UsageRules />
      <BeforeAfter />

      {STYLES.map((d) => (
        <StyleBlock key={d.id} d={d} />
      ))}
      <FullSet />
    </main>
  );
}

/* ---------- Usage rules ---------- */

function UsageRules() {
  const { ref, run } = useDrawOn();
  return (
    <section className="mt-10" aria-labelledby="rules-h">
      <h2 id="rules-h" className="text-2xl font-semibold tracking-tight text-ink">
        Usage rules
      </h2>
      <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-2">The place decides the style. Never mix two styles in one group.</p>
      {/* Each card spans five shared rows (subgrid), so headings, the three facts and the example boxes line up across cards. */}
      <div ref={ref} key={run} className={cn("mt-6 grid gap-4 md:grid-cols-3 md:gap-y-0", run > 0 && s.play)}>
        {STYLES.map((d) => (
          <article key={d.id} className="flex flex-col rounded-card bg-white p-5 ring-1 ring-inset ring-line/60 md:row-span-5 md:grid md:grid-rows-subgrid md:gap-y-0">
            <div>
              <p className={cn(EYEBROW, "text-ink-3")}>{d.role}</p>
              <h3 className="mt-1 text-lg font-semibold text-ink">{d.name}</h3>
            </div>
            {(
              [
                ["Where", d.where],
                ["Sizes", `${d.sizes.join(" · ")}px`],
                ["Backgrounds", d.bgs],
              ] as const
            ).map(([t, v], i) => (
              <dl key={t} className={cn("grid grid-cols-[5.5rem_1fr] gap-x-3 text-sm", i === 0 ? "mt-3" : "mt-1.5")}>
                <dt className="text-ink-3">{t}</dt>
                <dd className="text-ink-2 tabular-nums">{v}</dd>
              </dl>
            ))}
            {/* A grid wrapper stretches the example box to the shared row height. */}
            <div className="mt-5 grid">
              <RuleExample id={d.id} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function RuleExample({ id }: { id: Style }) {
  if (id === "A") {
    const rows: { k: GlyphKey; t: string }[] = [
      { k: "visit", t: "Showroom visit, Orlando" },
      { k: "contract", t: "One contract for everything" },
      { k: "aftercare", t: "Next-day service" },
    ];
    return (
      <div className="h-full rounded-card-sm bg-mist p-4">
        <ul className="flex flex-col gap-3">
          {rows.map((r) => (
            <li key={r.k} className={cn("flex items-center gap-3 text-sm text-ink", s.lift)}>
              <LabIcon style="A" name={r.k} size={20} className="shrink-0" />
              {r.t}
            </li>
          ))}
        </ul>
        <span className={cn("mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-brand pr-4 pl-3.5 text-sm font-medium text-white", s.lift)}>
          <LabIcon style="A" name="visit" size={16} tone="dark" />
          Book a visit
        </span>
      </div>
    );
  }
  if (id === "B") {
    return (
      <div className={cn("h-full rounded-card-sm bg-mist p-4", s.lift)}>
        <LabIcon style="B" name="chair" size={40} />
        <p className="mt-3 text-base font-semibold text-ink">Equipment</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-2">Chairs, imaging and sterilisation, chosen for your rooms.</p>
      </div>
    );
  }
  return (
    <div className={cn("flex h-full items-center gap-4 rounded-card-sm bg-night p-4", s.lift)}>
      <LabIcon style="C" name="neutral" size={64} tone="dark" className="shrink-0" />
      <div>
        <p className="text-base font-semibold text-white">Vendor-neutral</p>
        <p className="mt-1 text-sm leading-relaxed text-white/70">We recommend what fits, not one brand.</p>
      </div>
    </div>
  );
}

/* ---------- Before / after ---------- */

function BeforeAfter() {
  const { ref, run } = useDrawOn();
  const rows: { label: string; size: number; render: (k: GlyphKey) => React.ReactNode }[] = [
    {
      label: "Before · lucide 24",
      size: 24,
      render: (k) => {
        const I = TODAY[k];
        return <I aria-hidden className="size-6 text-brand" strokeWidth={1.5} />;
      },
    },
    { label: "After · A 24", size: 24, render: (k) => <LabIcon style="A" name={k} size={24} /> },
    { label: "After · B 40", size: 40, render: (k) => <LabIcon style="B" name={k} size={40} /> },
    { label: "After · C 64", size: 64, render: (k) => <LabIcon style="C" name={k} size={64} /> },
  ];
  return (
    <section className="mt-14 md:mt-20" aria-labelledby="ba-h">
      <h2 id="ba-h" className="text-2xl font-semibold tracking-tight text-ink">
        Before and after
      </h2>
      <div ref={ref} key={run} className={cn("mt-6 rounded-card bg-white p-5 ring-1 ring-inset ring-line/60", run > 0 && s.play)}>
        <ul className="mb-4 hidden grid-cols-[9rem_repeat(8,1fr)] md:grid">
          <li />
          {GLYPH_KEYS.map((k) => (
            <li key={k} className="text-center text-xs text-ink-3">
              {GLYPHS[k].label}
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-6 md:gap-4">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-3 md:grid md:grid-cols-[9rem_1fr] md:items-center">
              <p className={cn(EYEBROW, "text-ink-3")}>{r.label}</p>
              <ul className={cn("grid place-items-center gap-y-3", r.size >= 40 ? "grid-cols-4 md:grid-cols-8" : "grid-cols-8")}>
                {GLYPH_KEYS.map((k) => (
                  <li key={k} className={cn("grid place-items-center", s.lift)} title={GLYPHS[k].label}>
                    {r.render(k)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- One style ---------- */

function StyleBlock({ d }: { d: StyleDef }) {
  const { ref, run, replay } = useDrawOn();
  const bigTone: Tone = d.id === "C" ? "dark" : "light";
  // B is never used on navy, so its second panel is cream instead (no muddy navy version is shown).
  const onNavy = d.id !== "B";
  const panels: { id: string; tone: Tone; bg: string }[] = [
    { id: "white", tone: "light", bg: "bg-white ring-1 ring-inset ring-line/60" },
    onNavy ? { id: "navy", tone: "dark", bg: "bg-night" } : { id: "cream", tone: "light", bg: "bg-mist" },
  ];
  const qaPanels: { id: string; tone: Tone; bg: string; label: string }[] = [
    { id: "cream", tone: "light", bg: "bg-mist", label: "on cream" },
    onNavy
      ? { id: "navy", tone: "dark", bg: "bg-night", label: "on navy" }
      : { id: "white", tone: "light", bg: "bg-white ring-1 ring-inset ring-line/60", label: "on white" },
  ];
  return (
    <section className="mt-14 md:mt-20" aria-labelledby={`st-${d.id}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className={cn(EYEBROW, "text-ink-3")}>{d.role}</p>
          <h2 id={`st-${d.id}`} className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            {d.name}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-ink-2">{d.line}</p>
        </div>
        <button
          type="button"
          onClick={replay}
          className="inline-flex h-11 shrink-0 items-center justify-center self-start rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors hover:bg-brand-hover md:self-auto"
        >
          Replay draw-on
        </button>
      </div>

      <div ref={ref} key={run} className={cn(run > 0 && s.play)}>
        {/* Surfaces, at the style's usual size */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {SURFACES.map((sf) =>
            d.id === "B" && sf.tone === "dark" ? (
              // B is a light-section style: no navy version is drawn, so none is shown.
              <div key={sf.id} className={cn("flex flex-col justify-center rounded-card p-5", sf.cls)}>
                <p className={cn(EYEBROW, "text-white/60")}>{sf.label} · not used</p>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  B is for cream and white sections only. On navy, medium and large icons use C, the gold arch.
                </p>
              </div>
            ) : (
            <div key={sf.id} className={cn("rounded-card p-5", sf.cls)}>
              <p className={cn(EYEBROW, sf.tone === "dark" ? "text-white/60" : "text-ink-3")}>
                {sf.label} · {d.home}px
              </p>
              <ul className="mt-4 grid grid-cols-4 gap-x-2 gap-y-5">
                {GLYPH_KEYS.map((k) => (
                  <li key={k} className={cn("flex flex-col items-center gap-2 text-center", s.lift)}>
                    <LabIcon style={d.id} name={k} size={d.home} tone={sf.tone} />
                    <span className={cn("text-xs leading-tight", sf.text)}>{GLYPHS[k].label}</span>
                  </li>
                ))}
              </ul>
            </div>
            ),
          )}
        </div>

        {/* Size ladder: the sizes this style is allowed at */}
        <div className={cn("mt-4 grid gap-4", Math.max(...d.sizes) * 8 <= 400 && "lg:grid-cols-2")}>
          {panels.map(({ id, tone, bg }) => (
            <div key={id} className={cn("rounded-card p-5", bg)}>
              <p className={cn(EYEBROW, tone === "dark" ? "text-white/60" : "text-ink-3")}>Sizes {d.sizes.join(" · ")}</p>
              <div className="mt-4 flex flex-col gap-4">
                {d.sizes.map((px) => (
                  <div key={px} className="flex flex-col gap-2">
                    <span className={cn("text-xs tabular-nums", tone === "dark" ? "text-white/60" : "text-ink-3")}>
                      {px}px · {px <= 20 ? "simple" : px >= 40 ? "detailed" : "standard"} drawing ·{" "}
                      {d.id === "C" ? `${px <= 48 ? 1 : px <= 80 ? 1.5 : 2}px frame` : `${linePx(px)}px line`}
                    </span>
                    <ul className={cn("grid place-items-center gap-y-3", px >= 80 ? "grid-cols-2 sm:grid-cols-4 lg:grid-cols-8" : px >= 40 ? "grid-cols-4 sm:grid-cols-8" : "grid-cols-8")}>
                      {GLYPH_KEYS.map((k) => (
                        <li key={k} className={cn("grid place-items-center", s.lift)}>
                          <LabIcon style={d.id} name={k} size={px} tone={tone} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Craft: 128px, the detailed drawing */}
        <div className={cn("mt-4 rounded-card p-5", bigTone === "dark" ? "bg-night" : "bg-mist")}>
          <p className={cn(EYEBROW, bigTone === "dark" ? "text-white/60" : "text-ink-3")}>Detail · 128px</p>
          <ul className="mt-4 grid grid-cols-2 gap-6 md:grid-cols-4">
            {GLYPH_KEYS.map((k) => (
              <li key={k} className={cn("flex flex-col items-center gap-2", s.lift)}>
                <LabIcon style={d.id} name={k} size={128} tone={bigTone} className="h-auto w-full max-w-32" />
                <span className={cn("text-xs", bigTone === "dark" ? "text-white/70" : "text-ink-2")}>{GLYPHS[k].label}</span>
              </li>
            ))}
          </ul>
        </div>
        {/* QA: the 128px drawing magnified 2x, so every join, gap and fill edge can be inspected. */}
        <div className="mt-4 grid gap-4">
          {qaPanels.map(({ id, tone, bg, label }) => (
            <div key={id} className={cn("rounded-card p-5", bg)}>
              <p className={cn(EYEBROW, tone === "dark" ? "text-white/60" : "text-ink-3")}>QA · 256px · the 128px drawing at 2× · {label}</p>
              <ul className="mt-4 grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {GLYPH_KEYS.map((k) => (
                  <li key={k} className="flex flex-col items-center gap-2">
                    <LabIcon style={d.id} name={k} size={128} tone={tone} className="size-64 max-w-full" />
                    <span className={cn("text-xs", tone === "dark" ? "text-white/70" : "text-ink-2")}>{GLYPHS[k].label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Full set (homepage rollout) ---------- */

/** Every glyph the site uses, in each style at its sizes, plus a 128px row for checking the drawing. */
function FullSet() {
  const { ref, run, replay } = useDrawOn();
  return (
    <section className="mt-14 md:mt-20" aria-labelledby="full-h">
      <div className="flex items-end justify-between gap-4">
        <h2 id="full-h" className="text-2xl font-semibold tracking-tight text-ink">
          Full set · homepage rollout
        </h2>
        <button type="button" onClick={replay} className="text-sm font-medium text-brand underline underline-offset-4">
          Replay
        </button>
      </div>
      <div ref={ref} key={run} className={cn("mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3", run > 0 && s.play)}>
        {ALL_KEYS.map((k) => (
          <article key={k} className="rounded-card bg-white p-4 ring-1 ring-inset ring-line/60">
            <p className="text-sm font-semibold text-ink">{ALL_GLYPHS[k].label}</p>
            <p className="text-xs text-ink-3">{ALL_GLYPHS[k].meaning}</p>
            <div className="mt-3 flex items-end gap-3">
              <LabIcon style="A" name={k} size={16} />
              <LabIcon style="A" name={k} size={20} />
              <LabIcon style="A" name={k} size={24} />
              <LabIcon style="B" name={k} size={48} />
              <span className="rounded-lg bg-night p-1">
                <LabIcon style="C" name={k} size={48} tone="dark" />
              </span>
            </div>
            <div className="mt-3 flex items-end gap-3">
              <LabIcon style="A" name={k} size={128} />
              <LabIcon style="B" name={k} size={96} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
