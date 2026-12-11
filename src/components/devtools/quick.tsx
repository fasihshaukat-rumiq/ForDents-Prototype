"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Check, Eye, EyeOff, Link2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { ALL_PALETTES } from "@/lib/palettes";
import { LAYOUT_OPTIONS, type LayoutChoices } from "@/lib/layout-settings";
import { HOME_ROUTE, HOME_SECTIONS, HOME_SECTION_IDS } from "@/lib/sections";
import { shareUrl } from "@/lib/share";
import type { Tweaks } from "@/lib/tweaks";
import { Segmented, Toggle } from "./controls";

/*
  The Quick screen: the settings people reach for in a meeting, each with a one-line hint.
  Everything here writes the same settings as the full tabs (nothing new is stored).
*/

type Props = {
  t: Tweaks;
  patch: (p: Partial<Tweaks>) => void;
  changeCount: number;
  onReset: () => void;
  /** Open a full settings tab and scroll to a group. */
  goTo: (tab: "Colors" | "Content" | "Layout", group?: string) => void;
};

const sameColors = (a: Tweaks["colors"], b: Tweaks["colors"]) => (Object.keys(a) as (keyof Tweaks["colors"])[]).every((k) => a[k].toUpperCase() === b[k].toUpperCase());

// Eight well-known palettes, one or two from each style group. All 28 are under Colours.
const FEATURED = ["Clinical teal", "Clinical blue", "Hospital navy", "Mint fresh", "Calm sage", "Pediatric coral", "Black & gold", "Ortho violet"];
const FEATURED_PALETTES = FEATURED.map((n) => ALL_PALETTES.find((p) => p.name === n)).filter((p): p is (typeof ALL_PALETTES)[number] => !!p);

const HERO_NAMES: Record<string, string> = { a: "Price tag", b: "Pick a path", c: "Founder-led", d: "Calculator" };

function Card({ title, hint, children, aside }: { title: string; hint: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-black/10 p-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-[13px] font-semibold">{title}</h3>
          <p className="text-[12px] leading-4 text-black/60">{hint}</p>
        </div>
        {aside}
      </div>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

/** Reset with an in-panel confirmation (no browser dialog). */
export function ResetButton({ count, onReset, className }: { count: number; onReset: () => void; className?: string }) {
  const [ask, setAsk] = React.useState(false);
  if (ask)
    return (
      <span role="alertdialog" aria-label="Confirm reset" className={cn("inline-flex items-center gap-1.5", className)}>
        <span className="text-[12px] text-black/70">Reset {count} change{count === 1 ? "" : "s"}?</span>
        <button
          autoFocus
          onClick={() => {
            setAsk(false);
            onReset();
          }}
          className="h-8 rounded-lg bg-red-700 px-3 text-[12px] font-medium text-white hover:bg-red-800"
        >
          Yes, reset
        </button>
        <button onClick={() => setAsk(false)} className="h-8 rounded-lg px-2.5 text-[12px] hover:bg-black/5">
          Cancel
        </button>
      </span>
    );
  return (
    <button
      onClick={() => setAsk(true)}
      disabled={count === 0}
      className={cn("inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/15 px-3 text-[13px] font-medium hover:bg-black/5 disabled:opacity-45", className)}
    >
      <RotateCcw className="size-3.5" />
      Reset all
    </button>
  );
}

export function QuickScreen({ t, patch, changeCount, onReset, goTo }: Props) {
  const pathname = usePathname();
  const [copied, setCopied] = React.useState(false);
  const [note, setNote] = React.useState("");

  /* Hero and section style share the "layout" setting. */
  const setLayout = <K extends keyof LayoutChoices>(k: K, v: LayoutChoices[K] | undefined) => {
    const next = { ...t.layout };
    if (v === undefined) delete next[k];
    else next[k] = v;
    patch({ layout: next });
  };
  const hero = t.layout.heroOption ?? "a";

  /* Sections on /home */
  const plan = t.sections[HOME_ROUTE];
  const known = new Set(HOME_SECTION_IDS);
  const saved = (plan?.order ?? []).filter((id) => known.has(id));
  const order = [...saved, ...HOME_SECTION_IDS.filter((id) => !saved.includes(id))];
  const hidden = new Set(plan?.hidden ?? []);
  const toggleSection = (id: string) => {
    const h = new Set(hidden);
    if (h.has(id)) h.delete(id);
    else h.add(id);
    const sections = { ...t.sections };
    const isDefault = order.every((x, i) => x === HOME_SECTION_IDS[i]) && h.size === 0;
    if (isDefault) delete sections[HOME_ROUTE];
    else sections[HOME_ROUTE] = { order, ...(h.size ? { hidden: [...h] } : {}) };
    patch({ sections });
  };

  const density = t.density === 0.8 ? "compact" : t.density === 1 ? "comfortable" : t.density === 1.2 ? "spacious" : "custom";
  const textSize = t.bodyScale === 0.92 && t.headingScale === 0.92 ? "smaller" : t.bodyScale === 1 && t.headingScale === 1 ? "normal" : t.bodyScale === 1.08 && t.headingScale === 1.08 ? "larger" : "custom";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(t, pathname));
      setCopied(true);
      setNote("");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setNote("Could not copy. Your browser blocked clipboard access.");
    }
  };

  return (
    <div className="space-y-3">
      <Card title="Colour palette" hint="One click recolours the whole site.">
        <div className="grid grid-cols-4 gap-2">
          {FEATURED_PALETTES.map((p) => {
            const on = sameColors(p.theme, t.colors);
            return (
              <button
                key={p.name}
                onClick={() => patch({ colors: p.theme })}
                aria-pressed={on}
                title={p.name}
                className={cn("flex min-h-[64px] flex-col overflow-hidden rounded-lg border text-left", on ? "border-black ring-1 ring-black" : "border-black/10 hover:border-black/30")}
              >
                <span className="flex h-6 w-full shrink-0">
                  <span className="flex-[3]" style={{ background: p.theme.brand }} />
                  <span className="flex-1" style={{ background: p.theme.glow }} />
                  <span className="flex-1" style={{ background: p.theme.mist }} />
                </span>
                <span className="flex flex-1 items-center gap-0.5 px-1.5 py-1 text-[11px] leading-[13px]">
                  <span className="flex-1">{p.name}</span>
                  {on && <Check className="size-3 shrink-0" aria-hidden />}
                </span>
              </button>
            );
          })}
        </div>
        <button onClick={() => goTo("Colors", "Palettes")} className="mt-2 inline-flex min-h-8 items-center text-[12px] font-medium text-[#1D4ED8] underline">
          See all {ALL_PALETTES.length} palettes and custom colours
        </button>
      </Card>

      <Card title="Hero option" hint="The first screen visitors see. A is the current one.">
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Hero option">
          {(["a", "b", "c", "d"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setLayout("heroOption", k === "a" ? undefined : k)}
              aria-pressed={hero === k}
              className={cn("flex min-h-[56px] flex-col items-center justify-center rounded-lg border px-1 py-1 text-center", hero === k ? "border-black bg-black text-white" : "border-black/15 hover:border-black/40")}
            >
              <span className="text-[15px] font-semibold uppercase leading-5">{k}</span>
              <span className="text-[11px] leading-3">{HERO_NAMES[k]}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card title="Section style" hint="Current sections, or the equipment-brand versions of five sections.">
        <Segmented
          value={t.layout.sectionStyle ?? "current"}
          options={[
            ["current", "Current"],
            ["brand", LAYOUT_OPTIONS.sectionStyle.options[0][1]],
          ]}
          onChange={(v) => setLayout("sectionStyle", v === "brand" ? "brand" : undefined)}
        />
      </Card>

      <Card title="Sections on the home page" hint="Tap a section to show or hide it. Hidden ones are crossed out.">
        <ul className="flex flex-wrap gap-1.5">
          {order.map((id) => {
            const off = hidden.has(id);
            const label = HOME_SECTIONS.find((s) => s.id === id)?.label ?? id;
            return (
              <li key={id}>
                <button
                  onClick={() => toggleSection(id)}
                  aria-pressed={!off}
                  className={cn("inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[12px]", off ? "border-black/10 bg-black/[0.04] text-black/60 line-through" : "border-black/20 hover:border-black/50")}
                >
                  {off ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
                  <span>{label}</span>
                  <span className="sr-only">{off ? "hidden, press to show" : "shown, press to hide"}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <button onClick={() => goTo("Content", "Sections on /home")} className="mt-2 inline-flex min-h-8 items-center text-[12px] font-medium text-[#1D4ED8] underline">
          Change the order of sections
        </button>
      </Card>

      <Card title="Spacing" hint="How much air there is between sections.">
        <Segmented
          value={density}
          options={[
            ["compact", "Compact"],
            ["comfortable", "Comfortable"],
            ["spacious", "Spacious"],
          ]}
          onChange={(v) => patch({ density: v === "compact" ? 0.8 : v === "spacious" ? 1.2 : 1 })}
        />
        {density === "custom" && <p className="mt-1.5 text-[12px] text-black/60">Set to a custom value in Layout and spacing.</p>}
      </Card>

      <Card title="Text size" hint="Makes headings and paragraphs a little smaller or larger.">
        <Segmented
          value={textSize}
          options={[
            ["smaller", "Smaller"],
            ["normal", "Normal"],
            ["larger", "Larger"],
          ]}
          onChange={(v) => {
            const s = v === "smaller" ? 0.92 : v === "larger" ? 1.08 : 1;
            patch({ bodyScale: s, headingScale: s });
          }}
        />
        {textSize === "custom" && <p className="mt-1.5 text-[12px] text-black/60">Set to a custom value in Fonts and text sizes.</p>}
      </Card>

      <Toggle label="Animations" hint="Turn off to present with nothing moving." on={t.motion} onChange={(v) => patch({ motion: v })} />
      <Toggle label="Presenting mode" hint="Hides every “Sample” tag so the page looks final." on={t.presenting} onChange={(v) => patch({ presenting: v })} />

      <Card title="Share link" hint="Copies a link that opens this page with your changes.">
        <button onClick={copyLink} className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0B1114] text-[13px] font-medium text-white hover:bg-black">
          {copied ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
          {copied ? "Link copied" : "Copy share link"}
        </button>
        <p role="status" className="min-h-0 text-[12px] text-red-700">
          {note}
        </p>
      </Card>

      <Card title="Reset" hint={changeCount ? "Puts the whole site back to the original design. You can undo it." : "Nothing has been changed yet."}>
        <ResetButton count={changeCount} onReset={onReset} />
      </Card>
    </div>
  );
}
