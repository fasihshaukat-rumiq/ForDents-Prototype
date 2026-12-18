"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { IconBadge, SERVICE_ICONS, type ServiceIconKey } from "@/components/site/icons";
import { cn } from "@/lib/utils";

const CARDS: { title: string; line: string; icon: ServiceIconKey }[] = [
  { title: "One contract", line: "Lease, build-out and equipment in one agreement.", icon: "contract" },
  { title: "One point of contact", line: "A named project lead from first call to opening day.", icon: "contact" },
  { title: "Vendor-neutral", line: "We recommend what fits your practice, not one brand.", icon: "neutral" },
  { title: "Fees up front", line: "Every partner fee disclosed before you sign.", icon: "fees" },
  { title: "Permits handled", line: "We coordinate permits and inspections with your contractor.", icon: "permits" },
  { title: "Installed & calibrated", line: "Every unit set up and tested before day one.", icon: "calibrated" },
];

const STRIDE = 276; // desktop default: card 260 + gap 16 (measured at runtime, phone cards are 78vw)
const REST = 2500;
const STEP = 700;
/** Continuous slow drift (boss preference) instead of rest-and-step. Speed in px per second. */
const CONTINUOUS = true;
const SPEED = 28; // px/s: slow enough to read while it moves
/** Phone: after a touch releases the cards, they wait this long before gliding again. */
const TOUCH_RESUME = 5000;

function Cards({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className={"fd-hww-set flex shrink-0 gap-4 pr-4" + (hidden ? " fd-hww-dup" : "")}>
      {CARDS.map((c, k) => (
        // li: entrance (rise + fade, staggered by --i). Inner div: hover lift. Separate elements so the two transforms never fight.
        <li key={c.title} className="fd-hww-card fd-hww-in flex w-[78vw] shrink-0 md:w-[260px]" style={{ ["--i" as string]: k }}>
          <div className="fd-hww-lift relative flex w-full flex-col gap-3 rounded-2xl bg-night p-5 text-white">
            <IconBadge icon={SERVICE_ICONS[c.icon]} variant="hex" tone="dark" />
            <div>
              <p className="text-[12px] font-semibold uppercase leading-4 tracking-[0.08em] text-white">{c.title}</p>
              <p className="mt-1 line-clamp-2 text-[14px] leading-5 text-white/65">{c.line}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** "How we work" cards under the hero (single mode): navy cards on a warm gold-cream band. When the strip first comes into
 *  view the cards rise and fade in once (60ms apart), then drift slowly and continuously (CONTINUOUS, a CSS animation; nothing
 *  is written per frame). The older rest-and-step mode rests 2.5s, slides one card (700ms), repeats. Pauses on mouse hover and
 *  focus; on phones a touch pauses it and it resumes 5s after release. Pause stops everything. Reduced motion: a static row
 *  you can swipe. */
export function HowWeWork() {
  const [paused, setPaused] = React.useState(false);
  const [hold, setHold] = React.useState(false); // mouse hover / focus inside the cards
  const [touchHold, setTouchHold] = React.useState(false); // phone: a finger on the cards, then 5s after release
  const touchTimer = React.useRef<number | undefined>(undefined);
  // Entrance: "wait" hides the cards until the strip is in view, "go" plays the rise once. The server renders neither, so
  // the cards are visible without JavaScript.
  const [enter, setEnter] = React.useState<"wait" | "go" | undefined>(undefined);
  const sectionRef = React.useRef<HTMLElement>(null);
  const [i, setI] = React.useState(0);
  const [snap, setSnap] = React.useState(false); // jump back without animating
  const reduce = useReducedMotion();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [stride, setStride] = React.useState(STRIDE);
  React.useLayoutEffect(() => {
    // Real distance between two neighbouring cards (card width + gap, fractional), re-measured on every resize.
    const measure = () => {
      const cards = trackRef.current?.querySelectorAll<HTMLElement>(".fd-hww-card");
      if (cards && cards.length > 1) setStride(cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, []);
  React.useLayoutEffect(() => {
    const el = sectionRef.current;
    if (reduce || !el) return;
    setEnter("wait");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEnter("go");
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);
  React.useEffect(() => () => window.clearTimeout(touchTimer.current), []);
  const touchDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    window.clearTimeout(touchTimer.current);
    setTouchHold(true);
  };
  const touchUp = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    window.clearTimeout(touchTimer.current);
    touchTimer.current = window.setTimeout(() => setTouchHold(false), TOUCH_RESUME);
  };
  const stop = paused || hold || touchHold || enter !== "go" || !!reduce;
  const n = CARDS.length;

  React.useEffect(() => {
    if (stop || CONTINUOUS) return;
    const t = window.setTimeout(() => {
      setSnap(false);
      setI((v) => v + 1);
    }, REST);
    return () => window.clearTimeout(t);
  }, [stop, i]);

  // After sliding onto the first recycled card (index n) it looks identical to index 0: snap back silently.
  React.useEffect(() => {
    if (i < n) return;
    const t = window.setTimeout(() => {
      setSnap(true);
      setI(0);
    }, STEP + 30);
    return () => window.clearTimeout(t);
  }, [i, n]);

  const active = i % n;
  return (
    <section ref={sectionRef} aria-labelledby="hww-h" data-paused={paused} data-enter={enter} className="fd-hww relative border-b border-line py-7">
      <h2 id="hww-h" className="sr-only">
        How we work
      </h2>
      <div
        className="fd-hww-view overflow-hidden py-6"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHold(false)}
        onPointerDown={touchDown}
        onPointerUp={touchUp}
        onPointerCancel={touchUp}
        onFocus={() => setHold(true)}
        onBlur={() => setHold(false)}
      >
        <div
          ref={trackRef}
          className="fd-hww-track flex w-max max-md:pl-5"
          style={
            CONTINUOUS
              ? {
                  ["--hww-dist" as string]: `${n * stride}px`,
                  // Longhands only (mixing the shorthand with animationPlayState warns on re-render).
                  animationName: reduce ? "none" : "fd-hww-flow",
                  animationDuration: `${((n * stride) / SPEED).toFixed(2)}s`,
                  animationTimingFunction: "linear",
                  animationIterationCount: "infinite",
                  animationPlayState: stop ? "paused" : "running",
                }
              : {
                  transform: `translateX(${-i * stride}px)`,
                  transition: snap || reduce ? "none" : `transform ${STEP}ms cubic-bezier(0.65, 0, 0.35, 1)`,
                }
          }
        >
          <Cards />
          <Cards hidden />
          <Cards hidden />
        </div>
      </div>
      {/* Pause sits inside the bottom padding (not below the cards), so the space above and below the cards is equal. Same
          container as the section below (max-w-page, 20px / 24px sides); the button's own padding is pulled back (-mr-3) so the
          word "Pause" ends exactly on the container's right content edge while the tap target stays 44px. */}
      <div className="absolute inset-x-0 bottom-0.5 mx-auto flex max-w-page items-center justify-end px-5 md:px-6">
        <div aria-hidden className="fd-hww-bars hidden items-center gap-2">{/* step bars hidden (boss feedback); kept in code */}
          {CARDS.map((c, k) => (
            <span key={c.title} className={cn("h-0.5 w-8 rounded-full transition-colors duration-300", k === active ? "bg-brand" : "bg-ink/55")} />
          ))}
        </div>
        <div className="fd-hww-pause">
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((v) => !v)}
            className="-mr-3 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-[14px] font-medium text-ink underline underline-offset-4 hover:text-brand"
          >
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> the sliding cards</span>
          </button>
        </div>
      </div>
    </section>
  );
}
