"use client";

import * as React from "react";

/** 12-column grid drawn over the page at the current content width (--fd-container). */
export function GridOverlay() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[55]">
      <div className="mx-auto grid h-full max-w-page grid-cols-4 gap-6 px-6 md:grid-cols-12">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className={i >= 4 ? "hidden bg-[rgb(255_0_92/0.07)] md:block" : "bg-[rgb(255_0_92/0.07)]"} />
        ))}
      </div>
    </div>
  );
}

const BREAKPOINTS: [string, number][] = [
  ["2xl", 1536],
  ["xl", 1280],
  ["lg", 1024],
  ["md", 768],
  ["sm", 640],
];

/** Shows the window width and which Tailwind breakpoint is active. */
export function BreakpointBadge() {
  const [w, setW] = React.useState<number | null>(null);
  React.useEffect(() => {
    const on = () => setW(window.innerWidth);
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  if (w === null) return null;
  const bp = BREAKPOINTS.find(([, min]) => w >= min)?.[0] ?? "base";
  return (
    <div className="pointer-events-none fixed right-3 top-14 z-[70] rounded-full bg-[#0B1114] px-3 py-1.5 font-mono text-[11px] text-white shadow-lg">
      {bp} · {w}px
    </div>
  );
}
