"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { DUR, EASE } from "@/lib/motion";
import { LOCATIONS } from "@/lib/data";
import { ORLANDO, STATE_OUTLINES } from "@/lib/brand-data";
import { Reveal, Sample, ZipLookup } from "@/components/site/shared";
import { useFx } from "@/components/motion/dental-motion";
import { BrandHead, TechLabel } from "./parts";
import { TrialLocationsMap } from "../trial/locations-map"; // TRIAL

// Equirectangular projection with cos(latitude) correction at 30.8°N: 48 px per degree north-south, 48·cos(30.8°) east-west.
const KX = 48 * Math.cos((30.8 * Math.PI) / 180);
const proj = ([lon, lat]: [number, number]) => [(lon + 87.8) * KX, (36.8 - lat) * 48] as const;
const PATHS = (Object.keys(STATE_OUTLINES) as (keyof typeof STATE_OUTLINES)[]).map((id) => {
  const pts = STATE_OUTLINES[id].map(proj);
  const d = "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return { id, d, cx, cy };
});
const PIN = proj(ORLANDO);
const LABEL_NUDGE: Record<string, [number, number]> = { FL: [-60, -40], GA: [0, 0], SC: [10, 0], NC: [0, 12] };

/** Hand-drawn simplified outlines of FL, GA, SC and NC with the Orlando showroom pin. */
// On phones the ZIP form stacks input over button and the input collapses to ~20px: keep it as tall as the 52px button.
const ZIP_FIX = "[&_input]:min-h-13 [&_input]:flex-none sm:[&_input]:flex-1";

function StateMap() {
  const fx = useFx();
  return (
    <svg
      role="img"
      aria-label="Map of Florida, Georgia, South Carolina and North Carolina with the Orlando showroom marked"
      viewBox="0 0 520 570"
      className="h-auto w-full"
    >
      {PATHS.map((p) => (
        <path key={p.id} d={p.d} strokeLinejoin="round" strokeWidth={1.5} className={p.id === "FL" ? "fill-brand/15 stroke-brand" : "fill-brand-tint stroke-brand"} />
      ))}
      {PATHS.map((p) => (
        <text
          key={p.id}
          x={p.cx + LABEL_NUDGE[p.id][0]}
          y={p.cy + LABEL_NUDGE[p.id][1]}
          textAnchor="middle"
          className="fill-ink font-mono"
          fontSize={17}
          letterSpacing={2}
        >
          {p.id}
        </text>
      ))}
      <g>
        {fx && (
          <motion.circle
            cx={PIN[0]}
            cy={PIN[1]}
            r={9}
            className="fill-brand"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            animate={{ scale: [1, 2.6], opacity: [0.35, 0] }}
            transition={{ duration: 2.4, ease: EASE.out, repeat: Infinity }}
          />
        )}
        <circle cx={PIN[0]} cy={PIN[1]} r={7} className="fill-brand stroke-white" strokeWidth={2.5} />
        <line x1={PIN[0] + 9} y1={PIN[1]} x2={PIN[0] + 38} y2={PIN[1]} className="stroke-ink" strokeWidth={1} />
        <text x={PIN[0] + 44} y={PIN[1] + 5} className="fill-ink font-mono" fontSize={15} stroke="white" strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">
          Orlando showroom
        </text>
      </g>
    </svg>
  );
}

function Legend() {
  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
      <TechLabel className="inline-flex items-center gap-2">
        <span aria-hidden className="size-2.5 rounded-full bg-brand" /> Showroom
      </TechLabel>
      <TechLabel className="inline-flex items-center gap-2">
        <span aria-hidden className="size-2.5 border border-brand bg-brand-tint" /> Service area
      </TechLabel>
    </p>
  );
}

function StateRows() {
  return (
    <ul className="border-t border-ink">
      {LOCATIONS.map((l) => (
        <li key={l.t} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-0.5 border-b border-line py-3">
          <span className="text-[length:calc(16px*var(--fd-body-scale))] font-semibold">{l.t}</span>
          <TechLabel>
            {l.status}
            {l.sample && <Sample />}
          </TechLabel>
          <span className="col-span-2 text-[length:calc(14px*var(--fd-body-scale))] text-ink-2">{l.d}</span>
        </li>
      ))}
    </ul>
  );
}

export function BrandLocationsDesktop() {
  return (
    <section className="bg-mist py-section">
      <div className="mx-auto grid max-w-[1100px] items-center gap-x-14 gap-y-10 px-6 lg:grid-cols-[1fr_1fr]">
        <Reveal className="rounded-card border border-line bg-surface p-4">
          <TrialLocationsMap fallback={<StateMap />} />{/* TRIAL (SVG map stays as the fallback) */}
          <Legend />
        </Reveal>
        <div>
          <BrandHead index="04" eyebrow="Locations" title="Close to your practice." sub="Check your ZIP for video triage, a technician visit and handpiece pickup." />
          <Reveal delay={0.08} className="mt-8">
            <div className={ZIP_FIX}><ZipLookup id="zip-brand-d" /></div>
          </Reveal>
          <Reveal delay={0.12} className="mt-8">
            <StateRows />
            <a href="#visit" className="group mt-4 inline-flex min-h-11 items-center gap-1 text-[length:calc(16px*var(--fd-body-scale))] font-medium text-brand">
              Plan a showroom visit <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function BrandLocationsMobile() {
  return (
    <section className="bg-mist px-5 py-14">
      <BrandHead small index="04" eyebrow="Locations" title="Close to your practice." />
      <Reveal className="mt-6 rounded-card border border-line bg-surface p-3">
        <StateMap />
        <Legend />
      </Reveal>
      <Reveal className="mt-8" delay={DUR.fast}>
        <div className={ZIP_FIX}><ZipLookup id="zip-brand-m" /></div>
      </Reveal>
      <div className="mt-8">
        <StateRows />
      </div>
      <a href="#visit" className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white">
        Book a visit
      </a>
    </section>
  );
}
