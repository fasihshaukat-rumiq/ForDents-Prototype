"use client";

import * as React from "react";
import { animate, useInView } from "motion/react";
import { FX_HEADINGS, isPhoneNow, useFxReduced } from "./fx";

/**
 * Section heading (h2) whose lines rise from behind a line: each word sits in an overflow-hidden mask and moves from
 * 100% to 0% once, when the heading enters the screen (0.6s desktop, 0.45s phone; 80ms between lines). The masks are
 * inline-blocks with padding and a matching negative margin, so line breaks and line height are exactly the plain
 * text's. Reduced motion or FX_HEADINGS off: a normal h2.
 */
export function HeadingReveal({ children, className, style, id }: { children: string; className?: string; style?: React.CSSProperties; id?: string }) {
  const reduced = useFxReduced();
  const ref = React.useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const on = FX_HEADINGS && !reduced;
  // Safety net: a heading the page has already scrolled past (a fast glide from a header link, or a throttled
  // background tab) never got its in-view moment, so it would stay hidden. Reveal it as soon as it is above 90%.
  const [passed, setPassed] = React.useState(false);
  React.useEffect(() => {
    if (!on || inView || passed) return;
    const check = () => {
      const el = ref.current;
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.9) setPassed(true);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [on, inView, passed]);
  const show = inView || passed;

  React.useEffect(() => {
    if (!on || !show || !ref.current) return;
    const words = Array.from(ref.current.querySelectorAll<HTMLElement>("[data-hw]"));
    // Line number of each word, from where it sits now (so it follows however the heading wraps).
    const tops = [...new Set(words.map((w) => (w.parentElement as HTMLElement).offsetTop))].sort((a, b) => a - b);
    const dur = isPhoneNow() ? 0.45 : 0.6;
    const controls = words.map((w) => {
      const line = tops.indexOf((w.parentElement as HTMLElement).offsetTop);
      return animate(w, { y: ["100%", "0%"] }, { duration: dur, delay: line * 0.08, ease: [0.22, 1, 0.36, 1] });
    });
    return () => controls.forEach((c) => c.stop());
  }, [on, show]);

  if (!on) {
    return (
      <h2 id={id} className={className} style={style}>
        {children}
      </h2>
    );
  }
  const words = children.split(" ");
  return (
    <h2 ref={ref} id={id} className={className} style={style}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          {/* Mask: padding keeps descenders and tight tracking inside; the equal negative margin keeps the layout unchanged. */}
          <span className="-mx-[0.05em] -mb-[0.16em] inline-block overflow-hidden px-[0.05em] pb-[0.16em] align-top">
            <span data-hw className="inline-block" style={{ transform: "translateY(100%)" }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </h2>
  );
}
