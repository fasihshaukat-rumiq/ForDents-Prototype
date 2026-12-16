"use client";

import { HeadingReveal } from "@/components/motion/heading-reveal";
import * as React from "react";
import { JourneySelector } from "@/components/site/journey";
import { Reveal } from "@/components/site/shared";
import { useLayout } from "@/components/devtools/tweaks-provider";
import { useJourneyState } from "../shared/home-state";
import { useActiveVersion, type Version } from "../shared/use-active-version";

/** The "Where are you today?" section. `version` says which copy this is, so only the visible one runs the tour. */
export function JourneySection({ version = "desktop" }: { version?: Version }) {
  const store = useJourneyState();
  const active = useActiveVersion(version);
  const uid = React.useId();
  const tone = useLayout().journey; // Dev Tools > Layout (desktop only)
  return (
    <section className="bg-mist py-section">
      <div className="mx-auto max-w-[1200px] px-6">
        <Reveal className="text-center">
          <p className="text-[length:calc(17px*var(--fd-body-scale))] font-semibold text-brand">Your journey</p>
          <HeadingReveal className="mt-2 text-[length:calc(40px*var(--fd-heading-scale))] font-semibold tracking-[-0.02em] md:text-[length:calc(56px*var(--fd-heading-scale))]">
            Where are you today?
          </HeadingReveal>
          <p className="mx-auto mt-4 max-w-[620px] text-[length:calc(19px*var(--fd-body-scale))] leading-relaxed text-ink-2">
            Pick your stage to see the phases ahead. One team covers all of them.
          </p>
        </Reveal>
        <Reveal className="mt-12">
          <JourneySelector store={store} active={active} idPrefix={`stage${uid}`} tone={tone} />
        </Reveal>
      </div>
    </section>
  );
}
