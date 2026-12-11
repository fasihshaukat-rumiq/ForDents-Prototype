// CSS and <head> changes that Dev Tools settings need beyond plain --fd-* variables:
// per-style typography, link style, status colours, gradient, favicon and Google Fonts.
// Everything here is opt-in: with default settings themeCss() returns "" and the head is untouched.

import { GFONT_NAME, TYPE_KEYS, type Tweaks, type TypeKey } from "./tweaks";
import { uiCss } from "./ui-settings";
import { interactCss } from "./interact-settings";

const DESKTOP = "(min-width: 768px)";
const MOBILE = "(max-width: 767.98px)";

/** Where each text style lives on the site. Size tiers match the site's calc(Npx*var(--fd-body-scale)) classes. */
export const TYPE_TARGETS: Record<TypeKey, { label: string; sel?: string; tiers?: number[]; note: string }> = {
  h1: { label: "Heading 1", sel: "h1", note: "Page title" },
  h2: { label: "Heading 2", sel: "h2", note: "Section titles" },
  h3: { label: "Heading 3", sel: "h3", note: "Card titles" },
  h4: { label: "Heading 4", sel: "h4", note: "Small headings" },
  body: { label: "Body", tiers: [15, 17], note: "Paragraphs and list text" },
  small: { label: "Small", tiers: [14], note: "Notes under titles" },
  caption: { label: "Caption", tiers: [11, 12, 13], note: "Fine print, meta" },
  label: { label: "Section label", sel: ".fd-eyebrow", tiers: [13], note: "Small caps labels above titles" },
  number: { label: "Number", sel: ".tabular-nums, .font-mono", note: "Prices and figures" },
};

const tierSel = (px: number, tag = "") => `${tag}[class*="calc(${px}px*var(--fd-body-scale))"]`;
const SKIP = ":not([data-fd-devtools] *)";

function typeCss(t: Tweaks) {
  const out: string[] = [];
  const desktop: string[] = [];
  const mobile: string[] = [];
  const always: string[] = [];

  TYPE_KEYS.forEach((k) => {
    const s = t.type[k];
    const def = TYPE_TARGETS[k];
    if (!s) return;
    const isHeading = /^h[1-4]$/.test(k);
    const all = [...(def.sel ? def.sel.split(",").map((x) => x.trim()) : []), ...(def.tiers ?? []).map((px) => tierSel(px))].map((x) => `${x}${SKIP}`);

    // Size
    const size = (scale: number | undefined, bucket: string[]) => {
      if (scale === undefined || scale === 1) return;
      if (isHeading) bucket.push(`${k}${SKIP}{--fd-heading-scale:calc(${t.headingScale}*${scale})}`);
      else if (def.tiers) def.tiers.forEach((px) => bucket.push(`${tierSel(px)}${SKIP}{font-size:calc(${px}px*${scale}*var(--fd-body-scale)) !important}`));
    };
    size(s.scale, desktop);
    size(s.scaleM, mobile);

    // Other properties
    const props: string[] = [];
    if (s.weight !== undefined) props.push(`font-weight:${s.weight} !important`);
    if (s.leading !== undefined) props.push(`line-height:${s.leading} !important`);
    if (s.tracking !== undefined) props.push(`letter-spacing:${s.tracking}em !important`);
    if (s.tabular !== undefined) props.push(`font-variant-numeric:${s.tabular ? "tabular-nums" : "normal"} !important`);
    if (props.length) always.push(`${all.join(",")}{${props.join(";")}}`);

    if (s.measure !== undefined) {
      const block = isHeading ? [`${k}${SKIP}`] : (def.tiers ?? []).map((px) => `${tierSel(px, "p")}${SKIP}`);
      if (block.length) {
        always.push(`${block.join(",")}{max-width:${s.measure}ch !important}`);
        always.push(`.text-center :is(${block.join(",")}){margin-inline:auto !important}`);
      }
    }
  });

  if (desktop.length) out.push(`@media ${DESKTOP}{${desktop.join("")}}`);
  if (mobile.length) out.push(`@media ${MOBILE}{${mobile.join("")}}`);
  out.push(...always);
  return out.join("\n");
}

const LINK = `a:not([class*="bg-"]):not([class*="rounded"]):not([class*="border"])${SKIP}`;
function linkCss(t: Tweaks) {
  const { underline, hover } = t.link;
  const css: string[] = [];
  if (underline === "never") css.push(`${LINK}{text-decoration:none !important}`);
  if (underline === "always") css.push(`${LINK}{text-decoration:underline !important;text-underline-offset:3px}`);
  if (underline === "hover") css.push(`${LINK}{text-decoration:none !important}`);
  if (hover === "underline" || underline === "hover") css.push(`${LINK}:hover{text-decoration:underline !important;text-underline-offset:3px}`);
  if (hover === "dim") css.push(`${LINK}:hover{opacity:.7}`);
  return css.join("\n");
}

function roleCss(t: Tweaks) {
  const { error: e, warning: w, success: s } = t.roles;
  const css: string[] = [];
  if (e)
    css.push(
      `.text-red-600,.text-red-700,.text-red-800{color:${e} !important}.border-red-600{border-color:${e} !important}.bg-red-50{background-color:color-mix(in oklab,${e} 8%,white) !important}`,
    );
  if (w)
    css.push(
      `.bg-amber-100{background-color:color-mix(in oklab,${w} 18%,white) !important}.text-amber-800{color:color-mix(in oklab,${w} 60%,black) !important}.bg-amber-300\\/20{background-color:color-mix(in oklab,${w} 22%,transparent) !important}.text-amber-200{color:color-mix(in oklab,${w} 55%,white) !important}`,
    );
  if (s) css.push(`.text-emerald-700,.text-green-700{color:${s} !important}`);
  return css.join("\n");
}

export function gradientValue(t: Tweaks) {
  const g = t.gradient;
  return `linear-gradient(${g.angle ?? 90}deg, ${g.from ?? "var(--fd-brand)"}, ${g.to ?? "var(--fd-glow)"})`;
}
function gradientCss(t: Tweaks) {
  const g = t.gradient;
  if (g.from === undefined && g.to === undefined && g.angle === undefined) return "";
  return `.bg-gradient-to-r.from-brand{background-image:${gradientValue(t)} !important}`;
}

/** All extra CSS for these settings. Empty string with default settings. */
export function themeCss(t: Tweaks) {
  return [typeCss(t), linkCss(t), roleCss(t), gradientCss(t), uiCss(t.ui), interactCss(t.interact)].filter(Boolean).join("\n");
}

/* ---------- <head>: favicon and Google Fonts ---------- */

export function markFavicon(mark: string, color: string) {
  const text = mark.replace(/[<>&"]/g, "").slice(0, 3) || "FD";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color}"/><text x="32" y="42" font-family="Arial,sans-serif" font-size="${text.length > 2 ? 22 : 28}" font-weight="700" fill="#fff" text-anchor="middle">${text}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function gfontHref(name: string) {
  return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, "+")}:wght@300;400;500;600;700;800&display=swap`;
}

/** Keeps the favicon and Google Font <link> tags in step with the settings. */
export function applyHead(t: Tweaks) {
  const head = document.head;

  // Google Fonts
  const want = new Set(t.customFonts.filter((n) => GFONT_NAME.test(n)));
  head.querySelectorAll<HTMLLinkElement>("link[data-fd-gfont]").forEach((l) => {
    if (!want.has(l.dataset.fdGfont ?? "")) l.remove();
  });
  want.forEach((n) => {
    if (head.querySelector(`link[data-fd-gfont="${CSS.escape(n)}"]`)) return;
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = gfontHref(n);
    l.dataset.fdGfont = n;
    head.appendChild(l);
  });

  // Favicon
  const own = head.querySelector<HTMLLinkElement>("link#fd-favicon");
  const b = t.brand;
  const href = b.favicon === "mark" ? markFavicon(b.mark, t.colors.brand) : b.favicon === "image" ? b.faviconData : undefined;
  if (!href) {
    own?.remove();
    return;
  }
  const l = own ?? Object.assign(document.createElement("link"), { id: "fd-favicon", rel: "icon" });
  l.href = href;
  if (!own) head.appendChild(l);
}
