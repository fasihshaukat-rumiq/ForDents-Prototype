"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Check, Eye, ScanSearch, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLES, type Edit, type Tweaks } from "@/lib/tweaks";
import { MIN_TARGET, cssVarHex, fixColor, grade, headingOutline, scanContrast, smallTargets, type Finding, type HeadingItem } from "@/lib/a11y";
import { contrastRatio } from "@/lib/color";
import { CollapsibleGroup, Segmented, Toggle } from "./controls";
import { describe, pathSelector } from "./inspector";

type Props = {
  t: Tweaks;
  patch: (p: Partial<Tweaks>) => void;
  targetsOn: boolean;
  setTargetsOn: (v: boolean) => void;
};

/** Scroll to an element and flash it (styled by A11yLayer). */
function flash(el: Element) {
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  el.setAttribute("data-fd-flash", "");
  window.setTimeout(() => el.removeAttribute("data-fd-flash"), 2200);
}

export type Pair = {
  id: string;
  label: string;
  fg: string;
  bg: string;
  change: "fg" | "bg";
  apply: (t: Tweaks, hex: string) => Partial<Tweaks>;
};

export const PAIRS: Pair[] = [
  { id: "ink", label: "Main text on page", fg: "--fd-ink", bg: "--fd-surface", change: "fg", apply: (t, h) => ({ colors: { ...t.colors, ink: h } }) },
  { id: "ink2", label: "Secondary text on page", fg: "--color-ink-2", bg: "--fd-surface", change: "fg", apply: (t, h) => ({ shades: { ...t.shades, "ink-2": h } }) },
  { id: "ink3", label: "Muted text on page", fg: "--color-ink-3", bg: "--fd-surface", change: "fg", apply: (t, h) => ({ shades: { ...t.shades, "ink-3": h } }) },
  { id: "inkmist", label: "Main text on soft background", fg: "--fd-ink", bg: "--fd-mist", change: "fg", apply: (t, h) => ({ colors: { ...t.colors, ink: h } }) },
  { id: "ink2mist", label: "Secondary text on soft background", fg: "--color-ink-2", bg: "--fd-mist", change: "fg", apply: (t, h) => ({ shades: { ...t.shades, "ink-2": h } }) },
  { id: "brandlink", label: "Brand links on page", fg: "--fd-brand", bg: "--fd-surface", change: "fg", apply: (t, h) => ({ colors: { ...t.colors, brand: h } }) },
  { id: "whitebrand", label: "White text on brand buttons", fg: "#FFFFFF", bg: "--fd-brand", change: "bg", apply: (t, h) => ({ colors: { ...t.colors, brand: h } }) },
  { id: "glownight", label: "Accent on dark sections", fg: "--fd-glow", bg: "--fd-night", change: "fg", apply: (t, h) => ({ colors: { ...t.colors, glow: h } }) },
  ...ROLES.filter((r) => r.key !== "info").map<Pair>((r) => ({
    id: `role-${r.key}`,
    label: `${r.label} colour on page`,
    fg: r.fallback,
    bg: "--fd-surface",
    change: "fg",
    apply: (t, h) => ({ roles: { ...t.roles, [r.key]: h } }),
  })),
];

export const resolve = (v: string) => (v.startsWith("#") ? v : cssVarHex(v));

function Badge({ ratio }: { ratio: number }) {
  const g = grade(ratio);
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
        g === "Fail" ? "bg-red-100 text-red-800" : g === "Large only" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800",
      )}
    >
      {g}
    </span>
  );
}

function ColourPairs({ t, patch }: Pick<Props, "t" | "patch">) {
  const [rows, setRows] = React.useState<{ pair: Pair; fg: string; bg: string; ratio: number }[]>([]);
  React.useEffect(() => {
    const id = window.setTimeout(() => {
      setRows(
        PAIRS.map((pair) => {
          // Role colours: the chosen colour, or the site's own default.
          const roleKey = pair.id.startsWith("role-") ? (pair.id.slice(5) as keyof Tweaks["roles"]) : null;
          const fg = roleKey ? (t.roles[roleKey] ?? pair.fg) : resolve(pair.fg);
          const bg = resolve(pair.bg);
          return { pair, fg, bg, ratio: contrastRatio(fg, bg) };
        }),
      );
    }, 90);
    return () => window.clearTimeout(id);
  }, [t]);

  const fixOne = (r: (typeof rows)[number]) => {
    const target = 4.5;
    const hex = r.pair.change === "fg" ? fixColor(r.fg, r.bg, target) : fixColor(r.bg, r.fg, target);
    patch(r.pair.apply(t, hex));
  };
  const failing = rows.filter((r) => r.ratio < 4.5);

  return (
    <>
      <div className="space-y-1.5">
        {rows.map((r) => (
          <div key={r.pair.id} className="flex items-center gap-2 rounded-xl border border-black/10 p-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg text-[13px] font-semibold" style={{ background: r.bg, color: r.fg }} aria-hidden>
              Aa
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-medium">{r.pair.label}</span>
              <span className="block font-mono text-[11px] text-black/50">{r.ratio.toFixed(2)} : 1</span>
            </span>
            <Badge ratio={r.ratio} />
            {r.ratio < 4.5 && (
              <button onClick={() => fixOne(r)} className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0B1114] px-2.5 text-[12px] font-medium text-white hover:bg-black">
                <Wand2 className="size-3" /> Fix
              </button>
            )}
          </div>
        ))}
      </div>
      {failing.length > 0 && (
        <button
          onClick={() => {
            let next = t;
            failing.forEach((r) => {
              const hex = r.pair.change === "fg" ? fixColor(r.fg, r.bg, 4.5) : fixColor(r.bg, r.fg, 4.5);
              next = { ...next, ...r.pair.apply(next, hex) };
            });
            patch(next);
          }}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-black/15 text-[13px] font-medium hover:bg-black/5"
        >
          <Wand2 className="size-3.5" /> Fix all {failing.length}
        </button>
      )}
      <p className="text-[11px] text-black/50">AA needs 4.5 : 1 for normal text. Fixes nudge only the colour that fails, as little as possible. Undo is on the Versions tab.</p>
    </>
  );
}

function PageScan({ t, patch }: Pick<Props, "t" | "patch">) {
  const pathname = usePathname();
  const [found, setFound] = React.useState<Finding[] | null>(null);
  const [msg, setMsg] = React.useState("");

  const run = () => {
    setMsg("");
    // Disabled controls are exempt from WCAG contrast rules, so they are left out.
    const exempt = (el: Element) => !!el.closest('[disabled], [aria-disabled="true"], fieldset:disabled');
    const list: Finding[] = [];
    scanContrast().forEach((f) => {
      const others = f.others.filter((el) => !exempt(el));
      if (!others.length) return;
      const dropped = f.others.length - others.length;
      list.push({ ...f, others, el: exempt(f.el) ? others[0] : f.el, count: Math.max(others.length, f.count - dropped) });
    });
    setFound(list);
  };

  const fixFinding = (f: Finding) => {
    const hex = fixColor(f.fg, f.bg, f.required);
    // If the failing colour is one of the site's colours, fix that colour so every use follows.
    const tokens: [string, string, (h: string) => Partial<Tweaks>][] = [
      [resolve("--color-ink-2"), "ink-2", (h) => ({ shades: { ...t.shades, "ink-2": h } })],
      [resolve("--color-ink-3"), "ink-3", (h) => ({ shades: { ...t.shades, "ink-3": h } })],
      [resolve("--fd-brand"), "brand", (h) => ({ colors: { ...t.colors, brand: h } })],
      [resolve("--fd-glow"), "glow", (h) => ({ colors: { ...t.colors, glow: h } })],
    ];
    const tok = tokens.find(([h]) => h.toUpperCase() === f.fg.toUpperCase());
    if (tok) {
      patch(tok[2](hex));
      setMsg(`Changed the ${tok[1]} colour, so every use of it follows.`);
    } else {
      const edits: Edit[] = [...t.edits];
      f.others.forEach((el) => {
        const selector = pathSelector(el);
        const i = edits.findIndex((e) => e.selector === selector && e.route === pathname);
        const base: Edit = i >= 0 ? edits[i] : { id: Math.random().toString(36).slice(2), selector, route: pathname, label: `Contrast · ${describe(el)}`, styles: {} };
        const next = { ...base, styles: { ...base.styles, color: hex } };
        if (i >= 0) edits[i] = next;
        else edits.push(next);
      });
      patch({ edits });
      setMsg(`Added a text colour edit to ${f.others.length} element${f.others.length === 1 ? "" : "s"} on this page (see the Element tab).`);
    }
    window.setTimeout(run, 200);
  };

  return (
    <>
      <button onClick={run} className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0B1114] text-[13px] font-medium text-white hover:bg-black">
        <ScanSearch className="size-3.5" /> Scan this page
      </button>
      <p role="status" className="min-h-4 text-[11px] text-black/55">
        {msg}
      </p>
      {found && found.length === 0 && (
        <p className="flex items-center gap-1.5 rounded-xl bg-emerald-50 p-3 text-[12px] text-emerald-800">
          <Check className="size-4" /> No text below AA found on what is rendered now. Text over photos and gradients can’t be measured.
        </p>
      )}
      {found?.map((f, i) => (
        <div key={i} className="flex items-center gap-2 rounded-xl border border-black/10 p-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg text-[13px] font-semibold" style={{ background: f.bg, color: f.fg }} aria-hidden>
            Aa
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-medium">“{f.text}”</span>
            <span className="block text-[11px] text-black/50">
              {f.ratio.toFixed(2)} : 1 (needs {f.required}) · {f.count} place{f.count === 1 ? "" : "s"}
            </span>
          </span>
          <button onClick={() => flash(f.el)} aria-label="Show on page" className="grid size-8 place-items-center rounded-lg hover:bg-black/5">
            <Eye className="size-3.5" />
          </button>
          <button onClick={() => fixFinding(f)} className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0B1114] px-2.5 text-[12px] font-medium text-white hover:bg-black">
            <Wand2 className="size-3" /> Fix
          </button>
        </div>
      ))}
    </>
  );
}

function Targets({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  const [list, setList] = React.useState<Element[]>([]);
  React.useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => setList(smallTargets()), 800);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- measure the page right away
    setList(smallTargets());
    return () => window.clearInterval(id);
  }, [on]);
  return (
    <>
      <Toggle label="Highlight small tap targets" hint={`Buttons and links under ${MIN_TARGET}px, outlined on the page`} on={on} onChange={set} />
      {on && (
        <>
          <p role="status" className="text-[12px] font-medium">
            {list.length === 0 ? "No small targets found on screen." : `${list.length} small target${list.length === 1 ? "" : "s"} on this page`}
          </p>
          <ul className="space-y-1">
            {list.slice(0, 12).map((el, i) => {
              const r = el.getBoundingClientRect();
              return (
                <li key={i} className="flex items-center gap-2 rounded-lg border border-black/10 px-2.5 py-1.5 text-[12px]">
                  <span className="min-w-0 flex-1 truncate">{describe(el)}</span>
                  <span className="font-mono text-[11px] text-black/50">
                    {Math.round(r.width)}×{Math.round(r.height)}
                  </span>
                  <button onClick={() => flash(el)} aria-label="Show on page" className="grid size-7 place-items-center rounded-md hover:bg-black/5">
                    <Eye className="size-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="text-[11px] text-black/50">Inline links inside sentences are exempt. Hidden menu items count only while they are visible.</p>
        </>
      )}
    </>
  );
}

function Outline() {
  const [data, setData] = React.useState<{ items: HeadingItem[]; notes: string[] } | null>(null);
  const refresh = () => setData(headingOutline());
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the page once the group opens
    refresh();
  }, []);
  if (!data) return null;
  return (
    <>
      {data.notes.map((n) => (
        <p key={n} role="note" className="rounded-xl bg-amber-50 p-2.5 text-[12px] text-amber-900">
          {n}
        </p>
      ))}
      <ul className="space-y-0.5">
        {data.items.map((h, i) => (
          <li key={i} style={{ paddingLeft: (h.level - 1) * 12 }}>
            <button onClick={() => flash(h.el)} className="flex w-full items-baseline gap-2 rounded-md px-2 py-1 text-left text-[12px] hover:bg-black/5">
              <span className={cn("shrink-0 rounded px-1 font-mono text-[10px]", h.skipped ? "bg-amber-200 text-amber-900" : "bg-black/[0.06] text-black/60")}>H{h.level}</span>
              <span className="truncate">{h.text || "(empty heading)"}</span>
            </button>
          </li>
        ))}
      </ul>
      <button onClick={refresh} className="text-[12px] text-black/60 underline hover:text-black">
        Refresh outline
      </button>
    </>
  );
}

export function A11yTab({ t, patch, targetsOn, setTargetsOn }: Props) {
  const noFocus = t.interact.focus.width === 0;
  return (
    <div className="space-y-4">
      {noFocus && <p role="alert" className="rounded-xl bg-red-50 p-3 text-[12px] text-red-800">The keyboard focus ring is set to “none”. Keyboard users can’t see where they are. Change it in Motion &gt; States.</p>}

      <CollapsibleGroup title="Colour contrast">
        <ColourPairs t={t} patch={patch} />
      </CollapsibleGroup>

      <CollapsibleGroup title="Scan this page" defaultOpen={false}>
        <PageScan t={t} patch={patch} />
      </CollapsibleGroup>

      <CollapsibleGroup title="Tap targets" defaultOpen={false}>
        <Targets on={targetsOn} set={setTargetsOn} />
      </CollapsibleGroup>

      <CollapsibleGroup title="Heading outline" defaultOpen={false}>
        <Outline />
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Preview as another visitor"
        changed={!!t.interact.reducedPreview || t.mode !== "light"}
        onReset={() => patch({ mode: "light", interact: { ...t.interact, reducedPreview: undefined } })}
        defaultOpen={false}
      >
        <Toggle
          label="Reduced motion"
          hint="Fades only, no movement or effects (what visitors with the OS setting see)"
          on={!!t.interact.reducedPreview}
          onChange={(v) => patch({ interact: { ...t.interact, reducedPreview: v || undefined } })}
        />
        <Segmented
          label="Dark mode · Preview"
          value={t.mode}
          options={[
            ["light", "Light"],
            ["dark", "Dark"],
          ]}
          onChange={(v) => patch({ mode: v })}
        />
        <p className="text-[11px] text-black/50">Reload a page to see its reveal animations again after changing this. Journey and FAQ pieces follow once they use the same hook.</p>
      </CollapsibleGroup>
    </div>
  );
}
