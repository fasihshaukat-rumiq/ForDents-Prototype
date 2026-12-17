"use client";

import * as React from "react";
import { HeroTagline } from "../shared/hero-tagline";
import { FX_GRADIENTS, HERO_ACCENT, HERO_SUB_GLOW } from "@/components/motion/fx";
import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLayout } from "@/components/devtools/tweaks-provider";
import { MediaPlaceholder, Reveal, Sample } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import {
  EstimatorCard,
  FounderPhoto,
  H1_TEXT,
  PathChips,
  PriceLine,
  PrimaryButton,
  QuoteCard,
  ProofStrip,
  SecondaryLink,
  SUB_TEXT,
  useHeroOption,
  usePathCopy,
} from "../shared/hero-parts";

/*
  The four /home hero options, desktop (768px and up). Phones: components/home/mobile/hero.tsx.
  Option picked in Dev Tools > Layout > Hero option, or ?hero=a|b|c|d for one visit.
*/

const EYEBROW = "text-[length:calc(19px*var(--fd-body-scale))] font-semibold text-brand md:text-[length:calc(21px*var(--fd-body-scale))]";
const H1 = "font-semibold tracking-[-0.025em]";
// leading goes last: tailwind-merge drops an earlier leading-* when a later text-[length] follows it.
const h1cls = (...extra: Parameters<typeof cn>) => cn(H1, ...extra, "leading-[1.05]");
const SUB = "text-[length:calc(20px*var(--fd-body-scale))] leading-snug text-ink-2 md:text-[length:calc(22px*var(--fd-body-scale))]";

export function HeroOptionsDesktop() {
  const option = useHeroOption();
  const layout = useLayout().hero;
  if (option === "b") return <CentredHero option="b" />;
  if (option === "c") return <FounderHero />;
  if (option === "d") return <CalculatorHero />;
  if (layout === "video") return <VideoHero />;
  if (layout) return <AltHero layout={layout} />;
  return <CentredHero option="a" />;
}

/* ---------- Film ---------- */

function FilmContent({ small }: { small?: boolean }) {
  return (
    <>
      <MediaPlaceholder label="Founder film" media="filmOperatory" priority className="absolute inset-0 rounded-none" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,rgb(0_0_0/0.55),rgb(0_0_0/0.25))]" />
      <div className="relative flex h-full flex-col items-center justify-center gap-3 px-6 text-white">
        <button
          data-demo="The founder film"
          aria-label="Play founder film"
          className={cn("grid place-items-center rounded-full bg-white/15 backdrop-blur-md transition-transform hover:scale-105", small ? "size-14" : "size-16")}
        >
          <Play className="ml-1 size-6 fill-white" />
        </button>
        <p className="text-[length:calc(16px*var(--fd-body-scale))] text-white/85">Dr. Sheryar Khan on why For Dents exists</p>
        <p className="text-xs text-white/65">
          Stand-in footage · founder film in production
          <Sample dark />
        </p>
      </div>
    </>
  );
}

/** The founder film, wide and short so the next section shows above the fold. Grows on scroll (clip-path corners, no spring). */
function ZoomFilm({ compact }: { compact?: boolean }) {
  const fx = useFx();
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.84, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [56, 28]);
  const clipPath = useMotionTemplate`inset(0 round ${radius}px)`;
  return (
    <div ref={ref} className="mx-auto mt-6 max-w-[1280px] px-4">
      <motion.div
        style={fx ? { scale, clipPath } : { scale: 1, clipPath: "inset(0 round 28px)" }}
        className={cn("relative overflow-hidden bg-night", compact ? "h-[clamp(140px,19vh,260px)]" : "h-[clamp(180px,24vh,320px)]")}
      >
        <FilmContent small />
      </motion.div>
    </div>
  );
}

function StillFilm({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-[28px] bg-night", className)}>
      <FilmContent small />
    </div>
  );
}

/* ---------- Options A (centred) and B ---------- */

function CentredHero({ option }: { option: "a" | "b" }) {
  const path = usePathCopy();
  return (
    <section className="overflow-hidden pb-6 pt-8 text-center md:pt-9">
      <Reveal instant>
        <p className={EYEBROW}>By Dents, For Dents</p>
        <h1 className={h1cls("mx-auto mt-3 max-w-[900px] px-6 text-[length:calc(60px*var(--fd-heading-scale))] lg:text-[length:calc(68px*var(--fd-heading-scale))]")}>{H1_TEXT}</h1>
        <p className={cn(SUB, "mx-auto mt-4 max-w-[680px] px-6")}>{SUB_TEXT}</p>
        {option === "b" && (
          <div className="mt-4">
            <PathChips />
          </div>
        )}
        {option === "a" ? (
          <PriceLine className="mt-6 text-[length:calc(19px*var(--fd-body-scale))]" />
        ) : (
          <p className="mt-4 text-[length:calc(19px*var(--fd-body-scale))] font-semibold tabular-nums">
            {path.line}
            {path.sample && <Sample />}
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 px-6">
          <PrimaryButton href={option === "a" ? "#packs" : path.href}>{option === "a" ? "See Starter Packs & prices" : path.cta}</PrimaryButton>
          <SecondaryLink href="#finance">Estimate my monthly cost</SecondaryLink>
        </div>
        <ProofStrip center className="mt-5 px-6" />
      </Reveal>
      <ZoomFilm compact={option === "b"} />
    </section>
  );
}

/* ---------- Option A, calm full-video hero (Dev Tools hero layout "video") ---------- */

/*
  One column, 640px wide, its left edge on the header logo. Fixed rhythm (px): eyebrow 16 H1 24 sub 24 price 24 buttons
  32 proof 32 film pill. A strong left scrim keeps the copy readable; the chair sits in the right half of the frame.
  The earlier version is layout "video-v1" (AltHero below).
*/
function VideoHero() {
  return (
    <section className="fd-hero-video relative isolate flex min-h-[600px] items-center overflow-hidden bg-night py-16 text-white lg:h-[clamp(680px,calc(100svh-65px),880px)]">
      <MediaPlaceholder
        label="Founder film"
        media="filmOperatory"
        priority
        // The clip's poster is a photo of a different room, which swapped on every load: show the deep colour, then fade the film in.
        poster={false}
        className="absolute inset-0 !rounded-none !bg-[var(--fd-scrim,var(--fd-night))] [&_img]:scale-[1.3] [&_img]:object-[55%_45%] [&_video]:scale-[1.3] [&_video]:object-[55%_45%]"
      />
      {/* Even overlay at --fd-hero-dim % (default 10; the Theme panel slider is hidden) so the film shows through; a soft centre
          shade (0.85× that) keeps the white copy readable. The film is zoomed 30% so its own dark edges are cropped off. */}
      <div aria-hidden className="absolute inset-0" style={{ background: "color-mix(in srgb, var(--fd-scrim, var(--fd-night)) calc(var(--fd-hero-dim, 15) * 1%), transparent)" }} />
      {FX_GRADIENTS && <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(ellipse 50% 42% at 50% 50%, color-mix(in srgb, var(--fd-scrim, var(--fd-night)) calc(var(--fd-hero-dim, 15) * 0.85%), transparent), transparent)" }} />}
      {/* Same container as the header (LocalNav); the copy is centred (Apple-style) over the even overlay. */}
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        <div className="mx-auto flex max-w-[860px] flex-col items-center text-center">
          <HeroTagline />
          <h1 className={h1cls("mt-4 text-[length:calc(48px*var(--fd-heading-scale))] lg:text-[length:calc(60px*var(--fd-heading-scale))] xl:text-[length:calc(68px*var(--fd-heading-scale))]")}>
            <span style={{ "--i": 1 } as React.CSSProperties} className="fd-rise block">Open your practice</span>
            <span style={{ "--i": 2 } as React.CSSProperties} className="fd-rise block">with a dentist-led team</span>
          </h1>
          <p style={{ "--i": 3, ...(HERO_ACCENT === "night" ? { color: "var(--fd-night)" } : {}) } as React.CSSProperties} className={cn("fd-rise mt-6 max-w-[680px] text-balance text-[length:calc(20px*var(--fd-body-scale))] leading-[1.45] lg:text-[length:calc(22px*var(--fd-body-scale))]", HERO_ACCENT === "night" ? "fd-noshadow font-medium" : HERO_SUB_GLOW || HERO_ACCENT === "glow" ? "text-glow" : "text-white/90")}>{SUB_TEXT}</p>
          <div style={{ "--i": 4 } as React.CSSProperties} className="fd-rise">
            <ProofStrip dark short center sampleAtEnd tickClass={cn("fd-tick-bold", HERO_ACCENT === "night" ? "text-[var(--fd-night)]" : "text-glow")} className="mt-8 text-[length:calc(15px*var(--fd-body-scale))] text-white/90" />
          </div>
          <button
            style={{ "--i": 5 } as React.CSSProperties}
            data-demo="The founder film"
            aria-label="Play a message from Dr. Sheryar Khan, CEO and founder"
            className="fd-rise mt-8 inline-flex h-12 items-center gap-3 rounded-full border border-white/30 bg-white/12 pl-1.5 pr-5 text-[length:calc(16px*var(--fd-body-scale))] font-medium backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <span className="grid size-9 place-items-center rounded-full bg-glow text-ink">
              <Play aria-hidden className="ml-0.5 size-4 fill-current" />
            </span>
            <span>Message from Dr. Sheryar Khan, CEO/Founder</span>
            <Sample dark className="ml-0" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Option A with the Dev Tools hero layout "split" or "video-v1" ---------- */

function AltHero({ layout }: { layout: "split" | "video-v1" }) {
  const video = layout === "video-v1"; // the earlier full-video hero, kept for switching back
  const copy = (
    <Reveal instant className={video ? "max-w-[760px]" : ""}>
      <p className={cn(EYEBROW, video && "text-glow")}>By Dents, For Dents</p>
      <h1 className={h1cls("mt-3", video ? "text-[length:calc(60px*var(--fd-heading-scale))] lg:text-[length:calc(68px*var(--fd-heading-scale))]" : "text-[length:calc(48px*var(--fd-heading-scale))] xl:text-[length:calc(56px*var(--fd-heading-scale))]")}>{H1_TEXT}</h1>
      <p className={cn(SUB, "mt-4 max-w-[600px]", video && "text-white/85")}>{SUB_TEXT}</p>
      <PriceLine dark={video} className="mt-6 text-[length:calc(19px*var(--fd-body-scale))]" />
      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-2">
        <PrimaryButton href="#packs" className={video ? "bg-glow text-ink hover:bg-white" : undefined}>See Starter Packs & prices</PrimaryButton>
        <SecondaryLink href="#finance" className={video ? "text-white" : undefined}>Estimate my monthly cost</SecondaryLink>
      </div>
      <ProofStrip dark={video} className="mt-5" />
    </Reveal>
  );
  if (video) {
    return (
      <section className="relative isolate flex min-h-[560px] items-center overflow-hidden bg-night py-16 text-white lg:min-h-[680px]">
        <MediaPlaceholder label="Founder film" media="filmOperatory" priority className="absolute inset-0 rounded-none" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/0.8),rgb(0_0_0/0.55)_60%,rgb(0_0_0/0.25))]" />
        <div className="relative mx-auto w-full max-w-[1280px] px-6">{copy}</div>
        <div className="absolute bottom-4 left-0 right-0">
          <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-6">
            <button data-demo="The founder film" aria-label="Play founder film" className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur-md transition-transform hover:scale-105">
              <Play className="ml-0.5 size-5 fill-white" />
            </button>
            <p className="text-xs text-white/70">
              Dr. Sheryar Khan on why For Dents exists · Stand-in footage, founder film in production
              <Sample dark />
            </p>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="overflow-hidden pb-14 pt-12 md:pt-14">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        {copy}
        <StillFilm className="aspect-[4/3]" />
      </div>
    </section>
  );
}

/* ---------- Option C: founder-led ---------- */

function FounderHero() {
  return (
    <section className="overflow-hidden pb-14 pt-12 md:pt-14">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <Reveal instant>
          <p className={EYEBROW}>By Dents, For Dents</p>
          <h1 className={h1cls("mt-3 text-[length:calc(44px*var(--fd-heading-scale))] xl:text-[length:calc(56px*var(--fd-heading-scale))]")}>You trained to treat patients, not to manage six vendors.</h1>
          <p className={cn(SUB, "mt-4 max-w-[600px]")}>For Dents is one dentist-led team for your lease, design, equipment, financing guidance and after-care.</p>
          <PriceLine className="mt-6 text-[length:calc(19px*var(--fd-body-scale))]" />
          <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-2">
            <PrimaryButton href="#visit">Book a free planning call</PrimaryButton>
            <SecondaryLink href="#packs">See Starter Packs</SecondaryLink>
          </div>
          <ProofStrip className="mt-6" />
        </Reveal>
        <div className="relative mx-auto w-full max-w-[420px] lg:max-w-none">
          <FounderPhoto className="aspect-[4/5] max-h-[620px]">
            <div className="absolute inset-x-4 bottom-4 text-ink">
              <QuoteCard />
            </div>
          </FounderPhoto>
        </div>
      </div>
    </section>
  );
}

/* ---------- Option D: calculator first ---------- */

function CalculatorHero() {
  return (
    <section className="overflow-hidden pb-14 pt-12 md:pt-14">
      <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <Reveal instant>
          <p className={EYEBROW}>By Dents, For Dents</p>
          <h1 className={h1cls("mt-3 text-[length:calc(44px*var(--fd-heading-scale))] xl:text-[length:calc(56px*var(--fd-heading-scale))]")}>{H1_TEXT}</h1>
          <p className={cn(SUB, "mt-4 max-w-[600px]")}>{SUB_TEXT}</p>
          <ProofStrip className="mt-6" />
        </Reveal>
        <Reveal instant>
          <EstimatorCard />
        </Reveal>
      </div>
      <div className="mx-auto mt-8 max-w-[1280px] px-6">
        <StillFilm className="h-[clamp(160px,22vh,260px)]" />
      </div>
    </section>
  );
}
