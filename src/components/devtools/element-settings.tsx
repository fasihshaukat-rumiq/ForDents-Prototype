"use client";

import * as React from "react";
import { Crosshair } from "lucide-react";
import type { Edit } from "@/lib/tweaks";
import { CollapsibleGroup, GroupScope, OnlyGroups } from "./controls";
import { ElementEditor, describe } from "./inspector";
import { TAB_INFO, type PanelTab } from "./views";

/*
  "Pick element": after picking, show only the settings that affect that element, using the real controls.
  The rules look at what the element is (button, heading, card, photo, …) and at its computed corners and shadow.
*/

type Hit = { tab: PanelTab; groups: string[] };

export function settingsFor(el: Element): { kinds: string[]; hits: Hit[] } {
  const kinds: string[] = [];
  const map = new Map<PanelTab, Set<string>>();
  const add = (tab: PanelTab, ...groups: string[]) => {
    const s = map.get(tab) ?? new Set<string>();
    groups.forEach((g) => s.add(g));
    map.set(tab, s);
  };

  const tag = el.tagName.toLowerCase();
  const cs = getComputedStyle(el);
  const button = el.closest('button, a[class*="rounded-"]');
  const isButton = !!button && /bg-|border/.test(button.getAttribute("class") ?? "");
  const hasText = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.nodeValue ?? "").trim().length > 0);

  if (isButton) {
    kinds.push("Button");
    add("Components", "Buttons");
    add("Shape & depth", "Corners", "Button text");
    add("Colors", "Brand and accent");
    add("Motion", "States");
  } else if (el.closest("input, textarea, select")) {
    kinds.push("Form field");
    add("Components", "Inputs");
    add("Shape & depth", "Corners");
    add("Motion", "States");
  } else if (/^h[1-4]$/.test(tag)) {
    kinds.push(`Heading ${tag[1]}`);
    add("Typography", "Fonts", "Overall sizes and weights", `Heading ${tag[1]}`);
    add("Colors", "Text");
  } else if (tag === "a") {
    kinds.push("Link");
    add("Typography", "Links");
    add("Colors", "Brand and accent");
  } else if (tag === "svg" || el.closest("svg")) {
    kinds.push("Icon");
    add("Icons & media", "Icons");
    add("Colors", "Brand and accent");
  } else if (el.closest("[data-fd-media]") || tag === "img" || tag === "video") {
    kinds.push("Photo or clip");
    add("Icons & media", "Photos and clips", "Swap a photo or clip");
  } else if (el.matches(".fd-card")) {
    kinds.push("Card");
    add("Components", "Cards");
    add("Shape & depth", "Corners", "Borders", "Shadows and depth");
  } else if (el.closest("header") && (tag === "header" || el.matches('[class*="sticky"]'))) {
    kinds.push("Header");
    add("Components", "Header", "Mobile menu");
  } else if (tag === "footer" || el.closest("footer") === el) {
    kinds.push("Footer");
    add("Components", "Footer");
  } else if (el.id === "faq" || el.closest("#faq")) {
    kinds.push("FAQ");
    add("Components", "FAQ accordion");
    add("Typography", "Overall sizes and weights");
  } else if (tag === "section" || tag === "main" || el.matches('[class*="bg-mist"],[class*="bg-night"]')) {
    kinds.push("Section");
    add("Colors", "Section backgrounds");
    add("Layout", "Spacing", "Width");
  } else if (hasText) {
    kinds.push("Text");
    add("Typography", "Overall sizes and weights", "Body");
    add("Colors", "Text");
  } else {
    kinds.push("Box");
    add("Layout", "Spacing");
    add("Colors", "Section backgrounds");
  }

  // Anything with rounded corners or a shadow also follows those settings.
  const radius = parseFloat(cs.borderTopLeftRadius);
  if (radius > 0 && !map.get("Shape & depth")?.has("Corners")) add("Shape & depth", "Corners");
  if (cs.boxShadow && cs.boxShadow !== "none") add("Shape & depth", "Shadows and depth");

  return { kinds, hits: [...map.entries()].map(([tab, g]) => ({ tab, groups: [...g] })) };
}

export function PickedScreen({
  el,
  renderTab,
  edits,
  setEdits,
  onSelect,
  onClose,
  onPick,
}: {
  el: Element;
  renderTab: (tab: PanelTab) => React.ReactNode;
  edits: Edit[];
  setEdits: (e: Edit[]) => void;
  onSelect: (el: Element) => void;
  onClose: () => void;
  onPick: () => void;
}) {
  const { kinds, hits } = React.useMemo(() => settingsFor(el), [el]);
  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-[#2563EB]/[0.07] p-3">
        <p className="text-[13px] font-semibold">{describe(el)}</p>
        <p className="mt-0.5 text-[12px] text-black/70">
          Type: <strong>{kinds.join(", ")}</strong>. Only the settings that change it are shown below.
        </p>
        <button onClick={onPick} className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-2.5 text-[12px] font-medium ring-1 ring-black/15 hover:bg-black/5">
          <Crosshair className="size-3.5" aria-hidden /> Pick a different element
        </button>
      </div>

      {hits.map((h) => (
        <section key={h.tab} aria-label={TAB_INFO[h.tab].label}>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-black/60">{TAB_INFO[h.tab].label}</h3>
          <GroupScope.Provider value={`picked-${h.tab}`}>
            <OnlyGroups titles={h.groups}>{renderTab(h.tab)}</OnlyGroups>
          </GroupScope.Provider>
        </section>
      ))}

      <CollapsibleGroup title="Fine-tune just this element (CSS)" defaultOpen={false}>
        <ElementEditor el={el} edits={edits} setEdits={setEdits} onSelect={onSelect} onClose={onClose} />
      </CollapsibleGroup>
    </div>
  );
}
