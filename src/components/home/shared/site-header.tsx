"use client";

import { LogoHorizontalWhite } from "@/components/site/brand-logo";
import * as React from "react";
import { motion, useScroll } from "motion/react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { SERVICE_ICONS, USE_CUSTOM_ICONS } from "@/components/site/icons";
import { DARK_ICON_VARS } from "@/components/site/brand-icons/brand-icon";

// Concept icons come from the site registry (custom For Dents set, or lucide when USE_CUSTOM_ICONS is off).
const Phone = SERVICE_ICONS.call;
const ClipboardList = SERVICE_ICONS.plan;
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useBrand, useTweaks, useUi } from "@/components/devtools/tweaks-provider";
import { OFFERED_THEMES, THEMES, themeColors } from "@/lib/site-mode";
import { usePlan } from "@/components/plan/plan-provider";
import { Sample } from "@/components/site/shared";
import { telHref } from "../mobile/ui";
import { useServiceDesk } from "../mobile/header";
import { navClick } from "./scroll-nav";
import { shine } from "@/components/motion/fx";
import { useHeaderStyle } from "@/lib/header-style";

/*
  Single-mode header (desktop + phone; LocalNav / PhoneHeader stay for full mode). Links in page order. Below 1280px
  "Locations" and "FAQ" move into a "More" menu so nothing wraps or overflows at 1024. The link of the section in view
  gets white and a 2px white underline. The bar uses the footer colour (bg-night) with the white logo. After 8px of scroll it turns translucent with a blur and hairline.
  Its height never changes.
  Header style "glass" (Theme panel, lib/header-style.ts): the same content in a dark glossy card that floats inset from the
  edges over the page (the hero sits under it, globals.css). Logo left, menu truly centred (3-column grid), the active link
  in a frosted pill, "Book a call" as a white pill with an arrow circle.
*/

// Page order, top to bottom. Below 1280px the last two live under "More", so the visible order never skips.
const LINKS = [
  { label: "How it works", id: "journey" },
  { label: "Starter Packs", id: "packs" },
  { label: "Financing", id: "finance" },
  { label: "Services", id: "services" },
  { label: "After-care", id: "aftercare" },
  { label: "Locations", id: "resources", more: true },
  { label: "FAQ", id: "faq", more: true },
] as const;

function useActiveSection() {
  const [active, setActive] = React.useState<string | null>(null);
  React.useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.35; // reading line
      let best: string | null = null;
      let bestTop = -Infinity;
      for (const l of LINKS) {
        const el = document.getElementById(l.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line && r.top > bestTop) {
          best = l.id;
          bestTop = r.top;
        }
      }
      setActive(best);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return active;
}

function useScrolled() {
  const [s, setS] = React.useState(false);
  React.useEffect(() => {
    const on = () => setS(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return s;
}

// Medium (500), like the phone number and "My plan" beside it, so the whole header reads at one weight (user review 2026-12-18).
const LINK = "relative inline-flex min-h-11 items-center whitespace-nowrap text-[length:calc(13px*var(--fd-body-scale))] font-medium transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-white after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.22,1,0.36,1)] after:content-[''] hover:text-white";

/** Glass header links: a frosted pill marks the section in view (no underline). */
const GLASS_LINK = "rounded-full px-2.5 after:hidden hover:bg-white/10 xl:px-3";

/** 2px page-progress line on the header's bottom edge (white 70%). Absolute, so the header height never changes. */
function ScrollProgress({ className }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: scrollYProgress }}
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 z-10 h-0.5 origin-left bg-white/70 motion-reduce:hidden [html[data-fd-reduced]_&]:hidden", className)}
    />
  );
}

export function SingleHeader() {
  const brand = useBrand();
  const plan = usePlan();
  const desk = useServiceDesk();
  const menuStyle = useUi().menu.style;
  const { theme, setTheme } = useTweaks();
  const active = useActiveSection();
  const scrolled = useScrolled();
  const glass = useHeaderStyle() === "glass";
  const [open, setOpen] = React.useState(false);
  const [more, setMore] = React.useState(false);
  const moreRef = React.useRef<HTMLDivElement>(null);
  const count = plan.items.length;
  const moreActive = LINKS.some((l) => "more" in l && l.more && l.id === active);

  React.useEffect(() => {
    if (!more) return;
    const onDown = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMore(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [more]);

  return (
    <div
      className={cn(
        // fd-deep: header, hero overlay and footer share the theme's deep colour (globals.css); the sections between use the mid one.
        "fd-deep top-0 z-40",
        glass
          ? // Pinned to the screen (fixed), taking no space: the card floats over the page. Fixed, not sticky: on phones a
            // sticky bar shook while the address bar resized during scrolling (QA 2026-12-18).
            "fixed inset-x-0 h-0"
          : cn("sticky border-b transition-[background-color,border-color,backdrop-filter] duration-200", scrolled ? "border-white/10 bg-night/90 backdrop-blur-xl backdrop-saturate-150" : "border-transparent bg-night"),
      )}
    >
      {!glass && <ScrollProgress />}
      {/* Side gap: 15px on phones, 30px from tablet up. The footer's content edges are built from this gap (site-footer.tsx). */}
      <div className={glass ? "px-[15px] md:px-[30px]" : "contents"}>
      <div
        data-scrolled={glass && scrolled ? "" : undefined}
        className={
          glass
            ? "fd-glass relative grid h-14 grid-cols-[1fr_auto] items-center gap-3 rounded-b-[24px] px-3 md:h-16 md:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
            : // Full width, with the logo and "Book a call" at the same spots as in the Glass header (20px gap + 1px border + 12px pad = 33px
            // on phone; 30 + 1 + 24 = 55px on desktop).
            "grid h-14 grid-cols-[1fr_auto] items-center gap-3 px-[33px] md:h-16 md:px-[55px] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
        }
      >
        <a href="#top" aria-label={`${brand.name} home`} className="flex min-h-11 shrink-0 justify-self-start text-white items-center gap-2 whitespace-nowrap text-[length:calc(21px*var(--fd-body-scale))] font-semibold tracking-[-0.01em]">
          {brand.logo === "image" && brand.logoData ? (
            // eslint-disable-next-line @next/next/no-img-element -- uploaded in Dev Tools as a data URL
            <img src={brand.logoData} alt={brand.name} style={{ height: brand.logoHeight }} className="w-auto max-w-[200px] object-contain" />
          ) : (
            <>
              <LogoHorizontalWhite height={30} className="md:hidden" />
              <LogoHorizontalWhite height={36} className="hidden md:block" />
              <span className="sr-only">{brand.name}</span>
            </>
          )}
        </a>

        <nav aria-label="Main" className={cn("hidden items-center justify-self-center lg:flex", glass ? "gap-0.5 xl:gap-1" : "gap-3 xl:gap-5")}>
          {LINKS.map((l) => {
            const on = active === l.id;
            return (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => navClick(e, l.id)}
                aria-current={on ? "location" : undefined}
                className={cn(LINK, "more" in l && l.more && "hidden xl:inline-flex", glass && GLASS_LINK, glass ? (on ? "bg-white/15 text-white" : "text-white/80") : on ? "text-white after:scale-x-100" : "text-white/75")}
              >
                {l.label}
              </a>
            );
          })}
          <div ref={moreRef} className="relative xl:hidden">
            <button
              type="button"
              aria-expanded={more}
              aria-haspopup="true"
              onClick={() => setMore((v) => !v)}
              className={cn(LINK, "gap-1", glass && GLASS_LINK, glass ? (moreActive ? "bg-white/15 text-white" : "text-white/80") : moreActive ? "text-white after:scale-x-100" : "text-white/75")}
            >
              More
              <ChevronDown aria-hidden className={cn("size-3.5 transition-transform duration-200", more && "rotate-180")} />
            </button>
            {more && (
              <ul data-lenis-prevent className="absolute right-0 top-full z-50 mt-1 w-44 rounded-2xl border border-line bg-white p-1.5 shadow-[0_16px_40px_-16px_rgba(11,17,20,0.3)]">
                {LINKS.filter((l) => "more" in l && l.more).map((l) => (
                  <li key={l.id}>
                    <a href={`#${l.id}`} onClick={(e) => navClick(e, l.id, () => setMore(false))} className={cn("flex min-h-11 items-center rounded-xl px-3 text-[length:calc(14px*var(--fd-body-scale))] hover:bg-mist", active === l.id ? "font-semibold text-ink" : "text-ink/80")}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </nav>

        <div className="flex items-center justify-self-end gap-0 lg:gap-1.5">
          {desk && (
            <a
              href={telHref(desk.cta)}
              aria-label={`Call the service desk, ${desk.cta}`}
              // 1024-1279px: hidden so the centred menu has room (the service-desk number is still in the footer and the booking section).
              className={cn("lg:max-xl:hidden max-lg:px-0 relative inline-flex min-h-11 items-center whitespace-nowrap", USE_CUSTOM_ICONS ? "gap-2" : "gap-1.5", " rounded-full px-2 text-[length:calc(13px*var(--fd-body-scale))] font-medium text-white/80 hover:text-white")}
            >
              <span className="grid size-11 place-items-center min-[1680px]:size-auto">
                {/* 24px drawing, 2px line: balances the 13px medium label (header review 2026-12-18). */}
                <Phone aria-hidden className={USE_CUSTOM_ICONS ? "size-6 text-white" : "size-[18px] text-white min-[1680px]:size-4"} style={DARK_ICON_VARS} />
              </span>
              <span className="hidden min-[1680px]:inline">{desk.cta}</span>
              <Sample className="max-[1679px]:absolute max-[1679px]:-bottom-0.5 max-[1679px]:left-1/2 max-[1679px]:ml-0 max-[1679px]:-translate-x-1/2 max-[1679px]:px-1 max-[1679px]:py-px max-[1679px]:text-[8px]" />
            </a>
          )}
          <button
            data-plan-target
            onClick={() => plan.setOpen(true)}
            title="My Practice Plan"
            aria-label={`My Practice Plan, ${count} ${count === 1 ? "item" : "items"}`}
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-2.5 text-[length:calc(13px*var(--fd-body-scale))] font-medium text-white/80 hover:bg-white/10 hover:text-white"
          >
            <span className="relative grid size-6 place-items-center">
              <ClipboardList aria-hidden className={USE_CUSTOM_ICONS ? "size-6" : "size-[18px]"} style={DARK_ICON_VARS} />
              {count > 0 && (
                <span key={count} className="absolute -right-2 -top-2 grid size-4.5 place-items-center rounded-full bg-white text-[10px] font-semibold text-brand animate-in zoom-in-50 duration-300">
                  {count}
                </span>
              )}
            </span>
            {/* The label from 1440px; below that icon only, so it does not crowd the centred menu (both header styles). */}
            <span className="hidden min-[1440px]:inline">My plan</span>
          </button>
          {glass ? (
            <a
              href="#visit"
              onClick={(e) => navClick(e, "visit")}
              className="group ml-1 hidden h-10 items-center gap-2.5 whitespace-nowrap rounded-full bg-white pl-4 pr-1 text-[length:calc(13px*var(--fd-body-scale))] font-semibold text-night transition-colors hover:bg-white/90 sm:inline-flex"
            >
              Book a call
              <span aria-hidden className="fd-arrow-dot grid size-8 place-items-center rounded-full text-white transition-transform duration-200 group-hover:rotate-45">
                <ArrowUpRight className="size-4" />
              </span>
            </a>
          ) : (
            <a
              href="#visit"
              onClick={(e) => navClick(e, "visit")}
              className={cn("hidden h-9 items-center whitespace-nowrap rounded-full bg-white px-4 text-[length:calc(13px*var(--fd-body-scale))] font-semibold text-night hover:bg-white/90 sm:inline-flex", shine(true))}
            >
              Book a call
            </a>
          )}
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10 lg:hidden">
            <Menu className="size-5" />
          </button>
        </div>
      </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side={menuStyle === "right" ? "right" : "left"}
          data-fd-menu={menuStyle === "full" ? "full" : undefined}
          showCloseButton={false}
          className="gap-0 bg-surface p-0 data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-11 place-items-center rounded-full border border-line">
              <X className="size-4" />
            </button>
          </div>
          <nav aria-label="Sections" className="flex-1 overflow-y-auto px-3 py-2">
            <ul>
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => navClick(e, l.id, () => setOpen(false))}
                    aria-current={active === l.id ? "location" : undefined}
                    className={cn("flex min-h-12 items-center rounded-control px-3 text-[length:calc(18px*var(--fd-body-scale))] active:bg-mist", active === l.id ? "font-semibold text-ink" : "font-medium text-ink/85")}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-2 border-t border-line p-5 pb-[max(20px,env(safe-area-inset-bottom))]">
            {/* Colour: one swatch per offered theme in a 2-column grid (fits 375px), live switching, the menu stays open.
                Hidden 2026-12-18 (final colour locked); shows again when more than one theme is offered. */}
            {OFFERED_THEMES.length > 1 && (
            <div role="radiogroup" aria-label="Colour" className="pb-2">
              <span className="text-[length:calc(15px*var(--fd-body-scale))] font-medium text-ink">Colour</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {THEMES.filter((t) => OFFERED_THEMES.includes(t.key)).map((th) => {
                  const c = themeColors(th.key);
                  const on = theme === th.key;
                  return (
                    <button
                      key={th.key}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setTheme(th.key)}
                      className={cn("inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border px-3 text-[length:calc(14px*var(--fd-body-scale))] font-medium", on ? "border-ink ring-2 ring-ink" : "border-line")}
                    >
                      <span aria-hidden className="size-6 rounded-full ring-1 ring-black/10" style={{ background: `linear-gradient(135deg, ${c.brand} 0 50%, ${c.glow} 50% 100%)` }} />
                      {th.name}
                    </button>
                  );
                })}
              </div>
            </div>
            )}
            {desk && (
              <a href={telHref(desk.cta)} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-line text-[length:calc(16px*var(--fd-body-scale))] font-medium">
                <Phone className="size-4 text-brand" />
                Call the service desk · {desk.cta}
                <Sample />
              </a>
            )}
            <a href="#visit" onClick={(e) => navClick(e, "visit", () => setOpen(false))} className="flex h-12 w-full items-center justify-center rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white">
              Book a call
            </a>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
