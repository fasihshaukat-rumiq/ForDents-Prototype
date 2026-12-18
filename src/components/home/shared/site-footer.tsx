"use client";

import { LogoStacked } from "@/components/site/brand-logo";
import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { FX_FOOTER_BLEND, FX_FOOTER_SIGNATURE, FX_FOOTER_WORDS, useFxReduced } from "@/components/motion/fx";
import { Check, MapPin } from "lucide-react";
import { FOOTER_COLS } from "@/lib/data";
import { useBrand } from "@/components/devtools/tweaks-provider";
import { Sample } from "@/components/site/shared";
import { cn } from "@/lib/utils";

/*
  Single-mode footer (desktop + phone). The earlier AppleFooter / PhoneFooter stay for full mode.
  Edges: see FOOTER_EDGES (phone 20px sides; md and up the header's content edges).
  Order: checklist band, main grid (brand + showroom | 5 link columns), social row, disclaimers, bottom bar, tagline.
*/

const EASE = [0.22, 1, 0.36, 1] as const;

/*
  Side edges. Phone: 20px, max 1280px (unchanged). md and up: full width with the header's content edges, built from the
  header's own parts (site-header.tsx): outer gap md:px-[30px] + the glass card's 1px border + inner pad md:px-6 = 55px. So the
  footer logo and "Privacy policy" start under the header logo, and the checklist and copyright end under "Book a call".
*/
const FOOTER_EDGES = "mx-auto max-w-[1280px] px-5 md:max-w-none md:px-[calc(30px+1px+--spacing(6))]";
// Small "BY DENTS, FOR DENTS" label above the legal links: hidden (boss feedback 2026-12-17). Kept in code.
const SHOW_FOOTER_LABEL = false;

const SOCIALS: { name: string; path: React.ReactNode }[] = [
  {
    name: "Instagram",
    path: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
      </>
    ),
  },
  {
    name: "YouTube",
    path: (
      <>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" />
      </>
    ),
  },
  {
    name: "LinkedIn",
    path: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 10.5V16M8 7.8v.1M12 16v-5.5M12 12.8c0-1.4 1-2.4 2.3-2.4s2.2.9 2.2 2.5V16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "TikTok",
    path: <path d="M14 4v10.2a3.4 3.4 0 1 1-3.4-3.4M14 4c.3 2.3 1.8 3.8 4.2 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  },
  {
    name: "Facebook",
    path: <path d="M14.5 21v-7.5h2.6l.4-3h-3V8.8c0-.9.3-1.5 1.6-1.5h1.5V4.6c-.3 0-1.2-.1-2.2-.1-2.3 0-3.8 1.4-3.8 3.9v2.1H8.9v3h2.7V21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  },
];

function Socials({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex-wrap gap-3 ${className}`}>
      {SOCIALS.map((s) => (
        <li key={s.name}>
          <a
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`For Dents on ${s.name}`}
            className="grid size-11 place-items-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/10 md:size-10"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-5">
              {s.path}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

function ChecklistBand() {
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);
  return (
    <div className="flex flex-col gap-4 lg:items-end">
      <div className="lg:text-right">
        <h2 className="text-[length:calc(20px*var(--fd-heading-scale))] font-semibold leading-tight tracking-[-0.015em] text-ink">Get the free opening checklist</h2>
        <p className="mt-1.5 text-[length:calc(15px*var(--fd-body-scale))] text-ink-2">
          From first dream to first patient.
          <Sample />
        </p>
      </div>
      <div className="w-full lg:w-[460px]">
        {sent ? (
          <p role="status" className="flex min-h-12 items-center gap-2 text-[length:calc(15px*var(--fd-body-scale))] font-medium text-ink">
            <span aria-hidden className="grid size-6 place-items-center rounded-full bg-white text-night">
              <Check className="size-3.5" />
            </span>
            Thank you. The checklist is on its way to your inbox.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="footer-email" className="sr-only">
              Email address
            </label>
            <input
              id="footer-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@yourpractice.com"
              className="h-12 min-w-0 w-full shrink-0 rounded-full sm:w-auto sm:flex-1 border border-white/30 bg-white px-5 text-[length:calc(15px*var(--fd-body-scale))] text-night placeholder:text-night/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            />
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full bg-white px-7 text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-night transition-colors hover:bg-white/90"
            >
              Send it
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function BrandBlock() {
  const brand = useBrand();
  return (
    <div>
      <a href="#top" aria-label={`${brand.name} home`} className="inline-flex items-center gap-2 text-[length:calc(21px*var(--fd-body-scale))] font-semibold tracking-[-0.01em] text-ink">
        {brand.logo === "image" && brand.logoData ? (
          // eslint-disable-next-line @next/next/no-img-element -- uploaded in Dev Tools as a data URL
          <img src={brand.logoData} alt={brand.name} style={{ height: brand.logoHeight }} className="w-auto max-w-[200px] object-contain" />
        ) : (
          <>
            <LogoStacked tone="white" height={64} />
            <span className="sr-only">{brand.name}</span>
          </>
        )}
      </a>
      <p className="mt-3 max-w-[30ch] text-[length:calc(15px*var(--fd-body-scale))] leading-snug text-ink-2">A dentist-led team for opening and running your practice.</p>
      <Socials className="mt-5 hidden md:flex" />
    </div>
  );
}

/** Orlando showroom card. Hidden from the footer for now; kept for later. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function ShowroomCard() {
  return (
      <div className="rounded-2xl border border-line bg-white p-5 text-[length:calc(14px*var(--fd-body-scale))] leading-relaxed text-ink-2">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-ink">
          <MapPin aria-hidden className="size-4 text-brand" />
          <span className="whitespace-nowrap">Orlando showroom</span>
          <Sample className="ml-0" />
        </p>
        <p className="mt-2">123 Example Ave, Suite 100, Orlando, FL 32801</p>
        <p>Mon–Fri 9am–5pm · Sat by appointment</p>
        <p>
          <a href="tel:+14075550100" className="hover:text-ink hover:underline">(407) 555-0100</a>
        </p>
        <a href="#resources" className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand hover:underline">
          Get directions <span aria-hidden className="fd-arrow">›</span>
        </a>
      </div>
  );
}

function LinkColumns() {
  return (
    <>
      {/* Tablet (768-1023): the five columns need ~800px, more than the content width, so they sit in a 3 + 2 grid.
          lg and up: one row, first column on the left edge and last on the right edge, equal gaps between them. */}
      <div className="hidden gap-x-8 gap-y-10 md:grid md:grid-cols-3 lg:flex lg:justify-between">
        {FOOTER_COLS.map((c) => (
          <div key={c.t}>
            <p className="text-[length:calc(14px*var(--fd-body-scale))] font-semibold text-ink">{c.t}</p>
            <ul className="mt-3 space-y-3">
              {c.l.map((x) => (
                <li key={x.label}>
                  <a href={x.href} className="inline-block whitespace-nowrap text-[length:calc(14px*var(--fd-body-scale))] leading-5 hover:text-ink hover:underline">
                    {x.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {/* Phone: accordion, 44px+ rows. */}
      <div className="md:hidden">
        {FOOTER_COLS.map((c) => (
          <details key={c.t} className="group border-t border-line last:border-b">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {c.t}
              <span aria-hidden className="text-lg leading-none transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <ul className="pb-2">
              {c.l.map((x) => (
                <li key={x.label}>
                  <a href={x.href} className="flex min-h-11 items-center text-[length:calc(15px*var(--fd-body-scale))]">
                    {x.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </>
  );
}

// Kept but unused (superseded by the text bottom block).
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function Tagline() {
  const reduce = useReducedMotion();
  return (
    <motion.p
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="whitespace-nowrap bg-gradient-to-r from-brand to-glow bg-clip-text pb-[0.12em] text-[min(12.5cqw,180px)] max-md:text-[min(12.5cqw,56px)] font-semibold leading-none tracking-[-0.05em] text-transparent"
    >
      By Dents, For Dents
    </motion.p>
  );
}

/**
 * Decoration behind the footer content: two huge, very faint lines. "BY DENTS" slides left and "FOR DENTS" slides right
 * (15% of the screen width in total) while the footer scrolls into view. Absolute, so it adds no height; aria-hidden;
 * each line is wider than the screen at every position. Reduced motion: static, centred.
 */
// Earlier version (repeated, cropped lines). Kept, unused.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function FooterWordsLoop({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const reduced = useFxReduced();
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end end"] });
  const left = useTransform(scrollYProgress, [0, 1], ["-8vw", "-23vw"]);
  const right = useTransform(scrollYProgress, [0, 1], ["-23vw", "-8vw"]);
  const line = "select-none whitespace-nowrap font-semibold uppercase leading-[0.88] tracking-[-0.04em] text-white/[0.06] text-[clamp(72px,17vw,270px)]";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[19.5rem] z-0 md:bottom-[11rem]">
      <motion.p className={line} style={{ x: reduced ? "-15.5vw" : left }}>
        By Dents · By Dents · By Dents · By Dents
      </motion.p>
      <motion.p className={line} style={{ x: reduced ? "-15.5vw" : right }}>
        For Dents · For Dents · For Dents · For Dents
      </motion.p>
    </div>
  );
}

/** Canvas metrics of an element's text (upper case, as rendered), measured with its own font at 1000px: canvas rounds
 * letter bounds to whole pixels, so a large reference keeps the error under 0.1px once scaled to the real size. All
 * values are shares of the font size. `above` / `under`: from a leading-[0.88] line box's top to the capitals' top, and
 * from their bottom to the box bottom. `inkLeft`: from the text origin to the first letter's ink. `inkWidth`: first
 * letter's ink to last letter's ink, with no letter spacing. `advance`: the advance width with no letter spacing. */
const METRIC_REF = 1000;
function textMetrics(el: HTMLElement) {
  const cs = getComputedStyle(el);
  const ctx = document.createElement("canvas").getContext("2d");
  const text = (el.textContent ?? "").toUpperCase();
  if (!ctx) return null;
  ctx.font = `${cs.fontWeight} ${METRIC_REF}px ${cs.fontFamily}`;
  ctx.fontKerning = "normal";
  const m = ctx.measureText(text);
  const a = m.fontBoundingBoxAscent;
  const d = m.fontBoundingBoxDescent;
  const lineH = 0.88 * METRIC_REF;
  const baseline = (lineH - (a + d)) / 2 + a;
  return {
    chars: text.length,
    above: Math.max(0, baseline - m.actualBoundingBoxAscent) / METRIC_REF,
    under: Math.max(0, lineH - baseline - m.actualBoundingBoxDescent) / METRIC_REF,
    inkLeft: -m.actualBoundingBoxLeft / METRIC_REF,
    inkWidth: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / METRIC_REF,
    advance: m.width / METRIC_REF,
    tightest: tightestSpacing(ctx, text),
  };
}

// Smallest visible gap allowed between neighbouring letters, as a share of the font size, so they never touch.
const MIN_LETTER_GAP = 0.02;

/** The most negative letter spacing (share of the font size) at which no two neighbouring letters of `text` come closer
 * than MIN_LETTER_GAP. Each letter's ink is placed at its kerned position; letter spacing moves letter i by i x spacing,
 * so a pair k positions apart (2 across a space) closes by k x spacing. `ctx` already has the font at METRIC_REF. */
function tightestSpacing(ctx: CanvasRenderingContext2D, text: string) {
  const glyphs = [...text]
    .map((ch, i) => {
      const x = ctx.measureText(text.slice(0, i + 1)).width - ctx.measureText(ch).width;
      const m = ctx.measureText(ch);
      return { ch, i, left: x - m.actualBoundingBoxLeft, right: x + m.actualBoundingBoxRight };
    })
    .filter((g) => g.ch.trim());
  let floor = -Infinity;
  for (let k = 1; k < glyphs.length; k++) {
    const a = glyphs[k - 1];
    const b = glyphs[k];
    const gap = (b.left - a.right) / METRIC_REF;
    floor = Math.max(floor, (MIN_LETTER_GAP - gap) / (b.i - a.i));
  }
  return Number.isFinite(floor) ? floor : 0;
}

type WordsFit = { size: number; lift: number | null; lines: { spacing: number; shift: number }[] | null };

/**
 * Decoration behind the footer content: two huge, very faint lines, "BY DENTS" and "FOR DENTS". While the footer
 * scrolls into view, line 1 slides in from the right and line 2 from the left (opposite directions), landing at rest when
 * the page reaches the end. Phone: "FOR DENTS" fills the content width, behind the legal links. md and up: the pair fills
 * the whole footer between its content edges (top/bottom padding and side edges), behind all content, and each line's
 * letter spacing is set so its ink runs exactly from the left content edge to the right one. Absolute, so it adds no
 * height; aria-hidden. Reduced motion: end state.
 */
function FooterWords({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const reduced = useFxReduced();
  const box = React.useRef<HTMLDivElement>(null);
  const firstLine = React.useRef<HTMLParagraphElement>(null);
  const longLine = React.useRef<HTMLParagraphElement>(null);
  const [fit, setFit] = React.useState<WordsFit | null>(null);
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end end"] });
  const right = useTransform(scrollYProgress, [0, 1], ["30%", "0%"]); // line 1 comes from the right
  const left = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"]); // line 2 comes from the left

  // Everything is read from the DOM and the font inside, so the deps stay [] (constant size and order).
  React.useLayoutEffect(() => {
    const el = box.current;
    const l1 = firstLine.current;
    const l2 = longLine.current;
    if (!el || !l1 || !l2) return;
    const footerEl = el.closest("footer");
    const run = () => {
      const m1 = textMetrics(l1);
      const m2 = textMetrics(l2);
      if (!m1 || !m2) return;
      const cs = getComputedStyle(el);
      const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const content = footerEl?.querySelector<HTMLElement>("[data-footer-content]");
      const last = footerEl?.querySelector<HTMLElement>("[data-footer-divider]");
      const md = window.matchMedia("(min-width: 768px)").matches;
      if (!md || !footerEl || !content || !last) {
        // Phone (unchanged, same measurement as before): "FOR DENTS" at the class tracking fills the content width.
        // Clear any desktop spacing first so the ruler reads the phone tracking.
        for (const l of [l1, l2]) {
          l.style.letterSpacing = "";
          l.style.marginLeft = "";
        }
        const cur = parseFloat(getComputedStyle(l2).fontSize) || 100;
        const w = l2.scrollWidth;
        if (w > 0) setFit({ size: Math.floor(((cur * inner) / w) * 1000) / 1000, lift: null, lines: null });
        return;
      }
      // md and up: the pair fills the whole footer behind all its content. Height: line 1's letter tops sit on the
      // footer's top content edge and line 2's letter bottoms on its bottom content edge, i.e. inset by the footer's
      // own top padding (content container) and bottom padding (legal block), the same inset logic as the sides.
      const insetTop = parseFloat(getComputedStyle(content).paddingTop) || 0;
      const insetBottom = parseFloat(getComputedStyle(last).paddingBottom) || 0;
      const band = footerEl.getBoundingClientRect().height - insetTop - insetBottom;
      const letters = 1.76 - m1.above - m2.under; // letters' top (line 1) to bottom (line 2), per px of font size
      let size = band / letters;
      // Width: each line must still reach exactly edge to edge. From lg up the letters may close in to the tightest
      // spacing that keeps a visible gap between neighbours (negative spacing), so wide screens fill the full height
      // and narrower ones shrink only as much as that floor needs. Tablet (md to lg) keeps 0 spacing as its floor.
      const lg = window.matchMedia("(min-width: 1024px)").matches;
      for (const m of [m1, m2]) {
        const floor = lg ? Math.min(0, m.tightest) : 0;
        size = Math.min(size, inner / (m.inkWidth + floor * (m.chars - 1)));
      }
      size = Math.floor(size * 1000) / 1000;
      // Letter spacing per line so its ink runs exactly from the left content edge to the right one: n letters have
      // n - 1 gaps that widen the ink (the trailing spacing after the last letter does not). Shift by the first
      // letter's side bearing so the ink, not the text origin, starts on the edge.
      const lines = [m1, m2].map((m) => ({ spacing: (inner - m.inkWidth * size) / (m.chars - 1), shift: -m.inkLeft * size }));
      // When width limits the size, the spare height is split evenly above and below.
      const spare = Math.max(0, band - letters * size);
      const lift = insetBottom + spare / 2 - m2.under * size;
      setFit({ size, lift, lines });
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(el);
    // Watch the footer too (its height moves the divider). Found from the box, not via `target`: this layout effect runs
    // before the parent's ref is attached, so target.current is still null here on first mount.
    if (footerEl) ro.observe(footerEl);
    document.fonts?.ready.then(run);
    return () => ro.disconnect();
  }, []);

  const line = "w-max select-none whitespace-nowrap font-semibold uppercase leading-[0.88] tracking-[-0.04em] text-white/[0.06]";
  const lineStyle = (i: number) => ({
    fontSize: fit?.size ?? 100,
    ...(fit?.lines ? { letterSpacing: fit.lines[i].spacing, marginLeft: fit.lines[i].shift } : {}),
  });
  return (
    // Phone: bottom-12, behind the legal links and copyright (ends level with the copyright). md and up: lifted so the
    // letters end on the footer's bottom content edge (measured in run).
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-12 z-0" style={fit?.lift != null ? { bottom: fit.lift } : undefined}>
      <div ref={box} className={FOOTER_EDGES} style={{ opacity: fit ? 1 : 0 }}>
        <motion.p ref={firstLine} className={line} style={{ x: reduced ? 0 : right, ...lineStyle(0) }}>
          By Dents
        </motion.p>
        <motion.p ref={longLine} className={line} style={{ x: reduced ? 0 : left, ...lineStyle(1) }}>
          For Dents
        </motion.p>
      </div>
    </div>
  );
}

/**
 * The footer's sign-off: "BY DENTS, FOR DENTS" as one line filling the content width exactly (two lines on phones,
 * same size, sized to the longer one). White at 12% on the dark footer. Letters rise from behind a line, one by one,
 * when it comes into view. Replaces the small label; reduced motion shows it still.
 */
const SIGNATURE_LINES = { wide: ["By Dents, For Dents"], phone: ["By Dents,", "For Dents"] };
function FooterSignature() {
  const reduced = useFxReduced();
  const box = React.useRef<HTMLDivElement>(null);
  const probe = React.useRef<HTMLSpanElement>(null);
  const [size, setSize] = React.useState<number | null>(null);
  const [phone, setPhone] = React.useState(false);
  const [shown, setShown] = React.useState(false);
  const lines = phone ? SIGNATURE_LINES.phone : SIGNATURE_LINES.wide;

  // Fit: measure the longest line at 100px and scale so it fills the box width exactly.
  React.useLayoutEffect(() => {
    const el = box.current;
    const pr = probe.current;
    if (!el || !pr) return;
    const fit = () => {
      const isPhone = window.matchMedia("(max-width: 767px)").matches;
      setPhone(isPhone);
      const longest = (isPhone ? SIGNATURE_LINES.phone : SIGNATURE_LINES.wide).reduce((a, b) => (b.length > a.length ? b : a));
      pr.textContent = longest;
      const w = pr.getBoundingClientRect().width;
      if (w > 0) setSize(Math.floor((100 * el.clientWidth) / w * 1000) / 1000);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  // Second pass: letters set as separate spans render a little wider than the plain-text ruler, so measure the real
  // longest line once at the fitted size and correct it to the exact box width.
  const corrected = React.useRef<number | null>(null);
  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el || size == null || corrected.current === size) return;
    const widths = [...el.querySelectorAll<HTMLElement>("[data-sig-line]")].map((l) => {
      const first = l.firstElementChild?.getBoundingClientRect();
      const last = l.lastElementChild?.getBoundingClientRect();
      return first && last ? last.right - first.left : 0;
    });
    const w = Math.max(...widths);
    if (w > 0 && Math.abs(w - el.clientWidth) > 1) {
      const next = Math.floor(((size * el.clientWidth) / w) * 1000) / 1000;
      corrected.current = next;
      setSize(next);
    } else corrected.current = size;
  }, [size, phone]);

  React.useEffect(() => {
    const el = box.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  const type = "select-none whitespace-nowrap font-semibold uppercase leading-[0.86] tracking-[-0.045em]";
  let n = 0;
  return (
    <div ref={box} className="relative">
      {/* Hidden ruler at 100px for the fit. */}
      <span ref={probe} aria-hidden className={cn(type, "pointer-events-none invisible absolute left-0 top-0 text-[100px]")} />
      <p aria-label="By Dents, For Dents" className={cn(type, "text-white/[0.12]")} style={{ fontSize: size ?? undefined, opacity: size ? 1 : 0 }}>
        {lines.map((line) => (
          <span key={line} data-sig-line aria-hidden className="block overflow-hidden pb-[0.06em]">
            {line.split("").map((ch, i) => {
              const d = n++ * 0.03;
              return (
                <span
                  key={i}
                  className="inline-block"
                  style={{
                    transform: reduced || shown ? "translateY(0)" : "translateY(105%)",
                    transition: reduced ? undefined : `transform 0.7s cubic-bezier(0.22,1,0.36,1) ${d}s`,
                  }}
                >
                  {ch === " " ? "\u00a0" : ch}
                </span>
              );
            })}
          </span>
        ))}
      </p>
    </div>
  );
}

export function SingleFooter() {
  const ref = React.useRef<HTMLElement>(null);
  return (
    <footer
      ref={ref}
      className="fd-deep relative overflow-x-clip bg-night text-[length:calc(13px*var(--fd-body-scale))] text-ink-2"
      // Dark theme footer: re-point the text/line/brand tokens to light values inside the footer only.
      style={{
        ["--fd-ink" as string]: "#ffffff",
        ["--color-ink" as string]: "#ffffff",
        ["--color-ink-2" as string]: "rgb(255 255 255 / 0.86)",
        ["--color-line" as string]: "rgb(255 255 255 / 0.2)",
        ["--color-brand" as string]: "#ffffff",
      }}
    >
      {/* Soft join: 120px above the footer's top edge, clear at the top and night at the bottom, so the light section above
          melts into the dark footer. Absolute and pointer-free, so it adds no height. */}
      {FX_FOOTER_BLEND && (
        <div
          aria-hidden
          // 40px and mostly clear (was 120px): the long mid-tones read as a grey haze over the light section.
          className="pointer-events-none absolute inset-x-0 bottom-full h-[40px]"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, color-mix(in oklab, var(--color-night) 12%, transparent) 55%, color-mix(in oklab, var(--color-night) 70%, transparent) 88%, var(--color-night) 100%)",
          }}
        />
      )}
      {FX_FOOTER_WORDS && <FooterWords target={ref} />}
      <div data-footer-content className={cn("relative z-10 pt-12", FOOTER_EDGES)}>
        <div className="flex flex-col gap-12">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <BrandBlock />
            <ChecklistBand />
          </div>

          <LinkColumns />

          <Socials className="flex md:hidden" />

          <div data-footer-divider className="border-t border-line pb-12 pt-9">
            {FX_FOOTER_SIGNATURE ? (
              <FooterSignature />
            ) : (
              SHOW_FOOTER_LABEL && <p className="text-[length:calc(14px*var(--fd-body-scale))] font-semibold uppercase leading-none tracking-[0.08em] text-ink">By Dents, For Dents</p>
            )}
            {/* Legal links and copyright face each other on one row from xl (1280) up; together they need ~1035px, more than
                the content width below that, so up to 1279 they stack: links on one line, copyright on one line under them.
                Stacked from md: no box gap, because the links' 44px tap rows already leave ~16px between the link text and
                the copyright text. Phones keep gap-4 as before. */}
            <div className={cn((FX_FOOTER_SIGNATURE || SHOW_FOOTER_LABEL) && "mt-4", "flex flex-col gap-4 md:gap-0 xl:flex-row xl:items-center xl:justify-between xl:gap-4")}>
              <ul className="flex flex-wrap gap-x-6 gap-y-0.5 text-[length:calc(15px*var(--fd-body-scale))] text-ink">
                {["Privacy policy", "Terms of use", "Accessibility statement", "Cookie choices"].map((l) => (
                  <li key={l}>
                    <a href="#" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:no-underline">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
                {/* Phones: two lines (block span); desktop: one line as before. */}
                <span className="max-md:block">Copyright © 2027 For Dents. All rights reserved.</span>{" "}
                <span className="whitespace-nowrap max-md:block">
                  Powered by{" "}
                  <a href="https://rumiq.ai/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:no-underline">
                    Rumiq Technologies
                  </a>
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
