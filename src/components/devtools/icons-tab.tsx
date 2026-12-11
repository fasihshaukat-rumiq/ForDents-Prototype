"use client";

import * as React from "react";
import { PHASES } from "@/lib/data";
import { DEFAULT_PHASE_ICONS, DEFAULT_STAGE_ICONS, ICON_CHOICES, STAGE_IDS, STAGE_LABELS } from "@/lib/icon-set";
import { MEDIA, type MediaKey } from "@/lib/media";
import { HTTPS_URL, groupChanged } from "@/lib/ui-settings";
import { CollapsibleGroup, ColorField } from "./controls";
import { Choice, OptRange, useUiSetter, type UiProps } from "./ui-helpers";

const NAMES = Object.keys(ICON_CHOICES).sort();

function IconPicker({ t, patch, kind }: UiProps & { kind: "phase" | "stage" }) {
  const choice = t.ui.icons[kind];
  const rows: { id: string; label: string; icon: React.ElementType }[] =
    kind === "phase"
      ? PHASES.map((p) => ({ id: p, label: p, icon: ICON_CHOICES[choice[p]] ?? DEFAULT_PHASE_ICONS[p] }))
      : STAGE_IDS.map((s) => ({ id: s, label: STAGE_LABELS[s], icon: ICON_CHOICES[choice[s]] ?? DEFAULT_STAGE_ICONS[s] }));
  const set = (id: string, name: string) => {
    const map = { ...choice };
    if (name) map[id] = name;
    else delete map[id];
    patch({ ui: { ...t.ui, icons: { ...t.ui.icons, [kind]: map } } });
  };
  return (
    <div className="space-y-2">
      {rows.map(({ id, label, icon: Icon }) => {
        const sid = `fd-icon-${kind}-${id.replace(/\W/g, "")}`;
        return (
          <div key={id} className="flex items-center gap-3 rounded-xl border border-black/10 p-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-black/[0.04]">
              <Icon className="size-4" aria-hidden />
            </span>
            <label htmlFor={sid} className="min-w-0 flex-1 truncate text-[13px] font-medium">
              {label}
            </label>
            <select
              id={sid}
              value={choice[id] ?? ""}
              onChange={(e) => set(id, e.target.value)}
              className="h-9 w-[140px] rounded-lg border border-black/15 bg-white px-2 text-[12px]"
            >
              <option value="">As designed</option>
              {NAMES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        );
      })}
    </div>
  );
}

function MediaSwap({ t, patch }: UiProps) {
  const swaps = t.ui.media.swaps;
  const [bad, setBad] = React.useState<string | null>(null);
  const keys = Object.keys(MEDIA) as MediaKey[];
  const setSwap = (k: string, v: string) => {
    const next = { ...swaps };
    if (v) next[k] = v;
    else delete next[k];
    patch({ ui: { ...t.ui, media: { ...t.ui.media, swaps: next } } });
  };
  return (
    <div className="space-y-2">
      <p className="text-[11px] text-black/50">
        Paste a link to a photo (https). Clips need a direct .mp4 or .webm link. Files are linked, never copied. Use the same type as the one you replace.
      </p>
      {keys.map((k) => {
        const m = MEDIA[k];
        const id = `fd-media-${k}`;
        return (
          <div key={k} className="rounded-xl border border-black/10 p-2.5">
            <label htmlFor={id} className="flex items-center gap-2 text-[12px] font-medium">
              <span className="rounded bg-black/[0.06] px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-black/55">{m.kind === "video" ? "Clip" : "Photo"}</span>
              <span className="min-w-0 flex-1 truncate">{m.alt}</span>
              {swaps[k] && <span className="size-1.5 rounded-full bg-amber-500" role="img" aria-label="Changed from default" />}
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id={id}
                defaultValue={swaps[k] ?? ""}
                key={swaps[k] ?? "none"}
                placeholder={m.src.slice(0, 48) + "…"}
                spellCheck={false}
                aria-invalid={bad === k || undefined}
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (!v) {
                    setBad(null);
                    return setSwap(k, "");
                  }
                  if (!HTTPS_URL.test(v)) return setBad(k);
                  setBad(null);
                  setSwap(k, v);
                }}
                className="h-9 min-w-0 flex-1 rounded-lg border border-black/15 px-2.5 font-mono text-[11px] outline-none focus:border-black aria-[invalid=true]:border-red-500"
              />
              {swaps[k] && (
                <button onClick={() => setSwap(k, "")} className="h-9 rounded-lg px-2.5 text-[12px] underline hover:bg-black/5">
                  reset
                </button>
              )}
            </div>
            {bad === k && <p role="alert" className="mt-1 text-[11px] text-red-700">Use a full https:// link with no spaces.</p>}
          </div>
        );
      })}
    </div>
  );
}

export function IconsMediaTab(props: UiProps) {
  const { t, patch } = props;
  const set = useUiSetter(props);
  const ui = t.ui;
  const m = ui.media;
  const iconsChanged = ui.icons.stroke !== undefined || ui.icons.size !== undefined || !!ui.icons.container || Object.keys(ui.icons.phase).length > 0 || Object.keys(ui.icons.stage).length > 0;
  const { swaps, ...mediaLook } = m;
  const mediaChanged = groupChanged(mediaLook);
  const f = (k: keyof typeof mediaLook, start: number, min: number, max: number, step: number, label: string, fmt: (v: number) => string) => (
    <OptRange label={label} value={m[k] as number | undefined} start={start} min={min} max={max} step={step} format={fmt} onChange={(v) => set("media", { [k]: v })} />
  );
  const pct = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <div className="space-y-4">
      <CollapsibleGroup
        title="Icons"
        changed={iconsChanged}
        onReset={() => patch({ ui: { ...ui, icons: { phase: {}, stage: {} } } })}
      >
        <OptRange label="Line weight" value={ui.icons.stroke} start={1.75} min={0.5} max={3} step={0.25} format={(v) => v.toFixed(2)} onChange={(v) => set("icons", { stroke: v })} />
        <OptRange label="Size" value={ui.icons.size} start={1} min={0.8} max={1.4} step={0.05} format={(v) => `×${v.toFixed(2)}`} onChange={(v) => set("icons", { size: v })} />
        <Choice label="Icon container shape" value={ui.icons.container} options={[["circle", "Circle"], ["rounded", "Rounded"], ["square", "Square"]]} onChange={(v) => set("icons", { container: v })} />
        <p className="text-[11px] text-black/50">Lucide icons only. Line weight and size apply to every icon on the page.</p>
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Phase and stage icons"
        changed={Object.keys(ui.icons.phase).length > 0 || Object.keys(ui.icons.stage).length > 0}
        onReset={() => set("icons", { phase: {}, stage: {} })}
        defaultOpen={false}
      >
        <p className="text-[11px] font-medium uppercase tracking-wider text-black/50">Phases</p>
        <IconPicker {...props} kind="phase" />
        <p className="pt-1 text-[11px] font-medium uppercase tracking-wider text-black/50">Journey stages</p>
        <IconPicker {...props} kind="stage" />
        <p className="text-[11px] text-black/50">Phase icons show on the phase path and roadmap. Stage icons appear once the journey tour uses them.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Photos and clips" changed={mediaChanged} onReset={() => patch({ ui: { ...ui, media: { swaps } } })} defaultOpen={false}>
        {f("radius", 28, 0, 60, 1, "Corner size", (v) => `${v}px`)}
        <Choice label="Shape (aspect ratio)" value={m.ratio} options={[["1/1", "1:1"], ["4/3", "4:3"], ["3/2", "3:2"], ["16/10", "16:10"], ["16/9", "16:9"]]} onChange={(v) => set("media", { ratio: v })} />
        <ColorField label="Overlay tint" hint="Colour laid over every photo" value={m.tintColor ?? ""} fallback="#0B1114" clearable onChange={(v) => set("media", { tintColor: v || undefined, ...(v && !m.tintAlpha ? { tintAlpha: 0.25 } : {}) })} />
        {f("tintAlpha", 0.25, 0, 0.8, 0.05, "Tint strength", pct)}
        {f("gray", 0, 0, 1, 0.05, "Black and white", pct)}
        {f("sepia", 0, 0, 1, 0.05, "Warm tone", pct)}
        {f("contrast", 1, 0.6, 1.4, 0.05, "Contrast", pct)}
        {f("saturate", 1, 0, 2, 0.05, "Colour strength", pct)}
        {f("brightness", 1, 0.6, 1.4, 0.05, "Brightness", pct)}
        {f("blur", 0, 0, 6, 0.5, "Blur", (v) => `${v}px`)}
        <Choice label="Clips autoplay" value={m.autoplay} options={[["off", "Off"]]} onChange={(v) => set("media", { autoplay: v })} autoLabel="On" />
        <p className="text-[11px] text-black/50">Aspect ratio changes every photo and clip, including the hero film. Clips already stay still when the visitor asks for reduced motion.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Swap a photo or clip" changed={Object.keys(swaps).length > 0} onReset={() => patch({ ui: { ...ui, media: { ...m, swaps: {} } } })} defaultOpen={false}>
        <MediaSwap {...props} />
      </CollapsibleGroup>
    </div>
  );
}
