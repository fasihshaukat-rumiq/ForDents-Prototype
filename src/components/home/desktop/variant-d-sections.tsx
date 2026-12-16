"use client";

/*
  Desktop copies of the sections that live in variants/variant-d.tsx. They are wrapped, not moved,
  so /d keeps working untouched. anchorIds={false}: the ids (#about, #roadmap, #aftercare, #resources, #book)
  live on the section wrappers in home-page.tsx instead, so each exists once and works at every width.
*/
import { Locations, Protect } from "@/components/variants/variant-d";
import { PinnedHighlights } from "./highlights-pinned";

// Pinned scroll: cards slide sideways one by one as you scroll down, no autoplay. The old carousel is <Highlights anchorIds={false} />.
export const ServicesDesktop = () => <PinnedHighlights />;
export const ProtectDesktop = () => <Protect anchorIds={false} />;
export const LocationsDesktop = () => <Locations bookHref="#visit" anchorIds={false} />;
