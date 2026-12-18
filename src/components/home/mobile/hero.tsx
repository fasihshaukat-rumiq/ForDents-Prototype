"use client";

import * as React from "react";
import { HeroTagline } from "../shared/hero-tagline";
import { HERO_SUB_GLOW, FX_GRADIENTS } from "@/components/motion/fx";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { MEDIA } from "@/lib/media";
import { MediaPlaceholder, Reveal, Sample } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import { useLayout, useUi } from "@/components/devtools/tweaks-provider";
import { IS_SINGLE } from "@/lib/site-mode";
import {
  EstimatorCard,
  FounderPhoto,
  H1_TEXT,
  PathChips,
  PriceLine,
  PrimaryButton,
  ProofStrip,
  QuoteCard,
  SecondaryLink,
  SUB_TEXT,
  useHeroOption,
  usePathCopy,
} from "../shared/hero-parts";

/**
 * Phone hero, four options (see shared/hero-parts). Text first, one full-width primary, the secondary as a link, a
 * one-line proof strip, then cropped media. The film only loads when the visitor taps play, inside a sheet with its
 * own pause button, so the first screen costs no video data.
 */
export function PhoneHero() {
  const option = useHeroOption();
  const heroLayout = useLayout().hero;
  const video = IS_SINGLE && heroLayout === "video" && option === "a";
  const [open, setOpen] = React.useState(false);
  const path = usePathCopy();
  const film = (
    <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-[24px] bg-[color-mix(in_oklab,var(--fd-brand)_55%,black)]">
      <MediaPlaceholder label="Operatory photo" media="operatory" priority sizes="100vw" className="absolute inset-0 rounded-none bg-[color-mix(in_oklab,var(--fd-brand)_55%,black)]" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,rgb(0_0_0/0.5),rgb(0_0_0/0.2))]" />
      <div className="relative flex h-full flex-col items-center justify-center gap-2 px-6 text-white">
        <button
          onClick={() => setOpen(true)}
          aria-label="Play founder film"
          className="grid size-16 place-items-center rounded-full bg-white/15 backdrop-blur-md active:bg-white/25"
        >
          <Play className="ml-1 size-6 fill-white" />
        </button>
        <p className="text-[length:calc(15px*var(--fd-body-scale))] text-white/85">Dr. Sheryar Khan on why For Dents exists</p>
        <p className="text-xs text-white/65">
          Stand-in footage · founder film in production
          <Sample dark />
        </p>
      </div>
    </div>
  );
  const eyebrow = <p className="text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-brand">By Dents, For Dents</p>;
  const h1 = "mt-2 text-[length:calc(34px*var(--fd-heading-scale))] font-semibold tracking-[-0.025em]";
  const sub = "mt-3 text-[length:calc(17px*var(--fd-body-scale))] leading-snug text-ink-2";

  if (video) {
    // Calm video hero on phones: same order as desktop, the same film behind (a small phone cut, see PhoneHeroFilm), a strong
    // scrim rising from the bottom. The founder film itself stays a tap away (a sheet).
    return (
      <section className="fd-hero-video fd-hero-phone relative isolate flex min-h-[clamp(540px,70svh,620px)] flex-col justify-end overflow-hidden bg-night px-5 pb-8 pt-24 text-white">
        <PhoneHeroFilm />
        <div
          aria-hidden
          className="absolute inset-0"
          // Even light layer at --fd-hero-dim (10%) so the photo stays bright, plus a fade that is dark only where the text
          // sits ("magazine cover": bright photo on top, text and button on a dark base at the bottom).
          // FX_GRADIENTS off (no gradients on the page): one even shade, dark enough for the white copy over the photo.
          style={{ background: FX_GRADIENTS ? "linear-gradient(0deg, color-mix(in srgb, var(--fd-scrim, var(--fd-night)) 80%, transparent) 0%, color-mix(in srgb, var(--fd-scrim, var(--fd-night)) 62%, transparent) 38%, color-mix(in srgb, var(--fd-scrim, var(--fd-night)) 28%, transparent) 60%, transparent 80%), color-mix(in srgb, var(--fd-scrim, var(--fd-night)) calc(var(--fd-hero-dim, 15) * 1%), transparent)" : "color-mix(in srgb, var(--fd-scrim, var(--fd-night)) 45%, transparent)" }}
        />
        <div className="relative">
          <HeroTagline small />
          <h1 className="mt-4 text-[length:calc(34px*var(--fd-heading-scale))] font-semibold tracking-[-0.025em] leading-[1.06]">
            <span style={{ "--i": 1 } as React.CSSProperties} className="fd-rise block">Open your practice</span>
            <span style={{ "--i": 2 } as React.CSSProperties} className="fd-rise block">with a dentist-led team</span>
          </h1>
          <p style={{ "--i": 3 } as React.CSSProperties} className={cn("fd-rise mt-6 text-[length:calc(17px*var(--fd-body-scale))] leading-snug", HERO_SUB_GLOW ? "text-glow" : "text-white/90")}>{SUB_TEXT}</p>
          <div style={{ "--i": 4 } as React.CSSProperties} className="fd-rise">
            <ProofStrip dark className="mt-6 !justify-start text-white" />
          </div>
          <button
            style={{ "--i": 5 } as React.CSSProperties}
            onClick={() => setOpen(true)}
            aria-label="Play a message from Dr. Sheryar Khan, CEO and founder"
            // Compact light-glass pill sized to its text (not a full-width dark bar): white play circle, name, role below.
            className="fd-rise mt-6 inline-flex min-h-12 max-w-full items-center gap-3 self-start rounded-full border border-white/30 bg-white/15 py-1.5 pl-1.5 pr-5 text-left backdrop-blur-sm active:bg-white/25"
          >
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-night">
              <Play className="ml-0.5 size-4 fill-current" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[length:calc(14px*var(--fd-body-scale))] font-semibold">Message from Dr. Sheryar Khan</span>
              <span className="block text-[length:calc(12px*var(--fd-body-scale))] text-white/80">CEO/Founder</span>
            </span>
            <Sample dark className="ml-0" />
          </button>
        </div>
        <FilmSheet open={open} onOpenChange={setOpen} />
      </section>
    );
  }

  if (option === "c") {
    return (
      <section className="overflow-hidden px-5 pb-6 pt-5">
        <Reveal instant>
          {eyebrow}
          <h1 className={cn(h1, "text-[length:calc(28px*var(--fd-heading-scale))]", "leading-[1.06]")}>You trained to treat patients, not to manage six vendors.</h1>
          <p className={sub}>For Dents is one dentist-led team for your lease, design, equipment, financing guidance and after-care.</p>
          <PriceLine className="mt-4 text-[length:calc(16px*var(--fd-body-scale))]" />
          <div className="mt-4 flex flex-col items-stretch gap-0.5">
            <PrimaryButton href="#visit">Book a free planning call</PrimaryButton>
            <SecondaryLink href="#packs" className="justify-center">See Starter Packs</SecondaryLink>
          </div>
          <ProofStrip className="mt-2" />
        </Reveal>
        <div className="mt-5">
          <FounderPhoto className="aspect-[3/1] rounded-[22px]" />
          <QuoteCard className="relative z-10 -mt-7 mx-3 p-4" />
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden px-5 pb-6 pt-5 text-center">
      <Reveal instant>
        {eyebrow}
        <h1 className={cn(h1, "leading-[1.06]")}>{H1_TEXT}</h1>
        <p className={cn(sub, "mx-auto max-w-[340px]")}>{SUB_TEXT}</p>
        {option === "b" && (
          <div className="mt-4">
            <PathChips />
          </div>
        )}
        {option === "d" ? (
          <div className="mt-5">
            <EstimatorCard />
          </div>
        ) : (
          <>
            {option === "a" ? (
              <PriceLine className="mt-4 text-[length:calc(16px*var(--fd-body-scale))]" />
            ) : (
              <p className="mt-4 text-[length:calc(16px*var(--fd-body-scale))] font-semibold tabular-nums">
                {path.line}
                {path.sample && <Sample />}
              </p>
            )}
            <div className="mt-3 flex flex-col items-stretch gap-0.5">
              <PrimaryButton href={option === "a" ? "#packs" : path.href}>{option === "a" ? "See Starter Packs & prices" : path.cta}</PrimaryButton>
              <SecondaryLink href="#finance" className="justify-center">Estimate my monthly cost</SecondaryLink>
            </div>
          </>
        )}
        <ProofStrip className={option === "d" ? "mt-4" : "mt-2"} />
      </Reveal>
      {/* Option D replaces the media with the estimator, which keeps the first screen light. */}
      {option !== "d" && film}
      {option !== "d" && <FilmSheet open={open} onOpenChange={setOpen} />}
    </section>
  );
}

/**
 * Phone hero background: the desktop film, cut small for phones (MEDIA.filmOperatoryPhone, ~1.4MB). The poster (a frame of the
 * same film) is the first paint; the clip fades in over 400ms once it plays. No video is requested at all when motion is off
 * (useFx covers the OS reduced-motion setting and the Dev Tools switch), autoplay is off in Dev Tools, the visitor has Data Saver
 * on, or the connection is 2g / slow-2g; then the poster stays. The clip pauses off screen and in a hidden tab.
 */
function PhoneHeroFilm() {
  const fx = useFx();
  const autoplay = useUi().media.autoplay !== "off";
  const fastNet = React.useSyncExternalStore(subscribeConnection, connectionOk, () => false);
  const clip = MEDIA.filmOperatoryPhone;
  const box = React.useRef<HTMLDivElement>(null);
  const video = React.useRef<HTMLVideoElement>(null);
  // The desktop and phone heroes are both in the page (CSS hides one), so only mount the clip in the copy that is visible.
  const [shown, setShown] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => setShown(el.getClientRects().length > 0);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const play = fx && autoplay && fastNet && shown;
  // Pause while the hero is off screen or the tab is hidden; resume when both are back.
  React.useEffect(() => {
    const v = video.current;
    const el = box.current;
    if (!play || !v || !el) return;
    let inView = true;
    const sync = () => {
      if (inView && document.visibilityState === "visible") void v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [play]);
  return (
    <div ref={box} aria-hidden className="absolute inset-0 overflow-hidden bg-night">
      {/* The first paint. Before hydration the desktop copy shares the page (in a md:hidden box), so from md (768px) up the
          picture resolves to an empty inline gif and the poster is never fetched on desktop. */}
      <picture>
        <source media="(min-width: 768px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEAAAAALAAAAAABAAEAAAIBRAA7" />
        <img src={clip.poster} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[34%_60%]" />
      </picture>
      {play && (
        <video
          ref={video}
          src={clip.src}
          muted
          playsInline
          loop
          autoPlay
          preload="auto"
          onPlaying={() => setReady(true)}
          className={cn("absolute inset-0 size-full object-cover object-[34%_60%] transition-opacity duration-[400ms]", !ready && "opacity-0")}
        />
      )}
    </div>
  );
}

type NetInfo = EventTarget & { saveData?: boolean; effectiveType?: string };
const netInfo = () => (typeof navigator === "undefined" ? undefined : (navigator as Navigator & { connection?: NetInfo }).connection);
/** False on Data Saver or a 2g / slow-2g connection (true where the browser doesn't say). */
function connectionOk() {
  const c = netInfo();
  return !c || (!c.saveData && c.effectiveType !== "2g" && c.effectiveType !== "slow-2g");
}
function subscribeConnection(cb: () => void) {
  const c = netInfo();
  c?.addEventListener("change", cb);
  return () => c?.removeEventListener("change", cb);
}

function FilmSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const fx = useFx();
  const video = React.useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const clip = MEDIA.filmOperatory;
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };
  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) setPlaying(false); onOpenChange(o); }}>
      <SheetContent side="bottom" showCloseButton className="gap-0 rounded-t-[28px] bg-night p-0 text-white">
        <SheetTitle className="px-5 pb-3 pt-5 text-left text-[length:calc(17px*var(--fd-body-scale))] font-semibold">Founder film · stand-in footage</SheetTitle>
        <div className="relative aspect-video w-full bg-night">
          {/* Mounted only while the sheet is open: closing it stops the download. Autoplays only when motion is allowed. */}
          {open && (
            <video
              ref={video}
              src={clip.src}
              aria-label={clip.alt}
              muted
              playsInline
              preload="metadata"
              autoPlay={fx}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              className="absolute inset-0 size-full object-cover"
            />
          )}
        </div>
        <div className="flex items-center justify-between px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4">
          <button onClick={toggle} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white/10 px-5 text-[length:calc(15px*var(--fd-body-scale))] font-medium">
            {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
            {playing ? "Pause" : "Play"}
          </button>
          <p className="text-xs text-white/55">Clip: {clip.credit}</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
