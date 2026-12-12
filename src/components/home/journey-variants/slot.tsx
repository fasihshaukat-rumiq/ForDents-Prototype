"use client";

import * as React from "react";
import { SectionPair } from "../section-pair";
import { JourneyV1 } from "./v1-tabs";
import { JourneyV2 } from "./v2-story";
import { JourneyV3 } from "./v3-cards";
import { JourneyV4 } from "./v4-choice";

/*
  JOURNEY: four variants of the "Where are you today?" section, picked with ?journey=1|2|3|4.
  Default = V4 (Guided choice), chosen by the user. ?journey=0 shows the original Journey (`fallback`), which is untouched.
*/

function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
}
export const DEFAULT_JOURNEY = 4;
function read(): number {
  const raw = new URLSearchParams(window.location.search).get("journey");
  const v = Number(raw);
  return raw !== null && Number.isInteger(v) && v >= 0 && v <= 4 ? v : DEFAULT_JOURNEY;
}
/** 0 = original. Server and hydration use the default, then the browser applies the URL. */
export function useJourneyVariant() {
  return React.useSyncExternalStore(subscribe, read, () => DEFAULT_JOURNEY);
}

const VARIANTS = [null, JourneyV1, JourneyV2, JourneyV3, JourneyV4] as const;

export function JourneyVariantSlot({ fallback, ...rest }: { fallback: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  const v = useJourneyVariant();
  const V = VARIANTS[v];
  if (!V) return <>{fallback}</>;
  // One component serves both widths (each variant is responsive), so the anchor id stays on the section root.
  return <SectionPair id="journey" mobile={<V />} desktop={<V />} {...rest} />;
}
