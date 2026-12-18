"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";
import { FX_GRADIENTS } from "@/components/motion/fx";
import { useFx } from "@/components/motion/dental-motion";

import { IconBadge } from "@/components/site/icons";
import { PHASE_ICONS } from "@/lib/phase-icons";
import { cn } from "@/lib/utils";
import { SERVICES } from "@/lib/data";
import { AddToPlanButton } from "@/components/plan/plan-controls";
import { HighlightVisual } from "@/components/variants/highlight-visuals";
import { PhoneHead, useSnap } from "./ui";

/** Auto-play, as in the Journey V5 step tour: seconds per card, and the wait after the visitor touches the carousel. */
const AUTO_STEP_S = 4;
const AUTO_TOUCH_S = 5;

/**
 * Auto-play for the phone carousel. While the track is at least 40% on screen, the tab is visible and motion is on,
 * the next card glides in every AUTO_STEP_S seconds (only the track scrolls, never the page) and 7 loops back to 1.
 * A touch anywhere in the carousel (swipe, arrows, Add to plan) holds it while the finger is down, then waits
 * AUTO_TOUCH_S before the next move; the pause button stops it until play is pressed. Every (re)start also runs the
 * gold progress line once with the Web Animations API, so nothing is written per frame.
 */
function useAutoPlay({ n, index, go, root, track, bar }: {
  n: number;
  index: number;
  go: (i: number) => void;
  root: React.RefObject<HTMLElement | null>;
  track: React.RefObject<HTMLElement | null>;
  bar: React.RefObject<HTMLElement | null>;
}) {
  const fx = useFx(); // false under reduced motion (OS or the Dev Tools preview): no auto-play at all
  const [inView, setInView] = React.useState(false);
  const [docVisible, setDocVisible] = React.useState(true);
  const [touching, setTouching] = React.useState(false);
  const touchingRef = React.useRef(false);
  const [userPaused, setUserPaused] = React.useState(false);
  const [dur, setDur] = React.useState(AUTO_STEP_S);
  const [nonce, setNonce] = React.useState(0);

  React.useEffect(() => {
    const el = root.current, tr = track.current;
    if (!el || !tr || !fx) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.4), { threshold: [0, 0.4, 1] });
    io.observe(tr);
    const vis = () => setDocVisible(document.visibilityState === "visible");
    vis();
    document.addEventListener("visibilitychange", vis);
    // Any touch in the carousel (not the pause button) holds it; the release starts the longer wait.
    const down = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-autoplay-button]")) return;
      touchingRef.current = true;
      setTouching(true);
    };
    const up = () => {
      if (!touchingRef.current) return;
      touchingRef.current = false;
      setTouching(false);
      setDur(AUTO_TOUCH_S);
      setNonce((x) => x + 1);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("wheel", down, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("touchend", up);
    window.addEventListener("touchcancel", up);
    el.addEventListener("wheel", up, { passive: true });
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("touchstart", down);
      el.removeEventListener("wheel", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("touchend", up);
      window.removeEventListener("touchcancel", up);
      el.removeEventListener("wheel", up);
    };
  }, [root, track, fx]);

  const running = fx && inView && docVisible && !touching && !userPaused;
  // The latest "next card" (kept in a ref, updated after render, so the timer never goes stale).
  const advance = React.useRef(() => {});
  React.useEffect(() => {
    advance.current = () => {
      setDur(AUTO_STEP_S);
      setNonce((x) => x + 1); // the next countdown starts now, not when the glide reaches half way
      go((index + 1) % n);
    };
  });
  // One countdown per move (and per restart): a timer for the move, a one-off animation for the gold line (it animates
  // `scale`, the property Tailwind's scale-x-0 sets, so the two never multiply). Not keyed on
  // the index, so the 4s cadence does not depend on how long the glide takes; swipes and arrow taps restart it through
  // the touch handlers above.
  React.useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => advance.current(), dur * 1000);
    const a = bar.current?.animate([{ scale: "0 1" }, { scale: "1 1" }], { duration: dur * 1000, easing: "linear", fill: "forwards" });
    return () => {
      window.clearTimeout(t);
      a?.cancel();
    };
  }, [running, dur, nonce, bar]);

  return { enabled: fx, running, userPaused, setUserPaused };
}

/**
 * "Get the highlights" on phones: the seven phases as a snap row with the next card peeking and "2 / 7" as the
 * position marker (seven dots are too many). Auto-plays every 4s while in view (useAutoPlay), with a pause button
 * (WCAG 2.2.2) next to the arrows and a thin gold line under the counter that fills toward the next move.
 */
export function PhoneServices() {
  const n = SERVICES.length;
  const { ref, index, onScroll, go } = useSnap(n);
  const rootRef = React.useRef<HTMLElement>(null);
  const barRef = React.useRef<HTMLSpanElement>(null);
  const auto = useAutoPlay({ n, index, go, root: rootRef, track: ref, bar: barRef });
  return (
    <section ref={rootRef} className="bg-mist py-14">
      <div className="px-5">
        <PhoneHead title="Get the highlights." sub="Seven phases, one team. Swipe through them." />
      </div>
      <div
        ref={ref}
        data-fd-reveal
        onScroll={onScroll}
        role="group"
        aria-roledescription="carousel"
        aria-label="Services by phase"
        data-lenis-prevent-horizontal className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-3 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SERVICES.map((s, i) => (
          <article
            key={s.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${s.phase}`}
            className="relative flex w-[86vw] shrink-0 snap-center flex-col overflow-hidden rounded-panel bg-night text-white"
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
            <div className="relative flex flex-1 flex-col p-5">
              <p className="flex items-center gap-3 text-[length:calc(12px*var(--fd-body-scale))] font-semibold uppercase tracking-[0.14em] text-glow">
                <IconBadge icon={PHASE_ICONS[s.group]} size="sm" tone="dark" />
                Phase {s.n} · {s.group}
              </p>
              <p className="mt-3 line-clamp-2 text-[length:calc(19px*var(--fd-body-scale))] font-semibold leading-snug">{s.headline}.</p>
              <p className="mt-2 line-clamp-2 text-[length:calc(14px*var(--fd-body-scale))] leading-snug text-white/65">{s.desc}</p>
              <p className="mt-3 text-[length:calc(13px*var(--fd-body-scale))] text-white/60">{s.note}</p>
              <div className="mt-auto pt-4">
                <AddToPlanButton id={s.id} tone="appleDark" pill label="Add to plan" shortLabel="In your plan" className="h-12" />
              </div>
            </div>
            {/* illustration sits fully inside the card (no clipped text) */}
            {/* Mock-up hidden on phones (cards stay short); desktop keeps its own visual. Kept for later. */}
            <div className="relative mx-4 mb-5 hidden h-[410px] shrink-0 overflow-hidden">
              {/* shown at 85% so the tallest mock-up (financing) fits whole */}
              <div className="h-[482px] w-[117.65%] origin-top-left scale-[0.85]">
                <HighlightVisual id={s.id} />
              </div>
            </div>
          </article>
        ))}
      </div>
      {/* One centred row: an invisible 44px spacer on the left mirrors the pause button on the right, so the arrows and
          the counter sit exactly on the centre line with equal gaps on both sides. */}
      <div className="flex items-center justify-center gap-1 pt-1">
        {auto.enabled && <span aria-hidden className="size-11 shrink-0" />}
        <div className="flex items-center gap-1">
          <button onClick={() => go(Math.max(0, index - 1))} disabled={index === 0} aria-label="Previous phase" className="grid size-11 place-items-center text-xl disabled:opacity-30">
            ‹
          </button>
          <p aria-live={auto.running ? "off" : "polite"} className={cn("relative min-w-14 text-center text-[length:calc(15px*var(--fd-body-scale))] font-medium tabular-nums text-ink-2")}>
            <span className="text-ink">{index + 1}</span> / {n}
            {auto.enabled && (
              <span aria-hidden className="absolute inset-x-2 -bottom-1.5 h-0.5 overflow-hidden rounded-full bg-line">
                <span ref={barRef} className="block size-full origin-left scale-x-0 rounded-full bg-glow" />
              </span>
            )}
          </p>
          <button onClick={() => go(Math.min(n - 1, index + 1))} disabled={index === n - 1} aria-label="Next phase" className="grid size-11 place-items-center text-xl disabled:opacity-30">
            ›
          </button>
        </div>
        {auto.enabled && (
          <button
            type="button"
            data-autoplay-button
            aria-pressed={auto.userPaused}
            aria-label={auto.userPaused ? "Play the phase cards" : "Pause the phase cards"}
            onClick={() => auto.setUserPaused((x) => !x)}
            className="grid size-11 shrink-0 place-items-center text-ink"
          >
            {auto.userPaused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
          </button>
        )}
      </div>
    </section>
  );
}
