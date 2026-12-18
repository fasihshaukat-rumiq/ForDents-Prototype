"use client";

import * as React from "react";
import { Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCENT_DENSITY_THEMES, ACCENT_TONE_MAX, ACCENT_TONE_MIN, OFFERED_THEMES, THEMES, accentDarkSafe, accentFor, accentToneStart, clampTone, extraVars } from "@/lib/site-mode";
import { setAccentDensity, useAccentDensity } from "@/lib/accent-density";
import { themeColors } from "@/lib/site-mode";
import { usePanelPrefs } from "@/lib/panel-prefs";
import { useTweaks } from "./tweaks-provider";
import { ThemeStyle } from "./theme-style";
import { setGradLook, setHeroTextLook, useGradLook, useHeroTextLook, type GradLook, type HeroTextLook } from "@/lib/look-preview";
import { HEADER_STYLE_DEFAULT, setHeaderStyle, useHeaderStyle, type HeaderStyle } from "@/lib/header-style";
import { BOOKING_STYLE_DEFAULT, setBookingStyle, useBookingStyle, type BookingStyle } from "@/lib/booking-style";
import { FINANCE_STYLE_DEFAULT, setFinanceStyle, useFinanceStyle, type FinanceStyle } from "@/lib/finance-style";
import { PACKS_STYLE_DEFAULT, setPacksStyle, usePacksStyle, type PacksStyle } from "@/lib/packs-style";
import { HERO_DIM_DEFAULT, HERO_DIM_MAX, HERO_DIM_MIN, applyHeroDim, readHeroDim } from "@/lib/hero-dim";


// Phone: the floating swatch is hidden (max-md:hidden on .fd-theme-fab); the phone menu carries a Theme row instead.
// The boss only switches between the three colours, so "Hold to see original" is hidden (kept in code).
/** The whole Theme button and panel (colour picker, accent slider). Off 2026-12-18: the final look is locked. */
const SHOW_THEME_PANEL = false;
/** Theme panel: the style switches (final choices are locked in the stores). Only the colour theme picker shows. */
const SHOW_STYLE_SWITCHES = false;
const SHOW_HOLD_ORIGINAL = false;
// Hero darkness slider: hidden after the boss fixed it at 10% (HERO_DIM_DEFAULT). Kept in code.
const SHOW_HERO_DIM = false;
/*
  Dev Tools in single-site mode (lib/site-mode.ts): a 3-swatch theme picker and "Hold to see original".
  Every other control stays in dev-tools.tsx and comes back when SITE_MODE is "full".
*/

const DEMO_KEY = "fordents-demo-v1";

export function SingleDevTools() {
  const { tweaks: live, theme, setTheme, original, setOriginal } = useTweaks();
  const side = usePanelPrefs().side;
  const [open, setOpen] = React.useState(false);
  const [demo, setDemo] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const [dim, setDim] = React.useState(HERO_DIM_DEFAULT);
  const packsStyle = usePacksStyle();
  const financeStyle = useFinanceStyle();
  const bookingStyle = useBookingStyle();
  const headerStyle = useHeaderStyle();
  const tones = useAccentDensity();
  const density = theme ? (tones[theme] ?? accentToneStart(theme)) : 0;
  const gradLook = useGradLook();
  const heroText = useHeroTextLook();

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read after hydration
    setDim(readHeroDim());
  }, []);
  const changeDim = (n: number) => {
    setDim(n);
    applyHeroDim(n);
  };

  React.useEffect(() => {
    // ?demo=1 hides the Theme pill for THIS visit only (it used to be remembered, which hid it for good).
    localStorage.removeItem(DEMO_KEY); // clear the old remembered value
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read after hydration
    setDemo(new URLSearchParams(window.location.search).get("demo") === "1");
  }, []);

  React.useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.altKey && e.code === "KeyD") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const pos = side === "left" ? "left-5" : "right-5";
  // Final look locked (2026-12-18): the Theme button and panel are hidden. SHOW_THEME_PANEL = true brings them back.
  if (!SHOW_THEME_PANEL) return null;
  return (
    <>
      <ThemeStyle tweaks={live} />
      <div ref={root} data-fd-devtools className="fd-devtools" style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}>
        {original && (
          <div role="status" className="fixed left-1/2 top-4 z-[70] -translate-x-1/2 rounded-full bg-[#0B1114] px-4 py-2 text-[13px] text-white shadow-xl">
            Showing the original design. Let go to come back.
          </div>
        )}
        {(open || !demo) && (
          <div className={cn("fd-theme-fab max-md:hidden fixed bottom-20 z-[60] flex flex-col items-end gap-2 max-md:bottom-[calc(81px+env(safe-area-inset-bottom))] max-md:left-5 max-md:right-auto max-md:items-start", pos, side === "left" && "items-start")}>
            {open && (
              <div role="dialog" aria-label="Theme" data-lenis-prevent className="max-h-[calc(100svh-180px)] w-[280px] overflow-y-auto overscroll-contain rounded-2xl border border-black/10 bg-white p-3 text-[#0B1114] shadow-[0_24px_60px_rgba(0,0,0,0.2)]">
                <p id="fd-theme-label" className="px-1 text-[13px] font-semibold">Theme</p>
                <div role="radiogroup" aria-labelledby="fd-theme-label" className="mt-2 grid grid-cols-2 gap-2">
                  {THEMES.filter((t) => OFFERED_THEMES.includes(t.key)).map((th) => {
                    const c = themeColors(th.key);
                    const on = theme === th.key;
                    return (
                      <button
                        key={th.key}
                        role="radio"
                        aria-checked={on}
                        aria-label={th.name}
                        onClick={() => setTheme(th.key)}
                        className={cn("flex min-h-11 flex-col items-center gap-1.5 rounded-xl border p-2 text-[11px] font-medium", on ? "border-black ring-2 ring-black" : "border-black/15 hover:bg-black/5")}
                      >
                        <span className="flex -space-x-1" aria-hidden>
                          {/* The whole palette: buttons, dark panels, accent, sections, plus any extra colours of a longer palette. */}
                          {[c.brand, c.night, c.glow, c.mist, ...Object.values(extraVars(th.key))].map((hex, i) => (
                            <span key={i} className="size-5 rounded-full ring-2 ring-white" style={{ background: hex, boxShadow: "inset 0 0 0 1px rgb(0 0 0 / .12)" }} />
                          ))}
                        </span>
                        {th.name}
                      </button>
                    );
                  })}
                </div>
                {/* Accent strength: one bar from Lighter to Darker (±60%); the middle (0) is the palette accent. Past the theme's
                    safe point (site-mode ACCENT_DARK_SAFE) a low-contrast note shows. */}
                {theme && ACCENT_DENSITY_THEMES.includes(theme) && (
                  <div className="mt-3 border-t border-black/10 px-1 pt-3">
                    <div className="flex items-center justify-between">
                      <label htmlFor="fd-accent-strength" className="flex items-center gap-2 text-[13px] font-semibold">
                        <span aria-hidden className="size-3.5 rounded-full ring-1 ring-black/15" style={{ background: accentFor(theme, density) }} />
                        Accent strength
                      </label>
                      <span className="flex items-center gap-1.5 text-[12px] tabular-nums text-black/60">
                        {(() => {
                          const t = clampTone(theme, density);
                          return t < 0 ? `${-t}% lighter` : t > 0 ? `${t}% darker` : "Original";
                        })()}
                        {clampTone(theme, density) !== 0 && (
                          <button type="button" onClick={() => setAccentDensity(theme, 0)} className="rounded px-1 font-medium text-black/70 underline-offset-2 hover:underline">
                            Original
                          </button>
                        )}
                      </span>
                    </div>
                    <input
                      id="fd-accent-strength"
                      type="range"
                      min={ACCENT_TONE_MIN}
                      max={ACCENT_TONE_MAX}
                      step={5}
                      value={clampTone(theme, density)}
                      onChange={(e) => theme && setAccentDensity(theme, Number(e.target.value))}
                      aria-valuetext={clampTone(theme, density) < 0 ? `${-clampTone(theme, density)}% lighter` : clampTone(theme, density) > 0 ? `${clampTone(theme, density)}% darker` : "Original colour"}
                      className="mt-2 h-6 w-full cursor-pointer"
                      style={{ accentColor: accentFor(theme, density) }}
                    />
                    {/* A tick under the bar where the original colour sits (the middle: the same room to go lighter or darker). */}
                    <div className="relative h-2">
                      <span
                        aria-hidden
                        className="absolute top-0 h-2 w-0.5 -translate-x-1/2 rounded-full bg-black/35"
                        // 8px = half the slider thumb, so the tick lines up with the thumb's centre at 0.
                        style={{ left: `calc(8px + (100% - 16px) * ${-ACCENT_TONE_MIN / (ACCENT_TONE_MAX - ACCENT_TONE_MIN)})` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-black/50">
                      <span>Lighter</span>
                      <span>Darker</span>
                    </div>
                    {/* Past the theme's safe point the accent no longer stands out on the teal panels (under 3:1). */}
                    {clampTone(theme, density) > accentDarkSafe(theme) && (
                      <p className="mt-1.5 rounded-md bg-amber-50 px-2 py-1 text-[11px] leading-snug text-amber-900">
                        Low contrast: past {accentDarkSafe(theme)}% darker, ticks and bars get hard to see on the teal panels.
                      </p>
                    )}
                  </div>
                )}
                {/* Hero darkness: the dark layer over the hero film (desktop and phone). Remembered on this device. */}
                {SHOW_HERO_DIM && (
                <div className="mt-3 border-t border-black/10 px-1 pt-3">
                  <div className="flex items-center justify-between">
                    <label htmlFor="fd-hero-dim" className="text-[13px] font-semibold">Hero darkness</label>
                    <span className="text-[12px] tabular-nums text-black/60">{dim}%</span>
                  </div>
                  <input
                    id="fd-hero-dim"
                    type="range"
                    min={HERO_DIM_MIN}
                    max={HERO_DIM_MAX}
                    step={5}
                    value={dim}
                    onChange={(e) => changeDim(Number(e.target.value))}
                    className="mt-2 h-6 w-full cursor-pointer accent-black"
                  />
                  <div className="flex items-center justify-between text-[11px] text-black/50">
                    <span>Lighter</span>
                    <button type="button" onClick={() => changeDim(HERO_DIM_DEFAULT)} disabled={dim === HERO_DIM_DEFAULT} className="rounded px-1.5 py-1 font-medium text-black/70 hover:bg-black/5 disabled:opacity-40">
                      Reset to {HERO_DIM_DEFAULT}%
                    </button>
                    <span>Darker</span>
                  </div>
                </div>
                )}
                {/* The six style switches (Packs, Financing, Booking, Header, Gradients, Hero text): final choices locked 2026-12-17,
                    so they are hidden; SHOW_STYLE_SWITCHES = true (and unlocking the stores) brings them back. */}
                {SHOW_STYLE_SWITCHES && (
                <>
                {/* Starter Packs style: Current (photos) or Minimal. Remembered on this device, switches live. */}
                <div className="mt-3 border-t border-black/10 px-1 pt-3">
                  <p id="fd-packs-style" className="text-[13px] font-semibold">Starter Packs style</p>
                  <div role="radiogroup" aria-labelledby="fd-packs-style" className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-black/5 p-1">
                    {(["current", "minimal"] as PacksStyle[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={packsStyle === v}
                        onClick={() => setPacksStyle(v)}
                        className={`h-8 rounded-md text-[12px] font-medium transition-colors ${packsStyle === v ? "bg-white text-black shadow-sm" : "text-black/60 hover:text-black"}`}
                      >
                        {v === PACKS_STYLE_DEFAULT ? "Current" : "Minimal"}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Financing style: Current or Compact. Remembered on this device, switches live. */}
                <div className="mt-3 border-t border-black/10 px-1 pt-3">
                  <p id="fd-finance-style" className="text-[13px] font-semibold">Financing style</p>
                  <div role="radiogroup" aria-labelledby="fd-finance-style" className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-black/5 p-1">
                    {(["current", "compact", "premium"] as FinanceStyle[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={financeStyle === v}
                        onClick={() => setFinanceStyle(v)}
                        className={`h-8 rounded-md text-[12px] font-medium transition-colors ${financeStyle === v ? "bg-white text-black shadow-sm" : "text-black/60 hover:text-black"}`}
                      >
                        {v === FINANCE_STYLE_DEFAULT ? "Current" : v === "compact" ? "Compact" : "Premium"}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Booking style: Current or Premium. Remembered on this device, switches live. */}
                <div className="mt-3 border-t border-black/10 px-1 pt-3">
                  <p id="fd-booking-style" className="text-[13px] font-semibold">Booking style</p>
                  <div role="radiogroup" aria-labelledby="fd-booking-style" className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-black/5 p-1">
                    {(["current", "premium"] as BookingStyle[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={bookingStyle === v}
                        onClick={() => setBookingStyle(v)}
                        className={`h-8 rounded-md text-[12px] font-medium transition-colors ${bookingStyle === v ? "bg-white text-black shadow-sm" : "text-black/60 hover:text-black"}`}
                      >
                        {v === BOOKING_STYLE_DEFAULT ? "Current" : "Premium"}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Header style: Current (full-width dark bar) or Glass (dark glossy floating card). Remembered on this device, switches live. */}
                <div className="mt-3 border-t border-black/10 px-1 pt-3">
                  <p id="fd-header-style" className="text-[13px] font-semibold">Header</p>
                  <div role="radiogroup" aria-labelledby="fd-header-style" className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-black/5 p-1">
                    {(["current", "glass"] as HeaderStyle[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={headerStyle === v}
                        onClick={() => setHeaderStyle(v)}
                        className={`h-8 rounded-md text-[12px] font-medium transition-colors ${headerStyle === v ? "bg-white text-black shadow-sm" : "text-black/60 hover:text-black"}`}
                      >
                        {v === HEADER_STYLE_DEFAULT ? "Current" : "Glass"}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Look preview: compare soft gradients and white hero text against today. Remembered on this device, switches live. */}
                <div className="mt-3 border-t border-black/10 px-1 pt-3">
                  <p id="fd-grad-look" className="text-[13px] font-semibold">Gradients</p>
                  <div role="radiogroup" aria-labelledby="fd-grad-look" className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-black/5 p-1">
                    {(["off", "soft"] as GradLook[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={gradLook === v}
                        onClick={() => setGradLook(v)}
                        className={`h-8 rounded-md text-[12px] font-medium transition-colors ${gradLook === v ? "bg-white text-black shadow-sm" : "text-black/60 hover:text-black"}`}
                      >
                        {v === "off" ? "Off" : "Soft"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 border-t border-black/10 px-1 pt-3">
                  <p id="fd-hero-text" className="text-[13px] font-semibold">Hero text</p>
                  <div role="radiogroup" aria-labelledby="fd-hero-text" className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-black/5 p-1">
                    {(["current", "white"] as HeroTextLook[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={heroText === v}
                        onClick={() => setHeroTextLook(v)}
                        className={`h-8 rounded-md text-[12px] font-medium transition-colors ${heroText === v ? "bg-white text-black shadow-sm" : "text-black/60 hover:text-black"}`}
                      >
                        {v === "current" ? "Current" : "White"}
                      </button>
                    ))}
                  </div>
                </div>
                </>
                )}
                {SHOW_HOLD_ORIGINAL && (
                <button
                  onPointerDown={(e) => {
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {}
                    setOriginal(true);
                  }}
                  onPointerUp={() => setOriginal(false)}
                  onPointerCancel={() => setOriginal(false)}
                  onLostPointerCapture={() => setOriginal(false)}
                  onBlur={() => setOriginal(false)}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      setOriginal(true);
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.key === " " || e.key === "Enter") setOriginal(false);
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  aria-pressed={original}
                  title="Press and hold to see the original design. Let go to come back."
                  className={cn(
                    "mt-3 inline-flex h-11 w-full touch-none select-none items-center justify-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium",
                    original ? "border-black bg-black text-white" : "border-black/15 hover:bg-black/5",
                  )}
                >
                  <Eye className="size-4 shrink-0" aria-hidden />
                  Hold to see original
                </button>
                )}
              </div>
            )}
            {!demo && (
              <button
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-label="Theme"
                title="Theme (Alt+D)"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-black/10 bg-white pl-3 pr-4 text-[14px] font-medium text-[#0B1114] shadow-[0_10px_30px_rgba(0,0,0,0.15)] max-md:size-10 max-md:justify-center max-md:p-0 max-md:ring-2 max-md:ring-white"
              >
                <span className="flex -space-x-1 max-md:hidden" aria-hidden>
                  {(["brand", "glow", "night"] as const).map((k) => (
                    <span key={k} className="size-4 rounded-full ring-2 ring-white" style={{ background: live.colors[k] }} />
                  ))}
                </span>
                {/* Phone: a single round swatch (brand / glow / night) instead of the pill. */}
                <span aria-hidden className="hidden size-6 rounded-full max-md:block" style={{ background: `conic-gradient(${live.colors.brand} 0 33%, ${live.colors.glow} 0 66%, ${live.colors.night} 0)` }} />
                <span className="max-md:sr-only">Theme</span>
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
