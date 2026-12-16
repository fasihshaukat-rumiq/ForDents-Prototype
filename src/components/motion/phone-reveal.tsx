"use client";

import * as React from "react";
import { FX_PHONE_REVEAL, useFxReduced } from "./fx";

/*
  Phone fade-ups (below 768px): any element marked data-fd-reveal fades in and rises 16px (0.4s) when it comes on
  screen, so phone sections move like desktop's <Reveal> blocks. Set --fd-i on an element to stagger it (70ms steps).
  Safety net: anything already on screen at load, or already scrolled past, is shown at once. Elements added later
  (a re-rendered card, an opened accordion) are picked up too. Desktop and reduced motion: nothing happens.
  Styles live in globals.css (html.fd-reveal-on [data-fd-reveal]).
*/
export function PhoneReveal() {
  const reduced = useFxReduced();
  React.useLayoutEffect(() => {
    if (!FX_PHONE_REVEAL || reduced || !window.matchMedia("(max-width: 767px)").matches) return;
    const root = document.documentElement;
    const seen = new WeakSet<Element>();
    const show = (el: Element) => el.classList.add("is-in");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting || e.boundingClientRect.top < 0) {
            show(e.target);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    const track = (el: Element) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) show(el);
      else io.observe(el);
    };
    document.querySelectorAll("[data-fd-reveal]").forEach(track);
    root.classList.add("fd-reveal-on");
    const mo = new MutationObserver((muts) => {
      for (const m of muts)
        m.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches("[data-fd-reveal]")) track(n);
          n.querySelectorAll?.("[data-fd-reveal]").forEach(track);
        });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    // Safety net for fast flings: reveal anything above 90% of the screen.
    const onScroll = () => {
      document.querySelectorAll("[data-fd-reveal]:not(.is-in)").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) show(el);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      root.classList.remove("fd-reveal-on");
    };
  }, [reduced]);
  return null;
}
