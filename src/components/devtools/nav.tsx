"use client";

import * as React from "react";
import {
  Accessibility,
  Building2,
  ChevronDown,
  ChevronRight,
  Code2,
  Crosshair,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  FileText,
  MousePointerClick,
  Palette,
  Search,
  Shapes,
  Sparkles,
  Type,
  Wand2,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { groupKey, setPanelPrefs, usePanelPrefs } from "@/lib/panel-prefs";
import { searchSettings, type Entry } from "./search-index";
import { SECTIONS, TAB_INFO, VIEW_LABEL, type PanelTab, type View } from "./views";

export { SECTIONS, ALL_TABS, TAB_INFO, VIEW_LABEL } from "./views";
export type { PanelTab, View } from "./views";

const ICONS: Record<PanelTab, React.ComponentType<{ className?: string }>> = {
  Looks: Wand2,
  Colors: Palette,
  Typography: Type,
  "Shape & depth": Shapes,
  Components: MousePointerClick,
  "Icons & media": ImageIcon,
  Brand: Building2,
  Layout: LayoutDashboard,
  Content: FileText,
  Motion: Sparkles,
  Accessibility,
  Versions: History,
  Element: Crosshair,
  Export: Code2,
  Debug: Wrench,
};

/** Open a group on the current screen (by its title), scroll to it and outline it briefly. */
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
    el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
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

/* ---------- Search (⌘K) ---------- */

export function SearchBox({ onJump, searchRef }: { onJump: (e: Entry) => void; searchRef: React.RefObject<HTMLInputElement | null> }) {
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const results = React.useMemo(() => searchSettings(q), [q]);
  const open = q.trim().length > 0;

  const pick = (e: Entry) => {
    setQ("");
    setActive(0);
    onJump(e);
  };

  return (
    <div className="relative shrink-0 border-b border-black/10 px-3 py-2.5">
      <Search className="pointer-events-none absolute left-5.5 top-1/2 size-3.5 -translate-y-1/2 text-black/55" aria-hidden />
      <input
        ref={searchRef}
        role="combobox"
        aria-label="Search settings"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && results[active] ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        value={q}
        placeholder="Search every setting  ⌘K"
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
        <ul id={listId} role="listbox" aria-label="Matching settings" className="absolute inset-x-3 top-[calc(100%-6px)] z-10 max-h-64 overflow-y-auto rounded-xl border border-black/10 bg-white p-1 shadow-[0_12px_30px_rgba(0,0,0,0.15)]">
          {results.length === 0 && <li className="px-3 py-2 text-[12px] text-black/60">No setting matches “{q}”.</li>}
          {results.map((r, i) => (
            <li key={`${r.tab}-${r.label}`} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <button
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(r)}
                tabIndex={-1}
                className={cn("flex w-full items-baseline gap-2 rounded-lg px-3 py-1.5 text-left", i === active ? "bg-black/[0.06]" : "hover:bg-black/[0.04]")}
              >
                <span className="min-w-0 flex-1 truncate text-[13px]">{r.label}</span>
                <span className="shrink-0 text-[11px] text-black/60">
                  {VIEW_LABEL[r.tab]}
                  {r.group ? ` › ${r.group}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- The three top buttons: Quick | All settings | Changes ---------- */

export function ViewTabs({ view, setView, changeCount }: { view: View; setView: (v: View) => void; changeCount: number }) {
  const current: "Quick" | "All" | "Changes" = view === "Quick" ? "Quick" : view === "Changes" ? "Changes" : "All";
  const items: ["Quick" | "All" | "Changes", string][] = [
    ["Quick", "Quick"],
    ["All", "All settings"],
    ["Changes", changeCount ? `Changes (${changeCount})` : "Changes"],
  ];
  return (
    <div role="tablist" aria-label="Dev Tools screens" className="grid shrink-0 grid-cols-3 gap-1 px-3 pt-2.5">
      {items.map(([v, label]) => (
        <button
          key={v}
          role="tab"
          aria-selected={current === v}
          onClick={() => setView(v)}
          className={cn(
            "h-9 rounded-lg text-[13px] font-medium transition-colors",
            current === v ? "bg-black text-white" : "text-black/70 hover:bg-black/5 hover:text-black",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/* ---------- All settings: one list with section headers, nothing scrolls sideways or is cut off ---------- */

export function AllSettings({ onOpen, editsCount }: { onOpen: (t: PanelTab) => void; editsCount: number }) {
  const prefs = usePanelPrefs();
  const advKey = groupKey("all", "Advanced");
  const advOpen = prefs.open[advKey] ?? false;
  return (
    <nav aria-label="All settings" className="space-y-5">
      {SECTIONS.map((s) => {
        const advanced = s.name.startsWith("Advanced");
        const showRows = !advanced || advOpen;
        return (
          <section key={s.name}>
            {advanced ? (
              <button
                onClick={() => setPanelPrefs({ open: { ...prefs.open, [advKey]: !advOpen } })}
                aria-expanded={advOpen}
                className="flex min-h-8 w-full items-center gap-1.5 text-left text-[11px] font-semibold uppercase tracking-wider text-black/60 hover:text-black"
              >
                {advOpen ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                {s.name}
              </button>
            ) : (
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-black/60">{s.name}</h3>
            )}
            {showRows && (
              <ul className={cn("mt-1.5 divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10")}>
                {s.tabs.map((id) => {
                  const Icon = ICONS[id];
                  return (
                    <li key={id}>
                      <button onClick={() => onOpen(id)} className="flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left hover:bg-black/[0.03]">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-black/[0.05]">
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium">
                            {TAB_INFO[id].label}
                            {id === "Element" && editsCount > 0 && <span className="ml-1.5 rounded-full bg-[#2563EB]/10 px-1.5 text-[11px] text-[#1D4ED8]">{editsCount}</span>}
                          </span>
                          <span className="block text-[12px] leading-4 text-black/60">{TAB_INFO[id].hint}</span>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-black/40" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </nav>
  );
}
