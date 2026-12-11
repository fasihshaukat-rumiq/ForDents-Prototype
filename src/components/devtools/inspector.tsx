"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ArrowDownToLine, ArrowUpToLine, Crosshair, RotateCcw, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FONTS, SHADOWS, editsToCss, type Edit, type BuiltinFont } from "@/lib/tweaks";
import { ColorField, Group, Segmented, SectionLabel } from "./controls";

/*
  Element inspector: click anything on the page and restyle it.
  Edits are saved as CSS rules (selector + properties) and applied with
  !important through one <style> tag, so they win over Tailwind classes.
*/

const IN_DEVTOOLS = "[data-fd-devtools]";

/* ---------- Selectors ---------- */

/** Unique path to this exact element, e.g. "body > main:nth-of-type(1) > section:nth-of-type(3)". */
export function pathSelector(el: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.id && !/^(radix|base-ui|_r_|«)/.test(node.id) && !/:/.test(node.id)) {
      parts.unshift(`#${CSS.escape(node.id)}`);
      return parts.join(" > ");
    }
    const section = node.getAttribute("data-fd-section");
    if (section && /^[a-z0-9-]+$/.test(section)) {
      parts.unshift(`[data-fd-section="${section}"]`);
      return parts.join(" > ");
    }
    const tag = node.tagName.toLowerCase();
    let i = 1;
    let sib = node.previousElementSibling;
    while (sib) {
      if (sib.tagName === node.tagName) i++;
      sib = sib.previousElementSibling;
    }
    parts.unshift(`${tag}:nth-of-type(${i})`);
    node = node.parentElement;
  }
  parts.unshift("body");
  return parts.join(" > ");
}

/** Every element with the same tag and classes, e.g. all cards of one kind. */
export function classSelector(el: Element): string | null {
  const classes = Array.from(el.classList).filter((c) => !c.startsWith("fd-card") || c === "fd-card");
  if (!classes.length) return null;
  return el.tagName.toLowerCase() + classes.map((c) => `.${CSS.escape(c)}`).join("");
}

export function describe(el: Element) {
  const tag = el.tagName.toLowerCase();
  const text = ((el as HTMLElement).innerText ?? el.textContent ?? "").trim().replace(/\s+/g, " ");
  const name = NAMES[tag] ?? tag;
  return text ? `${name} “${text.length > 28 ? `${text.slice(0, 28)}…` : text}”` : name;
}

const NAMES: Record<string, string> = {
  h1: "Heading 1", h2: "Heading 2", h3: "Heading 3", h4: "Heading 4", p: "Text", a: "Link", button: "Button",
  section: "Section", header: "Header", footer: "Footer", nav: "Nav", li: "List item", ul: "List", ol: "List",
  img: "Image", span: "Span", div: "Box", main: "Main", input: "Input", svg: "Icon", label: "Label",
};

function safeQuery(selector: string): Element[] {
  try {
    return Array.from(document.querySelectorAll(selector));
  } catch {
    return [];
  }
}

/* ---------- Colors ---------- */

let ctx: CanvasRenderingContext2D | null = null;
/** Any computed CSS color to #RRGGBB ("" when fully transparent). */
export function toHex(color: string): string {
  if (!color || color === "transparent") return "";
  if (!ctx) ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = "#000";
  ctx.fillStyle = color;
  const v = String(ctx.fillStyle);
  if (v.startsWith("#")) return v.toUpperCase();
  const m = v.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
  if (!m) return "";
  if (m[4] !== undefined && Number(m[4]) === 0) return "";
  return `#${[m[1], m[2], m[3]].map((x) => Math.round(Number(x)).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/* ---------- Applying edits ---------- */

const originalText = new Map<Text, string>();

/** Injects the saved element edits for the current page. */
export function EditsApplier({ edits }: { edits: Edit[] }) {
  const pathname = usePathname();
  const css = editsToCss(edits, pathname);

  React.useEffect(() => {
    const run = () => {
      originalText.forEach((v, node) => (node.nodeValue = v));
      originalText.clear();
      edits
        .filter((e) => e.text !== undefined && (e.route === "*" || e.route === pathname))
        .forEach((e) =>
          safeQuery(e.selector).forEach((el) => {
            const node = singleTextNode(el);
            if (!node) return;
            originalText.set(node, node.nodeValue ?? "");
            node.nodeValue = e.text!;
          }),
        );
    };
    run();
    const id = window.setTimeout(run, 120);
    return () => window.clearTimeout(id);
  }, [edits, pathname]);

  return <style data-fd-edits dangerouslySetInnerHTML={{ __html: css }} />;
}

export function singleTextNode(el: Element): Text | null {
  if (el.children.length) return null;
  const nodes = Array.from(el.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE) as Text[];
  return nodes.length === 1 ? nodes[0] : null;
}

/* ---------- Pick mode ---------- */

export function PickLayer({ onPick, onCancel }: { onPick: (el: Element) => void; onCancel: () => void }) {
  const [hover, setHover] = React.useState<Element | null>(null);
  const rect = useRect(hover);

  React.useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-fd-picking", "");
    const target = (e: Event) => {
      const t = e.target as Element | null;
      return t && t.nodeType === 1 && !t.closest(IN_DEVTOOLS) ? t : null;
    };
    const move = (e: MouseEvent) => setHover(target(e));
    const block = (e: Event) => {
      if (!target(e)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const click = (e: MouseEvent) => {
      const t = target(e);
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      onPick(t);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    document.addEventListener("mousemove", move, true);
    document.addEventListener("pointerdown", block, true);
    document.addEventListener("mousedown", block, true);
    document.addEventListener("click", click, true);
    document.addEventListener("keydown", key, true);
    return () => {
      root.removeAttribute("data-fd-picking");
      document.removeEventListener("mousemove", move, true);
      document.removeEventListener("pointerdown", block, true);
      document.removeEventListener("mousedown", block, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", key, true);
    };
  }, [onPick, onCancel]);

  if (!hover || !rect) return null;
  return <Box rect={rect} label={`${describe(hover)} · ${Math.round(rect.width)}×${Math.round(rect.height)}`} tone="pick" />;
}

export function SelectionBox({ el }: { el: Element }) {
  const rect = useRect(el);
  if (!rect) return null;
  return <Box rect={rect} label={`${Math.round(rect.width)}×${Math.round(rect.height)}`} tone="selected" />;
}

function Box({ rect, label, tone }: { rect: DOMRect; label: string; tone: "pick" | "selected" }) {
  const top = rect.top > 22;
  return (
    <div aria-hidden data-fd-devtools className="pointer-events-none fixed inset-0 z-[58]">
      <div
        className={cn(
          "absolute",
          tone === "pick" ? "bg-[rgb(255_0_92/0.08)] outline-2 outline-[#FF005C]" : "outline-2 outline-dashed outline-[#2563EB]",
        )}
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
      />
      <span
        className={cn(
          "absolute max-w-[320px] truncate rounded px-1.5 py-0.5 font-mono text-[11px] text-white",
          tone === "pick" ? "bg-[#FF005C]" : "bg-[#2563EB]",
        )}
        style={{ left: Math.max(4, rect.left), top: top ? rect.top - 20 : rect.bottom + 4, fontFamily: "ui-monospace, monospace" }}
      >
        {label}
      </span>
    </div>
  );
}

/** Live bounding box of an element (follows scroll, resize and layout changes). */
function useRect(el: Element | null) {
  const [rect, setRect] = React.useState<DOMRect | null>(null);
  React.useEffect(() => {
    if (!el) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the box when nothing is targeted
      setRect(null);
      return;
    }
    let frame = 0;
    let last = "";
    const tick = () => {
      const r = el.isConnected ? el.getBoundingClientRect() : null;
      const key = r ? `${r.left},${r.top},${r.width},${r.height}` : "";
      if (key !== last) {
        last = key;
        setRect(r);
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [el]);
  return rect;
}

/* ---------- Editor ---------- */

type Field =
  | { p: string; l: string; t: "len"; hint?: string; unitless?: boolean }
  | { p: string; l: string; t: "color" }
  | { p: string; l: string; t: "select"; o: [string, string][] }
  | { p: string; l: string; t: "text"; hint?: string }
  | { p: string; l: string; t: "font" }
  | { p: string; l: string; t: "shadow" }
  | { p: string; l: string; t: "opacity" }
  | { p: "padding" | "margin"; l: string; t: "quad" };

const SECTIONS: { title: string; fields: Field[] }[] = [
  {
    title: "Text",
    fields: [
      { p: "font-size", l: "Size", t: "len" },
      { p: "line-height", l: "Line height", t: "len", hint: "e.g. 1.2 or 28px", unitless: true },
      {
        p: "font-weight",
        l: "Weight",
        t: "select",
        o: [["300", "Light"], ["400", "Regular"], ["500", "Medium"], ["600", "Semibold"], ["700", "Bold"], ["800", "Extra bold"]],
      },
      { p: "letter-spacing", l: "Letter spacing", t: "len", hint: "e.g. -0.02em" },
      { p: "color", l: "Text color", t: "color" },
      { p: "font-family", l: "Font", t: "font" },
      { p: "text-align", l: "Align", t: "select", o: [["left", "Left"], ["center", "Center"], ["right", "Right"]] },
      {
        p: "text-transform",
        l: "Case",
        t: "select",
        o: [["none", "As typed"], ["uppercase", "UPPER"], ["lowercase", "lower"], ["capitalize", "Title"]],
      },
      { p: "font-style", l: "Style", t: "select", o: [["normal", "Normal"], ["italic", "Italic"]] },
    ],
  },
  {
    title: "Spacing",
    fields: [
      { p: "padding", l: "Padding (inside)", t: "quad" },
      { p: "margin", l: "Margin (outside)", t: "quad" },
      { p: "gap", l: "Gap between children", t: "len" },
    ],
  },
  {
    title: "Size",
    fields: [
      { p: "width", l: "Width", t: "len", hint: "px, %, auto" },
      { p: "max-width", l: "Max width", t: "len" },
      { p: "height", l: "Height", t: "len" },
      { p: "min-height", l: "Min height", t: "len" },
    ],
  },
  {
    title: "Background",
    fields: [
      { p: "background-color", l: "Background color", t: "color" },
      { p: "background-image", l: "Background image", t: "text", hint: "none, or linear-gradient(…)" },
    ],
  },
  {
    title: "Border & corners",
    fields: [
      { p: "border-radius", l: "Corner radius", t: "len" },
      { p: "border-width", l: "Border width", t: "len" },
      {
        p: "border-style",
        l: "Border style",
        t: "select",
        o: [["none", "None"], ["solid", "Solid"], ["dashed", "Dashed"], ["dotted", "Dotted"]],
      },
      { p: "border-color", l: "Border color", t: "color" },
    ],
  },
  {
    title: "Effects & layout",
    fields: [
      { p: "box-shadow", l: "Shadow", t: "shadow" },
      { p: "opacity", l: "Opacity", t: "opacity" },
      { p: "transform", l: "Transform", t: "text", hint: "e.g. scale(1.05) or translateY(-4px)" },
      {
        p: "display",
        l: "Display",
        t: "select",
        o: [["none", "Hidden"], ["block", "Block"], ["flex", "Flex"], ["grid", "Grid"], ["inline-flex", "Inline"]],
      },
      {
        p: "justify-content",
        l: "Justify",
        t: "select",
        o: [["flex-start", "Start"], ["center", "Center"], ["flex-end", "End"], ["space-between", "Between"]],
      },
      {
        p: "align-items",
        l: "Align items",
        t: "select",
        o: [["flex-start", "Start"], ["center", "Center"], ["flex-end", "End"], ["stretch", "Stretch"]],
      },
    ],
  },
];

const SIDES = ["top", "right", "bottom", "left"] as const;

export function ElementEditor({
  el,
  edits,
  setEdits,
  onSelect,
  onClose,
}: {
  el: Element;
  edits: Edit[];
  setEdits: (e: Edit[]) => void;
  onSelect: (el: Element) => void;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const [scope, setScope] = React.useState<"this" | "all">("this");
  const [where, setWhere] = React.useState<"page" | "all">("page");
  const [, force] = React.useReducer((x: number) => x + 1, 0);

  const cls = classSelector(el);
  const selector = scope === "all" && cls ? cls : pathSelector(el);
  const route = where === "all" ? "*" : pathname;
  const matches = cls ? safeQuery(cls).length : 1;
  const edit = edits.find((e) => e.selector === selector && e.route === route);
  const styles = edit?.styles ?? {};
  const computed = getComputedStyle(el);
  const textNode = singleTextNode(el);

  // Re-read computed values shortly after each change.
  React.useEffect(() => {
    const id = window.setTimeout(force, 30);
    return () => window.clearTimeout(id);
  }, [edits]);

  const save = (next: Partial<Edit>) => {
    const merged: Edit = {
      id: edit?.id ?? Math.random().toString(36).slice(2),
      selector,
      route,
      label: edit?.label ?? `${describe(el)}${scope === "all" && cls ? ` (all ${matches})` : ""}`,
      styles,
      ...(edit?.text !== undefined ? { text: edit.text } : {}),
      ...next,
    };
    const empty = !Object.keys(merged.styles).length && merged.text === undefined;
    const rest = edits.filter((e) => e.id !== merged.id);
    setEdits(empty ? rest : [...rest, merged]);
  };
  /** Set one or more properties at once ("" removes a property). */
  const set = (patch: Record<string, string>) => {
    const s = { ...styles };
    Object.entries(patch).forEach(([p, v]) => {
      if (v.trim()) s[p] = v.trim();
      else delete s[p];
    });
    save({ styles: s });
  };

  const ancestors: Element[] = [];
  for (let n = el.parentElement; n && n !== document.body && ancestors.length < 4; n = n.parentElement) ancestors.unshift(n);

  return (
    <div className="space-y-5">
      {/* Which element */}
      <div className="rounded-xl bg-[#2563EB]/[0.06] p-3">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold">{describe(el)}</p>
            <p className="truncate font-mono text-[11px] text-black/45">
              &lt;{el.tagName.toLowerCase()}&gt; {Array.from(el.classList).slice(0, 4).join(" ")}
            </p>
          </div>
          <button onClick={onClose} aria-label="Deselect" className="grid size-7 place-items-center rounded-full hover:bg-black/5">
            <X className="size-3.5" />
          </button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1 text-[11px]">
          {ancestors.map((a, i) => (
            <button
              key={i}
              onClick={() => onSelect(a)}
              className="rounded-md bg-white px-1.5 py-0.5 font-mono text-black/60 ring-1 ring-black/10 hover:text-black"
            >
              {a.tagName.toLowerCase()}
            </button>
          ))}
          <span className="rounded-md bg-[#2563EB] px-1.5 py-0.5 font-mono text-white">{el.tagName.toLowerCase()}</span>
        </div>
        <div className="mt-2 flex gap-1.5">
          <SmallBtn disabled={!el.parentElement || el.parentElement === document.body} onClick={() => el.parentElement && onSelect(el.parentElement)}>
            <ArrowUpToLine className="size-3" /> Parent
          </SmallBtn>
          <SmallBtn disabled={!el.firstElementChild} onClick={() => el.firstElementChild && onSelect(el.firstElementChild)}>
            <ArrowDownToLine className="size-3" /> First child
          </SmallBtn>
          <SmallBtn disabled={!el.nextElementSibling} onClick={() => el.nextElementSibling && onSelect(el.nextElementSibling)}>
            Next →
          </SmallBtn>
        </div>
      </div>

      {/* Where the edit applies */}
      <div className="space-y-2">
        <Segmented
          label="Apply to"
          value={scope}
          options={[
            ["this", "Only this one"],
            ["all", cls ? `All like it (${matches})` : "All like it (n/a)"],
          ]}
          onChange={(v) => setScope(v === "all" && !cls ? "this" : v)}
        />
        <Segmented
          value={where}
          options={[
            ["page", "This page"],
            ["all", "Every page"],
          ]}
          onChange={setWhere}
        />
        {edit && (
          <button
            onClick={() => setEdits(edits.filter((e) => e.id !== edit.id))}
            className="inline-flex items-center gap-1.5 text-[12px] text-red-600 hover:underline"
          >
            <RotateCcw className="size-3" /> Undo all changes to this selection
          </button>
        )}
      </div>

      {textNode && (
        <Group title="Content">
          <textarea
            rows={2}
            value={edit?.text ?? textNode.nodeValue ?? ""}
            onChange={(e) => save({ text: e.target.value })}
            className="w-full rounded-xl border border-black/10 p-2.5 text-[13px] outline-none focus:border-black"
          />
          {edit?.text !== undefined && (
            <button
              onClick={() => {
                const rest = { ...edit };
                delete rest.text;
                const others = edits.filter((x) => x.id !== edit.id);
                setEdits(Object.keys(rest.styles).length ? [...others, rest] : others);
              }}
              className="text-[11px] text-black/45 underline hover:text-black"
            >
              restore original text
            </button>
          )}
          <p className="text-[11px] text-black/45">For trying copy only. Real text lives in src/lib/data.ts.</p>
        </Group>
      )}

      {SECTIONS.map((s) => (
        <Group key={s.title} title={s.title}>
          {s.fields.map((f) => (
            <FieldRow key={f.p} f={f} styles={styles} computed={computed} set={set} />
          ))}
        </Group>
      ))}
    </div>
  );
}

function FieldRow({
  f,
  styles,
  computed,
  set,
}: {
  f: Field;
  styles: Record<string, string>;
  computed: CSSStyleDeclaration;
  set: (patch: Record<string, string>) => void;
}) {
  const sides = (v: string) => Object.fromEntries(SIDES.map((x) => [`${f.p}-${x}`, v]));
  if (f.t === "quad") {
    const all = SIDES.map((s) => styles[`${f.p}-${s}`]);
    return (
      <div>
        <div className="flex items-center justify-between">
          <SectionLabel>{f.l}</SectionLabel>
          {all.some(Boolean) && (
            <button onClick={() => set(sides(""))} className="text-[11px] text-black/45 underline">
              reset
            </button>
          )}
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          <LenInput
            label="All"
            value=""
            placeholder="all"
            onChange={(v) => set(sides(v))}
          />
          {SIDES.map((s) => (
            <LenInput
              key={s}
              label={s[0].toUpperCase()}
              value={styles[`${f.p}-${s}`] ?? ""}
              placeholder={computed.getPropertyValue(`${f.p}-${s}`)}
              onChange={(v) => set({ [`${f.p}-${s}`]: v })}
            />
          ))}
        </div>
      </div>
    );
  }

  const set1 = (p: string, v: string) => set({ [p]: v });
  const value = styles[f.p] ?? "";
  const current = computed.getPropertyValue(f.p);
  const head = (
    <div className="flex items-center justify-between gap-2">
      <SectionLabel className={cn(value && "text-[#2563EB]")}>
        {f.l}
        {value && " •"}
      </SectionLabel>
      {value && (
        <button onClick={() => set1(f.p, "")} className="text-[11px] text-black/45 underline hover:text-black">
          reset
        </button>
      )}
    </div>
  );

  switch (f.t) {
    case "len":
    case "text":
      return (
        <div>
          {head}
          <LenInput
            className="mt-1.5"
            value={value}
            placeholder={current || f.hint || ""}
            onChange={(v) => set1(f.p, v)}
            wide
            unitless={f.t === "text" || (f.t === "len" && f.unitless)}
          />
        </div>
      );
    case "color":
      return <ColorField label={f.l} hint={value ? "Changed" : "Current"} value={value} fallback={toHex(current)} onChange={(v) => set1(f.p, v)} clearable />;
    case "select":
      return (
        <div>
          {head}
          <div className="mt-1.5 flex flex-wrap gap-1 rounded-xl bg-black/[0.04] p-1">
            {f.o.map(([v, l]) => {
              const on = value ? value === v : current === v;
              return (
                <button
                  key={v}
                  onClick={() => set1(f.p, value === v ? "" : v)}
                  className={cn(
                    "h-7 flex-1 whitespace-nowrap rounded-lg px-2 text-[12px] transition-colors",
                    on && value ? "bg-[#2563EB] font-medium text-white" : on ? "bg-white font-medium shadow-sm" : "text-black/60 hover:text-black",
                  )}
                >
                  {l}
                </button>
              );
            })}
          </div>
        </div>
      );
    case "font":
      return (
        <div>
          {head}
          <select
            value={(Object.keys(FONTS) as BuiltinFont[]).find((k) => FONTS[k].css === value) ?? ""}
            onChange={(e) => set1(f.p, e.target.value ? FONTS[e.target.value as BuiltinFont].css : "")}
            className="mt-1.5 h-9 w-full rounded-lg border border-black/10 bg-white px-2 text-[13px]"
          >
            <option value="">As designed</option>
            {(Object.keys(FONTS) as BuiltinFont[]).map((k) => (
              <option key={k} value={k}>
                {FONTS[k].label}
              </option>
            ))}
          </select>
        </div>
      );
    case "shadow":
      return (
        <div>
          {head}
          <div className="mt-1.5 flex flex-wrap gap-1 rounded-xl bg-black/[0.04] p-1">
            {(Object.keys(SHADOWS) as (keyof typeof SHADOWS)[]).map((k) => (
              <button
                key={k}
                onClick={() => set1(f.p, k === "none" ? "none" : SHADOWS[k].css)}
                className={cn(
                  "h-7 flex-1 rounded-lg px-2 text-[12px]",
                  value === (k === "none" ? "none" : SHADOWS[k].css) ? "bg-[#2563EB] text-white" : "text-black/60 hover:text-black",
                )}
              >
                {SHADOWS[k].label}
              </button>
            ))}
          </div>
          <LenInput className="mt-1.5" value={value} placeholder="or type any box-shadow" onChange={(v) => set1(f.p, v)} wide />
        </div>
      );
    case "opacity": {
      const n = Number(value || current || 1);
      return (
        <div>
          <div className="flex items-center justify-between">
            {head}
          </div>
          <div className="mt-1.5 flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={n}
              onChange={(e) => set1(f.p, e.target.value === "1" ? "" : e.target.value)}
              className="flex-1 accent-[#2563EB]"
            />
            <span className="w-10 text-right font-mono text-[12px]">{Math.round(n * 100)}%</span>
          </div>
        </div>
      );
    }
  }
}

/** Text input for CSS lengths. Arrow keys step numbers (Shift ×10, Alt ×0.1). */
function LenInput({
  value,
  placeholder,
  onChange,
  label,
  className,
  wide,
  unitless,
}: {
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  label?: string;
  className?: string;
  wide?: boolean;
  /** Leave bare numbers alone instead of adding "px". */
  unitless?: boolean;
}) {
  const [draft, setDraft] = React.useState(value);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follow outside changes
    setDraft(value);
  }, [value]);
  const commit = (v: string) => {
    setDraft(v);
    onChange(/^-?\d+(\.\d+)?$/.test(v.trim()) && !unitless ? `${v.trim()}px` : v);
  };
  return (
    <label className={cn("block", className)}>
      {label && <span className="mb-0.5 block text-center text-[10px] font-medium text-black/40">{label}</span>}
      <input
        value={draft}
        placeholder={placeholder}
        spellCheck={false}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => draft !== value && commit(draft)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit(draft);
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            const base = draft || placeholder;
            const m = base.match(/^(-?\d*\.?\d+)([a-z%]*)/);
            if (!m) return;
            e.preventDefault();
            const step = (e.shiftKey ? 10 : e.altKey ? 0.1 : 1) * (e.key === "ArrowUp" ? 1 : -1);
            const n = Math.round((Number(m[1]) + step) * 100) / 100;
            const next = `${n}${m[2] || (unitless ? "" : "px")}`;
            setDraft(next);
            onChange(next);
          }
        }}
        className={cn(
          "h-8 w-full rounded-lg border bg-white px-2 font-mono text-[12px] outline-none placeholder:text-black/30 focus:border-black",
          value ? "border-[#2563EB]/50" : "border-black/10",
          !wide && "text-center",
        )}
      />
    </label>
  );
}

function SmallBtn({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-7 items-center gap-1 rounded-lg bg-white px-2 text-[11.5px] ring-1 ring-black/10 hover:ring-black/30 disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/** List of every saved element edit. */
export function EditsList({
  edits,
  setEdits,
  onPick,
}: {
  edits: Edit[];
  setEdits: (e: Edit[]) => void;
  onPick: () => void;
}) {
  const pathname = usePathname();
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-dashed border-black/20 p-4 text-center">
        <Crosshair className="mx-auto size-5 text-black/50" />
        <p className="mt-2 text-[13px] font-medium">Edit any element on the page</p>
        <p className="mt-1 text-[12px] text-black/55">
          Click “Pick element”, then click a heading, button, card or section. Change its text, size, color, spacing,
          border, shadow and more. Press Esc to stop picking.
        </p>
        <button
          onClick={onPick}
          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-[13px] font-medium text-white hover:bg-[#1D4ED8]"
        >
          <Crosshair className="size-3.5" /> Pick element
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <SectionLabel>Saved edits ({edits.length})</SectionLabel>
          {edits.length > 0 && (
            <button onClick={() => setEdits([])} className="text-[11px] text-red-600 hover:underline">
              Remove all
            </button>
          )}
        </div>
        {edits.length === 0 ? (
          <p className="mt-2 text-[12px] text-black/45">No element edits yet.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {edits.map((e) => {
              const here = e.route === "*" || e.route === pathname;
              const n = Object.keys(e.styles).length + (e.text !== undefined ? 1 : 0);
              return (
                <li key={e.id} className="flex items-center gap-2 rounded-xl border border-black/10 p-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium">{e.label}</span>
                    <span className="block truncate text-[11px] text-black/45">
                      {n} change{n === 1 ? "" : "s"} · {e.route === "*" ? "every page" : e.route}
                      {!here && " (other page)"}
                    </span>
                  </span>
                  <button
                    onClick={() => setEdits(edits.filter((x) => x.id !== e.id))}
                    aria-label={`Remove edit ${e.label}`}
                    className="grid size-7 shrink-0 place-items-center rounded-full text-black/50 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
