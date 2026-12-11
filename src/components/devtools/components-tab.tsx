"use client";

import { groupChanged } from "@/lib/ui-settings";
import { CollapsibleGroup, ColorField } from "./controls";
import { Choice, OptRange, useUiSetter, type UiProps } from "./ui-helpers";

export function ComponentsTab(props: UiProps) {
  const { t, patch } = props;
  const set = useUiSetter(props);
  const ui = t.ui;
  const reset = (g: keyof typeof ui) => () => patch({ ui: { ...ui, [g]: {} } });

  return (
    <div className="space-y-4">
      <CollapsibleGroup title="Buttons" changed={groupChanged(ui.btn)} onReset={reset("btn")}>
        <Choice label="Height" value={ui.btn.size} options={[["large", "Large 52"], ["xl", "Extra large 60"]]} onChange={(v) => set("btn", { size: v })} />
        <OptRange label="Side padding" value={ui.btn.padX} start={1} min={0.8} max={1.6} step={0.05} format={(v) => `×${v.toFixed(2)}`} onChange={(v) => set("btn", { padX: v })} />
        <Choice label="Hover effect" value={ui.btn.hover} options={[["lift", "Lift"], ["darken", "Darken"], ["glow", "Glow"]]} onChange={(v) => set("btn", { hover: v })} />
        <Choice label="Icon position" value={ui.btn.icon} options={[["after", "After text"], ["before", "Before text"]]} onChange={(v) => set("btn", { icon: v })} />
        <p className="text-[11px] text-black/50">Corners, weight and capitals are on the Shape tab. Heights start at 52px, so touch targets stay above 44px. Lift is skipped when the visitor asks for reduced motion.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Cards" changed={groupChanged(ui.card)} onReset={reset("card")} defaultOpen={false}>
        <Choice label="Background" value={ui.card.bg} options={[["soft", "Soft"], ["tint", "Brand tint"]]} onChange={(v) => set("card", { bg: v })} />
        <Choice label="Outline" value={ui.card.border} options={[["none", "None"], ["brand", "Brand"]]} onChange={(v) => set("card", { border: v })} />
        <Choice label="Border style" value={ui.card.borderStyle} options={[["dashed", "Dashed"], ["dotted", "Dotted"]]} onChange={(v) => set("card", { borderStyle: v })} autoLabel="Solid" />
        <p className="text-[11px] text-black/50">Corner size, shadow and hover lift are on the Shape tab.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Inputs" changed={groupChanged(ui.input)} onReset={reset("input")} defaultOpen={false}>
        <Choice label="Height" value={ui.input.size} options={[["large", "Large 56"]]} onChange={(v) => set("input", { size: v })} />
        <OptRange label="Focus ring width" value={ui.input.focusWidth} start={3} min={0} max={4} step={1} format={(v) => (v === 0 ? "none" : `${v}px`)} onChange={(v) => set("input", { focusWidth: v })} />
        <ColorField label="Focus ring colour" hint="Accent by default" value={ui.input.focusColor ?? ""} fallback={t.colors.glow} clearable onChange={(v) => set("input", { focusColor: v || undefined })} />
        <OptRange label="Error border width" value={ui.input.errorWidth} start={1} min={1} max={3} step={1} format={(v) => `${v}px`} onChange={(v) => set("input", { errorWidth: v })} />
        <p className="text-[11px] text-black/50">The error colour comes from Colors &gt; Status colours.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Badges and Sample tag" changed={groupChanged(ui.badge)} onReset={reset("badge")} defaultOpen={false}>
        <Choice label="Badge shape" value={ui.badge.shape} options={[["pill", "Pill"], ["soft", "Soft"], ["square", "Square"]]} onChange={(v) => set("badge", { shape: v })} />
        <Choice label="Sample tag style" value={ui.badge.sample} options={[["outline", "Outline"], ["solid", "Solid"], ["quiet", "Quiet"]]} onChange={(v) => set("badge", { sample: v })} />
        <OptRange label="Sample tag size" value={ui.badge.sampleScale} start={1} min={0.9} max={1.5} step={0.05} format={(v) => `×${v.toFixed(2)}`} onChange={(v) => set("badge", { sampleScale: v })} />
        <p className="text-[11px] text-black/50">The tag only disappears with “Presenting” (Content tab). Styling never hides it.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Header" changed={groupChanged(ui.header)} onReset={reset("header")} defaultOpen={false}>
        <Choice label="Background" value={ui.header.mode} options={[["solid", "Solid"], ["clear", "See-through"], ["blur", "Blur"]]} onChange={(v) => set("header", { mode: v })} />
        <OptRange label="Height" value={ui.header.height} start={52} min={48} max={96} step={2} format={(v) => `${v}px`} onChange={(v) => set("header", { height: v })} />
        <Choice label="Sticky" value={ui.header.sticky} options={[["off", "Scrolls away"]]} onChange={(v) => set("header", { sticky: v })} autoLabel="Stays on top" />
        <p className="text-[11px] text-black/50">Logo size is on the Brand tab. See-through works best over a dark or image hero.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Mobile menu" changed={groupChanged(ui.menu)} onReset={reset("menu")} defaultOpen={false}>
        <Choice label="Opens as" value={ui.menu.style} options={[["right", "Side, right"], ["full", "Full screen"]]} onChange={(v) => set("menu", { style: v })} autoLabel="Side, left" />
      </CollapsibleGroup>

      <CollapsibleGroup title="Footer" changed={groupChanged(ui.footer)} onReset={reset("footer")} defaultOpen={false}>
        <Choice label="Tone" value={ui.footer.tone} options={[["dark", "Dark"], ["page", "Page colour"]]} onChange={(v) => set("footer", { tone: v })} autoLabel="Soft" />
      </CollapsibleGroup>

      <CollapsibleGroup title="Plan drawer" changed={groupChanged(ui.drawer)} onReset={reset("drawer")} defaultOpen={false}>
        <Choice label="Side" value={ui.drawer.side} options={[["left", "Left"]]} onChange={(v) => set("drawer", { side: v })} autoLabel="Right" />
        <OptRange label="Width" value={ui.drawer.width} start={440} min={360} max={640} step={10} format={(v) => `${v}px`} onChange={(v) => set("drawer", { width: v })} />
        <OptRange label="Dimmer behind it" value={ui.drawer.overlay} start={0.1} min={0} max={0.85} step={0.05} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("drawer", { overlay: v })} />
        <p className="text-[11px] text-black/50">The dimmer also applies to the mobile menu.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="FAQ accordion" changed={groupChanged(ui.faq)} onReset={reset("faq")} defaultOpen={false}>
        <Choice label="Style" value={ui.faq.style} options={[["cards", "Cards"], ["minimal", "No lines"]]} onChange={(v) => set("faq", { style: v })} autoLabel="Lines" />
        <Choice label="Plus button" value={ui.faq.icon} options={[["square", "Square"]]} onChange={(v) => set("faq", { icon: v })} autoLabel="Round" />
      </CollapsibleGroup>

      <p className="rounded-xl bg-black/[0.03] p-3 text-[11px] text-black/55">
        Journey cards and the phase path need hooks inside <code>journey.tsx</code>, which is locked for now. They follow the global Cards, Shape and Icons settings in the meantime.
      </p>
    </div>
  );
}
