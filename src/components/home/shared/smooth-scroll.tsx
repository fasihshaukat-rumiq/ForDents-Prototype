"use client";

import * as React from "react";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { setLenis } from "./scroll-nav";

/** Publishes the running Lenis instance to scroll-nav (plain module, no hook access). */
function Bridge() {
  const lenis = useLenis();
  React.useEffect(() => {
    setLenis(lenis ?? null);
    return () => setLenis(null);
  }, [lenis]);
  // Sheets, the phone menu and the plan drawer lock the page with overflow:hidden on <body>. Lenis scrolls the
  // document, so it would still move the page behind them: pause it while the body is locked.
  React.useEffect(() => {
    if (!lenis) return;
    const sync = () => (getComputedStyle(document.body).overflow === "hidden" ? lenis.stop() : lenis.start());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.body, { attributes: true, attributeFilter: ["style", "class", "data-scroll-locked"] });
    return () => mo.disconnect();
  }, [lenis]);
  return null;
}

/**
 * Single-site smooth wheel scroll (Lenis), for mouse and trackpad only. Not mounted on touch phones and tablets
 * (QA 2026-12-18: on phones it kept animating towards old targets and pulled the page back mid-swipe, so the page felt
 * stuck at Starter Packs; phones scroll smoothly natively). Not mounted either when the visitor prefers reduced motion
 * (or the Dev Tools "reduced" switch is on). Mounts after hydration.
 */
export function SmoothScroll() {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const check = () => setOn(fine.matches && !mq.matches && !document.documentElement.hasAttribute("data-fd-reduced"));
    check();
    mq.addEventListener("change", check);
    fine.addEventListener("change", check);
    return () => {
      mq.removeEventListener("change", check);
      fine.removeEventListener("change", check);
    };
  }, []);
  if (!on) return null;
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true, syncTouch: false, anchors: false }}>
      <Bridge />
    </ReactLenis>
  );
}
