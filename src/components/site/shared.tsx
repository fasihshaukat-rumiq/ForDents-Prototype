"use client";

import { DriftImage } from "@/components/motion/drift-image";
import { FX_SMOOTH_OPEN, FX_TILE_DRIFT } from "@/components/motion/fx";
import * as React from "react";
import { IS_SINGLE } from "@/lib/site-mode";
import { createPortal } from "react-dom";
import Link from "next/link";
import { motion } from "motion/react";
import { ImageIcon, Menu, Minus, Play, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV } from "@/lib/data";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useMotionEnabled, useMotionSpeed, useBrand, useInteract, useOsReducedMotion, useReducedPreview, usePresenting, useResponse, useUi } from "@/components/devtools/tweaks-provider";
import { MEDIA, type MediaKey } from "@/lib/media";
import { DIST, DUR, EASE, SPRING, STAGGER } from "@/lib/motion";

/* ---------------- Logo ---------------- */
export function Logo({ dark }: { dark?: boolean }) {
  const brand = useBrand();
  return (
    <Link href="#top" className={cn("flex items-center gap-2.5", dark ? "text-white" : "text-ink")}>
      {brand.logo === "image" && brand.logoData ? (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded in Dev Tools as a data URL
        <img src={brand.logoData} alt={brand.name} style={{ height: brand.logoHeight }} className="w-auto max-w-[220px] object-contain" />
      ) : (
        <>
          <span
            aria-hidden
            className={cn(
              "grid size-8 place-items-center rounded-[10px] text-[length:calc(13px*var(--fd-body-scale))] font-bold tracking-tight",
              dark ? "bg-glow text-ink" : "bg-brand text-white",
            )}
          >
            {brand.mark}
          </span>
          <span className="text-[length:calc(19px*var(--fd-body-scale))] font-semibold tracking-[-0.02em]">{brand.name}</span>
        </>
      )}
    </Link>
  );
}

/* ---------------- Reveal on scroll ---------------- */
export function Reveal({
  children,
  className,
  delay = 0,
  y = DIST.reveal,
  instant,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** Above-the-fold content: animate with CSS so it never waits for JavaScript. */
  instant?: boolean;
}) {
  const motionOn = useMotionEnabled();
  const speed = useMotionSpeed();
  const rv = useInteract().reveal;
  // Reduced motion (visitor setting, or the Dev Tools preview): keep the fade, drop the movement.
  const osReduced = useOsReducedMotion();
  const previewReduced = useReducedPreview();
  const reduced = osReduced || previewReduced;
  const style = rv.style ?? "rise";
  const dist = rv.distance ?? y;
  const rise = reduced || style !== "rise" ? 0 : dist;
  delay = Math.min(delay, 6 * STAGGER.reveal) * (rv.stagger ?? 1); // stagger caps at 6 items
  const duration = (rv.duration ?? DUR.reveal) * speed;
  const ease = rv.ease ?? EASE.out;
  if (!motionOn) return <div className={className}>{children}</div>;
  if (instant) {
    return (
      <div
        className={cn("animate-in fade-in fill-mode-both ease-out", !reduced && "motion-safe:slide-in-from-bottom-5", className)}
        style={{ animationDelay: `${delay * 1000 * speed}ms`, animationDuration: `${duration * 1000}ms` }}
      >
        {children}
      </div>
    );
  }
  // Scale and blur are gentle (96% and 6px at most) and skipped for reduced motion.
  const from =
    !reduced && style === "scale"
      ? { opacity: 0, y: 0, scale: 0.96 }
      : !reduced && style === "blur"
        ? { opacity: 0, y: 0, filter: "blur(6px)" }
        : { opacity: 0, y: rise };
  const to = !reduced && style === "scale" ? { opacity: 1, y: 0, scale: 1 } : !reduced && style === "blur" ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 1, y: 0 };
  return (
    <motion.div
      // A new key remounts the element, so a changed reveal style plays again from its starting pose.
      key={`${style}:${rise}`}
      className={className}
      initial={from}
      whileInView={to}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration, delay: delay * speed, ease: [...ease] as [number, number, number, number] }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------- Sample tag ---------------- */
/** Marks a value that is illustrative, not confirmed by the business. */
export function Sample({ dark, className }: { dark?: boolean; className?: string }) {
  // Hidden on the single-site page (boss review) and with the "Presenting" switch in Dev Tools > Content.
  if (usePresenting() || IS_SINGLE) return null;
  return (
    <span
      title="Sample content: not confirmed yet"
      className={cn(
        "ml-1.5 inline-flex translate-y-[-1px] items-center rounded-full px-2 py-0.5 align-middle font-sans text-[11px] font-semibold uppercase leading-none tracking-[0.06em]",
        dark ? "bg-amber-300/20 text-amber-200" : "bg-amber-100 text-amber-800",
        className,
      )}
    >
      Sample
    </span>
  );
}

/* ---------------- Media (stock photo / clip, or placeholder) ---------------- */
export function MediaPlaceholder({
  label,
  kind = "image",
  dark,
  className,
  media,
  caption,
  priority,
  hero,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  drift,
  poster: usePoster = true,
}: {
  label: string;
  kind?: "image" | "video";
  dark?: boolean;
  className?: string;
  /** Show this stock photo or clip instead of the placeholder. */
  media?: MediaKey;
  /** Small caption over a clip, e.g. "Sample footage". */
  caption?: string;
  priority?: boolean;
  /** The hero film: keeps its own shape when Dev Tools changes photo corners or aspect ratio. Detected from "inset-0" when not set. */
  hero?: boolean;
  /** How wide the image shows, for picking a file size. */
  sizes?: string;
  /** false: no still frame under a clip (use it when the poster photo is not a frame of the clip, so the room does not swap on
   *  load); the box colour shows until the clip has its first frame, then the clip fades in. */
  poster?: boolean;
  /** Services tiles: the photo drifts inside its frame as it crosses the screen (see motion/drift-image). */
  drift?: boolean;
}) {
  // Clips only autoplay when animations are on and the OS doesn't ask for reduced motion.
  const reduced = useOsReducedMotion();
  const ui = useUi();
  const ImgTag = (drift && FX_TILE_DRIFT ? DriftImage : "img") as React.ElementType;
  const heroTag = (hero ?? Boolean(className?.includes("inset-0"))) ? "hero" : "";
  const motionOn = useMotionEnabled() && !reduced && ui.media.autoplay !== "off";
  const swap = media ? ui.media.swaps[media] : undefined;
  const base = media ? MEDIA[media] : null;
  const m = base && swap ? { ...base, src: swap } : base;
  // A clip is only put on the page once it is really on screen (after hydration, and not inside a copy that CSS
  // hides), so a phone never downloads the desktop copy's film. Photos are unaffected (lazy images in hidden boxes don't load).
  const box = React.useRef<HTMLDivElement>(null);
  const [shown, setShown] = React.useState(false);
  const [ready, setReady] = React.useState(false); // the clip has its first frame (fade-in when there is no poster)
  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => setShown(el.getClientRects().length > 0);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [m?.kind]);
  if (m) {
    return (
      <div ref={box} data-fd-media={heroTag} className={cn("relative overflow-hidden rounded-panel bg-night-2", className)}>
        {m.kind === "video" ? (
          <>
            {m.poster && usePoster && (
              // Still frame under the clip: shows from first paint until the clip plays. Lazy, so a hidden copy never fetches it.
              // eslint-disable-next-line @next/next/no-img-element -- remote stock photo for the prototype
              <img src={m.poster} alt="" aria-hidden loading="lazy" className="absolute inset-0 size-full object-cover" />
            )}
            {shown && (
          <video
            key={`${m.src}-${motionOn}`}
            className={cn("absolute inset-0 size-full object-cover", !usePoster && "transition-opacity duration-700", !usePoster && !ready && "opacity-0")}
            onLoadedData={() => setReady(true)}
            src={m.src}
            autoPlay={motionOn}
            muted
            loop
            playsInline
            preload="metadata"
            poster={usePoster ? m.poster : undefined}
            aria-label={m.alt}
          />
            )}
          </>
        ) : (
          <ImgTag
            {...(drift && FX_TILE_DRIFT ? { boxRef: box } : {})}
            src={m.src}
            // Unsplash resizes on the fly, so phones get a small file instead of the 1800px one.
            srcSet={m.src.includes("w=1800") ? [480, 800, 1200, 1800].map((w) => `${m.src.replace("w=1800", `w=${w}`)} ${w}w`).join(", ") : undefined}
            sizes={sizes}
            alt={m.alt}
            loading={priority ? "eager" : "lazy"}
            className="absolute inset-0 size-full object-cover"
          />
        )}
        {caption && (
          <span className="absolute bottom-3 left-3 rounded-full bg-night/55 px-2.5 py-1 text-[11px] font-medium text-white/85 backdrop-blur">
            {caption}
          </span>
        )}
      </div>
    );
  }
  return (
    <div
      data-fd-media={heroTag}
      className={cn(
        "relative overflow-hidden rounded-panel",
        dark ? "bg-night-2 text-white/[0.07] ring-1 ring-night-line" : "bg-mist text-ink/[0.06] ring-1 ring-line",
        className,
      )}
    >
      <div className="placeholder-grid absolute inset-0" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-3 px-6 text-center">
          {kind === "video" ? (
            <span
              className={cn(
                "grid size-16 place-items-center rounded-full backdrop-blur transition-transform hover:scale-105",
                dark ? "bg-white/10 text-white ring-1 ring-white/20" : "bg-surface text-ink shadow-sm ring-1 ring-line",
              )}
            >
              <Play className="size-6 translate-x-0.5 fill-current" />
            </span>
          ) : (
            <ImageIcon className={cn("size-6", dark ? "text-white/40" : "text-ink-3")} />
          )}
          <span className={cn("text-sm", dark ? "text-white/60" : "text-ink-2")}>{label}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Section eyebrow ---------------- */
export function Eyebrow({ children, dark, className }: { children: React.ReactNode; dark?: boolean; className?: string }) {
  return (
    <p
      className={cn(
        "fd-eyebrow text-[length:calc(13px*var(--fd-body-scale))] font-medium uppercase tracking-[0.12em]",
        dark ? "text-glow" : "text-brand",
        className,
      )}
    >
      {children}
    </p>
  );
}

/* ---------------- Mobile menu ---------------- */
export function MobileMenu({ dark, startHref }: { dark?: boolean; startHref?: string }) {
  const [open, setOpen] = React.useState(false);
  const menu = useUi().menu.style;
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className={cn(
          "grid size-11 place-items-center rounded-full border xl:hidden",
          dark ? "border-white/15 text-white" : "border-line text-ink",
        )}
      >
        <Menu className="size-5" />
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side={menu === "right" ? "right" : "left"}
          data-fd-menu={menu === "full" ? "full" : undefined}
          showCloseButton={false}
          className="gap-0 bg-surface p-0 data-[side=left]:w-full data-[side=left]:sm:max-w-sm data-[side=right]:w-full data-[side=right]:sm:max-w-sm"
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="grid size-10 place-items-center rounded-full border border-line"
            >
              <X className="size-4" />
            </button>
          </div>
          <nav className="flex flex-col px-3 py-3">
            {NAV.map((n) => (
              <a
                key={n.label}
                href={startHref && n.label === "Start a Practice" ? startHref : n.href}
                onClick={() => setOpen(false)}
                className="rounded-control px-3 py-3.5 text-[length:calc(17px*var(--fd-body-scale))] font-medium hover:bg-mist"
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="mt-auto space-y-2 border-t border-line p-6">
            <a
              href="#aftercare"
              onClick={() => setOpen(false)}
              className="flex h-12 items-center justify-center rounded-control border border-red-200 bg-red-50 font-semibold text-red-700"
            >
              Need service now?
            </a>
            <a
              href="#book"
              onClick={() => setOpen(false)}
              className="flex h-12 items-center justify-center rounded-control bg-night font-semibold text-white"
            >
              Book a call
            </a>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

/* ---------------- ZIP lookup (visual only) ---------------- */
export function ZipLookup({ dark, id }: { dark?: boolean; id: string }) {
  const [zip, setZip] = React.useState("");
  const [checked, setChecked] = React.useState(false);
  const response = useResponse();
  const invalid = checked && zip.length !== 5;
  const msgId = `${id}-msg`;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setChecked(true);
      }}
      className="w-full"
    >
      <label htmlFor={id} className={cn("text-sm", dark ? "text-white/70" : "text-ink-2")}>
        Practice ZIP code
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          inputMode="numeric"
          maxLength={5}
          value={zip}
          onChange={(e) => {
            setZip(e.target.value.replace(/\D/g, ""));
            setChecked(false);
          }}
          placeholder="e.g. 32801"
          aria-invalid={invalid || undefined}
          aria-describedby={msgId}
          className={cn(
            "h-12 flex-1 rounded-full border px-5 text-base outline-none transition focus:ring-3",
            dark
              ? "border-white/15 bg-white/5 text-white placeholder:text-white/40 focus:border-glow focus:ring-glow/25"
              : "border-line bg-surface text-ink focus:border-brand focus:ring-glow/30",
          )}
        />
        <button
          type="submit"
          className={cn(
            "h-12 rounded-full px-6 text-[length:calc(16px*var(--fd-body-scale))] font-semibold transition-colors",
            dark ? "bg-glow text-ink hover:bg-glow/90" : "bg-brand text-white hover:bg-brand-hover",
          )}
        >
          Check coverage
        </button>
      </div>
      <p id={msgId} aria-live="polite" className={cn("mt-3 min-h-5 text-sm", dark ? "text-white/70" : "text-ink-2")}>
        {checked && !invalid ? (
          <>
            <span className={cn("font-semibold", dark ? "text-white" : "text-ink")}>{zip} is in our service area.</span> Video
            triage today, or a technician visit within {response.visit}.
            <Sample dark={dark} />
          </>
        ) : invalid ? (
          <span className={dark ? "text-[#FF8A7A]" : "text-red-700"}>Enter a 5-digit ZIP code.</span>
        ) : (
          ""
        )}
      </p>
    </form>
  );
}

/* ---------------- Demo-only actions ---------------- */
/** Any element with `data-demo="Video triage"` shows a short note on click,
    instead of a dead link. Used for flows the prototype doesn't build. */
export function DemoToast() {
  const [msg, setMsg] = React.useState<string | null>(null);
  React.useEffect(() => {
    let timer = 0;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-demo]");
      if (!el) return;
      e.preventDefault();
      setMsg(`${el.getAttribute("data-demo")} opens here in the full site.`);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMsg(null), 2600);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      {msg && (
        <p className="rounded-full bg-night px-5 py-3 text-sm font-medium text-white shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200">
          {msg}
        </p>
      )}
    </div>
  );
}

/* ---------------- Skip to content ---------------- */
/** First focusable thing on the page: hidden until it has focus, then jumps to <main id="main-content">.
    It is placed at the very start of <body> (above the variant bar and header) so Tab reaches it first. */
export function SkipLink({ href = "#main-content" }: { href?: string }) {
  const [root, setRoot] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => {
    const el = document.createElement("div");
    el.setAttribute("data-fd-skip", "");
    document.body.insertBefore(el, document.body.firstChild);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the container only exists in the browser
    setRoot(el);
    return () => {
      el.remove();
    };
  }, []);
  if (!root) return null;
  return createPortal(
    <a
      href={href}
      onClick={(e) => {
        const main = document.querySelector<HTMLElement>(href);
        if (!main) return;
        e.preventDefault();
        main.focus({ preventScroll: true });
        main.scrollIntoView({ block: "start" });
      }}
      className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-night px-5 py-3 text-sm font-semibold text-white shadow-lg outline-none ring-2 ring-glow focus:translate-y-0"
    >
      Skip to content
    </a>,
    root,
  );
}

/* ---------------- Plus / minus toggle icon ---------------- */
/** Disclosure icon that cross-fades between plus and minus (opacity only, nothing spins). */
export function PlusMinus({ open, className }: { open: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("relative block size-4", className)}>
      {/* FX_SMOOTH_OPEN: the plus turns a quarter while it fades into the minus, in step with the 0.3s height ease. */}
      <Plus className={cn("absolute inset-0 size-4", FX_SMOOTH_OPEN ? "transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" : "transition-opacity duration-200", open ? (FX_SMOOTH_OPEN ? "rotate-90 opacity-0" : "opacity-0") : "opacity-100")} />
      <Minus className={cn("absolute inset-0 size-4", FX_SMOOTH_OPEN ? "transition-opacity duration-300 motion-reduce:transition-none" : "transition-opacity duration-200", open ? "opacity-100" : "opacity-0")} />
    </span>
  );
}

/* ---------------- Sliding selection highlight ---------------- */
/** Put one inside the selected option of a group (same layoutId for the whole group) and it glides to the next choice.
    The option needs `relative`, and its content `relative` too. Uses the UI spring: interruptible, no bounce. */
export function SlideHighlight({ layoutId, className }: { layoutId: string; className?: string }) {
  return <motion.span aria-hidden layoutId={layoutId} transition={SPRING.ui} className={cn("absolute inset-0", className)} />;
}
