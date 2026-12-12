"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { animate, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { useMotionEnabled, useOsReducedMotion } from "@/components/devtools/tweaks-provider";
import { useTrialOn } from "./flag";

/*
  TRIAL: Highlights phase 02 as a real 3D floor plan. Wraps the current visual (`fallback`, the Window with the SVG sketch):
  it stays in the layout, so the card keeps its exact frame. The 3D canvas is laid exactly over the drawn area of the SVG
  and the SVG is hidden once the plan is ready. three.js is in design-plan-3d.tsx, loaded with next/dynamic only when the
  trial is on, the card is within a viewport and the device can take it. Off, reduced motion, no WebGL, <=4 cores,
  a phone (<768px) or a load over 6 s: the SVG stays.
*/

const Plan3D = dynamic(() => import("./design-plan-3d"), { ssr: false });
const SVG_SEL = 'svg[aria-label="Dental office floor plan sketch"]';
const VB_W = 380;
const VB_H = 220;
const LOAD_LIMIT_MS = 6000;

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Rect = { left: number; top: number; width: number; height: number };

export function TrialDesignPlan({ fallback }: { fallback: React.ReactNode }) {
  const on = useTrialOn();
  const reduced = useOsReducedMotion();
  const motionOn = useMotionEnabled();
  const root = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(false);
  const [ok, setOk] = React.useState<boolean | null>(null);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [rect, setRect] = React.useState<Rect | null>(null);
  const progress = useMotionValue(0);

  // Near (one viewport, either direction: the cards sit in a sideways carousel) -> start loading.
  React.useEffect(() => {
    const el = root.current;
    if (!el || !on) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 100% 100% 100%" });
    io.observe(el);
    return () => io.disconnect();
  }, [on]);

  // The card becoming the active slide (mostly on screen) plays the story; leaving it plays it back.
  React.useEffect(() => {
    const el = root.current;
    if (!el || !on) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const active = e.isIntersecting;
        animate(progress, active ? 1 : 0, { duration: active ? 3.2 : 1.2, ease: "easeInOut" });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [on, progress]);

  React.useEffect(() => {
    if (!near) return;
    let live = true;
    void (async () => {
      const phone = window.matchMedia("(max-width: 767.98px)").matches;
      const slow = (navigator.hardwareConcurrency ?? 8) <= 4;
      if (live) setOk(!phone && !slow && !reduced && motionOn && webglAvailable());
    })();
    return () => {
      live = false;
    };
  }, [near, reduced, motionOn]);

  React.useEffect(() => {
    if (ok !== true || ready) return;
    const t = window.setTimeout(() => setFailed(true), LOAD_LIMIT_MS);
    return () => window.clearTimeout(t);
  }, [ok, ready]);

  // Lay the canvas over the area the SVG really draws (its 380x220 viewBox, centred and fitted inside the svg box).
  React.useEffect(() => {
    if (!on || ok !== true) return;
    const host = root.current;
    const svg = host?.querySelector(SVG_SEL);
    if (!host || !svg) return;
    const measure = () => {
      const h = host.getBoundingClientRect();
      const s = svg.getBoundingClientRect();
      const k = Math.min(s.width / VB_W, s.height / VB_H);
      const w = VB_W * k;
      const hh = VB_H * k;
      setRect({ left: s.left - h.left + (s.width - w) / 2, top: s.top - h.top + (s.height - hh) / 2, width: w, height: hh });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [on, ok]);

  // Hide the SVG sketch (it keeps its space) once the 3D plan is showing; show it again if the 3D plan goes away.
  React.useEffect(() => {
    const svg = root.current?.querySelector<SVGElement>(SVG_SEL);
    if (!svg) return;
    svg.style.visibility = on && ok === true && !failed && ready ? "hidden" : "";
    return () => {
      svg.style.visibility = "";
    };
  }, [on, ok, failed, ready]);

  if (!on) return <>{fallback}</>;
  const live = ok === true && !failed;
  return (
    <div ref={root} className="relative h-full" data-design-3d={live ? (ready ? "ready" : "loading") : "svg"}>
      <div className="h-full">{fallback}</div>
      {live && rect && (
        <div
          className={cn("absolute transition-opacity duration-[400ms] ease-out", ready ? "opacity-100" : "opacity-0")}
          style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
        >
          <Plan3D progress={progress} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
