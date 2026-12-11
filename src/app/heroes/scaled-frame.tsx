"use client";

import * as React from "react";

/** A page shown at its real size (w × h) and scaled down to fit the width available. Top of the page only. */
export function ScaledFrame({ src, title, w, h, maxWidth }: { src: string; title: string; w: number; h: number; maxWidth?: number }) {
  const box = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(maxWidth ?? 640);
  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.min(el.clientWidth, maxWidth ?? Infinity)));
    ro.observe(el);
    setWidth(Math.min(el.clientWidth, maxWidth ?? Infinity));
    return () => ro.disconnect();
  }, [maxWidth]);
  const scale = width / w;
  return (
    <div ref={box} className="w-full">
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line shadow-card" style={{ width, height: h * scale }}>
        <iframe
          src={src}
          title={title}
          loading="lazy"
          scrolling="no"
          tabIndex={-1}
          style={{ width: w, height: h, border: 0, transform: `scale(${scale})`, transformOrigin: "top left" }}
        />
      </div>
    </div>
  );
}
