// Interaction and motion settings (Dev Tools phase 4). Everything is opt-in: an unset value keeps the
// designed behaviour from lib/motion.ts. Limits keep to the motion rules: no bounce, no blur over 8px.

import { DIST, DUR, EASE } from "./motion";

export const FX_LIST = [
  { key: "sweep", label: "Scan sweep", hint: "Light band over a card" },
  { key: "glint", label: "Glint", hint: "Quick shine on a selected card" },
  { key: "sparkles", label: "Polish sparkles", hint: "Small burst when something is added" },
  { key: "draw", label: "Tooth outline drawing", hint: "Molar traces itself" },
  { key: "words", label: "Word-by-word focus", hint: "Headline words fade in" },
  { key: "path", label: "Phase path", hint: "Phases light up in order" },
  { key: "meter", label: "Phase meter", hint: "Progress bar in the plan" },
  { key: "number", label: "Rolling numbers", hint: "Counts up to a value" },
  { key: "timeline", label: "Timeline progress line", hint: "Line that follows scrolling" },
  { key: "marker", label: "Step markers", hint: "Numbered markers on the roadmap" },
  { key: "fly", label: "Fly to plan", hint: "Item flies to the plan button" },
  { key: "film", label: "Growing film", hint: "Hero film that grows on scroll" },
] as const;
export type FxKey = (typeof FX_LIST)[number]["key"];

export type Ease4 = [number, number, number, number];

export type InteractSettings = {
  focus: { width?: number; color?: string; offset?: number };
  pressed?: "subtle" | "deep";
  disabled?: number;
  reveal: { style?: "fade" | "rise" | "scale" | "blur"; duration?: number; distance?: number; ease?: Ease4; stagger?: number };
  tour: { speed?: number; marker?: "dot" };
  /** An effect set to false is switched off. */
  fx: Partial<Record<FxKey, false>>;
  /** Show the site as a visitor who asks for reduced motion sees it. */
  reducedPreview?: boolean;
};

export const DEFAULT_INTERACT: InteractSettings = { focus: {}, reveal: {}, tour: {}, fx: {} };

export const EASE_PRESETS: { name: string; ease: Ease4 }[] = [
  { name: "Apple out (designed)", ease: [...EASE.out] as Ease4 },
  { name: "Precise out", ease: [...EASE.ui] as Ease4 },
  { name: "Smooth in-out", ease: [...EASE.inOut] as Ease4 },
  { name: "Gentle", ease: [0.25, 0.1, 0.25, 1] },
  { name: "Linear", ease: [0, 0, 1, 1] },
];

export const REVEAL_DEFAULTS = { duration: DUR.reveal, distance: DIST.reveal, ease: [...EASE.out] as Ease4, stagger: 1 };

const HEX = /^#[0-9a-fA-F]{6}$/;
const num = (v: unknown, a: number, b: number) => (typeof v === "number" && Number.isFinite(v) && v >= a && v <= b ? v : undefined);

export function normalizeInteract(input: unknown): InteractSettings {
  const out: InteractSettings = { focus: {}, reveal: {}, tour: {}, fx: {} };
  if (!input || typeof input !== "object") return out;
  const o = input as Record<string, unknown>;
  const r = (x: unknown) => (x && typeof x === "object" ? (x as Record<string, unknown>) : {});

  const f = r(o.focus);
  const fw = num(f.width, 0, 6);
  const fo = num(f.offset, 0, 6);
  if (fw !== undefined) out.focus.width = fw;
  if (fo !== undefined) out.focus.offset = fo;
  if (typeof f.color === "string" && HEX.test(f.color)) out.focus.color = f.color.toUpperCase();

  if (o.pressed === "subtle" || o.pressed === "deep") out.pressed = o.pressed;
  const dis = num(o.disabled, 0.2, 0.8);
  if (dis !== undefined) out.disabled = dis;

  const rv = r(o.reveal);
  if (["fade", "rise", "scale", "blur"].includes(rv.style as string)) out.reveal.style = rv.style as "fade" | "rise" | "scale" | "blur";
  const dur = num(rv.duration, 0.15, 1.4);
  const dist = num(rv.distance, 0, 48);
  const stg = num(rv.stagger, 0, 2);
  if (dur !== undefined) out.reveal.duration = dur;
  if (dist !== undefined) out.reveal.distance = dist;
  if (stg !== undefined) out.reveal.stagger = stg;
  if (Array.isArray(rv.ease) && rv.ease.length === 4) {
    const [x1, y1, x2, y2] = rv.ease as unknown[];
    const a = num(x1, 0, 1);
    const b = num(y1, 0, 1);
    const c = num(x2, 0, 1);
    const d = num(y2, 0, 1); // y stays in 0..1: nothing overshoots or bounces
    if (a !== undefined && b !== undefined && c !== undefined && d !== undefined) out.reveal.ease = [a, b, c, d];
  }

  const tr = r(o.tour);
  const sp = num(tr.speed, 0.5, 2.5);
  if (sp !== undefined) out.tour.speed = sp;
  if (tr.marker === "dot") out.tour.marker = "dot";

  const fx = r(o.fx);
  FX_LIST.forEach(({ key }) => {
    if (fx[key] === false) out.fx[key] = false;
  });
  if (o.reducedPreview === true) out.reducedPreview = true;
  return out;
}

/* ---------- CSS: focus, pressed, disabled ---------- */

const SKIP = ":not([data-fd-devtools] *)";
const FOCUSABLE = ["a", "button", "input", "select", "textarea", "summary", '[role="button"]', '[role="tab"]', '[role="switch"]', '[tabindex]:not([tabindex="-1"])'];

export function interactCss(s: InteractSettings): string {
  const css: string[] = [];
  const { focus } = s;
  if (focus.width !== undefined || focus.color || focus.offset !== undefined) {
    const sel = FOCUSABLE.map((f) => `${f}:focus-visible${SKIP}`).join(",");
    css.push(`${sel}{outline:${focus.width ?? 2}px solid ${focus.color ?? "var(--fd-glow)"} !important;outline-offset:${focus.offset ?? 2}px !important;--tw-ring-shadow:0 0 #0000 !important}`);
  }
  if (s.pressed) {
    const k = s.pressed === "deep" ? 0.94 : 0.98;
    css.push(`@media (prefers-reduced-motion: no-preference){button:not(:disabled):active${SKIP},a[class*="bg-"]:active${SKIP},a[class*="rounded-full"]:active${SKIP}{transform:scale(${k});transition:transform 120ms cubic-bezier(0.16,1,0.3,1)}}`);
  }
  if (s.disabled !== undefined) {
    css.push(`button:disabled${SKIP},input:disabled${SKIP},select:disabled${SKIP},textarea:disabled${SKIP},[aria-disabled="true"]${SKIP}{opacity:${s.disabled} !important;cursor:not-allowed !important}`);
  }
  return css.join("\n");
}

export const interactChanged = (s: InteractSettings) =>
  Object.keys(s.focus).length > 0 || !!s.pressed || s.disabled !== undefined || Object.keys(s.reveal).length > 0 || Object.keys(s.tour).length > 0 || Object.keys(s.fx).length > 0 || !!s.reducedPreview;
