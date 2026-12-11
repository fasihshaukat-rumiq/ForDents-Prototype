"use client";

import * as React from "react";
import { Faq } from "@/components/site/faq";
import { useLayout } from "@/components/devtools/tweaks-provider";

/** FAQ without its own anchor id (the section wrapper carries #faq) and with ids that stay unique per copy. */
export function FaqSection() {
  const uid = React.useId();
  const layout = useLayout().faq; // Dev Tools > Layout (desktop only)
  return <Faq id={null} idPrefix={`faq${uid}`} layout={layout} />;
}
