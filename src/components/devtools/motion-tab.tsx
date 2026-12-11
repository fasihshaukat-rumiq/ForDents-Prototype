"use client";

import * as React from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEFAULT_TWEAKS } from "@/lib/tweaks";
import { EASE_PRESETS, FX_LIST, REVEAL_DEFAULTS, interactChanged, type Ease4, type FxKey, type InteractSettings } from "@/lib/interact-settings";
import { CollapsibleGroup, ColorField, Slider, Toggle } from "./controls";
import { Choice, OptRange, type UiProps } from "./ui-helpers";

const D = DEFAULT_TWEAKS;
const sameEase = (a: Ease4, b: Ease4) => a.every((v, i) => Math.abs(v - b[i]) < 0.001);

/** Draws the curve and replays a small reveal with the chosen settings. */
function CurvePreview({ ease, duration, style, distance }: { ease: Ease4; duration: number; style: string; distance: number }) {
  const [x1, y1, x2, y2] = ease;
  const [on, setOn] = React.useState(true);
  const play = () => {
    setOn(false);
    window.setTimeout(() => setOn(true), 60);
  };
  const from =
    style === "fade" ? { opacity: 0 } : style === "scale" ? { opacity: 0, transform: "scale(0.96)" } : style === "blur" ? { opacity: 0, filter: "blur(6px)" } : { opacity: 0, transform: `translateY(${distance}px)` };
  const to = { opacity: 1, transform: "none", filter: "none" };
  return (
    <div className="flex items-center gap-3 rounded-xl bg-black/[0.03] p-3">
      <svg viewBox="0 0 100 100" className="size-24 shrink-0 rounded-lg bg-white ring-1 ring-black/10" role="img" aria-label="Easing curve">
        <path d="M0 100 L100 0" stroke="#0000001a" strokeDasharray="3 3" fill="none" />
        <path d={`M0 100 C ${x1 * 100} ${100 - y1 * 100}, ${x2 * 100} ${100 - y2 * 100}, 100 0`} stroke="#0B1114" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx={x1 * 100} cy={100 - y1 * 100} r="3" fill="#2563EB" />
        <circle cx={x2 * 100} cy={100 - y2 * 100} r="3" fill="#2563EB" />
      </svg>
      <div className="min-w-0 flex-1">
        <div className="h-16 overflow-hidden rounded-lg bg-white ring-1 ring-black/10">
          <div
            className="m-2 h-12 rounded-md bg-[#0F5E63]"
            style={{
              ...(on ? to : from),
              transition: on ? `opacity ${duration}s cubic-bezier(${ease.join(",")}), transform ${duration}s cubic-bezier(${ease.join(",")}), filter ${duration}s cubic-bezier(${ease.join(",")})` : "none",
            }}
          />
        </div>
        <button onClick={play} className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/15 px-3 text-[12px] hover:bg-black/5">
          <Play className="size-3" /> Play
        </button>
      </div>
    </div>
  );
}

export function MotionTab({ t, patch }: UiProps) {
  const it = t.interact;
  const set = (p: Partial<InteractSettings>) => {
    const next = { ...it, ...p } as Record<string, unknown>;
    Object.keys(next).forEach((k) => next[k] === undefined && delete next[k]);
    patch({ interact: next as unknown as InteractSettings });
  };
  const sub = <K extends "focus" | "reveal" | "tour">(k: K, p: Partial<InteractSettings[K]>) => {
    const merged = { ...it[k], ...p } as Record<string, unknown>;
    Object.keys(merged).forEach((x) => merged[x] === undefined && delete merged[x]);
    set({ [k]: merged } as Partial<InteractSettings>);
  };
  const ease = it.reveal.ease ?? REVEAL_DEFAULTS.ease;
  const style = it.reveal.style ?? "rise";
  const duration = it.reveal.duration ?? REVEAL_DEFAULTS.duration;
  const distance = it.reveal.distance ?? REVEAL_DEFAULTS.distance;
  const setEase = (i: number, v: number) => {
    const next = [...ease] as Ease4;
    next[i] = v;
    sub("reveal", { ease: next });
  };
  const fxOff = Object.keys(it.fx).length;

  return (
    <div className="space-y-4">
      <CollapsibleGroup
        title="Animations overall"
        changed={t.motion !== D.motion || t.motionSpeed !== D.motionSpeed}
        onReset={() => patch({ motion: D.motion, motionSpeed: D.motionSpeed })}
      >
        <Toggle label="Animations" hint="Scroll reveals, effects and drawer motion" on={t.motion} onChange={(v) => patch({ motion: v })} />
        {t.motion && (
          <Slider
            label="Overall speed"
            value={t.motionSpeed}
            min={0.25}
            max={2}
            step={0.25}
            format={(v) => (v < 1 ? `Faster · ${v}×` : v > 1 ? `Slower · ${v}×` : "As designed")}
            defaultValue={D.motionSpeed}
            onChange={(v) => patch({ motionSpeed: v })}
          />
        )}
      </CollapsibleGroup>

      <CollapsibleGroup
        title="States"
        changed={Object.keys(it.focus).length > 0 || !!it.pressed || it.disabled !== undefined}
        onReset={() => set({ focus: {}, pressed: undefined, disabled: undefined })}
        defaultOpen={false}
      >
        <p className="text-[11px] font-medium uppercase tracking-wider text-black/50">Keyboard focus ring</p>
        <OptRange label="Width" value={it.focus.width} start={2} min={0} max={6} step={1} format={(v) => (v === 0 ? "none" : `${v}px`)} onChange={(v) => sub("focus", { width: v })} />
        <OptRange label="Gap" value={it.focus.offset} start={2} min={0} max={6} step={1} format={(v) => `${v}px`} onChange={(v) => sub("focus", { offset: v })} />
        <ColorField label="Colour" hint="Accent by default" value={it.focus.color ?? ""} fallback={t.colors.glow} clearable onChange={(v) => sub("focus", { color: v || undefined })} />
        <p className="text-[11px] text-black/50">Setting the width to “none” removes the ring, which hurts keyboard users. The Accessibility tab warns about it.</p>
        <Choice label="Pressed" value={it.pressed} options={[["subtle", "Subtle 98%"], ["deep", "Deeper 94%"]]} onChange={(v) => set({ pressed: v })} autoLabel="No change" />
        <OptRange label="Disabled opacity" value={it.disabled} start={0.5} min={0.2} max={0.8} step={0.05} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set({ disabled: v })} />
        <p className="text-[11px] text-black/50">Hover effects for buttons, cards and links are on the Components and Typography tabs.</p>
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Scroll reveals"
        changed={Object.keys(it.reveal).length > 0}
        onReset={() => set({ reveal: {} })}
      >
        <Choice
          label="Style"
          value={it.reveal.style}
          options={[["fade", "Fade"], ["rise", "Rise"], ["scale", "Scale"], ["blur", "Blur"]]}
          onChange={(v) => sub("reveal", { style: v })}
          autoLabel="Rise (designed)"
        />
        <OptRange label="Duration" value={it.reveal.duration} start={REVEAL_DEFAULTS.duration} min={0.15} max={1.4} step={0.05} format={(v) => `${Math.round(v * 1000)} ms`} onChange={(v) => sub("reveal", { duration: v })} />
        {style === "rise" && (
          <OptRange label="Rise distance" value={it.reveal.distance} start={REVEAL_DEFAULTS.distance} min={0} max={48} step={2} format={(v) => `${v}px`} onChange={(v) => sub("reveal", { distance: v })} />
        )}
        <OptRange label="Stagger between items" value={it.reveal.stagger} start={1} min={0} max={2} step={0.1} format={(v) => (v === 0 ? "all together" : `×${v.toFixed(1)}`)} onChange={(v) => sub("reveal", { stagger: v })} />
        <p className="text-[11px] font-medium uppercase tracking-wider text-black/50">Easing curve</p>
        <div className="flex flex-wrap gap-1.5">
          {EASE_PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => sub("reveal", { ease: sameEase(p.ease, REVEAL_DEFAULTS.ease) ? undefined : p.ease })}
              aria-pressed={sameEase(ease, p.ease)}
              className={cn("h-7 rounded-full border px-2.5 text-[12px]", sameEase(ease, p.ease) ? "border-black bg-black text-white" : "border-black/10 hover:border-black/30")}
            >
              {p.name}
            </button>
          ))}
        </div>
        <CurvePreview ease={ease} duration={duration} style={style} distance={distance} />
        {(["x1", "y1", "x2", "y2"] as const).map((n, i) => (
          <Slider key={n} label={`Curve ${n}`} value={ease[i]} min={0} max={1} step={0.01} format={(v) => v.toFixed(2)} defaultValue={REVEAL_DEFAULTS.ease[i]} onChange={(v) => setEase(i, v)} />
        ))}
        <p className="text-[11px] text-black/50">Curve heights stay between 0 and 1, so nothing overshoots or bounces. Visitors who ask for reduced motion still get a fade only.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Journey tour" changed={Object.keys(it.tour).length > 0} onReset={() => set({ tour: {} })} defaultOpen={false}>
        <OptRange label="Phase path pace" value={it.tour.speed} start={1} min={0.5} max={2.5} step={0.1} format={(v) => (v < 1 ? `Faster · ${v.toFixed(1)}×` : `Slower · ${v.toFixed(1)}×`)} onChange={(v) => sub("tour", { speed: v })} />
        <Choice label="Marker" value={it.tour.marker} options={[["dot", "Dot"]]} onChange={(v) => sub("tour", { marker: v })} autoLabel="Tooth" />
        <p className="text-[11px] text-black/50">Applies to the phase path. Timing of stage changes inside the journey tour stays as designed until that component is opened for hooks.</p>
      </CollapsibleGroup>

      <CollapsibleGroup
        title={`Effects${fxOff ? ` (${fxOff} off)` : ""}`}
        changed={fxOff > 0}
        onReset={() => set({ fx: {} })}
        defaultOpen={false}
      >
        {FX_LIST.map((f) => (
          <Toggle
            key={f.key}
            label={f.label}
            hint={f.hint}
            on={it.fx[f.key as FxKey] !== false}
            onChange={(v) => {
              const fx = { ...it.fx };
              if (v) delete fx[f.key];
              else fx[f.key] = false;
              set({ fx });
            }}
          />
        ))}
      </CollapsibleGroup>

      {interactChanged(it) && <p className="text-[11px] text-black/45">Changes apply right away. Replay a reveal by scrolling to a new section or reloading.</p>}
    </div>
  );
}

