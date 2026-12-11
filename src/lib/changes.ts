// Turns the current settings into a plain-language list of what differs from the original design.
// Each item says what changed and can put just that one thing back. Used by the "N changes" chip and list in Dev Tools.
// Nothing here changes how settings are stored.

import { ALL_PALETTES } from "./palettes";
import { DEFAULT_TWEAKS, ROLES, SHADES, SHADOWS, fontLabel, type Tweaks, type TypeKey } from "./tweaks";
import { TYPE_TARGETS } from "./theme-css";
import { LAYOUT_OPTIONS, type LayoutChoices } from "./layout-settings";
import { FX_LIST } from "./interact-settings";
import { HOME_ROUTE, HOME_SECTIONS, HOME_SECTION_IDS } from "./sections";
import { PACKS } from "./data";
import { DEFAULT_PHONE, DEFAULT_TRIAGE_HOURS, DEFAULT_VISIT } from "./content";
import type { UiSettings } from "./ui-settings";

export type Change = {
  id: string;
  /** Plain name of the setting, e.g. "Colour palette". */
  label: string;
  /** What it is now, in words. */
  detail: string;
  /** Settings with just this one change put back to the original. */
  revert: (t: Tweaks) => Tweaks;
};

const D = DEFAULT_TWEAKS;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const pct = (v: number) => `${Math.round(v * 100)}%`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Simple = { key: keyof Tweaks; label: string; show: (v: never, t: Tweaks) => string };
const SIMPLE: Simple[] = [
  { key: "mode", label: "Light or dark preview", show: (v: string) => `${cap(v)} mode` },
  { key: "surface", label: "Page background colour", show: (v: string) => v },
  { key: "lineStrength", label: "Border darkness", show: (v: number) => `${v}%` },
  { key: "radius", label: "Corner roundness", show: (v: number) => pct(v) },
  { key: "shape", label: "Button and input shape", show: (v: string) => cap(v) },
  { key: "borderWidth", label: "Card border width", show: (v: number) => `${v}px` },
  { key: "shadow", label: "Card shadow", show: (v: keyof typeof SHADOWS) => SHADOWS[v].label },
  { key: "lift", label: "Card hover lift", show: (v: number) => `${v}px` },
  { key: "btnUpper", label: "Uppercase buttons", show: (v: boolean) => (v ? "On" : "Off") },
  { key: "btnWeight", label: "Button text weight", show: (v: string) => v },
  { key: "headingFont", label: "Heading font", show: (v: Tweaks["headingFont"]) => fontLabel(v) },
  { key: "bodyFont", label: "Body font", show: (v: Tweaks["bodyFont"]) => fontLabel(v) },
  { key: "headingWeight", label: "Heading weight", show: (v: string) => v },
  { key: "headingTracking", label: "Heading letter spacing", show: (v: string) => cap(v) },
  { key: "headingScale", label: "Heading size", show: (v: number) => pct(v) },
  { key: "bodyScale", label: "Text size", show: (v: number) => pct(v) },
  { key: "leading", label: "Paragraph line height", show: (v: number) => String(v) },
  { key: "mediumWeight", label: "Medium text weight", show: (v: number) => String(v) },
  { key: "semiboldWeight", label: "Semibold text weight", show: (v: number) => String(v) },
  { key: "eyebrow", label: "Section label style", show: (v: string) => (v === "plain" ? "Normal case" : "Capitals") },
  { key: "density", label: "Space between sections", show: (v: number) => `${v < 0.9 ? "Compact" : v > 1.1 ? "Spacious" : "Comfortable"} · ${pct(v)}` },
  { key: "space", label: "Padding and gaps", show: (v: number) => pct(v) },
  { key: "container", label: "Content width", show: (v: number) => `${v}px` },
  { key: "placeholder", label: "Image placeholders", show: (v: string) => cap(v) },
  { key: "motion", label: "Animations", show: (v: boolean) => (v ? "On" : "Off") },
  { key: "motionSpeed", label: "Animation speed", show: (v: number) => `${v}×` },
  { key: "presenting", label: "Presenting mode", show: (v: boolean) => (v ? "On (Sample tags hidden)" : "Off") },
  { key: "grid", label: "Layout grid guide", show: (v: boolean) => (v ? "Showing" : "Hidden") },
  { key: "outlines", label: "Outline every element", show: (v: boolean) => (v ? "Showing" : "Hidden") },
  { key: "breakpoint", label: "Screen width badge", show: (v: boolean) => (v ? "Showing" : "Hidden") },
];

const COLOR_LABELS = { brand: "Brand colour", glow: "Accent colour", ink: "Main text colour", mist: "Soft background colour", night: "Dark section colour" } as const;

const UI_LABELS: Record<keyof UiSettings, string> = {
  btn: "Buttons",
  card: "Cards",
  input: "Inputs",
  badge: "Badges and Sample tag",
  header: "Header",
  menu: "Mobile menu",
  footer: "Footer",
  drawer: "Plan drawer",
  faq: "FAQ accordion",
  radii: "Corner sizes",
  depth: "Shadow builder",
  glass: "Glass blur",
  icons: "Icons",
  media: "Photos and clips",
};
const FIELD_WORDS: Record<string, string> = {
  size: "size",
  padX: "side padding",
  hover: "hover effect",
  icon: "icon position",
  bg: "background",
  border: "outline",
  borderStyle: "border style",
  focusWidth: "focus ring width",
  focusColor: "focus ring colour",
  errorWidth: "error border",
  shape: "shape",
  sample: "Sample tag style",
  sampleScale: "Sample tag size",
  mode: "background",
  height: "height",
  sticky: "scrolling",
  style: "style",
  tone: "tone",
  width: "width",
  side: "side",
  overlay: "dimmer",
  card: "card corners",
  panel: "panel corners",
  control: "input corners",
  btn: "button corners",
  stroke: "line weight",
  container: "icon shape",
  radius: "corner size",
  ratio: "shape",
  tintColor: "tint colour",
  tintAlpha: "tint strength",
  gray: "grayscale",
  sepia: "sepia",
  contrast: "contrast",
  saturate: "saturation",
  brightness: "brightness",
  blur: "blur",
  autoplay: "video autoplay",
  swaps: "swapped photos",
  phase: "phase icons",
  stage: "stage icons",
  l1: "resting shadow",
  l2: "raised shadow",
  l3: "floating shadow",
};

function uiDetail(group: unknown): string {
  if (!group || typeof group !== "object") return String(group);
  return Object.entries(group as Record<string, unknown>)
    .filter(([, v]) => v !== undefined && !(v && typeof v === "object" && Object.keys(v).length === 0))
    .map(([k, v]) => {
      const name = FIELD_WORDS[k] ?? k;
      if (typeof v === "boolean") return v ? name : `no ${name}`;
      if (v && typeof v === "object") return Array.isArray(v) ? `${name} edited` : `${name} edited`;
      return `${name}: ${v}`;
    })
    .join(", ")
    .slice(0, 90);
}

/** Every difference from the original design, in plain words. */
export function listChanges(t: Tweaks): Change[] {
  const out: Change[] = [];
  const add = (c: Change) => out.push(c);

  /* Colours */
  if (!same(t.colors, D.colors)) {
    const preset = ALL_PALETTES.find((p) => (Object.keys(p.theme) as (keyof Tweaks["colors"])[]).every((k) => p.theme[k].toUpperCase() === t.colors[k].toUpperCase()));
    if (preset) {
      add({ id: "colors", label: "Colour palette", detail: preset.name, revert: (x) => ({ ...x, colors: D.colors }) });
    } else {
      (Object.keys(COLOR_LABELS) as (keyof Tweaks["colors"])[]).forEach((k) => {
        if (t.colors[k].toUpperCase() !== D.colors[k].toUpperCase()) {
          add({ id: `color-${k}`, label: COLOR_LABELS[k], detail: t.colors[k], revert: (x) => ({ ...x, colors: { ...x.colors, [k]: D.colors[k] } }) });
        }
      });
    }
  }
  SHADES.forEach(({ key, label }) => {
    const v = t.shades[key];
    if (v)
      add({
        id: `shade-${key}`,
        label,
        detail: v,
        revert: (x) => {
          const shades = { ...x.shades };
          delete shades[key];
          return { ...x, shades };
        },
      });
  });
  ROLES.forEach(({ key, label }) => {
    const v = t.roles[key];
    if (v)
      add({
        id: `role-${key}`,
        label: `${label} colour`,
        detail: v,
        revert: (x) => {
          const roles = { ...x.roles };
          delete roles[key];
          return { ...x, roles };
        },
      });
  });
  if (Object.keys(t.gradient).length) add({ id: "gradient", label: "Gradient text colours", detail: "Custom", revert: (x) => ({ ...x, gradient: {} }) });

  /* Single values */
  SIMPLE.forEach(({ key, label, show }) => {
    if (!same(t[key], D[key])) {
      add({
        id: String(key),
        label,
        detail: (show as (v: unknown, t: Tweaks) => string)(t[key], t),
        revert: (x) => ({ ...x, [key]: D[key] }) as Tweaks,
      });
    }
  });
  if (t.customFonts.length) {
    add({
      id: "customFonts",
      label: "Extra Google Fonts",
      detail: t.customFonts.join(", "),
      revert: (x) => ({
        ...x,
        customFonts: [],
        headingFont: x.headingFont.startsWith("g:") ? D.headingFont : x.headingFont,
        bodyFont: x.bodyFont.startsWith("g:") ? D.bodyFont : x.bodyFont,
      }),
    });
  }
  (Object.keys(t.type) as TypeKey[]).forEach((k) => {
    add({
      id: `type-${k}`,
      label: `${TYPE_TARGETS[k]?.label ?? k} text style`,
      detail: "Custom size, weight or spacing",
      revert: (x) => {
        const type = { ...x.type };
        delete type[k];
        return { ...x, type };
      },
    });
  });
  if (!same(t.link, D.link)) add({ id: "link", label: "Link style", detail: `Underline ${t.link.underline}, hover ${t.link.hover}`, revert: (x) => ({ ...x, link: D.link }) });

  /* Name and logo */
  const b = t.brand;
  const bd = D.brand;
  const brandRow = (id: string, label: string, detail: string, patch: Partial<Tweaks["brand"]>) =>
    add({ id: `brand-${id}`, label, detail, revert: (x) => ({ ...x, brand: { ...x.brand, ...patch } }) });
  if (b.name !== bd.name) brandRow("name", "Brand name", b.name, { name: bd.name });
  if (b.mark !== bd.mark) brandRow("mark", "Logo mark letters", b.mark, { mark: bd.mark });
  if (b.logo !== bd.logo || b.logoData) brandRow("logo", "Logo", b.logo === "image" ? "Uploaded image" : "Text", { logo: bd.logo, logoData: undefined });
  if (b.logoHeight !== bd.logoHeight) brandRow("logoHeight", "Logo height", `${b.logoHeight}px`, { logoHeight: bd.logoHeight });
  if (b.favicon !== bd.favicon || b.faviconData) brandRow("favicon", "Browser tab icon", b.favicon === "mark" ? "Logo letters" : "Uploaded image", { favicon: bd.favicon, faviconData: undefined });

  /* Prices, text, sections */
  PACKS.forEach((p) => {
    const o = t.content.packs[p.id];
    if (o && (o.min !== undefined || o.max !== undefined))
      add({
        id: `pack-${p.id}`,
        label: `${p.name} price`,
        detail: `$${Math.round((o.min ?? p.min) / 1000)}k – $${Math.round((o.max ?? p.max) / 1000)}k`,
        revert: (x) => {
          const packs = { ...x.content.packs };
          delete packs[p.id];
          return { ...x, content: { ...x.content, packs } };
        },
      });
  });
  const fin = t.content.finance;
  if (Object.keys(fin).length)
    add({
      id: "finance",
      label: "Monthly finance assumptions",
      detail: [fin.rate !== undefined && `${fin.rate}%`, fin.years !== undefined && `${fin.years} years`, fin.deferMonths !== undefined && `${fin.deferMonths} months interest-only`].filter(Boolean).join(", "),
      revert: (x) => ({ ...x, content: { ...x.content, finance: {} } }),
    });
  if (t.content.phone && t.content.phone !== DEFAULT_PHONE)
    add({ id: "phone", label: "Service desk phone", detail: t.content.phone, revert: (x) => ({ ...x, content: { ...x.content, phone: undefined } }) });
  const r = t.content.response;
  if (r.triageHours !== undefined && r.triageHours !== DEFAULT_TRIAGE_HOURS)
    add({ id: "triage", label: "Video triage response", detail: `${r.triageHours} business hours`, revert: (x) => ({ ...x, content: { ...x.content, response: { ...x.content.response, triageHours: undefined } } }) });
  if (r.visit && r.visit !== DEFAULT_VISIT)
    add({ id: "visit", label: "On-site visit window", detail: r.visit, revert: (x) => ({ ...x, content: { ...x.content, response: { ...x.content.response, visit: undefined } } }) });

  /* Layout choices (hero option, section style, …) */
  (Object.keys(t.layout) as (keyof LayoutChoices)[]).forEach((k) => {
    const o = LAYOUT_OPTIONS[k];
    const hit = (o.options as readonly (readonly [string, string])[]).find(([v]) => v === t.layout[k]);
    add({
      id: `layout-${k}`,
      label: o.label,
      detail: hit?.[1] ?? String(t.layout[k]),
      revert: (x) => {
        const layout = { ...x.layout };
        delete layout[k];
        return { ...x, layout };
      },
    });
  });

  /* Sections shown, hidden or moved */
  Object.entries(t.sections).forEach(([route, plan]) => {
    const home = route === HOME_ROUTE;
    const name = (id: string) => HOME_SECTIONS.find((s) => s.id === id)?.label ?? id;
    (plan.hidden ?? []).forEach((id) =>
      add({
        id: `hide-${route}-${id}`,
        label: home ? "Hidden section" : `Hidden section on ${route}`,
        detail: home ? name(id) : id,
        revert: (x) => {
          const cur = x.sections[route];
          if (!cur) return x;
          const hidden = (cur.hidden ?? []).filter((h) => h !== id);
          const next: { order?: string[]; hidden?: string[] } = { ...cur };
          if (hidden.length) next.hidden = hidden;
          else delete next.hidden;
          const sections = { ...x.sections };
          const isDefault = !next.hidden && (!next.order || (home && next.order.every((o, i) => o === HOME_SECTION_IDS[i])));
          if (isDefault) delete sections[route];
          else sections[route] = next;
          return { ...x, sections };
        },
      }),
    );
    if (plan.order && !(home && plan.order.every((o, i) => o === HOME_SECTION_IDS[i])))
      add({
        id: `order-${route}`,
        label: home ? "Section order" : `Section order on ${route}`,
        detail: "Moved",
        revert: (x) => {
          const cur = x.sections[route];
          if (!cur) return x;
          const sections = { ...x.sections };
          const next = { ...cur };
          delete next.order;
          if (next.hidden?.length) sections[route] = next;
          else delete sections[route];
          return { ...x, sections };
        },
      });
  });

  /* Components, shapes, icons, media */
  (Object.keys(UI_LABELS) as (keyof UiSettings)[]).forEach((k) => {
    const v = t.ui[k];
    const dv = D.ui[k];
    if (same(v, dv)) return;
    add({ id: `ui-${k}`, label: UI_LABELS[k], detail: k === "glass" ? `${v}px blur` : uiDetail(v) || "Changed", revert: (x) => ({ ...x, ui: { ...x.ui, [k]: dv } }) });
  });

  /* Animation details */
  const it = t.interact;
  const di = D.interact;
  const animRow = (id: string, label: string, detail: string, revert: (x: Tweaks) => Tweaks) => add({ id: `interact-${id}`, label, detail, revert });
  if (!same(it.focus, di.focus)) animRow("focus", "Keyboard focus ring", uiDetail(it.focus), (x) => ({ ...x, interact: { ...x.interact, focus: {} } }));
  if (it.pressed) animRow("pressed", "Pressed state", it.pressed, (x) => ({ ...x, interact: { ...x.interact, pressed: undefined } }));
  if (it.disabled !== undefined) animRow("disabled", "Disabled look", `${Math.round(it.disabled * 100)}% opacity`, (x) => ({ ...x, interact: { ...x.interact, disabled: undefined } }));
  if (!same(it.reveal, di.reveal)) animRow("reveal", "Scroll reveals", uiDetail(it.reveal) || "Changed", (x) => ({ ...x, interact: { ...x.interact, reveal: {} } }));
  if (!same(it.tour, di.tour)) animRow("tour", "Journey tour", uiDetail(it.tour), (x) => ({ ...x, interact: { ...x.interact, tour: {} } }));
  const off = FX_LIST.filter((f) => it.fx[f.key] === false);
  if (off.length) animRow("fx", "Effects turned off", off.map((f) => f.label).join(", "), (x) => ({ ...x, interact: { ...x.interact, fx: {} } }));
  if (it.reducedPreview) animRow("reduced", "Reduced-motion preview", "On", (x) => ({ ...x, interact: { ...x.interact, reducedPreview: undefined } }));

  /* Edits to single elements */
  t.edits.forEach((e) => {
    const n = Object.keys(e.styles).length + (e.text !== undefined ? 1 : 0);
    add({
      id: `edit-${e.id}`,
      label: `Edited: ${e.label}`,
      detail: `${n} change${n === 1 ? "" : "s"} · ${e.route === "*" ? "every page" : e.route}`,
      revert: (x) => ({ ...x, edits: x.edits.filter((y) => y.id !== e.id) }),
    });
  });

  return out;
}
