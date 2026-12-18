"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { usePlan } from "@/components/plan/plan-provider";
import { SERVICE_ICONS, ICON_STROKE, USE_CUSTOM_ICONS } from "@/components/site/icons";
import { DARK_ICON_VARS } from "@/components/site/brand-icons/brand-icon";
import { navClick } from "../shared/scroll-nav";


const TEXT_FIELD = 'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]),textarea,select,[contenteditable="true"]';

const PILL_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const onScreen = (el: Element | null) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
};

/**
 * Phone "Book a visit": one compact floating pill, bottom-right (replaces the full-width bar in single mode; the old
 * PhoneBottomBar stays in bottom-bar.tsx). Hidden over the hero, the booking section, the footer and any [data-fd-hide-pill]
 * block (the financing calculator), while typing,
 * and while the plan drawer or menu is open. Fades in with an 8px rise (200ms; reduced motion: fade only).
 */
export function PhoneBookPill() {
  const plan = usePlan();
  const [show, setShow] = React.useState(false);
  const [typing, setTyping] = React.useState(false);
  const [sheet, setSheet] = React.useState(false);
  // Out of the way while reading: hidden while scrolling down, back on scroll-up or ~0.7s after scrolling stops.
  const [reading, setReading] = React.useState(false);

  React.useEffect(() => {
    const update = () => {
      const hero = document.getElementById("about");
      const heroGone = !!hero && hero.getBoundingClientRect().bottom < 0;
      const blocked =
        onScreen(document.getElementById("visit")) ||
        onScreen(document.querySelector("footer")) ||
        [...document.querySelectorAll("[data-fd-hide-pill]")].some(onScreen); // e.g. the financing calculator
      setShow(heroGone && !blocked);
      setSheet(!!document.querySelector('[role="dialog"]:not([data-fd-devtools] [role="dialog"])'));
    };
    update();
    let lastY = window.scrollY;
    let idle: number | undefined;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > lastY + 4) setReading(true);
      else if (y < lastY - 4) setReading(false);
      lastY = y;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => setReading(false), 700);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const mo = new MutationObserver(update); // menu / plan sheets mounting
    mo.observe(document.body, { childList: true });
    const onIn = (e: FocusEvent) => setTyping((e.target as Element | null)?.matches?.(TEXT_FIELD) ?? false);
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
      window.removeEventListener("resize", update);
      mo.disconnect();
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  const visible = show && !reading && !typing && !sheet && !plan.open;
  const Cal = SERVICE_ICONS.booking;
  return (
    <a
      href="#visit"
      onClick={(e) => navClick(e, "visit")}
      inert={!visible}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        "fixed right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-brand px-5 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-white shadow-[0_10px_28px_-8px_rgba(11,17,20,0.45)] hover:bg-brand-hover md:hidden",
        "bottom-[calc(16px+env(safe-area-inset-bottom))]",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0 motion-reduce:translate-y-0 [html[data-fd-reduced]_&]:translate-y-0",
      )}
      // Inline, so the fade wins over the global brand-button transition in globals.css (which leaves opacity out).
      style={{ transition: `opacity 200ms ${PILL_EASE}, transform 200ms ${PILL_EASE}, background-color 200ms` }}
    >
      <Cal aria-hidden className={USE_CUSTOM_ICONS ? "size-5" : "size-[18px]"} strokeWidth={ICON_STROKE} style={DARK_ICON_VARS} />
      Book a visit
    </a>
  );
}
