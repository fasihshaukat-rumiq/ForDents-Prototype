"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { SHADOWS, DEFAULT_TWEAKS } from "@/lib/tweaks";
import { DEPTH_LEVELS, groupChanged, shadowCss, type DepthKey, type ShadowLayer } from "@/lib/ui-settings";
import { CollapsibleGroup, ColorField, Segmented, Slider, Toggle } from "./controls";
import { OptRange, useUiSetter, type UiProps } from "./ui-helpers";

const D = DEFAULT_TWEAKS;
const pct = (v: number) => `${Math.round(v * 100)}%`;

function Preview() {
  return (
    <div className="rounded-xl bg-black/[0.03] p-4">
      <div className="fd-card shadow-card rounded-card border border-line bg-surface p-4 text-ink">
        <p className="text-[13px] font-semibold">Preview card</p>
        <p className="mt-1 text-[12px] text-ink-2">Uses the same settings as the page.</p>
        <div className="mt-3 flex gap-2">
          <span className="inline-flex h-8 items-center rounded-btn bg-brand px-3 text-[12px] font-semibold text-white">Button</span>
          <span className="inline-flex h-8 flex-1 items-center rounded-control border border-line px-2 text-[12px] text-ink-3">Input</span>
        </div>
      </div>
    </div>
  );
}

function LayerEditor({ layer, onChange, onRemove, n }: { layer: ShadowLayer; onChange: (l: ShadowLayer) => void; onRemove?: () => void; n: number }) {
  return (
    <div className="space-y-3 rounded-xl border border-black/10 p-3">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-semibold">Layer {n}</p>
        {onRemove && (
          <button onClick={onRemove} aria-label={`Remove layer ${n}`} className="grid size-8 place-items-center rounded-md hover:bg-black/5">
            <Trash2 className="size-3.5" />
          </button>
        )}
      </div>
      <Slider label="Distance down" value={layer.y} min={-20} max={80} step={1} format={(v) => `${v}px`} onChange={(y) => onChange({ ...layer, y })} />
      <Slider label="Blur" value={layer.blur} min={0} max={120} step={1} format={(v) => `${v}px`} onChange={(blur) => onChange({ ...layer, blur })} />
      <Slider label="Spread" value={layer.spread} min={-20} max={30} step={1} format={(v) => `${v}px`} onChange={(spread) => onChange({ ...layer, spread })} />
      <Slider label="Strength" value={layer.alpha} min={0} max={0.6} step={0.01} format={pct} onChange={(alpha) => onChange({ ...layer, alpha })} />
      <ColorField label="Colour" value={layer.color} onChange={(color) => onChange({ ...layer, color })} />
    </div>
  );
}

export function ShapeTab(props: UiProps) {
  const { t, patch } = props;
  const set = useUiSetter(props);
  const ui = t.ui;
  const setDepth = (k: DepthKey, layers: ShadowLayer[] | undefined) => {
    const depth = { ...ui.depth };
    if (layers && layers.length) depth[k] = layers;
    else delete depth[k];
    patch({ ui: { ...ui, depth } });
  };

  const cornersChanged = t.radius !== D.radius || t.shape !== D.shape || groupChanged(ui.radii);
  const bordersChanged = t.borderWidth !== D.borderWidth || t.lineStrength !== D.lineStrength;
  const depthChanged = t.shadow !== D.shadow || t.lift !== D.lift || Object.keys(ui.depth).length > 0 || ui.glass !== undefined;
  const btnChanged = t.btnWeight !== D.btnWeight || t.btnUpper !== D.btnUpper;

  return (
    <div className="space-y-4">
      <Preview />

      <CollapsibleGroup
        title="Corners"
        changed={cornersChanged}
        onReset={() => patch({ radius: D.radius, shape: D.shape, ui: { ...ui, radii: {} } })}
      >
        <Slider label="All corners" value={t.radius} min={0} max={2} step={0.05} format={pct} defaultValue={D.radius} onChange={(v) => patch({ radius: v })} />
        <Segmented
          label="Buttons and inputs"
          value={t.shape}
          options={[
            ["auto", "As designed"],
            ["pill", "Pill"],
            ["rounded", "Rounded"],
            ["square", "Square"],
          ]}
          onChange={(v) => patch({ shape: v })}
        />
        <p className="text-[11px] text-black/50">Corner size per type, in pixels at 100% roundness:</p>
        <OptRange label="Cards" value={ui.radii.card} start={22} min={0} max={60} step={1} format={(v) => `${v}px`} onChange={(v) => set("radii", { card: v })} />
        <OptRange label="Large panels" value={ui.radii.panel} start={28} min={0} max={80} step={1} format={(v) => `${v}px`} onChange={(v) => set("radii", { panel: v })} />
        <OptRange label="Inputs" value={ui.radii.control} start={12} min={0} max={40} step={1} format={(v) => `${v}px`} onChange={(v) => set("radii", { control: v })} />
        <OptRange label="Buttons" value={ui.radii.btn} start={12} min={0} max={40} step={1} format={(v) => `${v}px`} onChange={(v) => set("radii", { btn: v })} />
        <p className="text-[11px] text-black/50">Photo corners are on the Icons and media tab. A button or input size here replaces the pill/rounded choice above.</p>
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Borders"
        changed={bordersChanged}
        onReset={() => patch({ borderWidth: D.borderWidth, lineStrength: D.lineStrength })}
        defaultOpen={false}
      >
        <Segmented
          label="Card border width"
          value={String(t.borderWidth)}
          options={[
            ["0", "None"],
            ["1", "1px"],
            ["1.5", "1.5px"],
            ["2", "2px"],
            ["3", "3px"],
          ]}
          onChange={(v) => patch({ borderWidth: Number(v) })}
        />
        <Slider label="Border darkness" value={t.lineStrength} min={4} max={45} step={1} format={(v) => `${v}%`} defaultValue={D.lineStrength} onChange={(v) => patch({ lineStrength: v })} />
        <p className="text-[11px] text-black/50">Dashed or dotted card borders are on the Components tab.</p>
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Shadows and depth"
        changed={depthChanged}
        onReset={() => patch({ shadow: D.shadow, lift: D.lift, ui: { ...ui, depth: {}, glass: undefined } })}
      >
        <Segmented
          label="Card shadow preset"
          value={t.shadow}
          options={(Object.keys(SHADOWS) as (keyof typeof SHADOWS)[]).map((k) => [k, SHADOWS[k].label])}
          onChange={(v) => patch({ shadow: v })}
        />
        <Slider label="Card hover lift" value={t.lift} min={0} max={8} step={1} format={(v) => (v === 0 ? "Off" : `${v}px`)} defaultValue={D.lift} onChange={(v) => patch({ lift: v })} />
        <p className="text-[11px] text-black/50">Shadow builder. Each level can have up to three layers. A custom level replaces the preset for that level.</p>
        {DEPTH_LEVELS.map((lv) => {
          const layers = ui.depth[lv.key];
          return (
            <div key={lv.key} className="space-y-3 rounded-xl border border-black/10 p-3">
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold">{lv.label}</p>
                  <p className="text-[11px] text-black/50">{lv.hint}</p>
                </div>
                {layers ? (
                  <button onClick={() => setDepth(lv.key, undefined)} className="text-[11px] text-black/50 underline hover:text-black">
                    reset
                  </button>
                ) : (
                  <button onClick={() => setDepth(lv.key, lv.start)} className="inline-flex h-8 items-center rounded-lg border border-black/15 px-3 text-[12px] hover:bg-black/5">
                    Customise
                  </button>
                )}
              </div>
              {layers && (
                <>
                  <div className="grid h-16 place-items-center rounded-lg bg-black/[0.04]">
                    <div className="h-8 w-28 rounded-lg bg-white" style={{ boxShadow: shadowCss(layers) }} aria-label="Shadow preview" role="img" />
                  </div>
                  {layers.map((l, i) => (
                    <LayerEditor
                      key={i}
                      n={i + 1}
                      layer={l}
                      onChange={(nl) => setDepth(lv.key, layers.map((x, j) => (j === i ? nl : x)))}
                      onRemove={layers.length > 1 ? () => setDepth(lv.key, layers.filter((_, j) => j !== i)) : undefined}
                    />
                  ))}
                  {layers.length < 3 && (
                    <button
                      onClick={() => setDepth(lv.key, [...layers, { y: 2, blur: 6, spread: 0, color: "#0B1114", alpha: 0.08 }])}
                      className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-black/20 text-[12px] hover:bg-black/[0.03]"
                    >
                      <Plus className="size-3.5" /> Add a layer
                    </button>
                  )}
                </>
              )}
            </div>
          );
        })}
        <OptRange label="Glass blur strength" value={ui.glass} start={24} min={0} max={40} step={1} format={(v) => `${v}px`} onChange={(v) => patch({ ui: { ...ui, glass: v } })} />
        <p className="text-[11px] text-black/50">Glass blur applies to the header and any blurred surface.</p>
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Button text"
        changed={btnChanged}
        onReset={() => patch({ btnWeight: D.btnWeight, btnUpper: D.btnUpper })}
        defaultOpen={false}
      >
        <Segmented
          label="Weight"
          value={t.btnWeight}
          options={[
            ["auto", "As designed"],
            ["400", "Regular"],
            ["500", "Medium"],
            ["600", "Semibold"],
            ["700", "Bold"],
          ]}
          onChange={(v) => patch({ btnWeight: v })}
        />
        <Toggle label="Uppercase" hint="Pill buttons such as “Book a call”" on={t.btnUpper} onChange={(v) => patch({ btnUpper: v })} />
      </CollapsibleGroup>
    </div>
  );
}

