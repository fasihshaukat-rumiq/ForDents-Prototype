"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useViewport } from "./shared/use-active-version";

export type Alias = {
  id: string;
  /** Distance from the bottom of the section; leave out to anchor at the top. */
  bottom?: string;
};

/**
 * One home section = ONE root element holding the phone copy and the desktop copy.
 * CSS decides which one shows (below 768px / 768px and up), so the prerendered page never flashes.
 * After hydration the copy that is hidden is unmounted: no timers, no autoplay video, no scroll
 * effects and no hidden DOM (decision 5). Before that both are in the HTML.
 * The anchor id lives here, once, so links work at every width. `aliases` are extra anchors
 * (#roadmap, #book ...) that also exist once, at wrapper level.
 * Dev Tools hide/reorder (data-fd-section) relies on each section being a single root element.
 */
export function SectionPair({
  id,
  aliases,
  mobile,
  desktop,
  className,
  ...rest
}: {
  id?: string;
  aliases?: Alias[];
  mobile: React.ReactNode;
  desktop: React.ReactNode;
  className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "id" | "className" | "children">) {
  const viewport = useViewport();
  return (
    <div id={id} className={cn(id && "scroll-mt-14 md:scroll-mt-16", aliases?.length && "relative", className)} {...rest}>
      {aliases?.map((a) => (
        <span
          key={a.id}
          id={a.id}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 block h-px scroll-mt-14 md:scroll-mt-16"
          style={a.bottom ? { bottom: a.bottom } : { top: 0 }}
        />
      ))}
      <div className="md:hidden">{viewport === "desktop" ? null : mobile}</div>
      <div className="hidden md:block">{viewport === "mobile" ? null : desktop}</div>
    </div>
  );
}

/**
 * Renders `children` for one version only. Both are in the prerendered HTML (CSS hides the wrong one);
 * after hydration the other version is unmounted. Use for header, footer and bars outside <main>.
 */
export function ViewportOnly({ only, children }: { only: "mobile" | "desktop"; children: React.ReactNode }) {
  const viewport = useViewport();
  return viewport && viewport !== only ? null : <>{children}</>;
}
