"use client";

import { FX_GRADIENTS, FX_SMOOTH_OPEN } from "@/components/motion/fx";
import { HeadingReveal } from "@/components/motion/heading-reveal";
import * as React from "react";
import { motion, useInView, useMotionTemplate, useScroll, useTransform } from "motion/react";
import {
  Armchair,
  Check,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  Landmark,
  Pause,
  Phone,
  Play,
  ShieldCheck,
  Truck,
  Video,
  Wrench,
} from "lucide-react";
import { IconBadge } from "@/components/site/icons";
import { PHASE_ICONS } from "@/lib/phase-icons";
import { cn } from "@/lib/utils";
import { AFTERCARE_PLANS, FOOTER_COLS, LOCATIONS, SERVICES } from "@/lib/data";
import type { Pack } from "@/lib/content";
import { useBrand, usePacks, useRoutes } from "@/components/devtools/tweaks-provider";
import { FONTS } from "@/lib/tweaks";
import { AddToPlanButton } from "@/components/plan/plan-controls";
import { usePlan } from "@/components/plan/plan-provider";
import { MediaPlaceholder, MobileMenu, Reveal, Sample } from "@/components/site/shared";
import { PACK_MEDIA, type MediaKey } from "@/lib/media";
import { Faq } from "@/components/site/faq";
import { ToothMark, useFx } from "@/components/motion/dental-motion";
import { HighlightVisual } from "./highlight-visuals";

/*
  Variant D — Apple-style. Follows apple.com's patterns: a quiet global nav, a
  sticky product nav, a centered hero with one big film that grows as you
  scroll, a "Get the highlights" gallery, a scroll-lit statement, full-bleed
  product tiles, a "Which one is right for you?" compare and AppleCare-style
  plans. Uses the system font, which is SF Pro on Apple devices.
*/

const APPLE_FONT = FONTS.system.css;
// Dev Tools sets --fd-app-font / --fd-app-heading only when a font other than the default is chosen.
const APP_BODY = `var(--fd-app-font, ${APPLE_FONT})`;
const APP_HEADING = `var(--fd-app-heading, ${APPLE_FONT})`;
const ROUTE_ICONS = [Video, Wrench, Truck, Phone];

export function VariantD() {
  return (
    <div
      id="top"
      className="bg-surface text-ink antialiased"
      style={{ fontFamily: APP_BODY, ["--fd-font-heading" as string]: APP_HEADING }}
    >
      <LocalNav />
      <main>
      <Hero />
      <Highlights />
      <Statement />
      <Tiles />
      <Compare />
      <Protect />
      <HelpNow />
      <Locations />
      <Faq />
      </main>
      <AppleFooter />
    </div>
  );
}

/* ---------- Navigation ---------- */

const D_NAV = [
  { label: "Overview", href: "#roadmap" },
  { label: "Services", href: "#services" },
  { label: "Starter Packs", href: "#packs" },
  { label: "After-care", href: "#aftercare" },
  { label: "Locations", href: "#resources" },
  { label: "FAQ", href: "#faq" },
];

/** `overviewHref`: where "Overview" and the menu's "Start a Practice" go (/home points them at its journey section). */
export function LocalNav({ overviewHref = "#roadmap", phone }: { overviewHref?: string; phone?: boolean } = {}) {
  const plan = usePlan();
  const brand = useBrand();
  const desk = useRoutes().find((r) => r.cta.startsWith("("));
  return (
    <div className="sticky top-0 z-40 border-b border-ink/10 bg-[color-mix(in_oklab,var(--fd-surface)_78%,transparent)] backdrop-blur-xl backdrop-saturate-150">
      <div className={cn("mx-auto flex h-13 items-center gap-6 px-5", phone ? "max-w-[1280px] px-6" : "max-w-[1024px]")}>
        <a href="#top" aria-label={`${brand.name} home`} className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[length:calc(21px*var(--fd-body-scale))] font-semibold tracking-[-0.01em]">
          {brand.logo === "image" && brand.logoData ? (
            // eslint-disable-next-line @next/next/no-img-element -- uploaded in Dev Tools as a data URL
            <img src={brand.logoData} alt={brand.name} style={{ height: brand.logoHeight }} className="w-auto max-w-[200px] object-contain" />
          ) : (
            <>
              <span aria-hidden className="grid size-7 place-items-center rounded-[7px] bg-night text-[10px] font-bold text-white">{brand.mark}</span>
              {brand.name}
            </>
          )}
        </a>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-4 text-[length:calc(13px*var(--fd-body-scale))] text-ink/80 lg:flex xl:gap-6">
          {D_NAV.map((n) => (
            <a key={n.href} href={n.label === "Overview" ? overviewHref : n.href} className="inline-flex min-h-11 items-center whitespace-nowrap hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {phone && desk && (
            <a
              href={`tel:+1${desk.cta.replace(/\D/g, "")}`}
              aria-label={`Call the service desk, ${desk.cta}`}
              className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[length:calc(13px*var(--fd-body-scale))] font-medium text-ink/80 hover:text-ink"
            >
              <Phone aria-hidden className="size-4 text-brand" />
              {desk.cta}
              <Sample />
            </a>
          )}
          <button
            data-plan-target
            onClick={() => plan.setOpen(true)}
            aria-label={`My Practice Plan, ${plan.items.length} ${plan.items.length === 1 ? "item" : "items"}`}
            className="relative grid size-11 place-items-center rounded-full hover:bg-ink/5"
          >
            <ClipboardList className="size-[18px]" />
            {plan.items.length > 0 && (
              <span
                key={plan.items.length}
                className="absolute -right-0.5 -top-0.5 grid size-4.5 place-items-center rounded-full bg-brand text-[10px] font-semibold text-white animate-in zoom-in-50 duration-300"
              >
                {plan.items.length}
              </span>
            )}
          </button>
          <a
            href="#book"
            className="hidden h-9 items-center whitespace-nowrap rounded-full bg-brand px-4 text-[length:calc(13px*var(--fd-body-scale))] font-medium text-white hover:bg-brand-hover sm:inline-flex"
          >
            Book a call
          </a>
          <span className="lg:hidden">
            <MobileMenu startHref={overviewHref} />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Hero + film ---------- */

/** `anchorIds={false}`: leave out #about (the /home page puts its anchors on its own section wrappers). */
export function Hero({ anchorIds = true }: { anchorIds?: boolean } = {}) {
  const fx = useFx();
  const film = React.useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: film, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.84, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [56, 28]);
  // Corners are a clip-path (not an animated border-radius), and the zoom reads scrollYProgress directly (no spring),
  // so the browser can run it from the scroll timeline instead of the main thread.
  const clipPath = useMotionTemplate`inset(0 round ${radius}px)`;

  return (
    <section className="overflow-hidden pt-16 pb-24 text-center md:pt-24">
      <Reveal instant>
        <p className="text-[length:calc(19px*var(--fd-body-scale))] font-semibold text-brand md:text-[length:calc(21px*var(--fd-body-scale))]">
          By Dents, For Dents
        </p>
        <h1 className="mx-auto mt-3 max-w-[900px] px-6 text-[length:calc(48px*var(--fd-heading-scale))] font-semibold leading-[1.05] tracking-[-0.025em] md:text-[length:calc(80px*var(--fd-heading-scale))]">
          Your practice.
          <br />
          <span className="bg-gradient-to-r from-brand via-[color-mix(in_oklab,var(--fd-brand)_60%,var(--fd-glow))] to-glow bg-clip-text text-transparent">
            Built by dentists.
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-[640px] px-6 text-[length:calc(21px*var(--fd-body-scale))] leading-snug text-ink-2 md:text-[length:calc(24px*var(--fd-body-scale))]">
          Lease, design, equipment, financing, software and marketing. One team, from first lease to first patient.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 px-6">
          <a
            href="#roadmap"
            className="inline-flex h-11 items-center rounded-full bg-brand px-6 text-[length:calc(17px*var(--fd-body-scale))] font-medium text-white hover:bg-brand-hover"
          >
            Start your plan
          </a>
          <a href="#about" className="group inline-flex min-h-11 items-center gap-1 text-[length:calc(17px*var(--fd-body-scale))] text-brand">
            Watch the founder film
            <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </Reveal>

      <div id={anchorIds ? "about" : undefined} ref={film} className="mx-auto mt-16 max-w-[1280px] px-4 md:mt-20">
        <motion.div
          // Without effects (reduced motion, Dev Tools preview) the film stays at full size and never changes corners.
          style={fx ? { scale, clipPath } : { scale: 1, clipPath: "inset(0 round 28px)" }}
          className="relative aspect-[4/5] overflow-hidden bg-night sm:aspect-[16/9]"
        >
          <MediaPlaceholder label="Founder film" media="filmOperatory" priority className="absolute inset-0 rounded-none" />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,rgb(0_0_0/0.55),rgb(0_0_0/0.25))]" />
          <div className="relative flex h-full flex-col items-center justify-center gap-5 px-6 text-white">
            <button
              data-demo="The founder film"
              aria-label="Play founder film"
              className="grid size-20 place-items-center rounded-full bg-white/15 backdrop-blur-md transition-transform hover:scale-105"
            >
              <Play className="ml-1 size-7 fill-white" />
            </button>
            <p className="text-[length:calc(17px*var(--fd-body-scale))] text-white/80">Dr. Sheryar Khan on why For Dents exists</p>
            <p className="text-xs text-white/60">
              Stand-in footage · founder film in production
              <Sample dark />
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- Get the highlights ---------- */

/** Side padding that lines the gallery up with the 1280px content column. Used for
    scroll-padding too, so snapped cards keep the same left edge as the heading. */
export const GALLERY_PAD = "max(24px, calc((100% - 1280px) / 2 + 24px))";

/** One highlight card (dark panel, text column, illustration). Shared by the pinned scroll and the old carousel. */
export function HighlightCard({ s, i, n, className, onFocus }: { s: (typeof SERVICES)[number]; i: number; n: number; className?: string; onFocus?: () => void }) {
  return (
    <article
      aria-roledescription="slide"
      aria-label={`${i + 1} of ${n}: ${s.phase}`}
      // No fixed aspect: the flex track stretches every card to the tallest one,
      // so nothing clips and the buttons share one baseline.
      className={cn("relative flex w-[86vw] max-w-[1040px] shrink-0 flex-col overflow-hidden rounded-panel bg-night text-white sm:w-[80vw] sm:flex-row", className)}
      onFocus={onFocus}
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

      {/* Text column */}
      <div className="relative flex flex-1 flex-col p-6 sm:w-[44%] sm:flex-none sm:p-8 md:p-10 lg:p-12">
        <p className="flex items-center gap-3 text-[length:calc(12px*var(--fd-body-scale))] font-semibold uppercase tracking-[0.14em] text-glow">
          <IconBadge icon={PHASE_ICONS[s.group]} size="sm" tone="dark" />
          Phase {s.n} · {s.group}
        </p>
        <p className="mt-3 text-[length:calc(19px*var(--fd-body-scale))] font-semibold leading-snug md:text-[length:calc(22px*var(--fd-body-scale))] lg:text-[length:calc(26px*var(--fd-body-scale))]">
          {s.headline}.{" "}
          <span className="text-white/55">{s.desc}</span>
        </p>
        <p className="mt-3 text-[length:calc(13px*var(--fd-body-scale))] text-white/60">{s.note}</p>
        <div className="mt-auto pt-6">
          <AddToPlanButton id={s.id} tone="appleDark" pill label="Add to plan" shortLabel="In your plan" />
        </div>
      </div>

      {/* Illustration: bleeds off the bottom edge like a product shot */}
      <div className="relative mx-5 -mb-5 h-[250px] shrink-0 sm:absolute sm:bottom-[-20px] sm:left-[47%] sm:right-8 sm:top-10 sm:mx-0 sm:mb-0 sm:h-auto md:right-10 md:top-12 lg:right-12">
        <HighlightVisual id={s.id} />
      </div>
    </article>
  );
}

/** `anchorIds={false}`: leave out #roadmap (see Hero). Old swipe carousel with autoplay (kept; /home uses PinnedHighlights). */
export function Highlights({ anchorIds = true }: { anchorIds?: boolean } = {}) {
  const fx = useFx();
  const ref = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(true);
  const inView = useInView(ref, { amount: 0.5 });
  const n = SERVICES.length;
  const DURATION = 5;

  const go = React.useCallback((i: number) => {
    const el = ref.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    // Chrome can re-snap mid-animation, so pause snapping until the smooth scroll ends.
    el.style.scrollSnapType = "none";
    const restore = () => {
      el.style.scrollSnapType = "";
      el.removeEventListener("scrollend", restore);
    };
    el.addEventListener("scrollend", restore);
    window.setTimeout(restore, 3000); // fallback for browsers without scrollend
    el.scrollTo({ left: card.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: "smooth" });
  }, []);

  // Auto-advance while visible.
  React.useEffect(() => {
    if (!fx || !playing || !inView) return;
    // Plays through once and stops on the last card (no loop back to the first). Play restarts it.
    const id = window.setTimeout(() => (index >= n - 1 ? setPlaying(false) : go(index + 1)), DURATION * 1000);
    return () => window.clearTimeout(id);
  }, [fx, playing, inView, index, n, go]);

  const onScroll = () => {
    const el = ref.current;
    if (!el || el.children.length < 2) return;
    const step = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
    const i = Math.round(el.scrollLeft / step);
    if (i !== index) setIndex(Math.max(0, Math.min(n - 1, i)));
  };

  return (
    <section id={anchorIds ? "roadmap" : undefined} className="scroll-mt-14 bg-mist py-section">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-end justify-between gap-4 px-6">
        <Reveal>
          <HeadingReveal className="text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            Get the highlights.
          </HeadingReveal>
        </Reveal>
        <a href="#services" className="group inline-flex min-h-11 items-center gap-1 text-[length:calc(17px*var(--fd-body-scale))] text-brand">
          See every service <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>

      <div
        ref={ref}
        onScroll={onScroll}
        onPointerDown={() => setPlaying(false)}
        onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && setPlaying(false)}
        style={{ paddingInline: GALLERY_PAD, scrollPaddingInline: GALLERY_PAD }}
        data-lenis-prevent-horizontal className="relative mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SERVICES.map((s, i) => (
          <HighlightCard key={s.id} s={s} i={i} n={n} className="min-h-[600px] snap-start sm:min-h-[440px] lg:min-h-[540px]" />
        ))}
      </div>

      <div className="mt-8 flex items-center justify-center gap-3">
        <div className="flex h-14 items-center gap-1 rounded-full bg-[color-mix(in_oklab,var(--fd-ink)_8%,var(--fd-mist))] px-4 backdrop-blur">
          {SERVICES.map((s, i) => {
            const on = i === index;
            return (
              <button
                key={s.id}
                onClick={() => {
                  setPlaying(false);
                  go(i);
                }}
                aria-label={`Go to ${s.phase}`}
                aria-current={on}
                // Big hit area (24×44) around a small dot.
                className="group/dot grid h-11 place-items-center px-2"
              >
                <span className={cn("relative block h-2 overflow-hidden rounded-full transition-all duration-500", on ? "w-12 bg-ink/25" : "w-2 bg-ink/35 group-hover/dot:bg-ink/55")}>
                {on && (
                  <motion.span
                    key={`${index}-${playing}`}
                    className="absolute inset-0 origin-left rounded-full bg-ink"
                    initial={{ scaleX: playing && fx ? 0 : 1 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: playing && fx && inView ? DURATION : 0, ease: "linear" }}
                  />
                )}
                </span>
              </button>
            );
          })}
        </div>
        {fx && (
          <button
            onClick={() => {
              if (!playing && index >= n - 1) go(0); // restart from the first card
              setPlaying((p) => !p);
            }}
            aria-label={playing ? "Pause highlights" : "Play highlights"}
            className="grid size-14 place-items-center rounded-full bg-[color-mix(in_oklab,var(--fd-ink)_8%,var(--fd-mist))] hover:bg-[color-mix(in_oklab,var(--fd-ink)_14%,var(--fd-mist))]"
          >
            {playing ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
          </button>
        )}
      </div>
    </section>
  );
}

/* ---------- Scroll-lit statement ---------- */

const STATEMENT_REST =
  "Most new practices juggle separate vendors for the lease, the build-out, the equipment, the loan, the software and the marketing.";
const STATEMENT_LEAD = "For Dents is one team for all of it, led by dentists.";

// One scroll-linked effect per page (the hero film), so the statement uses a plain reveal.
export function Statement() {
  return (
    <section className="py-section">
      <Reveal>
        <p className="mx-auto max-w-[980px] px-6 text-[length:calc(32px*var(--fd-heading-scale))] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[length:calc(52px*var(--fd-heading-scale))]">
          <span className="text-ink-3">{STATEMENT_REST}</span> {STATEMENT_LEAD}
        </p>
      </Reveal>
    </section>
  );
}

/* ---------- Service tiles (apple.com homepage style) ---------- */

type Tile = {
  id?: string;
  title: string;
  sub: string;
  tone: "light" | "mist" | "dark";
  /** Always the white (surface) background, on desktop and phone (2026-12-17: the showroom tile). */
  white?: boolean;
  wide?: boolean;
  href: string;
  media: string;
  img: MediaKey;
  icon?: React.ElementType;
};

const TILES: Tile[] = [
  // Starter Packs leads (wide), then the journey: space → design → equipment → financing → software → marketing → after-care → showroom.
  { id: "equipment", title: "Starter Packs", sub: "Every operatory. Ready on day one.", tone: "mist", wide: true, href: "#packs", media: "Operatory render", img: "packFull" },
  { id: "lease", title: "Find your space", sub: "Tenant-only real estate.", tone: "dark", href: "#faq", media: "Clinic exterior", img: "tileSpace" },
  { id: "design", title: "Design that flows", sub: "Ergonomic layouts and 3D floor plans.", tone: "mist", href: "#faq", media: "3D floor plan", img: "tileDesign" },
  { id: "finance", title: "Financing, explained", sub: "Startup, equipment and working-capital options.", tone: "mist", href: "#faq", media: "Financing guidance", img: "tileFinancing", icon: Landmark },
  { id: "software", title: "Practice software", sub: "Patient management systems, billing, in-house membership plans.", tone: "dark", href: "#faq", media: "Software screen", img: "tileSoftware" },
  { id: "marketing", title: "Get found. Get booked.", sub: "Digital marketing and tech solutions that respect patient privacy.", tone: "dark", href: "#faq", media: "Campaign preview", img: "tileBooking" },
  { id: "warranty", title: "After-care", sub: "Installed, trained and serviced in the US.", tone: "mist", href: "#aftercare", media: "Technician at work", img: "tileAftercare" },
  { title: "Orlando showroom", sub: "See it. Sit in it. Then decide.", tone: "light", white: true, wide: true, href: "#resources", media: "Showroom photo", img: "tileShowroom", icon: Armchair },
];

/** Phone: the four headline tiles first (20px side margins like the other sections), the rest behind "See all services". */
const PHONE_TILES = ["Starter Packs", "After-care", "Financing, explained", "Orlando showroom"];
/** Desktop uses each tile's `tone` (set 2026-12-16: Packs light | Space dark, Design light | Financing light, Software
    dark | Marketing dark, After-care light | Showroom white, on phone too). Phone (one column) alternates by position instead:
    light, dark, light, dark. */
const TILES_ALTERNATE_PHONE = true;

export function Tiles({ id = "services", phone }: { id?: string | null; phone?: boolean } = {}) {
  const [all, setAll] = React.useState(false);
  const list = phone && !all ? TILES.filter((t) => PHONE_TILES.includes(t.title)) : TILES;
  return (
    <section id={id ?? undefined} className={cn("scroll-mt-14 grid gap-x-3 pt-3 md:grid-cols-2", phone ? "px-5" : "px-3")}>
      {list.map((t, i) => {
        const dark = !t.white && (phone && TILES_ALTERNATE_PHONE ? i % 2 === 1 : t.tone === "dark");
        // FX_SMOOTH_OPEN: on phones the tiles added by "See all services" glide in (fade + 16px rise, 60ms apart).
        const glide = !!phone && FX_SMOOTH_OPEN && !PHONE_TILES.includes(t.title);
        return (
          <Reveal
            key={t.title}
            delay={glide ? 0.06 * list.slice(0, i).filter((x) => !PHONE_TILES.includes(x.title)).length : t.wide ? 0 : (i % 2) * 0.06}
            y={glide ? 16 : 40}
            // Subgrid: tiles in the same row share row heights, so titles, text,
            // buttons and images line up even when one tile's text wraps more.
            className={cn(
              "row-span-4 mb-3 grid grid-rows-subgrid justify-items-center overflow-hidden pt-12 text-center md:pt-14",
              t.wide && "md:col-span-2",
              dark ? "bg-night text-white" : t.white ? "bg-surface" : (phone && TILES_ALTERNATE_PHONE) || t.tone === "mist" ? "bg-mist" : "bg-surface",
            )}
          >
              <h3
                className={cn(
                  "px-6 font-semibold tracking-[-0.02em]",
                  t.wide
                    ? "text-[length:calc(40px*var(--fd-heading-scale))] md:text-[length:calc(56px*var(--fd-heading-scale))]"
                    : "text-[length:calc(34px*var(--fd-heading-scale))] md:text-[length:calc(40px*var(--fd-heading-scale))]",
                )}
              >
                {t.title}
              </h3>
              <p
                className={cn(
                  "mt-1.5 max-w-[560px] px-6 text-balance",
                  t.wide ? "text-[length:calc(21px*var(--fd-body-scale))] md:text-[length:calc(28px*var(--fd-body-scale))]" : "text-[length:calc(19px*var(--fd-body-scale))] md:text-[length:calc(21px*var(--fd-body-scale))]",
                  dark ? "text-white/75" : "text-ink-2",
                )}
              >
                {t.sub}
              </p>
              <div className="mt-5 flex flex-wrap content-start justify-center gap-3 px-6">
                <a
                  href={t.href}
                  className={cn(
                    "inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold",
                    dark ? "bg-glow text-ink hover:bg-glow/90" : "bg-brand text-white hover:bg-brand-hover",
                  )}
                >
                  Learn more
                </a>
                {t.id && <AddToPlanButton id={t.id} tone={dark ? "appleDark" : "apple"} pill label="Add to plan" shortLabel="In your plan" />}
              </div>
              <div className={cn("w-full self-end px-6 pt-10", t.wide ? "max-w-[960px]" : "max-w-[560px]")}>
                <MediaPlaceholder
                  dark={dark}
                  label={t.media}
                  media={t.img}
                  drift
                  className={cn("rounded-b-none", t.wide ? "aspect-[16/7]" : "aspect-[16/10]", phone && "max-h-[200px]")}
                />
              </div>
          </Reveal>
        );
      })}
      {phone && (
        <div className="mb-3 flex justify-center">
          <button
            type="button"
            aria-expanded={all}
            onClick={() => setAll((v) => !v)}
            className="inline-flex h-12 items-center justify-center rounded-full border border-ink/25 px-7 text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-ink hover:bg-ink/5"
          >
            {all ? "Show fewer services" : "See all services"}
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- Which Starter Pack is right for you? ---------- */

const PACK_ROWS = [
  { icon: Armchair, k: (p: Pack) => p.core },
  { icon: GraduationCap, k: () => "Installation and staff training" },
  { icon: ShieldCheck, k: () => "Warranty and US-based support" },
  { icon: Landmark, k: () => "Financing guidance available" },
];

export function Compare() {
  const PACKS = usePacks();
  return (
    <section id="packs" className="scroll-mt-14 py-section">
      <div className="mx-auto max-w-[1100px] px-6">
        <Reveal className="text-center">
          <HeadingReveal className="text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            Which Starter Pack is right for you?
          </HeadingReveal>
          <a href="#packs" data-demo="The full equipment catalog" className="group mt-4 inline-flex min-h-11 items-center gap-1 text-[length:calc(17px*var(--fd-body-scale))] text-brand">
            Browse all 14 equipment categories <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </Reveal>
        <div className="mt-16 grid gap-x-8 md:grid-cols-3">
          {PACKS.map((p, i) => (
            // Subgrid: every row (name, price, note, button, features) lines up across the three packs.
            <Reveal key={p.id} delay={i * 0.08} className="row-span-11 grid grid-rows-subgrid justify-items-center pb-14 text-center md:pb-0">
              <MediaPlaceholder label={`${p.name} render`} media={PACK_MEDIA[p.id]} className="aspect-square w-full max-w-[280px]" />
              <h3 className="mt-8 text-[length:calc(24px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.name}</h3>
              <p className="mt-1 font-mono text-sm text-ink-2">{p.price}<Sample /></p>
              <p className="mt-3 max-w-[260px] text-[length:calc(15px*var(--fd-body-scale))] text-ink-2">{p.note}</p>
              <p className="mt-1 text-[length:calc(13px*var(--fd-body-scale))] text-ink-3">Best for: {p.bestFor}</p>
              <AddToPlanButton id={p.id} tone="brand" pill label="Add to plan" shortLabel="In your plan" className="mt-6 self-start" />
              <span className="my-10 h-px w-full self-center bg-line" />
              <ul className="row-span-4 grid w-full grid-rows-subgrid gap-y-8">
                {PACK_ROWS.map((r, j) => (
                  <li key={j} className="flex flex-col items-center gap-2 px-2 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">
                    <r.icon className="size-7 text-brand" strokeWidth={1.5} />
                    {r.k(p)}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- AppleCare-style plans ---------- */

/** `anchorIds={false}`: leave out #aftercare (see Hero). */
export function Protect({ anchorIds = true }: { anchorIds?: boolean } = {}) {
  return (
    <section id={anchorIds ? "aftercare" : undefined} className="scroll-mt-14 bg-mist py-section">
      <div className="mx-auto max-w-[1100px] px-6">
        <Reveal className="text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand text-white">
            <ToothMark className="size-7" />
          </span>
          <HeadingReveal className="mt-6 text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            Protect what you’ve built.
          </HeadingReveal>
          <p className="mx-auto mt-4 max-w-[640px] text-[length:calc(19px*var(--fd-body-scale))] leading-relaxed text-ink-2 md:text-[length:calc(21px*var(--fd-body-scale))]">
            After-care plans keep your equipment running, with technicians in the US. Prices are per operatory.<Sample />
          </p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {AFTERCARE_PLANS.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.06}>
              <div
                className={cn(
                  "fd-card shadow-card flex h-full flex-col rounded-panel bg-surface p-8",
                  p.featured ? "ring-2 ring-brand" : "",
                )}
              >
                <h3 className="text-[length:calc(28px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{p.name}</h3>
                <p className="mt-1 text-[length:calc(17px*var(--fd-body-scale))] text-ink-2">{p.desc}</p>
                <p className="mt-6 font-mono text-[length:calc(15px*var(--fd-body-scale))]">
                  {p.price}
                  {p.price !== "Included" && <Sample />}
                </p>
                <ul className="mt-6 space-y-3 border-t border-line pt-6">
                  {p.rows.map((r) => (
                    <li key={r} className="flex gap-3 text-[length:calc(15px*var(--fd-body-scale))]">
                      <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <AddToPlanButton id="warranty" tone="brand" pill label="Add after-care to my plan" shortLabel="After-care is in your plan" />
        </div>
      </div>
    </section>
  );
}

/* ---------- Need help now? ---------- */

export function HelpNow() {
  const ROUTES = useRoutes();
  return (
    <section id="help" className="scroll-mt-14 py-section-sm">
      <div className="mx-auto max-w-[1024px] px-6">
        <Reveal>
          <HeadingReveal className="text-center text-[length:calc(32px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(40px*var(--fd-heading-scale))]">
            Need help now?
          </HeadingReveal>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {ROUTES.map((r, i) => {
            const Icon = ROUTE_ICONS[i];
            return (
              <Reveal key={r.t} delay={i * 0.05} className="text-center">
                <a href="#help" data-demo={r.t} className="group flex h-full flex-col items-center">
                  <span className="mx-auto grid size-16 place-items-center rounded-full bg-mist transition-colors group-hover:bg-brand-tint">
                    <Icon className="size-7 text-brand" strokeWidth={1.5} />
                  </span>
                  <span className="mt-4 block text-[length:calc(17px*var(--fd-body-scale))] font-semibold">{r.t}</span>
                  <span className="mt-1 block text-[length:calc(14px*var(--fd-body-scale))] leading-relaxed text-ink-2">{r.d}</span>
                  <span className="mt-auto inline-flex items-center gap-0.5 pt-2 text-[length:calc(14px*var(--fd-body-scale))] text-brand">
                    {r.cta} <ChevronRight className="size-3.5" />
                  </span>
                  {r.sample && <Sample className="mt-1" />}
                </a>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Locations ---------- */

/** `anchorIds={false}`: leave out #resources and #book (see Hero). */
export function Locations({ bookHref, anchorIds = true }: { bookHref?: string; anchorIds?: boolean } = {}) {
  return (
    <section id={anchorIds ? "resources" : undefined} className="scroll-mt-14 bg-mist py-section">
      <div className="mx-auto max-w-[1100px] px-6 text-center">
        <Reveal>
          <HeadingReveal className="text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            Close to your practice.
          </HeadingReveal>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {LOCATIONS.map((l, i) => (
            <Reveal key={l.t} delay={i * 0.06}>
              <div className="fd-card shadow-card h-full rounded-panel bg-surface p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-brand">
                  {l.status}
                  {l.sample && <Sample />}
                </p>
                <p className="mt-3 text-[length:calc(28px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{l.t}</p>
                <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] text-ink-2">{l.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div id={anchorIds ? "book" : undefined} className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <a href={bookHref ?? "#book"} data-demo={bookHref ? undefined : "Call booking"} className="inline-flex h-11 items-center rounded-full bg-brand px-6 text-[length:calc(17px*var(--fd-body-scale))] font-medium text-white hover:bg-brand-hover">
            Book a call
          </a>
          <a href={bookHref ?? "#resources"} data-demo={bookHref ? undefined : "Showroom booking"} className="group inline-flex min-h-11 items-center gap-1 text-[length:calc(17px*var(--fd-body-scale))] text-brand">
            Plan a showroom visit <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */

export function AppleFooter() {
  const brand = useBrand();
  return (
    <footer className="bg-mist text-[length:calc(12px*var(--fd-body-scale))] text-ink-2">
      <div className="mx-auto max-w-[1024px] px-5 py-10">
        <div className="space-y-3 border-b border-line pb-6 leading-relaxed">
          <p>Values tagged “Sample” (prices, plan terms, hours, contact details) are illustrative until confirmed. Photos and clips are stand-ins until the brand shoot.</p>
          <p>Financing guidance is general information, not a loan offer. Partners are independent companies.</p>
        </div>
        <div className="grid gap-8 py-8 sm:grid-cols-3 md:grid-cols-5">
          {FOOTER_COLS.map((c) => (
            <div key={c.t}>
              <p className="font-semibold text-ink">{c.t}</p>
              <ul className="mt-1.5">
                {c.l.map((x) => (
                  <li key={x.label}>
                    <a href={x.href} className="inline-flex min-h-11 items-center hover:text-ink hover:underline">
                      {x.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5">
          <p>{`Copyright © 2026 ${brand.name}. All rights reserved.`}</p>
          <p>Florida · Georgia · North & South Carolina</p>
        </div>
      </div>
    </footer>
  );
}
