"use client";

import * as React from "react";
import {
  ArrowLeftRight,
  Check,
  ClipboardPaste,
  Crosshair,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_TWEAKS,
  fontCss,
  KEEP_ON_LOOK,
  LOOKS,
  SHADOWS,
  normalizeTweaks,
  type Tweaks,
} from "@/lib/tweaks";
import { useTweaks } from "./tweaks-provider";
import { BreakpointBadge, GridOverlay } from "./overlays";
import {
  CopyButton,
  Group,
  SectionLabel,
  Segmented,
  Slider,
  Toggle,
} from "./controls";
import { exportCss } from "@/lib/export";
import { ThemeStyle } from "./theme-style";
import { BrandTab } from "./brand-tab";
import { LayoutChoicesGroup } from "./layout-choices";
import { PanelNav, jumpToGroup, type PanelTab } from "./nav";
import type { Entry } from "./search-index";
import { ComponentsTab } from "./components-tab";
import { ShapeTab } from "./shape-tab";
import { IconsMediaTab } from "./icons-tab";
import { MotionTab } from "./motion-tab";
import { A11yTab } from "./a11y-tab";
import { A11yLayer } from "./a11y-layer";
import { ExportTab } from "./export-tab";
import { ColorsTab } from "./colors-tab";
import { TypographyTab } from "./type-tab";
import { ContentTab } from "./content-tab";
import { VersionsTab } from "./versions-tab";
import { InlineTextEditor } from "./inline-edit";
import {
  EditsApplier,
  EditsList,
  ElementEditor,
  PickLayer,
  SelectionBox,
} from "./inspector";

/*
  Developer-only design panel. Site-wide settings write CSS variables on <html>
  (lib/tweaks.ts); the Element tab adds CSS rules for single elements
  (inspector.tsx). Everything is saved in localStorage. Remove before launch.
*/

type Tab = PanelTab;


const D = DEFAULT_TWEAKS;
const DEMO_KEY = "fordents-demo-v1";
const pct = (v: number) => `${Math.round(v * 100)}%`;

export function DevTools() {
  const { tweaks: t, patch, reset, setTweaks, undo, redo } = useTweaks();
  const [inlineEdit, setInlineEdit] = React.useState(false);
  const [targetsOn, setTargetsOn] = React.useState(false);

  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState<Tab>("Brand");
  const [side, setSide] = React.useState<"left" | "right">("left");
  const [picking, setPicking] = React.useState(false);
  const [selected, setSelected] = React.useState<Element | null>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const jump = React.useCallback((e: Entry) => {
    setTab(e.tab);
    setPicking(false);
    window.setTimeout(() => jumpToGroup(e.group), 120);
  }, []);

  const changed = JSON.stringify(t) !== JSON.stringify(D);
  const setEdits = React.useCallback(
    (edits: Tweaks["edits"]) => patch({ edits }),
    [patch],
  );

  const onPick = React.useCallback((el: Element) => {
    setSelected(el);
    setPicking(false);
    setOpen(true);
    setTab("Element");
  }, []);
  const stopPicking = React.useCallback(() => setPicking(false), []);

  // Drop the selection if the element leaves the page (e.g. switching variants).
  React.useEffect(() => {
    if (!selected) return;
    const id = window.setInterval(
      () => !selected.isConnected && setSelected(null),
      500,
    );
    return () => window.clearInterval(id);
  }, [selected]);

  const exitInline = React.useCallback(() => setInlineEdit(false), []);

  // Keyboard: Alt+D toggles the panel, Alt+E starts picking, Alt+T edits text,
  // Ctrl/Cmd+Z and Shift+Z undo and redo while the panel is open.
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (open && (e.metaKey || e.ctrlKey) && !e.altKey && e.code === "KeyK") {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }
      if (open && (e.metaKey || e.ctrlKey) && !e.altKey && e.code === "KeyZ") {
        const el = e.target as HTMLElement | null;
        const typing = el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
        if (!typing) {
          e.preventDefault();
          if (e.shiftKey) redo();
          else undo();
        }
        return;
      }
      if (!e.altKey) return;
      if (e.code === "KeyT") {
        e.preventDefault();
        setPicking(false);
        setInlineEdit((v) => !v);
      }
      if (e.code === "KeyD") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.code === "KeyE") {
        e.preventDefault();
        setInlineEdit(false);
        setOpen(true);
        setTab("Element");
        setPicking(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, undo, redo]);

  // Demo mode hides the launcher for presenting: open any page with ?demo=1
  // (?demo=0 brings it back). Alt+D still opens the panel.
  const [demo, setDemo] = React.useState(false);
  React.useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("demo");
    if (q === "1" || q === "0") localStorage.setItem(DEMO_KEY, q);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read after hydration
    setDemo(localStorage.getItem(DEMO_KEY) === "1");
  }, []);

  const pos = side === "left" ? "left-5" : "right-5";

  return (
    <>
      <ThemeStyle tweaks={t} />
      {(targetsOn || (open && tab === "Accessibility")) && <A11yLayer targets={targetsOn} />}
      <EditsApplier edits={t.edits} />
      <InlineTextEditor active={inlineEdit} onExit={exitInline} edits={t.edits} setEdits={setEdits} />
      {t.grid && <GridOverlay />}
      {t.breakpoint && <BreakpointBadge />}
      {picking && <PickLayer onPick={onPick} onCancel={stopPicking} />}
      {selected && !picking && open && tab === "Element" && (
        <SelectionBox el={selected} />
      )}

      <div
        data-fd-devtools
        className="fd-devtools"
        style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}
      >
        {!demo && (
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Dev Tools"
            title="Dev Tools (Alt+D)"
            className={cn(
              "fixed bottom-20 max-md:bottom-[calc(88px+env(safe-area-inset-bottom))] z-[60] inline-flex h-11 items-center gap-2 rounded-full border border-black/10 bg-white pl-3 pr-4 text-[14px] font-medium text-[#0B1114] shadow-[0_10px_30px_rgba(0,0,0,0.15)] transition-transform hover:-translate-y-0.5",
              pos,
            )}
          >
            <span className="flex -space-x-1">
              {(["brand", "glow", "night"] as const).map((k) => (
                <span
                  key={k}
                  className="size-4 rounded-full ring-2 ring-white"
                  style={{ background: t.colors[k] }}
                />
              ))}
            </span>
            Dev Tools
            {changed && (
              <span
                className="size-1.5 rounded-full bg-amber-500"
                aria-label="Changed from default"
              />
            )}
          </button>
        )}

        {inlineEdit && (
          <div className="fixed left-1/2 top-4 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#0B1114] py-2 pl-4 pr-2 text-[13px] text-white shadow-xl">
            <span className="size-2 rounded-full bg-[#2563EB]" aria-hidden />
            Click any text to edit it · Enter saves · Esc cancels
            <button onClick={exitInline} className="rounded-full bg-white/15 px-3 py-1 text-[12px] hover:bg-white/25">
              Done
            </button>
          </div>
        )}

        {picking && (
          <div className="fixed left-1/2 top-4 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#0B1114] py-2 pl-4 pr-2 text-[13px] text-white shadow-xl">
            <Crosshair className="size-4 text-[#FF5C8A]" />
            Click any element to edit it
            <button
              onClick={stopPicking}
              className="rounded-full bg-white/15 px-3 py-1 text-[12px] hover:bg-white/25"
            >
              Esc · Cancel
            </button>
          </div>
        )}

        {open && (
          <div
            role="dialog"
            aria-label="Dev Tools"
            className={cn(
              "fixed bottom-34 max-md:bottom-[calc(144px+env(safe-area-inset-bottom))] z-[60] flex max-h-[calc(100dvh-9.5rem)] max-md:max-h-[calc(100dvh-11rem-env(safe-area-inset-bottom))] w-[min(420px,calc(100vw-40px))] flex-col overflow-hidden rounded-2xl border border-black/10 bg-white text-[#0B1114] shadow-[0_24px_60px_rgba(0,0,0,0.2)] animate-in fade-in slide-in-from-bottom-2 duration-200",
              pos,
            )}
          >
            {/* Header */}
            <div className="flex shrink-0 items-center gap-2 border-b border-black/10 px-4 py-3">
              <SlidersHorizontal className="size-4" />
              <p className="flex-1 text-[14px] font-semibold">Dev Tools</p>
              <button
                onClick={() => {
                  setOpen(true);
                  setTab("Element");
                  setPicking((p) => !p);
                }}
                title="Pick an element to edit (Alt+E)"
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium",
                  picking
                    ? "bg-[#FF005C] text-white"
                    : "bg-[#2563EB]/10 text-[#2563EB] hover:bg-[#2563EB]/15",
                )}
              >
                <Crosshair className="size-3.5" />
                {picking ? "Picking…" : "Pick element"}
              </button>
              <button
                onClick={() =>
                  setSide((s) => (s === "left" ? "right" : "left"))
                }
                aria-label="Move panel to the other side"
                title="Move panel to the other side"
                className="grid size-8 place-items-center rounded-full hover:bg-black/5"
              >
                <ArrowLeftRight className="size-4" />
              </button>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close Dev Tools"
                className="grid size-8 place-items-center rounded-full hover:bg-black/5"
              >
                <X className="size-4" />
              </button>
            </div>

            <PanelNav tab={tab} setTab={setTab} editsCount={t.edits.length} onJump={jump} searchRef={searchRef} />

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {tab === "Content" && (
                <ContentTab
                  t={t}
                  patch={patch}
                  onEditText={() => {
                    setPicking(false);
                    setInlineEdit(true);
                  }}
                />
              )}
              {tab === "Versions" && <VersionsTab t={t} setTweaks={setTweaks} />}
              {tab === "Looks" && <LooksTab t={t} setTweaks={setTweaks} />}
              {tab === "Brand" && <BrandTab t={t} patch={patch} />}
              {tab === "Colors" && <ColorsTab t={t} patch={patch} />}
              {tab === "Components" && <ComponentsTab t={t} patch={patch} />}
              {tab === "Shape & depth" && <ShapeTab t={t} patch={patch} />}
              {tab === "Icons & media" && <IconsMediaTab t={t} patch={patch} />}
              {tab === "Typography" && <TypographyTab t={t} patch={patch} />}
              {tab === "Motion" && <MotionTab t={t} patch={patch} />}
              {tab === "Accessibility" && <A11yTab t={t} patch={patch} targetsOn={targetsOn} setTargetsOn={setTargetsOn} />}
              {tab === "Export" && <ExportTab t={t} />}
              {tab === "Layout" && <LayoutTab t={t} patch={patch} />}
              {tab === "Element" &&
                (selected ? (
                  <ElementEditor
                    el={selected}
                    edits={t.edits}
                    setEdits={setEdits}
                    onSelect={setSelected}
                    onClose={() => setSelected(null)}
                  />
                ) : (
                  <EditsList
                    edits={t.edits}
                    setEdits={setEdits}
                    onPick={() => setPicking(true)}
                  />
                ))}
              {tab === "Debug" && (
                <DebugTab t={t} patch={patch} setTweaks={setTweaks} />
              )}
            </div>

            {/* Footer */}
            <div className="flex shrink-0 gap-2 border-t border-black/10 p-3">
              <button
                onClick={() => {
                  if (
                    window.confirm(
                      "Reset every setting and remove all element edits?",
                    )
                  ) {
                    reset();
                    setSelected(null);
                  }
                }}
                disabled={!changed}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] hover:bg-black/5 disabled:opacity-40"
              >
                <RotateCcw className="size-3.5" />
                Reset all
              </button>
              <CopyButton
                className="ml-auto"
                label="Copy CSS"
                text={() => exportCss(t)}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

type TabProps = { t: Tweaks; patch: (p: Partial<Tweaks>) => void };

/* ---------- Looks ---------- */

function LooksTab({
  t,
  setTweaks,
}: {
  t: Tweaks;
  setTweaks: (t: Tweaks) => void;
}) {
  const keep = Object.fromEntries(KEEP_ON_LOOK.map((k) => [k, t[k]]));
  return (
    <div className="space-y-2">
      <p className="text-[12px] text-black/55">
        A look changes many settings at once. Fine-tune it in the other tabs.
        Element edits are kept.
      </p>
      {LOOKS.map((l) => {
        const next = normalizeTweaks({ ...D, ...l.tweaks, ...keep });
        const on = JSON.stringify(next) === JSON.stringify(t);
        const c = next.colors;
        return (
          <button
            key={l.name}
            onClick={() => setTweaks(next)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors",
              on
                ? "border-black ring-1 ring-black"
                : "border-black/10 hover:border-black/30",
            )}
          >
            <span
              className="grid size-11 shrink-0 place-items-center text-[15px] font-semibold text-white"
              style={{
                background: c.brand,
                borderRadius: next.shape === "pill" ? 999 : 12 * next.radius,
                fontFamily: fontCss(next.headingFont),
                boxShadow: SHADOWS[next.shadow].css,
              }}
            >
              Aa
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold">{l.name}</span>
              <span className="block truncate text-[12px] text-black/55">
                {l.desc}
              </span>
            </span>
            {on && <Check className="size-4 shrink-0" />}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Layout ---------- */

function LayoutTab({ t, patch }: TabProps) {
  return (
    <div className="space-y-6">
      <LayoutChoicesGroup t={t} patch={patch} />
      <Group title="Spacing">
        <Slider
          label="Space between sections"
          value={t.density}
          min={0.6}
          max={1.4}
          step={0.05}
          format={(v) =>
            `${v < 0.9 ? "Compact" : v > 1.1 ? "Spacious" : "Comfortable"} · ${pct(v)}`
          }
          defaultValue={D.density}
          onChange={(v) => patch({ density: v })}
        />
        <Slider
          label="All padding & gaps"
          value={t.space}
          min={0.75}
          max={1.25}
          step={0.05}
          format={pct}
          defaultValue={D.space}
          onChange={(v) => patch({ space: v })}
        />
        <p className="text-[11px] text-black/45">
          “All padding & gaps” also scales button heights, icon boxes and card
          padding.
        </p>
      </Group>
      <Group title="Width">
        <Segmented
          label="Content width"
          value={String(t.container)}
          options={[
            ["1080", "1080"],
            ["1200", "1200"],
            ["1320", "1320"],
            ["1440", "1440"],
            ["1560", "1560"],
          ]}
          onChange={(v) => patch({ container: Number(v) })}
        />
      </Group>
      <Group title="Image placeholders">
        <Segmented
          value={t.placeholder}
          options={[
            ["dots", "Dots"],
            ["grid", "Grid"],
            ["lines", "Lines"],
            ["plain", "Plain"],
          ]}
          onChange={(v) => patch({ placeholder: v })}
        />
      </Group>
    </div>
  );
}

/* ---------- Debug ---------- */

function DebugTab({
  t,
  patch,
  setTweaks,
}: TabProps & { setTweaks: (t: Tweaks) => void }) {
  return (
    <div className="space-y-6">
      <Group title="Overlays">
        <div className="space-y-2">
          <Toggle
            label="Layout grid"
            hint="12 columns at the content width"
            on={t.grid}
            onChange={(v) => patch({ grid: v })}
          />
          <Toggle
            label="Outline every element"
            hint="Spot spacing and alignment issues"
            on={t.outlines}
            onChange={(v) => patch({ outlines: v })}
          />
          <Toggle
            label="Breakpoint badge"
            hint="Screen width and Tailwind breakpoint"
            on={t.breakpoint}
            onChange={(v) => patch({ breakpoint: v })}
          />
        </div>
      </Group>
      <ImportExport tweaks={t} onImport={setTweaks} />
      <Group title="Shortcuts">
        <ul className="space-y-1 text-[12px] text-black/60">
          <li>
            <Kbd>Alt</Kbd> + <Kbd>D</Kbd> open or close Dev Tools
          </li>
          <li>
            <Kbd>Alt</Kbd> + <Kbd>E</Kbd> pick an element to edit
          </li>
          <li>
            <Kbd>Ctrl/⌘</Kbd> + <Kbd>K</Kbd> search settings
          </li>
          <li>
            <Kbd>Esc</Kbd> stop picking
          </li>
          <li>
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> in a size box: step by 1 (Shift 10, Alt
            0.1)
          </li>
        </ul>
      </Group>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-black/15 bg-black/[0.03] px-1.5 py-0.5 font-mono text-[11px]">
      {children}
    </kbd>
  );
}

function ImportExport({
  tweaks,
  onImport,
}: {
  tweaks: Tweaks;
  onImport: (t: Tweaks) => void;
}) {
  const [text, setText] = React.useState("");
  const [msg, setMsg] = React.useState("");
  return (
    <Group title="Share settings">
      <p className="text-[12px] text-black/55">
        Copy the JSON to send your whole setup (including element edits) to a
        teammate, or paste theirs to load it.
      </p>
      <CopyButton
        label="Copy JSON"
        dark={false}
        text={() => JSON.stringify(tweaks, null, 2)}
      />
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setMsg("");
        }}
        placeholder="Paste settings JSON here"
        rows={4}
        className="w-full rounded-xl border border-black/10 p-2.5 font-mono text-[11px] outline-none focus:border-black"
      />
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            try {
              onImport(normalizeTweaks(JSON.parse(text)));
              setMsg("Loaded.");
              setText("");
            } catch {
              setMsg("That isn't valid JSON.");
            }
          }}
          disabled={!text.trim()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/10 px-3 text-[13px] hover:bg-black/5 disabled:opacity-40"
        >
          <ClipboardPaste className="size-3.5" />
          Load settings
        </button>
        <span aria-live="polite" className="text-[12px] text-black/55">
          {msg}
        </span>
      </div>
      <SectionLabel className="pt-2">Copy CSS</SectionLabel>
      <p className="text-[12px] text-black/55">
        The “Copy CSS” button below gives the variables (and element edits) to
        paste into globals.css, so a look becomes the real design.
      </p>
    </Group>
  );
}
