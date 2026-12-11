"use client";

import * as React from "react";
import { Check, ClipboardPaste } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEFAULT_TWEAKS, fontCss, KEEP_ON_LOOK, LOOKS, SHADOWS, normalizeTweaks, type Tweaks } from "@/lib/tweaks";
import { CollapsibleGroup, CopyButton, Segmented, Slider, Toggle } from "./controls";
import { LayoutChoicesGroup } from "./layout-choices";

const D = DEFAULT_TWEAKS;
const pct = (v: number) => `${Math.round(v * 100)}%`;

export type TabProps = { t: Tweaks; patch: (p: Partial<Tweaks>) => void };

/* ---------- Looks ---------- */

export function LooksTab({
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
        A style preset changes many settings at once. Fine-tune it in the other settings.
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

export function LayoutTab({ t, patch }: TabProps) {
  return (
    <div className="space-y-6">
      <LayoutChoicesGroup t={t} patch={patch} />
      <CollapsibleGroup title="Spacing">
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
      </CollapsibleGroup>
      <CollapsibleGroup title="Width">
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
      </CollapsibleGroup>
      <CollapsibleGroup title="Image placeholders">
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
      </CollapsibleGroup>
    </div>
  );
}

/* ---------- Debug ---------- */

export function DebugTab({
  t,
  patch,
  setTweaks,
}: TabProps & { setTweaks: (t: Tweaks) => void }) {
  return (
    <div className="space-y-6">
      <CollapsibleGroup title="Overlays">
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
      </CollapsibleGroup>
      <ImportExport tweaks={t} onImport={setTweaks} />
      <CollapsibleGroup title="Shortcuts">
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
            <Kbd>Alt</Kbd> + <Kbd>T</Kbd> edit text on the page
          </li>
          <li>
            <Kbd>Ctrl/⌘</Kbd> + <Kbd>Z</Kbd> undo (<Kbd>Shift</Kbd> to redo)
          </li>
          <li>
            <Kbd>Esc</Kbd> stop picking
          </li>
          <li>
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> in a size box: step by 1 (Shift 10, Alt
            0.1)
          </li>
        </ul>
      </CollapsibleGroup>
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
    <CollapsibleGroup title="Share settings">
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
      <p className="text-[12px] text-black/60">
        Developers: “Copy styles for developers” (under Advanced) gives the CSS to paste into globals.css, so a look becomes the real design.
      </p>
    </CollapsibleGroup>
  );
}
