// Desktop layout choices per section of /home (768px and up). Phones always keep their own approved layouts.
// Unset = the layout that ships today.

export type LayoutChoices = {
  /** "video" = the calm full-video hero. "video-v1" = the earlier full-video hero, kept so it can be switched back. */
  hero?: "split" | "video" | "video-v1";
  /** Which hero /home shows. Unset = option A. */
  heroOption?: "b" | "c" | "d";
  packs?: "table" | "carousel";
  faq?: "single";
  journey?: "light";
  /** "brand" = the equipment-brand versions of five sections (and a looser page rhythm). Unset = current. ?style= overrides it. */
  sectionStyle?: "brand";
};

export const DEFAULT_LAYOUT: LayoutChoices = {};

export const LAYOUT_OPTIONS = {
  sectionStyle: { label: "Section style", options: [["brand", "Equipment brand"]], auto: "Current" },
  hero: { label: "Hero", options: [["split", "Split"], ["video", "Full video"], ["video-v1", "Full video (previous)"]], auto: "Centred" },
  heroOption: { label: "Hero option", options: [["b", "B · Pick your path"], ["c", "C · Founder-led"], ["d", "D · Calculator first"]], auto: "A · Apple with a price tag" },
  packs: { label: "Starter Packs", options: [["table", "Table"], ["carousel", "Carousel"]], auto: "Cards" },
  faq: { label: "FAQ", options: [["single", "One column"]], auto: "Two columns" },
  journey: { label: "Journey card", options: [["light", "Light"]], auto: "Dark" },
} as const;

const ALLOWED: Record<keyof LayoutChoices, readonly string[]> = {
  hero: ["split", "video", "video-v1"],
  heroOption: ["b", "c", "d"],
  packs: ["table", "carousel"],
  faq: ["single"],
  journey: ["light"],
  sectionStyle: ["brand"],
};

export function normalizeLayout(input: unknown): LayoutChoices {
  const out: Record<string, string> = {};
  if (input && typeof input === "object") {
    (Object.keys(ALLOWED) as (keyof LayoutChoices)[]).forEach((k) => {
      const v = (input as Record<string, unknown>)[k];
      if (typeof v === "string" && ALLOWED[k].includes(v)) out[k] = v;
    });
  }
  return out as LayoutChoices;
}
