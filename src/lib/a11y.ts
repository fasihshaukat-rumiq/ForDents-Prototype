// Accessibility helpers for Dev Tools: contrast of colour pairs and of text on the page, one-click colour fixes,
// small tap targets and the heading outline. Browser only.

import { contrastRatio, hexToRgb, mix, rgbToHex } from "./color";

type RGBA = [number, number, number, number];

let canvas: CanvasRenderingContext2D | null = null;
/** Any CSS colour (including color-mix and oklab results) to RGBA. */
export function parseColor(css: string): RGBA | null {
  if (!css || css === "transparent") return [0, 0, 0, 0];
  canvas ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  if (!canvas) return null;
  canvas.clearRect(0, 0, 1, 1);
  canvas.fillStyle = "#000";
  canvas.fillStyle = css;
  canvas.fillRect(0, 0, 1, 1);
  const d = canvas.getImageData(0, 0, 1, 1).data;
  // getImageData returns straight (not premultiplied) values.
  return [d[0], d[1], d[2], d[3] / 255];
}

/** Value of a CSS custom colour on <html>, as hex. */
export function cssVarHex(name: string): string {
  const probe = document.createElement("span");
  probe.style.color = `var(${name})`;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const c = parseColor(getComputedStyle(probe).color);
  probe.remove();
  return c ? rgbToHex([c[0], c[1], c[2]]) : "#000000";
}

/** Result of drawing `top` over an opaque `under`. */
const over = (top: RGBA, under: [number, number, number]): [number, number, number] => [
  top[0] * top[3] + under[0] * (1 - top[3]),
  top[1] * top[3] + under[1] * (1 - top[3]),
  top[2] * top[3] + under[2] * (1 - top[3]),
];

/** Colour seen behind an element, or null when a gradient or picture is behind it (cannot be judged). */
export function effectiveBg(el: Element): [number, number, number] | null {
  const layers: RGBA[] = [];
  for (let n: Element | null = el; n; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (cs.backgroundImage !== "none") return null;
    const c = parseColor(cs.backgroundColor);
    if (c && c[3] > 0) {
      layers.push(c);
      if (c[3] >= 1) break;
    }
  }
  let base: [number, number, number] = [255, 255, 255];
  for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
  return base;
}

export type Finding = {
  fg: string;
  bg: string;
  ratio: number;
  required: number;
  large: boolean;
  count: number;
  el: Element;
  text: string;
  others: Element[];
};

const isLarge = (cs: CSSStyleDeclaration) => {
  const px = parseFloat(cs.fontSize);
  return px >= 24 || (px >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
};

const hex = (c: [number, number, number]) => rgbToHex(c);

/** Text on the current page that is below WCAG AA, grouped by colour pair. */
export function scanContrast(): Finding[] {
  const groups = new Map<string, Finding>();
  document.body.querySelectorAll("*").forEach((el) => {
    if (el.closest("[data-fd-devtools], svg, script, style, noscript")) return;
    const own = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.nodeValue ?? "").trim().length > 1);
    if (!own) return;
    const cs = getComputedStyle(el);
    if (cs.visibility !== "visible" || cs.display === "none" || parseFloat(cs.opacity) < 0.3) return;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    const bg = effectiveBg(el);
    const fgc = parseColor(cs.color);
    if (!bg || !fgc) return;
    const fg = over(fgc, bg);
    const ratio = contrastRatio(hex(fg), hex(bg));
    const large = isLarge(cs);
    const required = large ? 3 : 4.5;
    if (ratio >= required) return;
    const key = `${hex(fg)}|${hex(bg)}|${large}`;
    const g = groups.get(key);
    if (g) {
      g.count++;
      if (g.others.length < 30) g.others.push(el);
    } else {
      groups.set(key, { fg: hex(fg), bg: hex(bg), ratio, required, large, count: 1, el, text: (el.textContent ?? "").trim().slice(0, 48), others: [el] });
    }
  });
  return [...groups.values()].sort((a, b) => b.count - a.count).slice(0, 25);
}

/** Smallest change to `color` that reaches `target` contrast against `against`. */
export function fixColor(color: string, against: string, target = 4.5): string {
  const lum = (h: string) => {
    const [r, g, b] = hexToRgb(h).map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const toward = lum(against) > 0.4 ? "#000000" : "#FFFFFF";
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const c = mix(color, toward, Math.min(t, 1));
    if (contrastRatio(c, against) >= target + 0.05) return c;
  }
  return toward;
}

export const grade = (ratio: number, large = false) => (ratio >= (large ? 4.5 : 7) ? "AAA" : ratio >= (large ? 3 : 4.5) ? "AA" : ratio >= 3 ? "Large only" : "Fail");

/* ---------- Tap targets ---------- */

export const TARGET_SELECTOR = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="switch"]';
export const MIN_TARGET = 44;

export function smallTargets(): Element[] {
  const out: Element[] = [];
  document.querySelectorAll(TARGET_SELECTOR).forEach((el) => {
    if (el.closest("[data-fd-devtools]")) return;
    const cs = getComputedStyle(el);
    if (cs.visibility !== "visible" || cs.display === "none" || cs.display === "inline") return; // inline text links are exempt
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    if (r.width < MIN_TARGET || r.height < MIN_TARGET) out.push(el);
  });
  return out;
}

/* ---------- Headings ---------- */

export type HeadingItem = { level: number; text: string; el: Element; skipped: boolean };

export function headingOutline(): { items: HeadingItem[]; notes: string[] } {
  const items: HeadingItem[] = [];
  let prev = 0;
  document.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach((el) => {
    if (el.closest("[data-fd-devtools]")) return;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return;
    const level = Number(el.tagName[1]);
    items.push({ level, text: (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 70), el, skipped: prev > 0 && level > prev + 1 });
    prev = level;
  });
  const notes: string[] = [];
  const h1 = items.filter((i) => i.level === 1).length;
  if (h1 === 0) notes.push("There is no Heading 1 on this page.");
  if (h1 > 1) notes.push(`There are ${h1} Heading 1 elements. Pages usually have one.`);
  if (items.some((i) => i.skipped)) notes.push("Some headings skip a level, which makes the outline harder to follow.");
  return { items, notes };
}
