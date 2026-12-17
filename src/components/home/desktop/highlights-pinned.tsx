"use client";

import { HeadingReveal } from "@/components/motion/heading-reveal";
import * as React from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SERVICES } from "@/lib/data";
import { useFx } from "@/components/motion/dental-motion";
import { GALLERY_PAD, HighlightCard, Highlights } from "@/components/variants/variant-d";
import { navClick, scrollToY } from "../shared/scroll-nav";

/*
  "Get the highlights" as a pinned scroll (desktop and tablet, md and up), like lenis.dev's showcase:
  the section sticks under the header and scrolling down slides the cards sideways one by one; after the last card
  the page carries on. No autoplay. The section is as tall as the sideways travel plus one screen (1 px down = 1 px
  sideways) plus a half-screen hold: the last card eases into the centre and stays there before the page moves on. Tabbing into a card scrolls the page to it.
  Reduced motion: the old swipe carousel (its autoplay is off when motion is reduced).
*/

const HEADER = 64; // desktop header height (md and up)
// The dots pill under the cards looked like a scroll bar and fell off short screens: hidden (kept in code).
const SHOW_DOTS = false;
/** Settle on the nearest card once scrolling stops (a card never rests half off the screen). */
const SNAP = true;
const SNAP_IDLE_MS = 160;

export function PinnedHighlights() {
  const fx = useFx();
  if (!fx) return <Highlights anchorIds={false} />;
  return <Pinned />;
}

function Pinned() {
  const outer = React.useRef<HTMLElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  // stops[i] = track x at which card i is in place: cards 1-6 on the heading's left edge, the last card centred.
  const [stops, setStops] = React.useState<number[]>([0]);
  const [hold, setHold] = React.useState(0); // px of scroll the last card stays centred before the page moves on
  const [index, setIndex] = React.useState(0);
  const n = SERVICES.length;
  const travel = -(stops[stops.length - 1] ?? 0); // total sideways move = scroll px of the moving part (1:1)

  React.useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const cards = [...el.children] as HTMLElement[];
      if (cards.length < 2) return;
      const pad = cards[0].offsetLeft;
      const last = cards[cards.length - 1];
      const centred = (el.clientWidth - last.offsetWidth) / 2;
      setStops(cards.map((c, i) => (i === cards.length - 1 ? centred - c.offsetLeft : pad - c.offsetLeft)));
      setHold(Math.round(window.innerHeight * 0.5));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [n]);

  const { scrollYProgress } = useScroll({ target: outer, offset: [`start ${HEADER}px`, "end end"] }); // 0 when it pins under the header, 1 when it lets go
  /** Progress 0..1 -> position along the cards (0..n-1). The hold at the end keeps the last card still. */
  const along = (p: number) => {
    const move = travel / Math.max(1, travel + hold);
    return Math.min(1, p / Math.max(0.0001, move)) * (n - 1);
  };
  const x = useTransform(scrollYProgress, (p) => {
    const a = along(p);
    const k = Math.min(n - 2, Math.floor(a));
    let f = a - k;
    if (k === n - 2) f = 1 - Math.pow(1 - f, 3); // the last card eases into the centre
    const from = stops[k] ?? 0;
    const to = stops[k + 1] ?? from;
    return from + (to - from) * f;
  });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const i = Math.max(0, Math.min(n - 1, Math.round(along(p))));
    setIndex((cur) => (cur === i ? cur : i));
  });

  /** Page y at which card i is in place. */
  const yFor = (i: number) => {
    const el = outer.current;
    if (!el) return 0;
    const top = el.getBoundingClientRect().top + window.scrollY - HEADER;
    return top + (n > 1 ? (i / (n - 1)) * travel : 0);
  };

  // Settle card by card: when scrolling stops inside the sideways part, glide to the nearest card's place, so a card
  // never rests half off the screen (cards 1-6 line up with the heading, the last one centred). Only while the cards
  // move (not before the pin, not in the hold on the last card, not after), and only once the page is still.
  React.useEffect(() => {
    if (!SNAP || travel <= 0) return;
    let timer = 0;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const el = outer.current;
        if (!el) return;
        const start = el.getBoundingClientRect().top + window.scrollY - HEADER;
        const into = window.scrollY - start; // px scrolled into the pinned part
        if (into <= 2 || into >= travel - 2) return;
        const i = Math.round((into / travel) * (n - 1));
        const target = yFor(i);
        if (Math.abs(target - window.scrollY) > 2) scrollToY(target);
      }, SNAP_IDLE_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
    // yFor reads the live layout; it only depends on travel and n.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [travel, n]);

  return (
    <section
      ref={outer}
      aria-roledescription="carousel"
      aria-label="Get the highlights"
      className="relative bg-mist"
      // One screen to stay pinned for, plus the sideways travel, plus the hold on the last card.
      style={{ height: `calc(100svh - ${HEADER}px + ${travel + hold}px)` }}
    >
      <div className="sticky flex flex-col justify-center overflow-hidden py-8" style={{ top: HEADER, height: `calc(100svh - ${HEADER}px)` }}>
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-end justify-between gap-4 px-6">
          <HeadingReveal className="text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            Get the highlights.
          </HeadingReveal>
          <a href="#all-services" onClick={(e) => navClick(e, "all-services")} className="group inline-flex min-h-11 items-center gap-1 text-[length:calc(17px*var(--fd-body-scale))] text-brand">
            See every service <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>

        <motion.div ref={track} style={{ x, paddingInline: GALLERY_PAD }} className="mt-8 flex gap-5 will-change-transform">
          {SERVICES.map((s, i) => (
            <HighlightCard
              key={s.id}
              s={s}
              i={i}
              n={n}
              // Fits the pinned screen: up to 540 px tall, less on short windows (never under 400).
              className="h-[clamp(400px,calc(100svh-64px-230px),540px)]"
              onFocus={() => {
                if (i !== index) scrollToY(yFor(i));
              }}
            />
          ))}
        </motion.div>

        {SHOW_DOTS && (
        <div className="mt-6 flex justify-center">
          <div className="flex h-12 items-center gap-1 rounded-full bg-[color-mix(in_oklab,var(--fd-ink)_8%,var(--fd-mist))] px-4">
            {SERVICES.map((s, i) => {
              const on = i === index;
              return (
                <button key={s.id} onClick={() => scrollToY(yFor(i))} aria-label={`Go to ${s.phase}`} aria-current={on} className="group/dot grid h-11 place-items-center px-2">
                  <span className={cn("block h-2 rounded-full transition-all duration-500", on ? "w-12 bg-ink" : "w-2 bg-ink/35 group-hover/dot:bg-ink/55")} />
                </button>
              );
            })}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
