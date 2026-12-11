"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { ALL_PALETTES, PALETTE_GROUPS, type Colors } from "@/lib/palettes";
import { scaleOf } from "@/lib/color";
import { gradientValue } from "@/lib/theme-css";
import { DEFAULT_TWEAKS, ROLES, type ShadeKey, type Tweaks } from "@/lib/tweaks";
import { CollapsibleGroup, ColorField, ContrastRow, Segmented, Slider, contrast } from "./controls";

type Props = { t: Tweaks; patch: (p: Partial<Tweaks>) => void };

const D = DEFAULT_TWEAKS;
const sameColors = (a: Colors, b: Colors) => (Object.keys(a) as (keyof Colors)[]).every((k) => a[k].toUpperCase() === b[k].toUpperCase());

/** Resolve a theme colour variable to hex, to show the automatic value. */
function readVar(name: string) {
  if (typeof document === "undefined") return "";
  const probe = document.createElement("span");
  probe.style.color = `var(${name})`;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const rgb = getComputedStyle(probe).color;
  probe.remove();
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return "";
  c.fillStyle = rgb;
  return String(c.fillStyle).startsWith("#") ? String(c.fillStyle).toUpperCase() : "";
}

type ShadeFieldProps = Props & { shade: ShadeKey; label: string; hint: string };
function ShadeField({ t, patch, shade, label, hint }: ShadeFieldProps) {
  return (
    <ColorField
      label={label}
      hint={hint}
      value={t.shades[shade] ?? ""}
      fallback={readVar(`--color-${shade}`)}
      clearable
      onChange={(v) => {
        const shades = { ...t.shades };
        if (v) shades[shade] = v;
        else delete shades[shade];
        patch({ shades });
      }}
    />
  );
}

export function ColorsTab({ t, patch }: Props) {
  const [filter, setFilter] = React.useState("All");
  const [target, setTarget] = React.useState<"brand" | "glow" | ShadeKey>("brand-hover");
  const colors = t.colors;
  const setColor = (k: keyof Colors, v: string) => patch({ colors: { ...colors, [k]: v } });
  const sh = (keys: ShadeKey[]) => keys.some((k) => t.shades[k]);
  const g = t.gradient;

  const apply = (hex: string) => {
    if (target === "brand" || target === "glow") setColor(target, hex);
    else patch({ shades: { ...t.shades, [target]: hex } });
  };

  return (
    <div className="space-y-4">
      <CollapsibleGroup title="Light or dark (Preview)" changed={t.mode !== "light"} onReset={() => patch({ mode: "light" })}>
        <Segmented
          label="Site mode · Preview"
          value={t.mode}
          options={[
            ["light", "Light"],
            ["dark", "Dark"],
          ]}
          onChange={(v) => patch({ mode: v })}
        />
        <p className="text-[11px] text-black/50">
          Dark swaps page, text and soft-background colours using your Dark surface colour. Photos stay as they are, and a few fixed white elements may look off.
        </p>
      </CollapsibleGroup>

      <CollapsibleGroup title={`Palettes (${ALL_PALETTES.length})`} defaultOpen={false} changed={!sameColors(colors, D.colors)} onReset={() => patch({ colors: D.colors })}>
        <div className="flex flex-wrap gap-1.5">
          {["All", ...PALETTE_GROUPS.map((x) => x.group)].map((x) => (
            <button
              key={x}
              onClick={() => setFilter(x)}
              aria-pressed={filter === x}
              className={cn("h-7 rounded-full border px-2.5 text-[12px] transition-colors", filter === x ? "border-black bg-black text-white" : "border-black/10 hover:border-black/30")}
            >
              {x}
            </button>
          ))}
        </div>
        {PALETTE_GROUPS.filter((x) => filter === "All" || x.group === filter).map((x) => (
          <div key={x.group}>
            <p className="text-[12px] font-semibold text-black/70">{x.group}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {x.presets.map((p) => {
                const on = sameColors(p.theme, colors);
                return (
                  <button
                    key={p.name}
                    onClick={() => patch({ colors: p.theme })}
                    title={`${p.name}: ${p.theme.brand} / ${p.theme.glow}`}
                    className={cn("overflow-hidden rounded-xl border text-left text-[12.5px] transition-colors", on ? "border-black ring-1 ring-black" : "border-black/10 hover:border-black/30")}
                  >
                    <span className="flex h-7">
                      <span className="flex-[3]" style={{ background: p.theme.brand }} />
                      <span className="flex-1" style={{ background: p.theme.glow }} />
                      <span className="flex-1" style={{ background: p.theme.mist }} />
                      <span className="flex-1" style={{ background: p.theme.night }} />
                    </span>
                    <span className="flex items-center gap-1 px-2.5 py-1.5">
                      <span className="flex-1 truncate">{p.name}</span>
                      {on && <Check className="size-3.5 shrink-0" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Brand and accent"
        changed={colors.brand !== D.colors.brand || colors.glow !== D.colors.glow || sh(["brand-hover", "brand-tint"])}
        onReset={() => patch({ colors: { ...colors, brand: D.colors.brand, glow: D.colors.glow }, shades: { ...t.shades, "brand-hover": undefined, "brand-tint": undefined } as Tweaks["shades"] })}
      >
        <ColorField label="Brand" hint="Buttons, links, highlights" value={colors.brand} onChange={(v) => setColor("brand", v)} />
        <ColorField label="Accent" hint="Focus rings, dark-section highlights" value={colors.glow} onChange={(v) => setColor("glow", v)} />
        <ShadeField t={t} patch={patch} shade="brand-hover" label="Brand hover" hint="Button hover colour" />
        <ShadeField t={t} patch={patch} shade="brand-tint" label="Brand tint" hint="Light brand backgrounds" />
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Text"
        changed={colors.ink !== D.colors.ink || sh(["ink-2", "ink-3"])}
        onReset={() => patch({ colors: { ...colors, ink: D.colors.ink }, shades: { ...t.shades, "ink-2": undefined, "ink-3": undefined } as Tweaks["shades"] })}
      >
        <ColorField label="Main text" hint="Headings and body text" value={colors.ink} onChange={(v) => setColor("ink", v)} />
        <ShadeField t={t} patch={patch} shade="ink-2" label="Secondary text" hint="Paragraphs, descriptions" />
        <ShadeField t={t} patch={patch} shade="ink-3" label="Muted text" hint="Captions, placeholders" />
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Borders"
        changed={sh(["line", "night-line"])}
        onReset={() => patch({ shades: { ...t.shades, line: undefined, "night-line": undefined } as Tweaks["shades"] })}
        defaultOpen={false}
      >
        <ShadeField t={t} patch={patch} shade="line" label="Borders" hint="Cards, dividers, inputs" />
        <ShadeField t={t} patch={patch} shade="night-line" label="Borders on dark" hint="Dark sections" />
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Section backgrounds"
        changed={t.surface !== D.surface || colors.mist !== D.colors.mist || colors.night !== D.colors.night || sh(["night-2"])}
        onReset={() =>
          patch({ surface: D.surface, colors: { ...colors, mist: D.colors.mist, night: D.colors.night }, shades: { ...t.shades, "night-2": undefined } as Tweaks["shades"] })
        }
        defaultOpen={false}
      >
        <p className="text-[11px] font-medium uppercase tracking-wider text-black/50">Light sections</p>
        <ColorField label="Page and card" hint="White by default" value={t.surface} onChange={(v) => patch({ surface: v })} />
        <ColorField label="Soft background" hint="Alternate sections, cards" value={colors.mist} onChange={(v) => setColor("mist", v)} />
        <p className="pt-1 text-[11px] font-medium uppercase tracking-wider text-black/50">Dark sections</p>
        <ColorField label="Dark surface" hint="Dark sections, Variant C" value={colors.night} onChange={(v) => setColor("night", v)} />
        <ShadeField t={t} patch={patch} shade="night-2" label="Dark card" hint="Cards on dark sections" />
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Status colours"
        changed={Object.keys(t.roles).length > 0}
        onReset={() => patch({ roles: {} })}
        defaultOpen={false}
      >
        {ROLES.map((r) => (
          <ColorField
            key={r.key}
            label={r.label}
            hint={r.hint}
            value={t.roles[r.key] ?? ""}
            fallback={r.fallback}
            clearable
            onChange={(v) => {
              const roles = { ...t.roles };
              if (v) roles[r.key] = v;
              else delete roles[r.key];
              patch({ roles });
            }}
          />
        ))}
        <p className="text-[11px] text-black/50">Success, warning and error recolour the site’s green, amber and red text, borders and the Sample tag. Info is saved for exports.</p>
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Gradient"
        changed={g.from !== undefined || g.to !== undefined || g.angle !== undefined}
        onReset={() => patch({ gradient: {} })}
        defaultOpen={false}
      >
        <div className="h-10 rounded-xl ring-1 ring-black/10" style={{ background: gradientValue(t) }} aria-label="Gradient preview" role="img" />
        <ColorField label="Start" hint="Brand by default" value={g.from ?? ""} fallback={colors.brand} clearable onChange={(v) => patch({ gradient: { ...g, from: v || undefined } })} />
        <ColorField label="End" hint="Accent by default" value={g.to ?? ""} fallback={colors.glow} clearable onChange={(v) => patch({ gradient: { ...g, to: v || undefined } })} />
        <Slider label="Angle" value={g.angle ?? 90} min={0} max={360} step={5} format={(v) => `${v}°`} defaultValue={90} onChange={(v) => patch({ gradient: { ...g, angle: v === 90 ? undefined : v } })} />
        <p className="text-[11px] text-black/50">Used by gradient text such as “Built by dentists.” in the hero.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Tints and shades" defaultOpen={false}>
        <Segmented
          label="Click a swatch to use it as"
          value={target}
          options={[
            ["brand", "Brand"],
            ["glow", "Accent"],
            ["brand-hover", "Hover"],
            ["brand-tint", "Tint"],
            ["night-2", "Dark card"],
          ]}
          onChange={setTarget}
        />
        {(
          [
            ["Brand", colors.brand],
            ["Accent", colors.glow],
          ] as const
        ).map(([name, hex]) => (
          <div key={name}>
            <p className="text-[12px] font-semibold text-black/70">{name}</p>
            <div className="mt-1.5 grid grid-cols-10 overflow-hidden rounded-lg ring-1 ring-black/10">
              {scaleOf(hex).map((s) => (
                <button
                  key={s.step}
                  onClick={() => apply(s.hex)}
                  title={`${name} ${s.step}: ${s.hex}`}
                  aria-label={`${name} ${s.step}, ${s.hex}`}
                  className="h-9 transition-transform hover:scale-y-110 focus-visible:outline-2"
                  style={{ background: s.hex }}
                />
              ))}
            </div>
            <div className="mt-1 grid grid-cols-10 text-center font-mono text-[9px] text-black/45">
              {scaleOf(hex).map((s) => (
                <span key={s.step}>{s.step}</span>
              ))}
            </div>
          </div>
        ))}
      </CollapsibleGroup>

      <CollapsibleGroup title="Contrast checks" defaultOpen={false}>
        <div className="space-y-1.5 rounded-xl bg-black/[0.03] p-3 text-[12px]">
          <ContrastRow label="White text on brand buttons" ratio={contrast(colors.brand, "#FFFFFF")} />
          <ContrastRow label="Text on soft background" ratio={contrast(colors.ink, colors.mist)} />
          <ContrastRow label="Text on page background" ratio={contrast(colors.ink, t.surface)} />
          <ContrastRow label="Accent on dark surface" ratio={contrast(colors.glow, colors.night)} />
        </div>
      </CollapsibleGroup>
    </div>
  );
}
