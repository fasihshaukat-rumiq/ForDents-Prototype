"use client";

import * as React from "react";
import { Check, ImageUp, Trash2, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { HEX } from "./controls";
import { paletteFrom, type Harmony } from "@/lib/color";
import { markFavicon } from "@/lib/theme-css";
import { DEFAULT_BRAND, type Brand, type Tweaks } from "@/lib/tweaks";
import { CollapsibleGroup, ColorField, Segmented, Slider, TextField } from "./controls";

type Props = { t: Tweaks; patch: (p: Partial<Tweaks>) => void };

const MAX_FILE = 2 * 1024 * 1024;
const LOGO_LIMIT = 120_000;
const FAVICON_LIMIT = 60_000;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read the file."));
    r.readAsDataURL(file);
  });
}

/** Shrinks a picture to a small PNG so settings, versions and storage stay light. */
async function shrink(file: File, box: { w: number; h: number }, limit: number): Promise<string> {
  if (!/^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(file.type)) throw new Error("Use a PNG, JPG, WebP, GIF or SVG file.");
  if (file.size > MAX_FILE) throw new Error("That file is over 2 MB.");
  const src = await readAsDataUrl(file);
  if (file.type === "image/svg+xml") {
    if (src.length > limit) throw new Error("That SVG is too large. Export a simpler one (under about 80 KB).");
    return src;
  }
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("That picture could not be opened."));
    i.src = src;
  });
  for (const f of [1, 0.7, 0.5, 0.35]) {
    const ratio = Math.min((box.w * f) / img.width, (box.h * f) / img.height, 1);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.width * ratio));
    c.height = Math.max(1, Math.round(img.height * ratio));
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
    const out = c.toDataURL("image/png");
    if (out.length <= limit) return out;
  }
  throw new Error("That picture is too detailed to store. Try a simpler or smaller file.");
}

export function BrandTab({ t, patch }: Props) {
  const b = t.brand;
  const set = (p: Partial<Brand>) => patch({ brand: { ...b, ...p } });
  const [err, setErr] = React.useState("");
  const [harmony, setHarmony] = React.useState<Harmony>("balanced");
  const [source, setSource] = React.useState(t.colors.brand);
  const [applied, setApplied] = React.useState(false);

  const upload = async (file: File | undefined, kind: "logo" | "favicon") => {
    if (!file) return;
    setErr("");
    try {
      if (kind === "logo") set({ logo: "image", logoData: await shrink(file, { w: 640, h: 160 }, LOGO_LIMIT) });
      else set({ favicon: "image", faviconData: await shrink(file, { w: 64, h: 64 }, FAVICON_LIMIT) });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed.");
    }
  };

  const nameChanged = b.name !== DEFAULT_BRAND.name || b.mark !== DEFAULT_BRAND.mark;
  const logoChanged = b.logo !== DEFAULT_BRAND.logo || b.logoHeight !== DEFAULT_BRAND.logoHeight;
  const favChanged = b.favicon !== DEFAULT_BRAND.favicon;
  const palette = HEX.test(source) ? paletteFrom(source, harmony) : null;
  const file = "block w-full text-[12px] file:mr-3 file:h-9 file:rounded-lg file:border-0 file:bg-[#0B1114] file:px-3 file:text-[13px] file:font-medium file:text-white";

  return (
    <div className="space-y-4">
      <CollapsibleGroup
        title="Name and mark"
        changed={nameChanged}
        onReset={() => set({ name: DEFAULT_BRAND.name, mark: DEFAULT_BRAND.mark })}
      >
        <TextField label="Brand name" value={b.name} maxLength={40} changed={b.name !== DEFAULT_BRAND.name} onChange={(v) => set({ name: v || DEFAULT_BRAND.name })} />
        <TextField label="Mark (1–3 letters)" value={b.mark} maxLength={3} changed={b.mark !== DEFAULT_BRAND.mark} onChange={(v) => set({ mark: v || DEFAULT_BRAND.mark })} />
        <p className="text-[11px] text-black/50">Shown in the header, footer and menu. Text inside paragraphs is edited with “Edit text on the page” (Alt+T).</p>
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Logo"
        changed={logoChanged}
        onReset={() => set({ logo: DEFAULT_BRAND.logo, logoHeight: DEFAULT_BRAND.logoHeight, logoData: undefined })}
      >
        <Segmented
          label="Logo type"
          value={b.logo}
          options={[
            ["text", "Text logo"],
            ["image", "Image logo"],
          ]}
          onChange={(v) => set({ logo: v === "image" && !b.logoData ? "text" : v })}
        />
        <div>
          <label htmlFor="fd-logo-file" className="text-[11px] font-medium uppercase tracking-wider text-black/50">
            Upload a logo
          </label>
          <input
            id="fd-logo-file"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            onChange={(e) => {
              upload(e.target.files?.[0], "logo");
              e.target.value = "";
            }}
            className={cn(file, "mt-1.5")}
          />
          <p className="mt-1.5 text-[11px] text-black/50">PNG, JPG, WebP, GIF or SVG, up to 2 MB. Stored in this browser, shrunk to stay small.</p>
        </div>
        {b.logoData && (
          <div className="flex items-center gap-3 rounded-xl border border-black/10 p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
            <img src={b.logoData} alt="Uploaded logo preview" className="max-h-10 max-w-[160px] object-contain" />
            <button
              onClick={() => set({ logoData: undefined, logo: "text" })}
              className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] hover:bg-black/5"
            >
              <Trash2 className="size-3.5" /> Remove
            </button>
          </div>
        )}
        <Slider label="Logo height" value={b.logoHeight} min={16} max={72} step={1} format={(v) => `${v}px`} defaultValue={DEFAULT_BRAND.logoHeight} onChange={(v) => set({ logoHeight: v })} />
        <p className="text-[11px] text-black/50">Logo images are not included in share links (they would be too long). Named versions keep them.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Favicon" changed={favChanged} onReset={() => set({ favicon: "default", faviconData: undefined })} defaultOpen={false}>
        <Segmented
          label="Browser tab icon"
          value={b.favicon}
          options={[
            ["default", "Default"],
            ["mark", "From mark"],
            ["image", "Upload"],
          ]}
          onChange={(v) => set({ favicon: v === "image" && !b.faviconData ? "default" : v })}
        />
        {b.favicon === "mark" && (
          // eslint-disable-next-line @next/next/no-img-element -- generated data URL preview
          <img src={markFavicon(b.mark, t.colors.brand)} alt="Favicon preview" className="size-10 rounded-lg" />
        )}
        <div>
          <label htmlFor="fd-fav-file" className="text-[11px] font-medium uppercase tracking-wider text-black/50">
            Upload an icon
          </label>
          <input
            id="fd-fav-file"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            onChange={(e) => {
              upload(e.target.files?.[0], "favicon");
              e.target.value = "";
            }}
            className={cn(file, "mt-1.5")}
          />
        </div>
        {b.faviconData && b.favicon === "image" && (
          // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
          <img src={b.faviconData} alt="Favicon preview" className="size-10 rounded-lg object-contain ring-1 ring-black/10" />
        )}
        <p className="text-[11px] text-black/50">The tab icon changes right away in most browsers. Some cache the old one until you reload.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Make a palette from one colour" defaultOpen={false}>
        <ColorField label="Brand colour" hint="Your main colour" value={source} onChange={setSource} />
        <Segmented
          label="Accent style"
          value={harmony}
          options={[
            ["balanced", "Balanced"],
            ["analogous", "Close"],
            ["complementary", "Contrast"],
            ["monochrome", "One hue"],
          ]}
          onChange={setHarmony}
        />
        {palette && (
          <div className="overflow-hidden rounded-xl border border-black/10">
            <div className="flex h-10">
              {(["brand", "glow", "ink", "mist", "night"] as const).map((k) => (
                <span key={k} className="flex-1" style={{ background: palette[k] }} title={`${k} ${palette[k]}`} />
              ))}
            </div>
            <p className="px-3 py-2 text-[11px] text-black/55">Brand · Accent · Text · Soft background · Dark surface</p>
          </div>
        )}
        <button
          disabled={!palette}
          onClick={() => {
            if (!palette) return;
            patch({ colors: palette, shades: {} });
            setApplied(true);
            window.setTimeout(() => setApplied(false), 1500);
          }}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0B1114] text-[13px] font-medium text-white hover:bg-black disabled:opacity-40"
        >
          {applied ? <Check className="size-3.5" /> : <Wand2 className="size-3.5" />}
          {applied ? "Applied" : "Apply palette"}
        </button>
        <p className="text-[11px] text-black/50">Replaces the five base colours and clears fine-shade overrides. Undo is on the Versions tab.</p>
      </CollapsibleGroup>

      <p role="alert" className={cn("text-[12px] text-red-700", !err && "hidden")}>
        <ImageUp className="mr-1 inline size-3.5" />
        {err}
      </p>
    </div>
  );
}
