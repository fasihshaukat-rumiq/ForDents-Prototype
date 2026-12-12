"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, MapPin } from "lucide-react";
import { FOOTER_COLS } from "@/lib/data";
import { useBrand } from "@/components/devtools/tweaks-provider";
import { Sample } from "@/components/site/shared";

/*
  Single-mode footer (desktop + phone). The earlier AppleFooter / PhoneFooter stay for full mode.
  Same container as the final CTA card above (max 1024px, 20px sides) so every edge lines up.
  Order: checklist band, main grid (brand + showroom | 5 link columns), social row, disclaimers, bottom bar, tagline.
*/

const EASE = [0.22, 1, 0.36, 1] as const;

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
          Month by month, from dream to first patient.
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
              className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full bg-white px-7 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-night transition-colors hover:bg-white/90"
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
            <span aria-hidden className="grid size-7 place-items-center rounded-[7px] bg-white text-[10px] font-bold text-night">{brand.mark}</span>
            {brand.name}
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
      {/* Desktop: five columns. */}
      <div className="hidden gap-x-4 md:grid md:grid-cols-5">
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
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {c.t}
              <span aria-hidden className="text-lg leading-none transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <ul className="pb-2">
              {c.l.map((x) => (
                <li key={x.label}>
                  <a href={x.href} className="flex min-h-11 items-center">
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

export function SingleFooter() {
  return (
    <footer
      className="bg-night text-[length:calc(13px*var(--fd-body-scale))] text-ink-2"
      // Dark theme footer: re-point the text/line/brand tokens to light values inside the footer only.
      style={{
        ["--fd-ink" as string]: "#ffffff",
        ["--color-ink" as string]: "#ffffff",
        ["--color-ink-2" as string]: "rgb(255 255 255 / 0.86)",
        ["--color-line" as string]: "rgb(255 255 255 / 0.2)",
        ["--color-brand" as string]: "#ffffff",
      }}
    >
      {/* Same container as the header (max 1280px, 24px sides). */}
      <div className="mx-auto max-w-[1280px] px-5 pt-12 md:px-6">
        <div className="flex flex-col gap-12">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <BrandBlock />
            <ChecklistBand />
          </div>

          <LinkColumns />

          <Socials className="flex md:hidden" />

          <div className="border-t border-line pb-12 pt-12">
            <p className="text-[length:calc(14px*var(--fd-body-scale))] font-semibold uppercase leading-none tracking-[0.08em] text-ink">By Dents, For Dents</p>
            {/* Legal links and copyright face each other on one row (stacked on phones). */}
            <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <ul className="flex flex-wrap gap-x-6 text-[length:calc(15px*var(--fd-body-scale))] text-ink">
                {["Privacy policy", "Terms of use", "Accessibility statement", "Cookie choices"].map((l) => (
                  <li key={l}>
                    <a href="#" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:no-underline">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
                Copyright © 2027 For Dents. All rights reserved. Powered by{" "}
                <a href="https://rumiq.ai/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:no-underline">
                  Rumiq Technologies
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
