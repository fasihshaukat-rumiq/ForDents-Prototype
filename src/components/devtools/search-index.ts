// Every Dev Tools setting by name, so the search box can find it and jump to its tab and group.
// [label, tab, group (the group's title on that tab), extra search words]

import { TAB_INFO, type PanelTab, type View } from "./views";

/** tab is the screen to open ("Quick" and "Changes" are screens of their own, the rest are settings tabs). */
export type Entry = { label: string; tab: Exclude<View, "All" | "Picked">; group?: string; words: string };

const rows: [string, Entry["tab"], string | undefined, string][] = [
  // Quick screen, changes and the panel itself
  ["Quick settings (the most used)", "Quick", undefined, "home start palette hero spacing text size motion presenting share reset"],
  ["Hold to see original", "Quick", undefined, "compare before after default temporary original look"],
  ["Dock panel left or right", "Quick", undefined, "move side position panel"],
  ["What I changed (changes list)", "Changes", undefined, "undo item reset all changes modified chip count"],
  ["Reset all settings", "Changes", undefined, "start over default clear"],
  ["Readability warnings", "Quick", undefined, "guardrails contrast aa warning unreadable skip cards"],
  // Brand
  ["Brand name", "Brand", "Name and mark", "company title"],
  ["Logo mark letters", "Brand", "Name and mark", "initials fd"],
  ["Logo upload", "Brand", "Logo", "image svg png picture header"],
  ["Text logo or image logo", "Brand", "Logo", ""],
  ["Logo height", "Brand", "Logo", "size"],
  ["Favicon", "Brand", "Favicon", "tab icon browser"],
  ["Palette from one colour", "Brand", "Make a palette from one colour", "generate scheme harmony"],
  // Colors
  ["Dark mode (Preview)", "Colors", "Light or dark (Preview)", "light switch theme night"],
  ["Palettes", "Colors", "Palettes", "presets themes 28"],
  ["Brand colour", "Colors", "Brand and accent", "primary buttons links"],
  ["Accent colour", "Colors", "Brand and accent", "glow highlight focus"],
  ["Brand hover", "Colors", "Brand and accent", "button hover colour"],
  ["Brand tint", "Colors", "Brand and accent", "light background"],
  ["Main text colour", "Colors", "Text", "ink headings"],
  ["Secondary text colour", "Colors", "Text", "ink-2 paragraphs"],
  ["Muted text colour", "Colors", "Text", "ink-3 captions placeholders"],
  ["Border colour", "Colors", "Borders", "line divider"],
  ["Border colour on dark", "Colors", "Borders", "night line"],
  ["Page background", "Colors", "Section backgrounds", "surface white card"],
  ["Soft background", "Colors", "Section backgrounds", "mist alternate section"],
  ["Dark section background", "Colors", "Section backgrounds", "night dark surface"],
  ["Dark card colour", "Colors", "Section backgrounds", "night-2"],
  ["Success colour", "Colors", "Status colours", "green"],
  ["Warning colour", "Colors", "Status colours", "amber sample tag"],
  ["Error colour", "Colors", "Status colours", "red form"],
  ["Info colour", "Colors", "Status colours", "blue"],
  ["Gradient", "Colors", "Gradient", "start end angle hero text"],
  ["Tints and shades", "Colors", "Tints and shades", "scale 50 900"],
  ["Contrast checks", "Colors", "Contrast checks", "ratio wcag"],
  // Typography
  ["Heading font", "Typography", "Fonts", "family serif"],
  ["Body font", "Typography", "Fonts", "family"],
  ["Google Font", "Typography", "Fonts", "load custom family"],
  ["Heading size", "Typography", "Overall sizes and weights", "scale all headings"],
  ["Body text size", "Typography", "Overall sizes and weights", "scale larger smaller text size"],
  ["Paragraph line height", "Typography", "Overall sizes and weights", "leading"],
  ["Heading weight", "Typography", "Overall sizes and weights", "bold"],
  ["Heading letter spacing", "Typography", "Overall sizes and weights", "tracking"],
  ["Section label case", "Typography", "Overall sizes and weights", "eyebrow uppercase"],
  ["Heading 1 style", "Typography", "Heading 1", "h1 size weight line height max length"],
  ["Heading 2 style", "Typography", "Heading 2", "h2"],
  ["Heading 3 style", "Typography", "Heading 3", "h3"],
  ["Heading 4 style", "Typography", "Heading 4", "h4"],
  ["Body style", "Typography", "Body", "paragraph text size mobile"],
  ["Small text style", "Typography", "Small", ""],
  ["Caption style", "Typography", "Caption", "fine print"],
  ["Section label style", "Typography", "Section label", "eyebrow"],
  ["Number style", "Typography", "Number", "price tabular digits"],
  ["Link underline", "Typography", "Links", "hover"],
  ["Link hover effect", "Typography", "Links", "fade"],
  // Components
  ["Button height", "Components", "Buttons", "size large"],
  ["Button padding", "Components", "Buttons", "side"],
  ["Button hover effect", "Components", "Buttons", "lift glow darken"],
  ["Button icon position", "Components", "Buttons", "before after"],
  ["Card background", "Components", "Cards", "soft tint"],
  ["Card outline", "Components", "Cards", "border brand none"],
  ["Card border style", "Components", "Cards", "dashed dotted"],
  ["Input height", "Components", "Inputs", "field"],
  ["Input focus ring", "Components", "Inputs", "width colour outline"],
  ["Input error border", "Components", "Inputs", "invalid"],
  ["Badge shape", "Components", "Badges and Sample tag", "pill square"],
  ["Sample tag style", "Components", "Badges and Sample tag", "outline solid quiet"],
  ["Sample tag size", "Components", "Badges and Sample tag", ""],
  ["Header background", "Components", "Header", "solid see-through blur transparent"],
  ["Header height", "Components", "Header", "nav bar"],
  ["Header sticky", "Components", "Header", "fixed scroll"],
  ["Mobile menu", "Components", "Mobile menu", "drawer full screen side"],
  ["Footer tone", "Components", "Footer", "dark light colour"],
  ["Plan drawer width", "Components", "Plan drawer", "side panel"],
  ["Plan drawer side", "Components", "Plan drawer", "left right"],
  ["Overlay dimmer", "Components", "Plan drawer", "backdrop scrim"],
  ["FAQ accordion style", "Components", "FAQ accordion", "cards lines questions"],
  ["FAQ plus button", "Components", "FAQ accordion", "icon round square"],
  // Shape & depth
  ["Corner roundness", "Shape & depth", "Corners", "radius all"],
  ["Button and input shape", "Shape & depth", "Corners", "pill rounded square"],
  ["Card corner size", "Shape & depth", "Corners", "radius px"],
  ["Panel corner size", "Shape & depth", "Corners", "radius large"],
  ["Input corner size", "Shape & depth", "Corners", "radius"],
  ["Button corner size", "Shape & depth", "Corners", "radius"],
  ["Card border width", "Shape & depth", "Borders", "thickness"],
  ["Border darkness", "Shape & depth", "Borders", "line strength"],
  ["Card shadow", "Shape & depth", "Shadows and depth", "preset elevation"],
  ["Card hover lift", "Shape & depth", "Shadows and depth", "raise"],
  ["Shadow builder", "Shape & depth", "Shadows and depth", "layers blur colour depth level"],
  ["Glass blur strength", "Shape & depth", "Shadows and depth", "backdrop frosted"],
  ["Button text weight", "Shape & depth", "Button text", ""],
  ["Uppercase buttons", "Shape & depth", "Button text", "capitals"],
  // Icons & media
  ["Icon line weight", "Icons & media", "Icons", "stroke width"],
  ["Icon size", "Icons & media", "Icons", "scale"],
  ["Icon container shape", "Icons & media", "Icons", "circle square tile"],
  ["Phase icons", "Icons & media", "Phase and stage icons", "lease equipment lucide"],
  ["Stage icons", "Icons & media", "Phase and stage icons", "journey opening acquiring"],
  ["Photo corner size", "Icons & media", "Photos and clips", "image radius"],
  ["Photo aspect ratio", "Icons & media", "Photos and clips", "shape crop"],
  ["Photo overlay tint", "Icons & media", "Photos and clips", "colour"],
  ["Photo filters", "Icons & media", "Photos and clips", "grayscale sepia contrast saturate brightness blur"],
  ["Video autoplay", "Icons & media", "Photos and clips", "clips"],
  ["Swap a photo or clip", "Icons & media", "Swap a photo or clip", "replace image video url"],
  // Motion
  ["Animations on or off", "Motion", "Animations overall", "switch motion"],
  ["Animation speed", "Motion", "Animations overall", "faster slower"],
  ["Focus ring", "Motion", "States", "keyboard outline width colour"],
  ["Pressed state", "Motion", "States", "active press scale"],
  ["Disabled opacity", "Motion", "States", ""],
  ["Reveal style", "Motion", "Scroll reveals", "fade rise scale blur"],
  ["Reveal duration", "Motion", "Scroll reveals", "time"],
  ["Reveal distance", "Motion", "Scroll reveals", "rise"],
  ["Reveal stagger", "Motion", "Scroll reveals", "delay"],
  ["Easing curve", "Motion", "Scroll reveals", "bezier"],
  ["Journey tour speed", "Motion", "Journey tour", "phase path pace"],
  ["Journey marker", "Motion", "Journey tour", "tooth dot"],
  ["Effects on or off", "Motion", "Effects", "sparkles sweep glint fly film"],
  // Accessibility
  ["Colour contrast", "Accessibility", "Colour contrast", "wcag aa fix"],
  ["Scan page for contrast", "Accessibility", "Scan this page", "low contrast text"],
  ["Small tap targets", "Accessibility", "Tap targets", "44px touch"],
  ["Heading outline", "Accessibility", "Heading outline", "h1 structure"],
  ["Reduced motion preview", "Accessibility", "Preview as another visitor", ""],
  // Page
  ["Section style (Current / Equipment brand)", "Layout", "Section layouts (desktop)", "premium equipment brand kavo dentsply exploded operatory timeline comparison table map ?style= current brand rhythm"],
  ["Hero option", "Layout", "Section layouts (desktop)", "hero a b c d pick your path founder calculator price tag review /heroes"],
  ["Hero layout", "Layout", "Section layouts (desktop)", "centred split full video text over film"],
  ["Starter Packs layout", "Layout", "Section layouts (desktop)", "cards table carousel compare"],
  ["FAQ layout", "Layout", "Section layouts (desktop)", "two columns one column single sticky"],
  ["Journey card light or dark", "Layout", "Section layouts (desktop)", "tone stage tour"],
  ["Section spacing", "Layout", "Spacing", "density compact spacious comfortable"],
  ["Padding and gaps", "Layout", "Spacing", "space"],
  ["Content width", "Layout", "Width", "container"],
  ["Image placeholders", "Layout", "Image placeholders", "dots grid lines plain"],
  ["Starter Pack prices", "Content", "Starter Pack prices", "cost $ sample"],
  ["Finance assumptions", "Content", "Monthly finance assumptions", "interest rate term monthly"],
  ["Service desk phone", "Content", "Phone and response times", "number"],
  ["Response times", "Content", "Phone and response times", "triage visit hours"],
  ["Show, hide, reorder sections", "Content", "Sections on /home", "layout order"],
  ["Presenting mode (hide Sample tags)", "Content", undefined, "sample present meeting"],
  ["Edit text on the page", "Content", undefined, "inline copy"],
  // Tools
  ["Pick an element", "Element", undefined, "inspector css click edit one"],
  ["Saved element edits", "Element", undefined, "remove all list css inspector edits"],
  ["Style presets", "Looks", undefined, "look presets apple minimal warm clinic bold luxury"],
  ["Undo and redo", "Versions", "Undo and redo", "history"],
  ["Share link", "Versions", "Share link", "url copy"],
  ["Compare versions", "Versions", "Compare two versions", "diff"],
  ["Named versions", "Versions", "Named versions", "save load"],
  ["Copy styles for developers (CSS)", "Export", "Export the current look", "export css copy paste globals"],
  ["Copy Tailwind theme (developers)", "Export", "Export the current look", "export tailwind @theme v4"],
  ["Copy design tokens (developers)", "Export", "Export the current look", "export design tokens json w3c"],
  ["Show layout grid", "Debug", "Overlays", "grid overlay columns debug"],
  ["Outline every element", "Debug", "Overlays", "debug boxes"],
  ["Screen width badge", "Debug", "Overlays", "breakpoint badge screen width"],
  ["Back up or load settings (JSON)", "Debug", "Share settings", "import export json backup send teammate"],
  ["Keyboard shortcuts", "Debug", "Shortcuts", "alt"],
];

export const SEARCH_INDEX: Entry[] = rows.map(([label, tab, group, words]) => ({ label, tab, group, words }));

/** Entries that contain every word of the query, best matches first. */
export function searchSettings(query: string, limit = 8): Entry[] {
  // "cards" finds "card": a trailing s is ignored on longer words.
  const q = query.trim().toLowerCase().split(/\s+/).filter(Boolean).map((w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w));
  if (!q.length) return [];
  return SEARCH_INDEX.map((e) => {
    const label = e.label.toLowerCase();
    const tabLabel = e.tab in TAB_INFO ? TAB_INFO[e.tab as PanelTab].label : e.tab;
    const hay = `${label} ${e.words} ${e.tab} ${tabLabel} ${e.group ?? ""}`.toLowerCase();
    if (!q.every((w) => hay.includes(w))) return null;
    const score = q.reduce((s, w) => s + (label.startsWith(w) ? 3 : label.includes(w) ? 2 : 1), 0);
    return { e, score };
  })
    .filter((x): x is { e: Entry; score: number } => !!x)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.e);
}
