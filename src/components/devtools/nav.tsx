"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { searchSettings, type Entry } from "./search-index";

export const SECTIONS = [
  { name: "Design", tabs: ["Brand", "Colors", "Typography", "Shape & depth", "Components", "Icons & media"] },
  { name: "Page", tabs: ["Layout", "Content"] },
  { name: "Behaviour", tabs: ["Motion", "Accessibility"] },
  { name: "Tools", tabs: ["Element", "Looks", "Versions", "Export", "Debug"] },
] as const;

export type PanelTab = (typeof SECTIONS)[number]["tabs"][number];
export const ALL_TABS: PanelTab[] = SECTIONS.flatMap((s) => [...s.tabs]);

/** Open a group on the current tab (by its title), scroll to it and outline it briefly. */
export function jumpToGroup(title: string | undefined) {
  if (!title) return;
  const panel = document.querySelector("[data-fd-devtools] [role=dialog]") ?? document;
  const toggle = Array.from(panel.querySelectorAll<HTMLElement>("button[aria-expanded]")).find((b) => b.textContent?.replace("▶", "").trim().startsWith(title));
  const target =
    toggle?.closest("section") ??
    Array.from(panel.querySelectorAll<HTMLElement>("section > p")).find((p) => p.textContent?.trim() === title)?.closest("section");
  if (toggle && toggle.getAttribute("aria-expanded") === "false") toggle.click();
  const el = (target ?? toggle) as HTMLElement | null;
  if (!el) return;
  window.setTimeout(() => {
    el.scrollIntoView({ block: "start", behavior: "smooth" });
    const prev = { outline: el.style.outline, offset: el.style.outlineOffset, radius: el.style.borderRadius };
    el.style.outline = "2px solid #2563EB";
    el.style.outlineOffset = "4px";
    el.style.borderRadius = "10px";
    window.setTimeout(() => {
      el.style.outline = prev.outline;
      el.style.outlineOffset = prev.offset;
      el.style.borderRadius = prev.radius;
    }, 1800);
  }, 60);
}

export function PanelNav({
  tab,
  setTab,
  editsCount,
  onJump,
  searchRef,
}: {
  tab: PanelTab;
  setTab: (t: PanelTab) => void;
  editsCount: number;
  onJump: (e: Entry) => void;
  searchRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const results = React.useMemo(() => searchSettings(q), [q]);
  const section = SECTIONS.find((s) => (s.tabs as readonly string[]).includes(tab)) ?? SECTIONS[0];
  const open = q.trim().length > 0;

  const pick = (e: Entry) => {
    setQ("");
    setActive(0);
    onJump(e);
  };

  return (
    <div className="shrink-0 border-b border-black/10">
      <div className="relative px-3 pt-2.5">
        <Search className="pointer-events-none absolute left-5.5 top-1/2 mt-[2px] size-3.5 -translate-y-1/2 text-black/40" aria-hidden />
        <input
          ref={searchRef}
          role="combobox"
          aria-label="Search settings"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && results[active] ? `${listId}-${active}` : undefined}
          aria-autocomplete="list"
          value={q}
          placeholder="Search settings  ⌘K"
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && results[active]) {
              e.preventDefault();
              pick(results[active]);
            } else if (e.key === "Escape" && q) {
              e.preventDefault();
              e.stopPropagation();
              setQ("");
            }
          }}
          className="h-9 w-full rounded-lg border border-black/15 bg-black/[0.02] pl-8 pr-3 text-[13px] outline-none focus:border-black focus:bg-white"
        />
        {open && (
          <ul id={listId} role="listbox" aria-label="Matching settings" className="absolute inset-x-3 top-[calc(100%-2px)] z-10 max-h-64 overflow-y-auto rounded-xl border border-black/10 bg-white p-1 shadow-[0_12px_30px_rgba(0,0,0,0.15)]">
            {results.length === 0 && <li className="px-3 py-2 text-[12px] text-black/50">No setting matches “{q}”.</li>}
            {results.map((r, i) => (
              <li key={`${r.tab}-${r.label}`} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <button
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(r)}
                  tabIndex={-1}
                  className={cn("flex w-full items-baseline gap-2 rounded-lg px-3 py-1.5 text-left", i === active ? "bg-black/[0.06]" : "hover:bg-black/[0.04]")}
                >
                  <span className="min-w-0 flex-1 truncate text-[13px]">{r.label}</span>
                  <span className="shrink-0 text-[11px] text-black/45">
                    {r.tab}
                    {r.group ? ` › ${r.group}` : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div role="group" aria-label="Sections" className="flex gap-1 px-3 pt-2.5">
        {SECTIONS.map((s) => (
          <button
            key={s.name}
            aria-pressed={s.name === section.name}
            onClick={() => s.name !== section.name && setTab(s.tabs[0])}
            className={cn(
              "h-7 flex-1 rounded-full text-[12px] font-medium transition-colors",
              s.name === section.name ? "bg-black/[0.08] text-black" : "text-black/50 hover:bg-black/5 hover:text-black",
            )}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div role="tablist" aria-label={`${section.name} settings`} className="flex gap-1 overflow-x-auto px-3 py-2">
        {section.tabs.map((x) => (
          <button
            key={x}
            role="tab"
            aria-selected={tab === x}
            onClick={() => setTab(x)}
            className={cn("h-8 shrink-0 rounded-lg px-2.5 text-[13px] transition-colors", tab === x ? "bg-black text-white" : "text-black/60 hover:bg-black/5 hover:text-black")}
          >
            {x}
            {x === "Element" && editsCount > 0 && (
              <span className={cn("ml-1 rounded-full px-1.5 text-[10px]", tab === x ? "bg-white/20" : "bg-[#2563EB]/10 text-[#2563EB]")}>{editsCount}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
