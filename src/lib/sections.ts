// Sections of /home that Dev Tools can show, hide and reorder.
// LocalNav, Hero and AppleFooter are locked (always shown, fixed position) and not listed here.

export const HOME_ROUTE = "/home";

export const HOME_SECTIONS = [
  { id: "journey", label: "Journey tour" },
  { id: "packs", label: "Starter Packs" },
  { id: "finance", label: "Payment calculator" },
  { id: "planning-band", label: "Planning call band" },
  { id: "how-we-earn", label: "How we are paid" },
  { id: "services", label: "Services highlights" },
  { id: "tiles", label: "Services tiles" },
  { id: "aftercare-promise", label: "After-care promise" },
  { id: "protect", label: "Protect your equipment" },
  { id: "locations", label: "Locations" },
  { id: "visit", label: "Showroom booking" },
  { id: "faq", label: "FAQ" },
  { id: "final-cta", label: "Final call to action" },
] as const;

/** In-page anchors (#id) that live inside each section. A hidden section hides every link to these. */
export const HOME_SECTION_ANCHORS: Record<string, string[]> = {
  journey: ["journey"],
  packs: ["packs"],
  finance: ["finance"],
  "planning-band": [],
  "how-we-earn": ["how-we-earn"],
  services: ["services", "roadmap"],
  tiles: ["all-services"],
  "aftercare-promise": [],
  protect: ["aftercare"],
  locations: ["resources", "book"],
  visit: ["visit"],
  faq: ["faq"],
  "final-cta": [],
};

/** CSS that hides every a[href="#anchor"] (and its list item) for the hidden sections. */
export function hiddenLinksCss(hiddenSectionIds: readonly string[]) {
  return hiddenSectionIds
    .flatMap((id) => HOME_SECTION_ANCHORS[id] ?? [])
    .flatMap((a) => [`a[href="#${a}"]`, `li:has(> a[href="#${a}"])`])
    .map((s) => `${s}{display:none !important}`)
    .join("");
}

export type HomeSectionId = (typeof HOME_SECTIONS)[number]["id"];
export const HOME_SECTION_IDS: readonly string[] = HOME_SECTIONS.map((s) => s.id);
