import * as React from "react";

/*
  For Dents icon glyphs: original drawings, no colours inside. Moved here from the icons lab (src/app/icons-lab), which now
  imports this module. The first eight (tooth … aftercare) are the lab's approved drawings, unchanged; the rest were drawn for
  the homepage rollout to the same rules.

  Two masters per glyph, picked by size:
    s (small) – 20-unit grid, live area 2–18, simplified. 1:1 at 20px (viewBox 0 0 20 20) and at 16px (viewBox 2 2 16 16).
    l (large) – 24-unit grid, live area 2–22. 1:1 at 24px; scaled above that. "detail" lines appear from 40px; "simple" only below.
  Layers: base (navy line) · detail · simple · accent (A's one gold note) · fill (B's solid gold body) · edge (closes B's fill).

  Drawing rules (checked for every glyph):
  - Straight horizontal and vertical lines sit on .25 / .75 so a 1.5px line lands on whole device pixels on 2x screens.
  - Smooth joins: at every curve-to-curve node the handles are collinear. Symmetric glyphs are mirrored exactly.
  - Every B fill is bounded by stroked lines on all sides. Separate parts touch or sit at least 1.5 units apart.
*/

export type Layers = {
  base: React.ReactNode;
  accent: React.ReactNode;
  fill: React.ReactNode;
  /** Thin extra lines, 40px and up. */
  detail?: React.ReactNode;
  /** Drawn only below 40px. */
  simple?: React.ReactNode;
  /** Full-weight lines, and the accent / fill versions, used from 40px instead of the simple ones. */
  large?: React.ReactNode;
  accentLarge?: React.ReactNode;
  fillLarge?: React.ReactNode;
  /** The line that closes B's fill region. Full weight whenever there is a fill; thin detail from 40px otherwise. */
  edge?: React.ReactNode;
  /** The detail's closed shapes are solid gold on navy only; on light they stay navy (the demo's play mark). */
  accentSolidOnDark?: boolean;
};
export type GlyphDef = { label: string; meaning: string; s: Layers; l: Layers };

/* ---------- Large master (24 grid) shapes ---------- */
// Crown top: two lobes meeting in a soft U notch with level handles, so the join at x = 12 is smooth.
const CROWN_TOP_L = "M12 5.1C11.2 5.1 10 3.75 8.5 3.75 5.9 3.75 4.25 5.7 4.25 8.3c0 1.9.85 3.1 1.45 4.6";
const CROWN_TOP_R = "C18.9 11.4 19.75 10.2 19.75 8.3c0-2.6-1.65-4.55-4.25-4.55-1.5 0-2.7 1.35-3.5 1.35Z";
const TOOTH_L = `${CROWN_TOP_L}.6 1.5.9 3.4 1.3 5.4.25 1.3.8 1.95 1.6 1.95 1 0 1.4-1.15 1.7-2.65.3-1.6.7-3 1.7-3s1.4 1.4 1.7 3c.3 1.5.7 2.65 1.7 2.65.8 0 1.35-.65 1.6-1.95.4-2 .7-3.9 1.3-5.4${CROWN_TOP_R}`;
const CEJ_L = "M5.7 12.9c4.1-1.2 8.5-1.2 12.6 0";
const TOOTH_CROWN_L = `${CROWN_TOP_L}c4.1-1.2 8.5-1.2 12.6 0${CROWN_TOP_R}`;

// Chair body from 40px: back (its top lowered to leave room for the headrest), seat and leg rest as one padded shape.
const CHAIR_L =
  "M5.5 7.6c-.2-.65.3-1.2.95-1.2h.6c.55 0 .95.3 1.15.7l1.65 3.75c.2.45.65.9 1.2.9h4.35c.5 0 .95.2 1.3.55l2.9 2.9a1 1 0 0 1-1.4 1.4l-2.35-2.35H8.9c-.6 0-1.1-.35-1.3-.95Z";
// Headrest cushion, tilted with the back (23.8°), joined to it by a short post.
const HEADREST = <rect x="4.25" y="3.2" width="3" height="1.6" rx=".8" transform="rotate(-23.8 5.75 4)" />;
const LAMP_L = "M15.75 7.75a2.5 2.5 0 0 1 5 0Z";
const LAMP_SIMPLE_L = "M16.25 6.25a2 2 0 0 1 4 0Z";
// Below 40px: the same padded back-seat-leg rest silhouette, simplified (no headrest), so it carries the tooth's weight.
const CHAIR_SIMPLE_L =
  "M4.75 5.25C4.5 4.4 5.05 3.75 5.9 3.75c.6 0 1.1.35 1.3.9l2.15 5.15c.2.5.65.95 1.25.95h4.7c.55 0 1.05.2 1.45.6l2.85 2.85c.6.6.6 1.55 0 2.15s-1.55.6-2.15 0l-2.1-2.1h-6.7c-.65 0-1.2-.4-1.45-1Z";
// Key bits: each starts and ends on the shank (the line y = x).
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- the earlier diagonal key, kept for reference
const KEY_BIT_L = "M15.25 15.25 13.25 17.25 14.5 18.5 15.5 17.5 16.75 18.75 15.75 19.75 17 21 19 19";
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- the earlier diagonal key, kept for reference
const KEY_BIT_FINE_L = "M15.25 15.25 13.15 17.35 14.25 18.45 14.95 17.75 16.05 18.85 15.35 19.55 16.45 20.65 18.55 18.55";
const PAGE_L = "M7 3.25h7.25l4.5 4.5V19c0 .97-.78 1.75-1.75 1.75H7c-.97 0-1.75-.78-1.75-1.75V5c0-.97.78-1.75 1.75-1.75Z";
const SHIELD_L = "M12 3.25c-2.1 1.3-4.4 2.05-6.75 2.25v5.75c0 4.35 2.85 7.55 6.75 9.5 3.9-1.95 6.75-5.15 6.75-9.5V5.5C16.4 5.3 14.1 4.55 12 3.25Z";
// Bust: shoulders closed by a straight bottom edge, so stroke and fill share every edge.
const TORSO_L = "M4.75 20.25c.65-3.85 3.65-6.5 7.25-6.5s6.6 2.65 7.25 6.5Z";
const PANS_L = "M3.25 13.25a2 2 0 0 0 4 0ZM17.25 13.25a2 2 0 0 0 4 0Z";

/* ---------- Small master (20 grid) shapes ---------- */
const CROWN_TOP_S = "M10 4.55C9.35 4.55 8.35 3.25 7.1 3.25c-2.2 0-3.85 1.65-3.85 3.85 0 1.6.75 2.6 1.25 3.9";
const CROWN_TOP_S_R = "C16 9.7 16.75 8.7 16.75 7.1c0-2.2-1.65-3.85-3.85-3.85-1.25 0-2.25 1.3-2.9 1.3Z";
const TOOTH_S = `${CROWN_TOP_S}.5 1.3.8 2.9 1.1 4.4.2.9.7 1.35 1.3 1.35.8 0 1.1-.85 1.4-2.05.3-1.3.7-2.3 1.7-2.3s1.4 1 1.7 2.3c.3 1.2.6 2.05 1.4 2.05.6 0 1.1-.45 1.3-1.35.3-1.5.6-3.1 1.1-4.4${CROWN_TOP_S_R}`;
const CEJ_S = "M4.5 11c3.5-1 7.5-1 11 0";
const TOOTH_CROWN_S = `${CROWN_TOP_S}c3.5-1 7.5-1 11 0${CROWN_TOP_S_R}`;
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- the earlier diagonal key, kept for reference
const KEY_BIT_S = "M12.25 12.25 10.5 14 11.5 15 12.25 14.25 13.25 15.25 12.5 16 13.5 17 15.25 15.25";
const PAGE_S = "M5.75 2.75h6l4 4v9c0 .83-.67 1.5-1.5 1.5h-8.5c-.83 0-1.5-.67-1.5-1.5V4.25c0-.83.67-1.5 1.5-1.5Z";
const SHIELD_S = "M10 2.75c-1.75 1.1-3.65 1.7-5.75 1.85v4.65c0 3.7 2.4 6.35 5.75 8 3.35-1.65 5.75-4.3 5.75-8V4.6C13.65 4.45 11.75 3.85 10 2.75Z";
const TORSO_S = "M3.75 16.75c.55-3.15 3.05-5.5 6.25-5.5s5.7 2.35 6.25 5.5Z";
const PANS_S = "M3.25 10.75a1.5 1.5 0 0 0 3 0ZM14.25 10.75a1.5 1.5 0 0 0 3 0Z";
const LAMP_S = "M13.25 5.25a1.75 1.75 0 0 1 3.5 0Z";
const CHAIR_S =
  "M4.25 4.6C4.05 3.95 4.5 3.25 5.2 3.25c.5 0 .9.3 1.05.75l1.65 3.9c.2.5.6.85 1.15.85h3.7c.45 0 .85.15 1.15.45l2.35 2.35c.5.5.5 1.3 0 1.8s-1.3.5-1.8 0l-1.6-1.6H7.4c-.55 0-1-.35-1.2-.85Z";

const LAB_GLYPHS = {
  tooth: {
    label: "Tooth",
    meaning: "Dentistry, the practice itself",
    l: {
      base: <path d={TOOTH_L} />,
      accent: <path d="M7.25 8.25c.15-1.1.85-1.85 1.9-2" />,
      // Where enamel meets root: closes B's crown fill, and is a fine detail line in A and C from 40px.
      edge: <path d={CEJ_L} />,
      fill: <path d={TOOTH_CROWN_L} />,
    },
    s: {
      base: <path d={TOOTH_S} />,
      accent: <path d="M5.75 7.1c.15-.9.7-1.45 1.55-1.6" />,
      edge: <path d={CEJ_S} />,
      fill: <path d={TOOTH_CROWN_S} />,
    },
  },
  chair: {
    label: "Operatory chair",
    meaning: "Equipment (replaces the armchair)",
    l: {
      // Floor plate at every size.
      base: <path d="M8.75 19.75h7" />,
      // Below 40px: the padded silhouette on its column.
      simple: (
        <>
          <path d={CHAIR_SIMPLE_L} />
          <path d="M9 8.75h2.5a1 1 0 0 1 1 1v1" />
          <path d="M12.25 14.25v5.5" />
        </>
      ),
      // 40px and up, one calm silhouette: headrest cushion on its post, the padded back-seat-leg rest,
      // the armrest as a soft handle from the back down to the seat (radius 1), a slim column and the base.
      large: (
        <>
          <path d={CHAIR_L} />
          {HEADREST}
          <path d="M6.75 6.4 6.07 4.73" />
          <path d="M9.25 9.25h2.75a1 1 0 0 1 1 1v1.5" />
          <path d="M12.25 14.25v5.5" />
        </>
      ),
      accent: <path d={LAMP_SIMPLE_L} />,
      accentLarge: (
        <>
          <path d={LAMP_L} />
          <path d="M18.25 3.25v2" />
        </>
      ),
      fill: <path d={`${CHAIR_SIMPLE_L}${LAMP_SIMPLE_L}`} />,
      fillLarge: (
        <>
          <path d={`${CHAIR_L}${LAMP_L}`} />
          {HEADREST}
        </>
      ),
    },
    s: {
      // Padded back-seat-leg rest, column and base; the lamp is a small gold dome.
      base: <path d={`${CHAIR_S}M7.75 7.25h2a.75.75 0 0 1 .75.75v.75M10.25 11.75v4.5M7.25 16.25h6`} />,
      accent: <path d={LAMP_S} />,
      fill: <path d={`${CHAIR_S}${LAMP_S}`} />,
    },
  },
  key: {
    label: "Key",
    meaning: "Lease, acquiring a practice",
    // Visibility pass: drawn level (crisp at 16–32px, the diagonal one blurred), a bigger bow, and the bit as a closed shape
    // hanging from the shank: navy line, solid gold inside on light from 24px, a glow line on navy.
    l: {
      base: (
        <>
          <circle cx="7.5" cy="11.75" r="4.5" />
          <circle cx="7.5" cy="11.75" r="1.75" />
          <path d="M12 11.75h8.75" />
        </>
      ),
      // A collar across the shank, as a fine line from 40px.
      detail: <path d="M13.25 10.25v3" />,
      accent: <path d="M14.75 11.75v4h2.5v-2h1.5v3h2v-5Z" />,
      fill: <path d="M14.75 11.75v4h2.5v-2h1.5v3h2v-5Z" />,
    },
    s: {
      base: (
        <>
          {/* Bow hole radius 1.75 so it stays open under the 2px line at 20px. */}
          <circle cx="6.25" cy="9.75" r="4" />
          <circle cx="6.25" cy="9.75" r="1.75" />
          <path d="M10.25 9.75h7" />
        </>
      ),
      accent: <path d="M12.25 9.75V13h2v-1.5h1.25v2.25h1.75v-4Z" />,
      fill: <path d="M12.25 9.75V13h2v-1.5h1.25v2.25h1.75v-4Z" />,
    },
  },
  contract: {
    label: "Contract",
    meaning: "One contract",
    l: {
      base: (
        <>
          <path d={PAGE_L} />
          <path d="M14.25 3.25v3.5c0 .55.45 1 1 1h3.5M8.25 10.75h7.5M8.25 13.75h5" />
        </>
      ),
      detail: <path d="M8.25 7.75h3" />,
      accent: <path d="M8.25 17.75c.95-1.85 1.95-1.85 2.35-.55.3 1 1.1.9 1.8-.1.6-.8 1.4-.8 3.35-.2" />,
      fill: <path d={PAGE_L} />,
    },
    s: {
      base: (
        <>
          <path d={PAGE_S} />
          <path d="M11.75 2.75v3c0 .55.45 1 1 1h3M7.25 9.25h5.5" />
        </>
      ),
      accent: <path d="M7.25 13.75c.75-1.35 1.55-1.35 1.85-.35.25.8.9.7 1.5-.1.5-.6 1.1-.6 2.15-.2" />,
      fill: <path d={PAGE_S} />,
    },
  },
  contact: {
    label: "Project lead",
    meaning: "One point of contact",
    l: {
      base: (
        <>
          <circle cx="12" cy="8" r="3.75" />
          <path d={TORSO_L} />
        </>
      ),
      // Jacket lapels: they start exactly where the collar starts (a join, not a near-miss) and run to the hem.
      detail: <path d="M10.25 14 10.9 20.25M13.75 14 13.1 20.25" />,
      accent: <path d="m10.25 14 1.75 2.25L13.75 14" />,
      fill: <path d={TORSO_L} />,
    },
    s: {
      base: (
        <>
          <circle cx="10" cy="6.75" r="3" />
          <path d={TORSO_S} />
        </>
      ),
      accent: <path d="m8.6 11.5 1.4 1.75 1.4-1.75" />,
      fill: <path d={TORSO_S} />,
    },
  },
  neutral: {
    label: "Balance",
    meaning: "Vendor-neutral",
    l: {
      // The pillar rises from the base through the beam to the gold ring, which sits on it.
      base: (
        <>
          <path d="M5.25 7.25h14M12.25 5.5v14.25M8.25 19.75h8" />
          <path d="m5.25 7.25-2 6m2-6 2 6m12-6-2 6m2-6 2 6" />
          <path d={PANS_L} />
        </>
      ),
      accent: <circle cx="12.25" cy="4.75" r=".75" />,
      fill: <path d={PANS_L} />,
    },
    s: {
      base: (
        <>
          <path d="M4.75 6.25h11M10.25 4.85v11.4M7.25 16.25h6" />
          <path d="m4.75 6.25-1.5 4.5m1.5-4.5 1.5 4.5m9.5-4.5-1.5 4.5m1.5-4.5 1.5 4.5" />
          <path d={PANS_S} />
        </>
      ),
      accent: <circle cx="10.25" cy="4.25" r=".6" />,
      fill: <path d={PANS_S} />,
    },
  },
  visit: {
    label: "Visit",
    meaning: "Book a showroom visit",
    l: {
      base: (
        <>
          <rect x="4.25" y="5.25" width="15.5" height="14.5" rx="2.5" />
          <path d="M8.25 3.25v3M15.75 3.25v3M4.25 9.25h15.5" />
        </>
      ),
      // The other days, as quiet dots. Rings, check and dots are all mirrored about x = 12, like the box.
      detail: <path d="M7.25 12.75h.01M7.25 16.25h.01M16.75 12.75h.01M16.75 16.25h.01" />,
      accent: <path d="m9 14.25 2 2 4-4" />,
      fill: <path d="M4.25 9.25v-1.5a2.5 2.5 0 0 1 2.5-2.5h10.5a2.5 2.5 0 0 1 2.5 2.5v1.5Z" />,
    },
    s: {
      base: (
        <>
          <rect x="3.25" y="4.25" width="13.5" height="12.5" rx="2" />
          <path d="M6.75 2.75v2.5M13.25 2.75v2.5M3.25 7.75h13.5" />
        </>
      ),
      accent: <path d="m7.25 11.75 1.75 1.75 3.75-3.75" />,
      fill: <path d="M3.25 7.75v-1.5a2 2 0 0 1 2-2h9.5a2 2 0 0 1 2 2v1.5Z" />,
    },
  },
  aftercare: {
    label: "After-care",
    meaning: "Warranty and service",
    l: {
      base: <path d={SHIELD_L} />,
      // An inner keyline, like an engraved border, 1.75+ units inside the outline.
      detail: <path d="M12 5.6c-1.6.95-3.3 1.55-5 1.75v3.9c0 3.35 2.1 5.85 5 7.5 2.9-1.65 5-4.15 5-7.5v-3.9c-1.7-.2-3.4-.8-5-1.75Z" />,
      accent: <path d="m9 12 2.25 2.25 4-4" />,
      fill: <path d={SHIELD_L} />,
    },
    s: {
      base: <path d={SHIELD_S} />,
      accent: <path d="m7.5 10 1.75 1.75 3.25-3.25" />,
      fill: <path d={SHIELD_S} />,
    },
  },
} satisfies Record<string, GlyphDef>;

/* ---------- Homepage rollout glyphs (2026-12-18) ---------- */

// Receipt: a page with a zig-zag tear, mirrored about x = 12 / 10.
const RECEIPT_L = "M5.25 4.75c0-.83.67-1.5 1.5-1.5h10.5c.83 0 1.5.67 1.5 1.5v16l-2.25-1.5-2.25 1.5-2.25-1.5-2.25 1.5-2.25-1.5-2.25 1.5Z";
const RECEIPT_S = "M4.75 4.25c0-.83.67-1.5 1.5-1.5h7.5c.83 0 1.5.67 1.5 1.5v13l-1.75-1.25-1.75 1.25-1.75-1.25-1.75 1.25-1.75-1.25-1.75 1.25Z";
// Clipboard: the board's top edges end exactly on the clip's sides (a join, not a near-miss).
const BOARD_L = "M8.75 4.75h-2c-.83 0-1.5.67-1.5 1.5v13c0 .83.67 1.5 1.5 1.5h10.5c.83 0 1.5-.67 1.5-1.5v-13c0-.83-.67-1.5-1.5-1.5h-2";
const CLIP_L = <rect x="8.75" y="3.25" width="6.5" height="3" rx="1" />;
// B's fill follows the board and steps under the clip, so every fill edge is stroked.
const BOARD_FILL_L = "M6.75 4.75h2v1.5h6.5v-1.5h2c.83 0 1.5.67 1.5 1.5v13c0 .83-.67 1.5-1.5 1.5H6.75c-.83 0-1.5-.67-1.5-1.5v-13c0-.83.67-1.5 1.5-1.5Z";
const BOARD_S = "M6.75 3.75h-1c-.83 0-1.5.67-1.5 1.5v10.5c0 .83.67 1.5 1.5 1.5h8.5c.83 0 1.5-.67 1.5-1.5V5.25c0-.83-.67-1.5-1.5-1.5h-1";
const CLIP_S = <rect x="6.75" y="2.25" width="6.5" height="3" rx=".75" />;
const BOARD_FILL_S = "M5.75 3.75h1v1.5h6.5v-1.5h1c.83 0 1.5.67 1.5 1.5v10.5c0 .83-.67 1.5-1.5 1.5h-8.5c-.83 0-1.5-.67-1.5-1.5V5.25c0-.83.67-1.5 1.5-1.5Z";
// Door: frame, floor, and the leaf swung open on its left hinge.
const DOOR_LEAF_L = "M6.25 5.25 11.25 6.75V19.25L6.25 20.75Z";
const DOOR_LEAF_S = "M5.25 4.25 9.25 5.5v10l-4 1.25Z";
// Video call: a screen (mirrored about x = 12.25 so its stand is pixel-snapped) with the technician on it.
const SCREEN_L = <rect x="3.75" y="4.25" width="17" height="13" rx="2" />;
const SCREEN_FILL_L = "M5.75 4.25h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z";
const SCREEN_S = <rect x="2.75" y="3.25" width="15" height="11" rx="1.75" />;
const SCREEN_FILL_S = "M4.5 3.25h11.5a1.75 1.75 0 0 1 1.75 1.75v7.5a1.75 1.75 0 0 1-1.75 1.75H4.5a1.75 1.75 0 0 1-1.75-1.75V5a1.75 1.75 0 0 1 1.75-1.75Z";
// Practice building with its door.
const BUILDING_L = "M5.25 20.75V6.25c0-.83.67-1.5 1.5-1.5h10.5c.83 0 1.5.67 1.5 1.5v14.5";
const BUILDING_S = "M4.25 16.75V5.25c0-.83.67-1.5 1.5-1.5h8.5c.83 0 1.5.67 1.5 1.5v11.5";
// Floor plan: outer walls, inner walls with a doorway, and the door's swing.
const PLAN_L = <rect x="3.75" y="3.75" width="16.5" height="16.5" rx="2" />;
const PLAN_FILL_L = "M5.75 3.75h12.5a2 2 0 0 1 2 2v12.5a2 2 0 0 1-2 2H5.75a2 2 0 0 1-2-2V5.75a2 2 0 0 1 2-2Z";
const PLAN_S = <rect x="3.25" y="3.25" width="13.5" height="13.5" rx="1.75" />;
const PLAN_FILL_S = "M5 3.25h10a1.75 1.75 0 0 1 1.75 1.75v10A1.75 1.75 0 0 1 15 16.75H5A1.75 1.75 0 0 1 3.25 15V5A1.75 1.75 0 0 1 5 3.25Z";
// Banknote.
const NOTE_L = <rect x="2.75" y="6.25" width="18.5" height="11.5" rx="2" />;
const NOTE_FILL_L = "M4.75 6.25h14.5a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H4.75a2 2 0 0 1-2-2v-7.5a2 2 0 0 1 2-2Z";
const NOTE_S = <rect x="2.25" y="5.25" width="15.5" height="9.5" rx="1.75" />;
const NOTE_FILL_S = "M4 5.25h12a1.75 1.75 0 0 1 1.75 1.75v6A1.75 1.75 0 0 1 16 14.75H4A1.75 1.75 0 0 1 2.25 13V7A1.75 1.75 0 0 1 4 5.25Z";
// Monitor.
const MONITOR_L = <rect x="2.75" y="3.75" width="18.5" height="12.5" rx="2" />;
const MONITOR_FILL_L = "M4.75 3.75h14.5a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H4.75a2 2 0 0 1-2-2v-8.5a2 2 0 0 1 2-2Z";
const MONITOR_S = <rect x="2.25" y="3.25" width="15.5" height="10" rx="1.75" />;
const MONITOR_FILL_S = "M4 3.25h12a1.75 1.75 0 0 1 1.75 1.75v6.5A1.75 1.75 0 0 1 16 13.25H4a1.75 1.75 0 0 1-1.75-1.75V5A1.75 1.75 0 0 1 4 3.25Z";
// Megaphone: mouth box and cone as one closed outline, mirrored about y = 12 / 10.
const HORN_L = "M3.25 10.25c0-.83.67-1.5 1.5-1.5h3.5l7.4-3.95c.66-.35 1.1-.1 1.1.65v13.1c0 .75-.44 1-1.1.65l-7.4-3.95h-3.5c-.83 0-1.5-.67-1.5-1.5Z";
const HORN_S = "M2.75 8.5c0-.69.56-1.25 1.25-1.25h2.75l6-3.2c.55-.3.95-.1.95.5v10.9c0 .6-.4.8-.95.5l-6-3.2H4c-.69 0-1.25-.56-1.25-1.25Z";
// Wrench: drawn level, then turned 45°. The open jaw is the gold part; base + jaw close into B's fill.
const WRENCH_L = "M20.71 10.5A4 4 0 0 0 13.2 10.75H4.5a1.25 1.25 0 0 0 0 2.5h8.7A4 4 0 0 0 20.71 13.5";
const JAW_L = "M20.71 13.5H16.25V10.5h4.46";
const WRENCH_S = "M16.75 8.75A3.25 3.25 0 0 0 10.66 9H4.25a1 1 0 0 0 0 2h6.41A3.25 3.25 0 0 0 16.75 11.25";
const JAW_S = "M16.75 11.25H13V8.75h3.75";
// Showroom: a scalloped awning over the shopfront, mirrored about x = 12 / 10.
const AWNING_L = "M5.25 4.25h13.5l1.5 4.5v.25a2.75 2.75 0 0 1-5.5 0 2.75 2.75 0 0 1-5.5 0 2.75 2.75 0 0 1-5.5 0v-.25Z";
const AWNING_S = "M4.5 3.25h11l1.25 3.75v.25a2.25 2.25 0 0 1-4.5 0 2.25 2.25 0 0 1-4.5 0 2.25 2.25 0 0 1-4.5 0V7Z";
// Phone handset, the classic receiver: a long, shallow grip with an ear pad and a mouth pad at its ends (both fully rounded),
// drawn level and mirrored, then turned -135° so the grip bows toward the bottom-left and the pads face the top-right.
// (A semicircular grip read as a "C" or a ring at 16-20px; this one doesn't.)
const HANDSET_L = "M2.75 12.5C2.75 6.25 21.25 6.25 21.25 12.5V15A1.5 1.5 0 0 1 19.75 16.5H18.25A1.5 1.5 0 0 1 16.75 15V12.5C16.75 10 7.25 10 7.25 12.5V15A1.5 1.5 0 0 1 5.75 16.5H4.25A1.5 1.5 0 0 1 2.75 15Z";
// The large receiver scaled 0.8 about the centre, its grip kept a little thicker so it doesn't fill in at 16px.
const HANDSET_S = "M2.6 10.4C2.6 5.4 17.4 5.4 17.4 10.4V12.4A1.2 1.2 0 0 1 16.2 13.6H15A1.2 1.2 0 0 1 13.8 12.4V10.4C13.8 8.6 6.2 8.6 6.2 10.4V12.4A1.2 1.2 0 0 1 5 13.6H3.8A1.2 1.2 0 0 1 2.6 12.4Z";
// Truck: box and cab as one outline; the bottom edge stops at the wheels, and B's fill arcs over them.
const TRUCK_L = "M5.5 17.25H4.25c-.83 0-1.5-.67-1.5-1.5v-9.5c0-.83.67-1.5 1.5-1.5h9c.83 0 1.5.67 1.5 1.5v2.5h3.15c.47 0 .9.22 1.2.6l1.95 2.6c.2.26.3.57.3.9v3.4c0 .83-.67 1.5-1.5 1.5H19";
const TRUCK_FILL_L = `${TRUCK_L}A1.75 1.75 0 0 0 15.5 17.25H9A1.75 1.75 0 0 0 5.5 17.25Z`;
const TRUCK_S = "M4.5 14.25H4c-.69 0-1.25-.56-1.25-1.25V5c0-.69.56-1.25 1.25-1.25h7c.69 0 1.25.56 1.25 1.25v2.25h2.85c.4 0 .77.19 1 .5l1.65 2.2c.16.22.25.48.25.75v2.3c0 .69-.56 1.25-1.25 1.25h-1";
const TRUCK_FILL_S = `${TRUCK_S}A1.5 1.5 0 0 0 12.75 14.25H7.5A1.5 1.5 0 0 0 4.5 14.25Z`;
// Map pin, mirrored about x = 12 / 10.
const PIN_L = "M12 21.25s-6.75-5.6-6.75-11.25a6.75 6.75 0 0 1 13.5 0c0 5.65-6.75 11.25-6.75 11.25Z";
const PIN_S = "M10 17.75s-5.5-4.6-5.5-9.25a5.5 5.5 0 0 1 11 0c0 4.65-5.5 9.25-5.5 9.25Z";
// Parcel (loaner handpieces are shipped): box, lid line and the gold tape.
const PARCEL_L = <rect x="3.75" y="4.75" width="16.5" height="14.5" rx="2" />;
const PARCEL_FILL_L = "M5.75 4.75h12.5a2 2 0 0 1 2 2v10.5a2 2 0 0 1-2 2H5.75a2 2 0 0 1-2-2V6.75a2 2 0 0 1 2-2Z";
const PARCEL_S = <rect x="3.25" y="3.75" width="13.5" height="12.5" rx="1.75" />;
const PARCEL_FILL_S = "M5 3.75h10a1.75 1.75 0 0 1 1.75 1.75v9A1.75 1.75 0 0 1 15 16.25H5a1.75 1.75 0 0 1-1.75-1.75v-9A1.75 1.75 0 0 1 5 3.75Z";
// Spirit level (installed and calibrated): the bar, with the gold vial at its centre.
const LEVEL_L = <rect x="2.75" y="7.25" width="18.5" height="9.5" rx="2.5" />;
const LEVEL_FILL_L = "M5.25 7.25h13.5a2.5 2.5 0 0 1 2.5 2.5v4.5a2.5 2.5 0 0 1-2.5 2.5H5.25a2.5 2.5 0 0 1-2.5-2.5v-4.5a2.5 2.5 0 0 1 2.5-2.5Z";
const LEVEL_S = <rect x="2.25" y="5.75" width="15.5" height="8.5" rx="2" />;
const LEVEL_FILL_S = "M4.25 5.75h11.5a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2H4.25a2 2 0 0 1-2-2v-4.5a2 2 0 0 1 2-2Z";
// Expanding: a room with a gold plus, mirrored about x = y = 12.25 / 10.25 so every line is pixel-snapped.
const ROOM_L = <rect x="4.75" y="4.75" width="15" height="15" rx="3" />;
const ROOM_FILL_L = "M7.75 4.75h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3Z";
const ROOM_S = <rect x="3.75" y="3.75" width="13" height="13" rx="2.5" />;
const ROOM_FILL_S = "M6.25 3.75h8a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5h-8a2.5 2.5 0 0 1-2.5-2.5v-8a2.5 2.5 0 0 1 2.5-2.5Z";
// Certified pre-owned: two turning arrows round a seal with a gold tick.
const TURN_L = "M5.24 10.19A7 7 0 0 1 18.76 10.19M20.26 7.59 18.76 10.19 16.16 8.69M18.76 13.81A7 7 0 0 1 5.24 13.81M3.74 16.41 5.24 13.81 7.84 15.31";
const TURN_S = "M4.45 8.51A5.75 5.75 0 0 1 15.55 8.51M16.68 6.56 15.55 8.51 13.6 7.39M15.55 11.49A5.75 5.75 0 0 1 4.45 11.49M3.32 13.44 4.45 11.49 6.4 12.61";

// Practice with an added wing (expanding): the main block, a lower wing with the gold plus, one ground line.
const WING_FILL_L = "M3.25 20.75V5.75c0-.83.67-1.5 1.5-1.5h7c.83 0 1.5.67 1.5 1.5v5h6.5c.83 0 1.5.67 1.5 1.5v8.5Z";
const WING_FILL_S = "M2.75 16.75V4.75c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5v4h5.5c.83 0 1.5.67 1.5 1.5v6.5Z";
// Headset, redrawn: band mirrored about x = 12 / 10, cups on .25 / .75, gold boom and mic.
// Intraoral scanner wand: drawn level, turned -45°; the gold rays are the scan.
// Handle, a narrow neck, then the scanning head (wider than the neck); mirrored about y = 12 before the turn.
const WAND_L = "M5.25 10H11.25L12.75 11H15.25V10.5H19.75A1 1 0 0 1 20.75 11.5V12.5A1 1 0 0 1 19.75 13.5H15.25V13H12.75L11.25 14H5.25A2 2 0 0 1 5.25 10Z";
// The large wand scaled 0.8 about the centre.
const WAND_S = "M4.6 8.4H9.4L10.6 9.2H12.6V8.8H16.2A.8.8 0 0 1 17 9.6V10.4A.8.8 0 0 1 16.2 11.2H12.6V10.8H10.6L9.4 11.6H4.6A1.6 1.6 0 0 1 4.6 8.4Z";
// Digital demo: a monitor showing a tooth (digital design), replacing the scanner wand, which read as a toothbrush.
// Screen and stand mirrored about x = 12 / 10; the tooth is the detail (gold on navy; a small solid gold shape on light from 24px).
const SCREEN_TOOTH_L = "M8.838 7.758c0 -1.035 0.747 -1.725 1.61 -1.725 0.632 0 1.035 0.402 1.552 0.402s0.92 -0.402 1.552 -0.402c0.862 0 1.61 0.69 1.61 1.725 0 1.035 -0.402 1.725 -0.69 2.587 -0.23 0.69 -0.345 1.84 -0.575 2.76 -0.115 0.517 -0.345 0.862 -0.69 0.862 -0.517 0 -0.632 -0.69 -0.805 -1.438 -0.115 -0.517 -0.23 -0.977 -0.402 -0.977s-0.287 0.46 -0.402 0.977c-0.172 0.747 -0.287 1.438 -0.805 1.438 -0.345 0 -0.575 -0.345 -0.69 -0.862 -0.23 -0.92 -0.345 -2.07 -0.575 -2.76 -0.287 -0.862 -0.69 -1.552 -0.69 -2.587Z";
const SCREEN_TOOTH_S = "M7.8 6.69c0 -0.72 0.52 -1.2 1.12 -1.2 0.44 0 0.72 0.28 1.08 0.28s0.64 -0.28 1.08 -0.28c0.6 0 1.12 0.48 1.12 1.2 0 0.72 -0.28 1.2 -0.48 1.8 -0.16 0.48 -0.24 1.28 -0.4 1.92 -0.08 0.36 -0.24 0.6 -0.48 0.6 -0.36 0 -0.44 -0.48 -0.56 -1 -0.08 -0.36 -0.16 -0.68 -0.28 -0.68s-0.2 0.32 -0.28 0.68c-0.12 0.52 -0.2 1 -0.56 1 -0.24 0 -0.4 -0.24 -0.48 -0.6 -0.16 -0.64 -0.24 -1.44 -0.4 -1.92 -0.2 -0.6 -0.48 -1.08 -0.48 -1.8Z";
// Bell (service request received): dome and lip as one outline, gold clapper.
const BELL_L = "M6.25 15.5V10a5.75 5.75 0 0 1 11.5 0v5.5l1.75 1.75H4.5Z";
const BELL_S = "M5.25 12.75V8.5a4.75 4.75 0 0 1 9.5 0v4.25l1.5 1.5H3.75Z";

const ROLLOUT_GLYPHS = {
  wing: {
    label: "Added wing",
    meaning: "Expanding: more operatories or a second site (replaces the plus-in-square)",
    l: {
      base: (
        <>
          <path d="M3.25 20.75V5.75c0-.83.67-1.5 1.5-1.5h7c.83 0 1.5.67 1.5 1.5v15M13.25 10.75h6.5c.83 0 1.5.67 1.5 1.5v8.5M2.25 20.75h19.5" />
          <rect x="5.75" y="7.75" width="2" height="2" rx=".5" />
          <rect x="8.75" y="7.75" width="2" height="2" rx=".5" />
          <path d="M6.75 20.75v-3c0-.55.45-1 1-1h1c.55 0 1 .45 1 1v3" />
        </>
      ),
      accent: <path d="M17.25 13.75v4M15.25 15.75h4" />,
      fill: <path d={WING_FILL_L} />,
    },
    s: {
      base: (
        <>
          <path d="M2.75 16.75V4.75c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5v12M10.75 8.75h5.5c.83 0 1.5.67 1.5 1.5v6.5M1.75 16.75h16.5" />
          <path d="M5.75 16.75v-2.25c0-.41.34-.75.75-.75h.5c.41 0 .75.34.75.75v2.25" />
        </>
      ),
      accent: <path d="M14.25 11v3.5M12.5 12.75h3.5" />,
      fill: <path d={WING_FILL_S} />,
    },
  },
  headset: {
    label: "Headset",
    meaning: "Equipment needs attention, help on call",
    l: {
      base: (
        <>
          <path d="M4.75 12.25v-1a7.25 7.25 0 0 1 14.5 0v1" />
          <rect x="3.25" y="12.25" width="3" height="6" rx="1.5" />
          <rect x="17.75" y="12.25" width="3" height="6" rx="1.5" />
        </>
      ),
      accent: (
        <>
          <path d="M19.25 18.25v.5c0 1.1-.9 2-2 2h-3" />
          <rect x="10.75" y="19.75" width="3.5" height="2" rx="1" />
        </>
      ),
      fill: (
        <>
          <rect x="3.25" y="12.25" width="3" height="6" rx="1.5" />
          <rect x="17.75" y="12.25" width="3" height="6" rx="1.5" />
        </>
      ),
    },
    s: {
      base: (
        <>
          <path d="M3.75 10.25v-.75a6.25 6.25 0 0 1 12.5 0v.75" />
          <rect x="2.25" y="10.25" width="3" height="5" rx="1.5" />
          <rect x="14.75" y="10.25" width="3" height="5" rx="1.5" />
        </>
      ),
      accent: (
        <>
          <path d="M16.25 15.25v.25c0 .97-.78 1.75-1.75 1.75h-2.25" />
          <rect x="9.25" y="16.25" width="3" height="2" rx="1" />
        </>
      ),
      fill: (
        <>
          <rect x="2.25" y="10.25" width="3" height="5" rx="1.5" />
          <rect x="14.75" y="10.25" width="3" height="5" rx="1.5" />
        </>
      ),
    },
  },
  scanner: {
    label: "Intraoral scanner",
    meaning: "Digital demo: scanner and mill",
    l: {
      base: <path d={WAND_L} transform="rotate(-45 12 12)" />,
      accent: <path d="M16.5 15.25l-.5 1.5M18 15.5V17M19.5 15.25l.5 1.5" transform="rotate(-45 12 12)" />,
      fill: <path d={WAND_L} transform="rotate(-45 12 12)" />,
    },
    s: {
      base: <path d={WAND_S} transform="rotate(-45 10 10)" />,
      accent: <path d="M13.6 12.6l-.4 1.2M14.8 12.8V14M16 12.6l.4 1.2" transform="rotate(-45 10 10)" />,
      fill: <path d={WAND_S} transform="rotate(-45 10 10)" />,
    },
  },
  // Digital demo (2026-12-18, visibility pass 2): one clean glyph, a monitor with a play mark. Replaces the monitor with a
  // tooth, which looked cluttered. Screen and stand mirrored about x = 12 / 10; the play triangle sits at the screen's optical
  // centre (its centroid, not its box, on x = 12 / 10).
  screenplay: {
    label: "Monitor with play",
    meaning: "Digital demo",
    l: {
      base: (
        <>
          <rect x="2.75" y="3.25" width="18.5" height="13.5" rx="2" />
          <path d="M9.75 16.75 9.25 20.25M14.25 16.75l.5 3.5M7.75 20.25h8.5" />
        </>
      ),
      accent: <path d="M10.25 7.25v5.5l4.5-2.75Z" />,
      accentSolidOnDark: true,
      fill: <path d="M4.75 3.25h14.5a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2H4.75a2 2 0 0 1-2-2v-9.5a2 2 0 0 1 2-2Z" />,
    },
    s: {
      base: (
        <>
          <rect x="2.25" y="2.75" width="15.5" height="11" rx="1.75" />
          <path d="m8.25 13.75-.5 2.5M11.75 13.75l.5 2.5M6.25 16.25h7.5" />
        </>
      ),
      accent: <path d="M8.75 6v4.5l3.75-2.25Z" />,
      accentSolidOnDark: true,
      fill: <path d="M4 2.75h12a1.75 1.75 0 0 1 1.75 1.75v7.5A1.75 1.75 0 0 1 16 13.75H4a1.75 1.75 0 0 1-1.75-1.75V4.5A1.75 1.75 0 0 1 4 2.75Z" />,
    },
  },
  screentooth: {
    label: "Monitor with tooth",
    meaning: "Digital demo: scanner, design software and mill",
    l: {
      base: (
        <>
          <rect x="2.75" y="3.25" width="18.5" height="13.5" rx="2" />
          <path d="M9.75 16.75 9.25 20.25M14.25 16.75l.5 3.5M7.75 20.25h8.5" />
        </>
      ),
      accent: <path d={SCREEN_TOOTH_L} />,
      fill: <path d="M4.75 3.25h14.5a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2H4.75a2 2 0 0 1-2-2v-9.5a2 2 0 0 1 2-2Z" />,
    },
    s: {
      base: (
        <>
          <rect x="2.25" y="2.75" width="15.5" height="11" rx="1.75" />
          <path d="m8.25 13.75-.5 2.5M11.75 13.75l.5 2.5M6.25 16.25h7.5" />
        </>
      ),
      accent: <path d={SCREEN_TOOTH_S} />,
      fill: <path d="M4 2.75h12a1.75 1.75 0 0 1 1.75 1.75v7.5A1.75 1.75 0 0 1 16 13.75H4a1.75 1.75 0 0 1-1.75-1.75V4.5A1.75 1.75 0 0 1 4 2.75Z" />,
    },
  },
  bell: {
    label: "Bell",
    meaning: "Request received, notifications",
    l: {
      base: (
        <>
          <path d={BELL_L} />
          <path d="M12 4.25V2.75" />
        </>
      ),
      accent: <path d="M10.25 19.75a1.75 1.75 0 0 0 3.5 0" />,
      fill: <path d={BELL_L} />,
    },
    s: {
      base: (
        <>
          <path d={BELL_S} />
          <path d="M10 3.75V2.5" />
        </>
      ),
      accent: <path d="M8.5 16.25a1.5 1.5 0 0 0 3 0" />,
      fill: <path d={BELL_S} />,
    },
  },
  receipt: {
    label: "Receipt",
    meaning: "Fees up front",
    l: {
      base: (
        <>
          <path d={RECEIPT_L} />
          <path d="M8.25 8.25h7.5M8.25 11.75h7.5" />
        </>
      ),
      accent: <path d="M8.25 15.25h4.5" />,
      fill: <path d={RECEIPT_L} />,
    },
    s: {
      base: (
        <>
          <path d={RECEIPT_S} />
          <path d="M7.25 6.75h5.5M7.25 9.75h5.5" />
        </>
      ),
      accent: <path d="M7.25 12.75h3.5" />,
      fill: <path d={RECEIPT_S} />,
    },
  },
  permits: {
    label: "Permits",
    meaning: "Permits and inspections handled",
    l: {
      base: (
        <>
          <path d={BOARD_L} />
          {CLIP_L}
        </>
      ),
      accent: <path d="m9 13.75 2 2 4-4" />,
      fill: <path d={BOARD_FILL_L} />,
    },
    s: {
      base: (
        <>
          <path d={BOARD_S} />
          {CLIP_S}
        </>
      ),
      accent: <path d="m7.25 10.75 1.75 1.75 3.75-3.75" />,
      fill: <path d={BOARD_FILL_S} />,
    },
  },
  plan: {
    label: "Practice plan",
    meaning: "My Practice Plan",
    l: {
      base: (
        <>
          <path d={BOARD_L} />
          <path d="M8.75 10.25h6.5M8.75 13.75h6.5M8.75 17.25h4" />
        </>
      ),
      accent: CLIP_L,
      fill: <path d={BOARD_FILL_L} />,
    },
    s: {
      base: (
        <>
          <path d={BOARD_S} />
          <path d="M7.25 8.75h5.5M7.25 11.75h5.5M7.25 14.75h3" />
        </>
      ),
      accent: CLIP_S,
      fill: <path d={BOARD_FILL_S} />,
    },
  },
  level: {
    label: "Spirit level",
    meaning: "Installed and calibrated (replaces the gauge)",
    l: {
      // The bar and, inside the gold vial, the navy bubble: the dot is what makes it read as a level, not a pill.
      base: (
        <>
          {LEVEL_L}
          <path d="M12 12h.01" />
        </>
      ),
      detail: <path d="M5.75 12h.01M18.25 12h.01" />,
      accent: <rect x="8.25" y="9.75" width="7.5" height="4.5" rx="2.25" />,
      fill: <path d={LEVEL_FILL_L} />,
    },
    s: {
      base: (
        <>
          {LEVEL_S}
          <path d="M10 10h.01" />
        </>
      ),
      accent: <rect x="7.25" y="8.25" width="5.5" height="3.5" rx="1.75" />,
      fill: <path d={LEVEL_FILL_S} />,
    },
  },
  door: {
    label: "Open door",
    meaning: "Opening a practice",
    l: {
      base: (
        <>
          <path d="M6.25 20.75V5.25c0-.83.67-1.5 1.5-1.5h8.5c.83 0 1.5.67 1.5 1.5v15.5M4.25 20.75h15.5" />
          <path d={DOOR_LEAF_L} />
        </>
      ),
      accent: <path d="M9.75 12.25v1.5" />,
      // The whole doorway, closed by the frame and the floor line.
      fill: <path d="M6.25 20.75V5.25c0-.83.67-1.5 1.5-1.5h8.5c.83 0 1.5.67 1.5 1.5v15.5Z" />,
    },
    s: {
      base: (
        <>
          <path d="M5.25 16.75V4.25c0-.83.67-1.5 1.5-1.5h6.5c.83 0 1.5.67 1.5 1.5v12.5M3.25 16.75h13.5" />
          <path d={DOOR_LEAF_S} />
        </>
      ),
      accent: <path d="M7.75 9.75v1.5" />,
      fill: <path d="M5.25 16.75V4.25c0-.83.67-1.5 1.5-1.5h6.5c.83 0 1.5.67 1.5 1.5v12.5Z" />,
    },
  },
  expand: {
    label: "Add a room",
    meaning: "Expanding a practice",
    l: {
      base: ROOM_L,
      accent: <path d="M12.25 8.75v7M8.75 12.25h7" />,
      fill: <path d={ROOM_FILL_L} />,
    },
    s: {
      base: ROOM_S,
      accent: <path d="M10.25 7.25v6M7.25 10.25h6" />,
      fill: <path d={ROOM_FILL_S} />,
    },
  },
  video: {
    label: "Video call",
    meaning: "Video triage, service on call (replaces the headset)",
    l: {
      base: (
        <>
          {SCREEN_L}
          <path d="M12.25 17.25v3M9.25 20.25h6" />
        </>
      ),
      accent: (
        <>
          <circle cx="12.25" cy="9.5" r="2.25" />
          <path d="M8.25 17.25c.45-2.3 2-3.5 4-3.5s3.55 1.2 4 3.5" />
        </>
      ),
      fill: <path d={SCREEN_FILL_L} />,
    },
    s: {
      base: (
        <>
          {SCREEN_S}
          <path d="M10.25 14.25v2.5M7.75 16.75h5" />
        </>
      ),
      accent: (
        <>
          <circle cx="10.25" cy="7.5" r="1.75" />
          <path d="M7 14.25c.4-1.9 1.6-2.9 3.25-2.9s2.85 1 3.25 2.9" />
        </>
      ),
      fill: <path d={SCREEN_FILL_S} />,
    },
  },
  building: {
    label: "Practice building",
    meaning: "Lease, the practice space",
    l: {
      base: (
        <>
          <path d={`${BUILDING_L}M3.25 20.75h17.5`} />
          {/* Windows: small rounded squares (lines read as a face at large sizes). */}
          <rect x="8.25" y="7.75" width="2" height="2" rx=".5" />
          <rect x="13.75" y="7.75" width="2" height="2" rx=".5" />
          <rect x="8.25" y="11.25" width="2" height="2" rx=".5" />
          <rect x="13.75" y="11.25" width="2" height="2" rx=".5" />
        </>
      ),
      accent: <path d="M10.25 20.75v-3.5c0-.55.45-1 1-1h1.5c.55 0 1 .45 1 1v3.5" />,
      fill: <path d={`${BUILDING_L}Z`} />,
    },
    s: {
      base: (
        <>
          <path d={`${BUILDING_S}M2.75 16.75h14.5`} />
          <path d="M7.25 7.25h1.5M11.25 7.25h1.5M7.25 10.25h1.5M11.25 10.25h1.5" />
        </>
      ),
      accent: <path d="M8.25 16.75v-2.75c0-.41.34-.75.75-.75h2c.41 0 .75.34.75.75v2.75" />,
      fill: <path d={`${BUILDING_S}Z`} />,
    },
  },
  floorplan: {
    label: "Floor plan",
    meaning: "Interior design",
    l: {
      base: (
        <>
          {PLAN_L}
          <path d="M3.75 12.25h5M12.25 12.25h8M12.25 12.25v8" />
        </>
      ),
      // The door and its swing.
      accent: <path d="M12.25 12.25V8.75A3.5 3.5 0 0 0 8.75 12.25" />,
      fill: <path d={PLAN_FILL_L} />,
    },
    s: {
      base: (
        <>
          {PLAN_S}
          <path d="M3.25 10.25h4M10.25 10.25h6.5M10.25 10.25v6.5" />
        </>
      ),
      accent: <path d="M10.25 10.25v-3a3 3 0 0 0-3 3" />,
      fill: <path d={PLAN_FILL_S} />,
    },
  },
  banknote: {
    label: "Banknote",
    meaning: "Financing",
    l: {
      base: NOTE_L,
      detail: <path d="M6.25 12h.01M17.75 12h.01" />,
      accent: <circle cx="12" cy="12" r="2.75" />,
      fill: <path d={NOTE_FILL_L} />,
    },
    s: {
      base: NOTE_S,
      accent: <circle cx="10" cy="10" r="2.25" />,
      fill: <path d={NOTE_FILL_S} />,
    },
  },
  monitor: {
    label: "Monitor",
    meaning: "Software, digital demo",
    l: {
      base: (
        <>
          {MONITOR_L}
          <path d="M9.75 16.25 9.25 20.25M14.25 16.25l.5 4M7.75 20.25h8.5" />
        </>
      ),
      accent: <path d="m6.25 12.25 3-3 2.5 2.5 4-4 2 2" />,
      fill: <path d={MONITOR_FILL_L} />,
    },
    s: {
      base: (
        <>
          {MONITOR_S}
          <path d="m8.25 13.25-.5 3M11.75 13.25l.5 3M6.25 16.25h7.5" />
        </>
      ),
      accent: <path d="m5.25 10.25 2.5-2.5 2 2 3.25-3.25 1.75 1.75" />,
      fill: <path d={MONITOR_FILL_S} />,
    },
  },
  megaphone: {
    label: "Megaphone",
    meaning: "Marketing",
    l: {
      base: (
        <>
          <path d={HORN_L} />
          <path d="M5.75 15.25l.85 3.6c.12.5.55.9 1.1.9h.15c.65 0 1.1-.6.95-1.2l-.8-3.3" />
        </>
      ),
      accent: <path d="M18.75 8.75c1.05.85 1.75 2 1.75 3.25s-.7 2.4-1.75 3.25" />,
      fill: <path d={HORN_L} />,
    },
    s: {
      base: (
        <>
          <path d={HORN_S} />
          <path d="M4.75 12.75l.7 2.9c.1.4.45.6.85.6h.1c.5 0 .85-.45.75-.95l-.65-2.55" />
        </>
      ),
      accent: <path d="M15.5 7.75c.85.6 1.35 1.4 1.35 2.25s-.5 1.65-1.35 2.25" />,
      fill: <path d={HORN_S} />,
    },
  },
  wrench: {
    label: "Wrench",
    meaning: "After-care, on-site repair",
    l: {
      base: <path d={WRENCH_L} transform="rotate(-45 12 12)" />,
      accent: <path d={JAW_L} transform="rotate(-45 12 12)" />,
      fill: <path d={`${WRENCH_L}H16.25V10.5Z`} transform="rotate(-45 12 12)" />,
    },
    s: {
      base: <path d={WRENCH_S} transform="rotate(-45 10 10)" />,
      accent: <path d={JAW_S} transform="rotate(-45 10 10)" />,
      fill: <path d={`${WRENCH_S}H13V8.75Z`} transform="rotate(-45 10 10)" />,
    },
  },
  store: {
    label: "Showroom",
    meaning: "Showroom visit",
    l: {
      base: (
        <>
          <path d="M5.25 11.45v7.8c0 .83.67 1.5 1.5 1.5h10.5c.83 0 1.5-.67 1.5-1.5v-7.8" />
          <path d="M10.25 20.75v-4c0-.55.45-1 1-1h1.5c.55 0 1 .45 1 1v4" />
        </>
      ),
      accent: <path d={AWNING_L} />,
      fill: <path d={AWNING_L} />,
    },
    s: {
      base: (
        <>
          <path d="M4.25 9.12v6.13c0 .83.67 1.5 1.5 1.5h8.5c.83 0 1.5-.67 1.5-1.5V9.12" />
          <path d="M8.25 16.75v-3c0-.41.34-.75.75-.75h2c.41 0 .75.34.75.75v3" />
        </>
      ),
      accent: <path d={AWNING_S} />,
      fill: <path d={AWNING_S} />,
    },
  },
  phone: {
    label: "Phone",
    meaning: "Call us, planning call",
    l: {
      base: <path d={HANDSET_L} transform="rotate(-135 12 12)" />,
      accent: <path d="M15.9 3.9a4.8 4.8 0 0 1 4.8 4.8M15.9 7.2a1.5 1.5 0 0 1 1.5 1.5" />,
      fill: <path d={HANDSET_L} transform="rotate(-135 12 12)" />,
    },
    s: {
      base: <path d={HANDSET_S} transform="rotate(-135 10 10)" />,
      accent: <path d="M13.25 3.25a4 4 0 0 1 4 4M13.25 6a1.25 1.25 0 0 1 1.25 1.25" />,
      fill: <path d={HANDSET_S} transform="rotate(-135 10 10)" />,
    },
  },
  truck: {
    label: "Truck",
    meaning: "Delivery and installation",
    l: {
      base: (
        <>
          <path d={TRUCK_L} />
          <path d="M15.5 17.25H9M14.75 8.75v8.5" />
        </>
      ),
      accent: (
        <>
          <circle cx="7.25" cy="17.25" r="1.75" />
          <circle cx="17.25" cy="17.25" r="1.75" />
        </>
      ),
      fill: <path d={TRUCK_FILL_L} />,
    },
    s: {
      base: (
        <>
          <path d={TRUCK_S} />
          <path d="M12.75 14.25H7.5M12.25 7.25v7" />
        </>
      ),
      accent: (
        <>
          <circle cx="6" cy="14.25" r="1.5" />
          <circle cx="14.25" cy="14.25" r="1.5" />
        </>
      ),
      fill: <path d={TRUCK_FILL_S} />,
    },
  },
  preowned: {
    label: "Certified pre-owned",
    meaning: "Pre-owned, certified (replaces the recycle arrows)",
    l: {
      base: (
        <>
          <path d={TURN_L} />
          <circle cx="12" cy="12" r="4.25" />
        </>
      ),
      accent: <path d="m9.9 12.1 1.4 1.4 2.8-2.8" />,
      fill: <circle cx="12" cy="12" r="4.25" />,
    },
    // Small: the arrows and a larger tick, no seal (three rings crowd 16–20px). B is never drawn this small.
    s: {
      base: <path d={TURN_S} />,
      accent: <path d="m7.75 10.25 1.5 1.5 3-3" />,
      fill: <circle cx="10" cy="10" r="3" />,
    },
  },
  pin: {
    label: "Map pin",
    meaning: "Location",
    l: { base: <path d={PIN_L} />, accent: <circle cx="12" cy="10" r="2.25" />, fill: <path d={PIN_L} /> },
    s: { base: <path d={PIN_S} />, accent: <circle cx="10" cy="8.5" r="1.75" />, fill: <path d={PIN_S} /> },
  },
  parcel: {
    label: "Parcel",
    meaning: "Loaner handpieces, shipped the same day",
    l: {
      base: (
        <>
          {PARCEL_L}
          <path d="M3.75 9.75h6.5M13.75 9.75h6.5" />
        </>
      ),
      detail: <path d="M6.75 16.25h3" />,
      accent: <path d="M10.25 4.75v6.5l1.75-1 1.75 1v-6.5" />,
      fill: <path d={PARCEL_FILL_L} />,
    },
    s: {
      base: (
        <>
          {PARCEL_S}
          <path d="M3.25 7.75h5M11.75 7.75h5" />
        </>
      ),
      accent: <path d="M8.25 3.75V9l1.75-1 1.75 1V3.75" />,
      fill: <path d={PARCEL_FILL_S} />,
    },
  },
} satisfies Record<string, GlyphDef>;

export const GLYPHS = { ...LAB_GLYPHS, ...ROLLOUT_GLYPHS };
export type GlyphKey = keyof typeof GLYPHS;
/** The lab's original eight, in its order. */
export const LAB_GLYPH_KEYS = Object.keys(LAB_GLYPHS) as GlyphKey[];
export const GLYPH_KEYS = Object.keys(GLYPHS) as GlyphKey[];
