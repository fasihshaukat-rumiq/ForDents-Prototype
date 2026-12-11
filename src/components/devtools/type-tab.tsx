"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { TYPE_TARGETS } from "@/lib/theme-css";
import { DEFAULT_LINK, DEFAULT_TWEAKS, GFONT_NAME, TYPE_KEYS, type Tweaks, type TypeKey, type TypeStyle } from "@/lib/tweaks";
import { CollapsibleGroup, FontPicker, SectionLabel, Segmented, Slider, TextField } from "./controls";

type Props = { t: Tweaks; patch: (p: Partial<Tweaks>) => void };
const D = DEFAULT_TWEAKS;
const pct = (v: number) => `${Math.round(v * 100)}%`;

/** Slider for a value that can be "auto" (unset). */
function OptSlider({
  label,
  value,
  start,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number | undefined;
  start: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number | undefined) => void;
}) {
  const id = React.useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-black/50">
          {label}
          {value !== undefined && <span className="size-1.5 rounded-full bg-amber-500" role="img" aria-label="Changed from default" />}
        </label>
        <span className="flex items-center gap-2">
          {value !== undefined && (
            <button onClick={() => onChange(undefined)} className="text-[11px] text-black/45 underline hover:text-black">
              reset
            </button>
          )}
          <span className="font-mono text-[12px] text-black/70">{value === undefined ? "auto" : format(value)}</span>
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value ?? start}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn("mt-2 w-full accent-black", value === undefined && "opacity-50")}
      />
    </div>
  );
}

/** What the first matching element on the page measures right now. */
function useSampleSize(key: TypeKey, deps: unknown) {
  const [size, setSize] = React.useState("");
  React.useEffect(() => {
    const def = TYPE_TARGETS[key];
    const sel = def.sel ?? `[class*="calc(${def.tiers?.[0]}px*var(--fd-body-scale))"]`;
    const id = window.setTimeout(() => {
      try {
        const el = Array.from(document.querySelectorAll<HTMLElement>(sel)).find((e) => !e.closest("[data-fd-devtools]"));
        setSize(el ? `${Math.round(parseFloat(getComputedStyle(el).fontSize))}px` : "");
      } catch {
        setSize("");
      }
    }, 80);
    return () => window.clearTimeout(id);
  }, [key, deps]);
  return size;
}

function StyleEditor({ k, t, patch }: Props & { k: TypeKey }) {
  const def = TYPE_TARGETS[k];
  const s: TypeStyle = t.type[k] ?? {};
  const sampleNow = useSampleSize(k, t.type[k]);
  const hasSize = k !== "number";
  const heading = /^h[1-4]$/.test(k);
  const set = (p: Partial<TypeStyle>) => {
    const next: TypeStyle = { ...s, ...p };
    (Object.keys(next) as (keyof TypeStyle)[]).forEach((key) => next[key] === undefined && delete next[key]);
    const type = { ...t.type };
    if (Object.keys(next).length) type[k] = next;
    else delete type[k];
    patch({ type });
  };
  const changed = Object.keys(s).length > 0;

  return (
    <CollapsibleGroup
      title={def.label}
      changed={changed}
      onReset={() => {
        const type = { ...t.type };
        delete type[k];
        patch({ type });
      }}
      defaultOpen={false}
    >
      <p className="text-[11px] text-black/50">
        {def.note}
        {sampleNow && <span className="ml-1 font-mono text-black/60">· now {sampleNow} on this page</span>}
      </p>
      {hasSize && (
        <>
          <OptSlider label="Size · desktop" value={s.scale} start={1} min={0.6} max={1.6} step={0.02} format={(v) => `×${v.toFixed(2)}`} onChange={(v) => set({ scale: v })} />
          <OptSlider label="Size · phone" value={s.scaleM} start={1} min={0.6} max={1.6} step={0.02} format={(v) => `×${v.toFixed(2)}`} onChange={(v) => set({ scaleM: v })} />
        </>
      )}
      <Segmented
        label="Weight"
        value={s.weight === undefined ? "auto" : String(s.weight)}
        options={[
          ["auto", "Auto"],
          ["300", "300"],
          ["400", "400"],
          ["500", "500"],
          ["600", "600"],
          ["700", "700"],
          ["800", "800"],
        ]}
        onChange={(v) => set({ weight: v === "auto" ? undefined : Number(v) })}
      />
      <OptSlider label="Line height" value={s.leading} start={heading ? 1.1 : 1.5} min={0.9} max={2.2} step={0.05} format={(v) => v.toFixed(2)} onChange={(v) => set({ leading: v })} />
      <OptSlider label="Letter spacing" value={s.tracking} start={0} min={-0.06} max={0.16} step={0.005} format={(v) => `${v.toFixed(3)}em`} onChange={(v) => set({ tracking: v })} />
      {k !== "number" && k !== "label" && (
        <OptSlider label="Max line length" value={s.measure} start={60} min={20} max={110} step={1} format={(v) => `${v} characters`} onChange={(v) => set({ measure: v })} />
      )}
      {k === "number" && (
        <Segmented
          label="Digit width"
          value={s.tabular === undefined ? "auto" : s.tabular ? "tab" : "prop"}
          options={[
            ["auto", "Auto"],
            ["tab", "Equal width"],
            ["prop", "Natural"],
          ]}
          onChange={(v) => set({ tabular: v === "auto" ? undefined : v === "tab" })}
        />
      )}
    </CollapsibleGroup>
  );
}

function GoogleFonts({ t, patch }: Props) {
  const [name, setName] = React.useState("");
  const [msg, setMsg] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const valid = GFONT_NAME.test(name.trim());

  const add = async () => {
    const n = name.trim().replace(/\s+/g, " ");
    if (!GFONT_NAME.test(n)) return;
    if (t.customFonts.some((f) => f.toLowerCase() === n.toLowerCase())) return setMsg(`${n} is already loaded.`);
    if (t.customFonts.length >= 6) return setMsg("Up to 6 Google Fonts at a time. Remove one first.");
    setBusy(true);
    setMsg("");
    patch({ customFonts: [...t.customFonts, n] });
    // Give the <link> a moment to be added, then ask the browser whether the family exists.
    await new Promise((r) => setTimeout(r, 120));
    try {
      const faces = await Promise.race([document.fonts.load(`16px "${n}"`), new Promise<FontFace[]>((r) => setTimeout(() => r([]), 6000))]);
      if (faces.length) {
        setMsg(`${n} loaded. Pick it as the heading or body font above.`);
        setName("");
      } else {
        setMsg(`Could not find “${n}” on Google Fonts. Check the spelling (for example “Playfair Display”).`);
        patch({ customFonts: t.customFonts });
      }
    } catch {
      setMsg("Could not load that font. Check your connection and the spelling.");
      patch({ customFonts: t.customFonts });
    }
    setBusy(false);
  };

  const remove = (n: string) => {
    const key = `g:${n}`;
    patch({
      customFonts: t.customFonts.filter((f) => f !== n),
      ...(t.headingFont === key ? { headingFont: D.headingFont } : {}),
      ...(t.bodyFont === key ? { bodyFont: D.bodyFont } : {}),
    });
  };

  return (
    <div className="space-y-2">
      <SectionLabel>Load a Google Font</SectionLabel>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
        className="flex items-end gap-2"
      >
        <div className="min-w-0 flex-1">
          <TextField label="Font name" value={name} placeholder="e.g. Lora" maxLength={40} onChange={setName} />
        </div>
        <button
          type="submit"
          disabled={!valid || busy}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B1114] px-3 text-[13px] font-medium text-white disabled:opacity-40"
        >
          <Plus className="size-3.5" /> {busy ? "Loading" : "Load"}
        </button>
      </form>
      <p role="status" className="min-h-4 text-[11px] text-black/55">
        {msg}
      </p>
      {t.customFonts.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {t.customFonts.map((n) => (
            <li key={n} className="inline-flex items-center gap-1 rounded-full border border-black/10 py-1 pl-3 pr-1 text-[12px]" style={{ fontFamily: `"${n}", system-ui` }}>
              {n}
              <button onClick={() => remove(n)} aria-label={`Remove ${n}`} className="grid size-6 place-items-center rounded-full hover:bg-black/5">
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[11px] text-black/50">Loaded from fonts.googleapis.com when the page opens. Exports list the family name; the file is not copied.</p>
    </div>
  );
}

export function TypographyTab({ t, patch }: Props) {
  const typeChanged = Object.keys(t.type).length > 0;
  const linkChanged = t.link.underline !== DEFAULT_LINK.underline || t.link.hover !== DEFAULT_LINK.hover;
  const fontsChanged = t.headingFont !== D.headingFont || t.bodyFont !== D.bodyFont || t.customFonts.length > 0;
  const globalChanged =
    t.headingScale !== D.headingScale || t.bodyScale !== D.bodyScale || t.leading !== D.leading || t.headingWeight !== D.headingWeight || t.headingTracking !== D.headingTracking || t.mediumWeight !== D.mediumWeight || t.semiboldWeight !== D.semiboldWeight || t.eyebrow !== D.eyebrow;

  return (
    <div className="space-y-4">
      <CollapsibleGroup
        title="Fonts"
        changed={fontsChanged}
        onReset={() => patch({ headingFont: D.headingFont, bodyFont: D.bodyFont, customFonts: [] })}
      >
        <FontPicker label="Heading font" value={t.headingFont} custom={t.customFonts} onChange={(v) => patch({ headingFont: v })} />
        <FontPicker label="Body font" value={t.bodyFont} custom={t.customFonts} onChange={(v) => patch({ bodyFont: v })} />
        <GoogleFonts t={t} patch={patch} />
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Overall sizes and weights"
        changed={globalChanged}
        onReset={() =>
          patch({
            headingScale: D.headingScale,
            bodyScale: D.bodyScale,
            leading: D.leading,
            headingWeight: D.headingWeight,
            headingTracking: D.headingTracking,
            mediumWeight: D.mediumWeight,
            semiboldWeight: D.semiboldWeight,
            eyebrow: D.eyebrow,
          })
        }
        defaultOpen={false}
      >
        <Slider label="All headings" value={t.headingScale} min={0.7} max={1.3} step={0.02} format={pct} defaultValue={D.headingScale} onChange={(v) => patch({ headingScale: v })} />
        <Slider label="All body text" value={t.bodyScale} min={0.85} max={1.2} step={0.01} format={pct} defaultValue={D.bodyScale} onChange={(v) => patch({ bodyScale: v })} />
        <Slider label="Paragraph line height" value={t.leading} min={1.3} max={2} step={0.025} format={(v) => v.toFixed(2)} defaultValue={D.leading} onChange={(v) => patch({ leading: v })} />
        <Segmented
          label="Heading weight"
          value={t.headingWeight}
          options={[
            ["auto", "As designed"],
            ["400", "Regular"],
            ["500", "Medium"],
            ["600", "Semibold"],
            ["700", "Bold"],
          ]}
          onChange={(v) => patch({ headingWeight: v })}
        />
        <Segmented
          label="Heading letter spacing"
          value={t.headingTracking}
          options={[
            ["auto", "As designed"],
            ["tight", "Tight"],
            ["normal", "Normal"],
            ["loose", "Loose"],
          ]}
          onChange={(v) => patch({ headingTracking: v })}
        />
        <Slider label="“Medium” text weight" value={t.mediumWeight} min={300} max={700} step={100} format={String} defaultValue={D.mediumWeight} onChange={(v) => patch({ mediumWeight: v })} />
        <Slider label="“Semibold” text weight" value={t.semiboldWeight} min={400} max={800} step={100} format={String} defaultValue={D.semiboldWeight} onChange={(v) => patch({ semiboldWeight: v })} />
        <Segmented
          label="Section labels"
          value={t.eyebrow}
          options={[
            ["upper", "UPPERCASE"],
            ["plain", "Normal case"],
          ]}
          onChange={(v) => patch({ eyebrow: v })}
        />
      </CollapsibleGroup>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold">
            Text styles
            {typeChanged && <span className="ml-2 inline-block size-1.5 rounded-full bg-amber-500 align-middle" role="img" aria-label="Changed from default" />}
          </p>
          {typeChanged && (
            <button onClick={() => patch({ type: {} })} className="text-[11px] text-black/50 underline hover:text-black">
              reset all styles
            </button>
          )}
        </div>
        <p className="text-[11px] text-black/50">
          Size is a multiplier on the designed size, so the site’s hierarchy stays intact. Phone applies below 768px. “Auto” keeps the design.
        </p>
        {TYPE_KEYS.map((k) => (
          <StyleEditor key={k} k={k} t={t} patch={patch} />
        ))}
      </div>

      <CollapsibleGroup
        title="Links"
        changed={linkChanged}
        onReset={() => patch({ link: DEFAULT_LINK })}
        defaultOpen={false}
      >
        <Segmented
          label="Underline"
          value={t.link.underline}
          options={[
            ["auto", "As designed"],
            ["never", "Never"],
            ["hover", "On hover"],
            ["always", "Always"],
          ]}
          onChange={(v) => patch({ link: { ...t.link, underline: v } })}
        />
        <Segmented
          label="Hover effect"
          value={t.link.hover}
          options={[
            ["auto", "As designed"],
            ["underline", "Underline"],
            ["dim", "Fade"],
          ]}
          onChange={(v) => patch({ link: { ...t.link, hover: v } })}
        />
        <p className="text-[11px] text-black/50">Applies to plain text links, not buttons.</p>
      </CollapsibleGroup>
    </div>
  );
}
