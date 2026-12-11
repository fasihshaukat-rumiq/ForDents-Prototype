// The screens of Dev Tools and their plain-language names. Internal tab ids (the left side) are kept as they were,
// so saved links, search entries and code that refer to them keep working; only the words people see changed.

export const SECTIONS = [
  { name: "Look and feel", tabs: ["Looks", "Colors", "Typography", "Shape & depth", "Components", "Icons & media", "Brand"] },
  { name: "Page", tabs: ["Layout", "Content"] },
  { name: "Behaviour", tabs: ["Motion", "Accessibility"] },
  { name: "Share and undo", tabs: ["Versions"] },
  { name: "Advanced (for developers)", tabs: ["Element", "Export", "Debug"] },
] as const;

export type PanelTab = (typeof SECTIONS)[number]["tabs"][number];
export const ALL_TABS: PanelTab[] = SECTIONS.flatMap((s) => [...s.tabs]);

/** Screens that are not a settings tab: the Quick home, the "All settings" list, the changes list, and the picked-element screen. */
export type View = "Quick" | "All" | "Changes" | "Picked" | PanelTab;

export const TAB_INFO: Record<PanelTab, { label: string; hint: string }> = {
  Looks: { label: "Style presets", hint: "Whole looks in one click: minimal, warm, bold…" },
  Colors: { label: "Colours", hint: "Palettes, brand colour, text and backgrounds" },
  Typography: { label: "Fonts and text sizes", hint: "Fonts, headings, paragraphs, links" },
  "Shape & depth": { label: "Corners and shadows", hint: "Roundness, borders, shadows, glass" },
  Components: { label: "Buttons, cards and menus", hint: "Buttons, cards, forms, header, footer, FAQ" },
  "Icons & media": { label: "Icons and photos", hint: "Icon style, photo shapes and filters, swap a photo" },
  Brand: { label: "Name and logo", hint: "Brand name, logo, browser tab icon" },
  Layout: { label: "Layout and spacing", hint: "Hero option, section layouts, spacing, width" },
  Content: { label: "Prices, text and sections", hint: "Sample prices, phone, edit text, show or hide sections" },
  Motion: { label: "Animation and hover", hint: "Scroll animation, hover effects, focus ring" },
  Accessibility: { label: "Readability and access", hint: "Contrast, small tap targets, headings" },
  Versions: { label: "Undo, share and saved versions", hint: "Undo, share link, named versions, compare" },
  Element: { label: "Element editor (CSS)", hint: "Custom CSS for one element and the list of those edits" },
  Export: { label: "Copy styles for developers", hint: "CSS, Tailwind theme and design tokens to paste into code" },
  Debug: { label: "Page guides and shortcuts", hint: "Grid, outlines, screen width, settings JSON, keys" },
};

export const VIEW_LABEL: Record<View, string> = {
  Quick: "Quick settings",
  All: "All settings",
  Changes: "Changes",
  Picked: "This element",
  ...Object.fromEntries(Object.entries(TAB_INFO).map(([k, v]) => [k, v.label])),
} as Record<View, string>;
