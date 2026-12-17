export type Colors = { brand: string; glow: string; ink: string; mist: string; night: string };

// Palettes common on dental practice websites, grouped by practice style.
// Every preset passes WCAG AA for white text on brand buttons and body text.
export const PALETTE_GROUPS: { group: string; presets: { name: string; theme: Colors }[] }[] = [
  {
    group: "Dental classic",
    presets: [
      { name: "Clinical teal", theme: { brand: "#0F5E63", glow: "#2DD4BF", ink: "#0B1114", mist: "#F5F6F7", night: "#0B1114" } },
      { name: "Clinical blue", theme: { brand: "#0B5CAD", glow: "#5EC8F2", ink: "#0A1726", mist: "#F3F7FB", night: "#0A1726" } },
      { name: "Hospital navy", theme: { brand: "#1E3A8A", glow: "#60A5FA", ink: "#0B1220", mist: "#F4F6FA", night: "#0B1220" } },
      // Navy & gold (2026-12-17): navy anchor, soft gold accent, warm ivory sections. Premium and calm, unlike the usual dental teal.
      { name: "Navy & gold", theme: { brand: "#1F3A5F", glow: "#E3C27E", ink: "#0F1B2D", mist: "#F7F4EE", night: "#0F1B2D" } },
      // Coastal calm (2026-12-17): sampled from the Kiona Rose "Dental Clinic, Modern Coastal" paint palette (9 swatches).
      // brand/night = the deepest swatch (#859EA5) darkened in the same hue so white text passes; glow = pale aqua #D3E1E1;
      // mist = ivory #EEEEE6. Card white #F5F7F2 and sage #C2D1CA come in through THEME_EXTRAS (lib/site-mode.ts).
      { name: "Coastal calm", theme: { brand: "#435E65", glow: "#D3E1E1", ink: "#1F2C30", mist: "#EEEEE6", night: "#1F2C30" } },
      // Coastal gold (2026-12-17): Coastal calm with a sharp gold accent instead of the pale aqua (3.5:1 on the slate panels, ink 8.9:1 on it).
      { name: "Coastal gold", theme: { brand: "#435E65", glow: "#F2C744", ink: "#1F2C30", mist: "#EEEEE6", night: "#1F2C30" } },
      // Navy & teal (2026-12-17): navy for every dark surface (header, footer, cards), teal for buttons and links, sky-blue
      // accents, beige sections. (Was navy buttons + teal cards, which mixed two dark families under a navy header.)
      { name: "Navy & teal", theme: { brand: "#3B6676", glow: "#BCD4E3", ink: "#18222F", mist: "#F1EBE5", night: "#18222F" } },
      // Aqua & gold (2026-12-17): Aqua clinic with a soft gold accent instead of the bright aqua (4.3:1 on the teal panels).
      { name: "Aqua & gold", theme: { brand: "#0E7490", glow: "#F0CF87", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      // Aqua & coral (2026-12-17): Aqua clinic with a soft coral accent, the exact complement of the teal (hue 13° vs 193°).
      // Warm accent for a friendlier, less clinical feel; 3.75:1 on the teal panels, ink 9.8:1 on it.
      { name: "Aqua & coral", theme: { brand: "#0E7490", glow: "#FFB4A0", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      // Aqua & mint (2026-12-17): Aqua clinic with a #8EE6C4 accent, analogous (157°, next to the teal on the green side).
      { name: "Aqua & mint", theme: { brand: "#0E7490", glow: "#8EE6C4", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      // Aqua & periwinkle (2026-12-17): Aqua clinic with a #B7C4FF accent, analogous (229°, next to the teal on the blue side).
      { name: "Aqua & periwinkle", theme: { brand: "#0E7490", glow: "#B7C4FF", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      // Aqua & rose (2026-12-17): Aqua clinic with a #F7B6CB accent, split-complementary (341°, beside the teal's opposite; gold is the other side).
      { name: "Aqua & rose", theme: { brand: "#0E7490", glow: "#F7B6CB", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      // Aqua & lime (2026-12-17): Aqua clinic with a #D5EC8C accent, triadic (74°, a third of the wheel from the teal).
      { name: "Aqua & lime", theme: { brand: "#0E7490", glow: "#C6E85A", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      // Bold accents for Aqua (2026-12-17), each with an Accent strength (Light / Medium / Bold) in the Theme panel (site-mode ACCENT_DENSITY).
      // Tangerine: near-complement (29°). Sunflower: split-complement (47°). Orchid: triadic (294°).
      { name: "Aqua & tangerine", theme: { brand: "#0E7490", glow: "#FFA24A", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      { name: "Aqua & sunflower", theme: { brand: "#0E7490", glow: "#FFD43B", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      { name: "Aqua & orchid", theme: { brand: "#0E7490", glow: "#F29CFA", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      // Muted warm earth tones (2026-12-17, colour research): teal's near-complement, matched to the teal's muted saturation.
      // Sand: warm neutral (36°). Clay: muted terracotta (20°), teal's true complement direction.
      { name: "Aqua & sand", theme: { brand: "#0E7490", glow: "#E3CBA6", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      { name: "Aqua & clay", theme: { brand: "#0E7490", glow: "#E6B399", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      { name: "Aqua clinic", theme: { brand: "#0E7490", glow: "#67E8F9", ink: "#082029", mist: "#F0F9FB", night: "#082029" } },
      { name: "Sky dental", theme: { brand: "#0369A1", glow: "#7DD3FC", ink: "#0C1A27", mist: "#F2F8FC", night: "#0C1A27" } },
      { name: "Steel blue", theme: { brand: "#335C81", glow: "#9EC5E8", ink: "#101820", mist: "#F4F6F8", night: "#111A22" } },
    ],
  },
  {
    group: "Fresh & calm",
    presets: [
      { name: "Mint fresh", theme: { brand: "#047857", glow: "#6EE7B7", ink: "#0A1A14", mist: "#F1FAF6", night: "#0A1A14" } },
      { name: "Spearmint", theme: { brand: "#0F766E", glow: "#99F6E4", ink: "#0B1918", mist: "#F0FAF8", night: "#0B1918" } },
      { name: "Ocean breeze", theme: { brand: "#155E75", glow: "#22D3EE", ink: "#0A1B22", mist: "#F0F8FA", night: "#0A1B22" } },
      { name: "Fresh smile", theme: { brand: "#1D4ED8", glow: "#A3E635", ink: "#0F172A", mist: "#F5F8FC", night: "#0F172A" } },
      { name: "Calm sage", theme: { brand: "#4D6B57", glow: "#B5D3B8", ink: "#141A16", mist: "#F5F7F4", night: "#141A16" } },
      { name: "Soft blue", theme: { brand: "#2563EB", glow: "#7DD3FC", ink: "#0F172A", mist: "#F5F8FC", night: "#0F172A" } },
    ],
  },
  {
    group: "Family & pediatric",
    presets: [
      { name: "Pediatric coral", theme: { brand: "#C2410C", glow: "#FDBA74", ink: "#1C1310", mist: "#FFF7F2", night: "#1C1310" } },
      { name: "Sunny kids", theme: { brand: "#B45309", glow: "#FCD34D", ink: "#1C1608", mist: "#FFFBF0", night: "#1C1608" } },
      { name: "Playful purple", theme: { brand: "#6D28D9", glow: "#C4B5FD", ink: "#150F24", mist: "#F7F5FD", night: "#150F24" } },
      { name: "Bubblegum", theme: { brand: "#BE185D", glow: "#F9A8D4", ink: "#1F0D16", mist: "#FDF4F8", night: "#1F0D16" } },
      { name: "Friendly green", theme: { brand: "#15803D", glow: "#BEF264", ink: "#0F1A12", mist: "#F4FAF3", night: "#0F1A12" } },
    ],
  },
  {
    group: "Cosmetic & luxury",
    presets: [
      { name: "Gold luxury", theme: { brand: "#8A6A2F", glow: "#E2C27A", ink: "#141210", mist: "#F7F5F1", night: "#141210" } },
      { name: "Black & gold", theme: { brand: "#1A1A1A", glow: "#D4AF37", ink: "#111111", mist: "#F6F5F2", night: "#0A0A0A" } },
      { name: "Champagne", theme: { brand: "#7A6440", glow: "#E8D3A8", ink: "#17140F", mist: "#F8F6F1", night: "#17140F" } },
      { name: "Rose gold", theme: { brand: "#9B4B57", glow: "#F3C1C6", ink: "#1A1113", mist: "#FBF6F6", night: "#1A1113" } },
      { name: "Pearl & slate", theme: { brand: "#334155", glow: "#CBD5E1", ink: "#0F172A", mist: "#F8FAFC", night: "#0F172A" } },
      { name: "Plum", theme: { brand: "#6B2D5C", glow: "#F0A6CA", ink: "#140F14", mist: "#F8F5F7", night: "#181018" } },
    ],
  },
  {
    group: "Specialty",
    presets: [
      { name: "Ortho violet", theme: { brand: "#5B21B6", glow: "#A78BFA", ink: "#120E1F", mist: "#F7F5FC", night: "#120E1F" } },
      { name: "Implant graphite", theme: { brand: "#374151", glow: "#34D399", ink: "#111827", mist: "#F6F7F8", night: "#111827" } },
      { name: "Endo crimson", theme: { brand: "#9F1239", glow: "#FDA4AF", ink: "#1A0C10", mist: "#FBF5F6", night: "#1A0C10" } },
      { name: "Perio forest", theme: { brand: "#2F5D3A", glow: "#A3E635", ink: "#0E130F", mist: "#F5F7F4", night: "#0E130F" } },
      { name: "Oral surgery indigo", theme: { brand: "#3730A3", glow: "#A5B4FC", ink: "#0F1024", mist: "#F5F6FC", night: "#0F1024" } },
    ],
  },
];
export const ALL_PALETTES = PALETTE_GROUPS.flatMap((g) => g.presets);
