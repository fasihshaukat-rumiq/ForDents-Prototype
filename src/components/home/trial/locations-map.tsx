"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { useMotionEnabled, useOsReducedMotion } from "@/components/devtools/tweaks-provider";
import { useTrialOn } from "./flag";
import { mapStore, useMapState, zipToState, type StateId } from "./map-store";

/*
  TRIAL: the Locations map in 3D. Wraps the current SVG map (`fallback`), which stays the layout box, the poster and
  the fallback. Everything heavy (three.js) is in locations-3d.tsx, loaded with next/dynamic only when the trial is on,
  the map is within one viewport and the device can take it. Off, reduced motion, no WebGL, <=4 cores, a phone (<768px)
  or a load over 6 s: the SVG stays.
*/

const Locations3D = dynamic(() => import("./locations-3d"), { ssr: false });
const LOAD_LIMIT_MS = 6000;
// Rows of the list, in order: Florida, Georgia, North & South Carolina.
const ROW_STATES: StateId[][] = [["FL"], ["GA"], ["SC", "NC"]];

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function TrialLocationsMap({ fallback }: { fallback: React.ReactNode }) {
  const on = useTrialOn();
  const reduced = useOsReducedMotion();
  const motionOn = useMotionEnabled();
  const box = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(false);
  const [ok, setOk] = React.useState<boolean | null>(null); // null = not checked
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const map = useMapState();

  // Within one viewport -> start.
  React.useEffect(() => {
    const el = box.current;
    if (!el || !on) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [on]);

  React.useEffect(() => {
    if (!near) return;
    let live = true;
    void (async () => {
      const phone = window.matchMedia("(max-width: 767.98px)").matches;
      const slow = (navigator.hardwareConcurrency ?? 8) <= 4;
      const good = !phone && !slow && !reduced && motionOn && webglAvailable();
      if (live) setOk(good);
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

  // List rows and the ZIP form are plain DOM in brand/locations.tsx: connect them from here, no edits there.
  React.useEffect(() => {
    if (!on || ok !== true) return;
    const section = box.current?.closest("section");
    if (!section) return;
    const rows = Array.from(section.querySelectorAll<HTMLElement>("ul.border-t > li")).slice(0, ROW_STATES.length);
    const cleanups: (() => void)[] = [];
    rows.forEach((row, i) => {
      const enter = () => mapStore.setHot(ROW_STATES[i]);
      const leave = () => mapStore.setHot([]);
      row.addEventListener("mouseenter", enter);
      row.addEventListener("mouseleave", leave);
      cleanups.push(() => {
        row.removeEventListener("mouseenter", enter);
        row.removeEventListener("mouseleave", leave);
      });
    });
    const msg = section.querySelector<HTMLElement>('[id$="-msg"]');
    const read = () => {
      const m = msg?.textContent?.match(/^(\d{5}) is in our service area/);
      mapStore.setMatched(m ? zipToState(m[1]) : null);
    };
    let mo: MutationObserver | undefined;
    if (msg) {
      mo = new MutationObserver(read);
      mo.observe(msg, { childList: true, subtree: true, characterData: true });
    }
    return () => {
      cleanups.forEach((f) => f());
      mo?.disconnect();
      mapStore.setHot([]);
      mapStore.setMatched(null);
    };
  }, [on, ok]);

  // Highlight the row(s) of the hot state (hover on the map or on the row) and of the matched state.
  React.useEffect(() => {
    if (!on || ok !== true) return;
    const section = box.current?.closest("section");
    const rows = Array.from(section?.querySelectorAll<HTMLElement>("ul.border-t > li") ?? []).slice(0, ROW_STATES.length);
    rows.forEach((row, i) => {
      const hit = ROW_STATES[i].some((s) => map.hot.includes(s) || map.matched === s);
      row.style.backgroundColor = hit ? "color-mix(in oklab, var(--fd-brand) 9%, transparent)" : "";
      row.style.transition = "background-color 200ms ease";
    });
  }, [on, ok, map]);

  if (!on) return <>{fallback}</>;
  const live = ok === true && !failed;
  return (
    <div ref={box} className="relative" data-locations-3d={live ? (ready ? "ready" : "loading") : "svg"}>
      {/* The SVG map is the box: same size and place as today. It is hidden (still in the layout) once the 3D map is ready. */}
      <div className={cn(live && ready && "invisible")}>{fallback}</div>
      {live && (
        <div className={cn("absolute inset-0 transition-opacity duration-[400ms] ease-out", ready ? "opacity-100" : "opacity-0")}>
          <Locations3D onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
