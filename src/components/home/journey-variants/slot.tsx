"use client";

import * as React from "react";
import { SectionPair } from "../section-pair";
import { JourneyV1 } from "./v1-tabs";
import { JourneyV2 } from "./v2-story";
import { JourneyV3 } from "./v3-cards";
import { JourneyV4 } from "./v4-choice";
import { JourneyOptionsPanel, JourneyV5 } from "./v5-options";
import { JourneyS1, JourneyS2, JourneyS3 } from "./v6-simple";

/*
  JOURNEY: eight variants of the "Where are you today?" section, picked with ?journey=1…8 (5 = V5 options; 6, 7, 8 = the simpler S1, S2, S3; compared on localhost).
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
  return raw !== null && Number.isInteger(v) && v >= 0 && v <= 8 ? v : DEFAULT_JOURNEY;
}
/** 0 = original. Server and hydration use the default, then the browser applies the URL. */
export function useJourneyVariant() {
  return React.useSyncExternalStore(subscribe, read, () => DEFAULT_JOURNEY);
}

const VARIANTS = [null, JourneyV1, JourneyV2, JourneyV3, JourneyV4, JourneyV5, JourneyS1, JourneyS2, JourneyS3] as const;

export function JourneyVariantSlot({ fallback, ...rest }: { fallback: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  const v = useJourneyVariant();
  const V = VARIANTS[v];
  // "Journey options" (V4 / V5 and the V5 switches) floats bottom-left on localhost, and on the live site while SHOW_JOURNEY_PICKER_LIVE (v5-options.tsx) is true.
  const panel = <JourneyOptionsPanel variant={v} />;
  if (!V)
    return (
      <>
        {fallback}
        {panel}
      </>
    );
  // One component serves both widths (each variant is responsive), so the anchor id stays on the section root.
  return (
    <>
      <SectionPair id="journey" mobile={<V />} desktop={<V />} {...rest} />
      {panel}
    </>
  );
}
