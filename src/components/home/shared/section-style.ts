"use client";

import * as React from "react";
import { useLayout } from "@/components/devtools/tweaks-provider";
import { IS_SINGLE } from "@/lib/site-mode";

export type SectionStyle = "current" | "brand";

// ?style=current|brand previews one style for this visit only (nothing is saved). null on the server and during hydration.
function subscribeUrl(cb: () => void) {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
}
function readOverride(): SectionStyle | null {
  const v = new URLSearchParams(window.location.search).get("style");
  return v === "current" || v === "brand" ? v : null;
}

/** The section style of /home: ?style= first, then Dev Tools > Layout > Section style, then "current". */
export function useSectionStyle(): SectionStyle {
  const override = React.useSyncExternalStore(subscribeUrl, readOverride, () => null);
  const setting = useLayout().sectionStyle;
  return (IS_SINGLE ? null : override) ?? setting ?? "current";
}

export const useIsBrand = () => useSectionStyle() === "brand";
