"use client";

import { LogoHorizontalWhite } from "@/components/site/brand-logo";
import * as React from "react";
import { motion, useScroll } from "motion/react";
import { ChevronDown, ClipboardList, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useBrand, useTweaks, useUi } from "@/components/devtools/tweaks-provider";
import { THEMES, themeColors } from "@/lib/site-mode";
import { usePlan } from "@/components/plan/plan-provider";
import { Sample } from "@/components/site/shared";
import { telHref } from "../mobile/ui";
import { useServiceDesk } from "../mobile/header";
import { navClick } from "./scroll-nav";
import { shine } from "@/components/motion/fx";

/*
  Single-mode header (desktop + phone; LocalNav / PhoneHeader stay for full mode). Links in page order. Below 1280px
  "Locations" and "FAQ" move into a "More" menu so nothing wraps or overflows at 1024. The link of the section in view
  gets white and a 2px white underline. The bar uses the footer colour (bg-night) with the white logo. After 8px of scroll it turns translucent with a blur and hairline.
  Its height never changes.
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

const LINK = "relative inline-flex min-h-11 items-center whitespace-nowrap text-[length:calc(13px*var(--fd-body-scale))] transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-white after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.22,1,0.36,1)] after:content-[''] hover:text-white";

/** 2px page-progress line on the header's bottom edge (white 70%). Absolute, so the header height never changes. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: scrollYProgress }}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-0.5 origin-left bg-white/70 motion-reduce:hidden [html[data-fd-reduced]_&]:hidden"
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
        "sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-200",
        scrolled ? "border-white/10 bg-night/90 backdrop-blur-xl backdrop-saturate-150" : "border-transparent bg-night",
      )}
    >
      <ScrollProgress />
      <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-4 px-5 md:h-16 md:px-6 xl:gap-6">
        <a href="#top" aria-label={`${brand.name} home`} className="flex shrink-0 text-white items-center gap-2 whitespace-nowrap text-[length:calc(21px*var(--fd-body-scale))] font-semibold tracking-[-0.01em]">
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

        <nav aria-label="Main" className="ml-auto hidden items-center gap-3 lg:flex xl:gap-5">
          {LINKS.map((l) => {
            const on = active === l.id;
            return (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => navClick(e, l.id)}
                aria-current={on ? "location" : undefined}
                className={cn(LINK, "more" in l && l.more && "hidden xl:inline-flex", on ? "text-white after:scale-x-100" : "text-white/75")}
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
              className={cn(LINK, "gap-1", moreActive ? "text-white after:scale-x-100" : "text-white/75")}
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

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          {desk && (
            <a
              href={telHref(desk.cta)}
              aria-label={`Call the service desk, ${desk.cta}`}
              className="relative inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[length:calc(13px*var(--fd-body-scale))] font-medium text-white/80 hover:text-white"
            >
              <span className="grid size-11 place-items-center 2xl:size-auto">
                <Phone aria-hidden className="size-[18px] text-white 2xl:size-4" />
              </span>
              <span className="hidden 2xl:inline">{desk.cta}</span>
              <Sample className="max-2xl:absolute max-2xl:-bottom-0.5 max-2xl:left-1/2 max-2xl:ml-0 max-2xl:-translate-x-1/2 max-2xl:px-1 max-2xl:py-px max-2xl:text-[8px]" />
            </a>
          )}
          <button
            data-plan-target
            onClick={() => plan.setOpen(true)}
            title="My Practice Plan"
            aria-label={`My Practice Plan, ${count} ${count === 1 ? "item" : "items"}`}
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2.5 text-[length:calc(13px*var(--fd-body-scale))] font-medium text-white/80 hover:bg-white/10 hover:text-white"
          >
            <span className="relative grid size-6 place-items-center">
              <ClipboardList aria-hidden className="size-[18px]" />
              {count > 0 && (
                <span key={count} className="absolute -right-2 -top-2 grid size-4.5 place-items-center rounded-full bg-white text-[10px] font-semibold text-brand animate-in zoom-in-50 duration-300">
                  {count}
                </span>
              )}
            </span>
            <span className="hidden xl:inline">My plan</span>
          </button>
          <a
            href="#visit"
            onClick={(e) => navClick(e, "visit")}
            className={cn("hidden h-9 items-center whitespace-nowrap rounded-full bg-white px-4 text-[length:calc(13px*var(--fd-body-scale))] font-semibold text-brand hover:bg-white/90 sm:inline-flex", shine(true))}
          >
            Book a call
          </a>
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10 lg:hidden">
            <Menu className="size-5" />
          </button>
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
            {/* Colour: two swatches, live switching, the menu stays open. */}
            <div role="radiogroup" aria-label="Colour" className="flex items-center gap-3 pb-2">
              <span className="text-[length:calc(15px*var(--fd-body-scale))] font-medium text-ink">Colour</span>
              <div className="ml-auto flex gap-2">
                {THEMES.filter((t) => t.key === "aqua" || t.key === "sky").map((th) => {
                  const c = themeColors(th.key);
                  const on = theme === th.key;
                  return (
                    <button
                      key={th.key}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setTheme(th.key)}
                      className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-[length:calc(14px*var(--fd-body-scale))] font-medium", on ? "border-ink ring-2 ring-ink" : "border-line")}
                    >
                      <span aria-hidden className="size-6 rounded-full ring-1 ring-black/10" style={{ background: `linear-gradient(135deg, ${c.brand} 0 50%, ${c.glow} 50% 100%)` }} />
                      {th.name}
                    </button>
                  );
                })}
              </div>
            </div>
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
