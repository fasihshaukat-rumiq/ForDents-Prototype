"use client";

import { LAYOUT_OPTIONS, type LayoutChoices } from "@/lib/layout-settings";
import type { Tweaks } from "@/lib/tweaks";
import { CollapsibleGroup } from "./controls";
import { Choice } from "./ui-helpers";

/** Desktop layout choice per /home section. Phones keep their own layouts whatever is chosen here. */
export function LayoutChoicesGroup({ t, patch }: { t: Tweaks; patch: (p: Partial<Tweaks>) => void }) {
  const set = <K extends keyof LayoutChoices>(k: K, v: LayoutChoices[K] | undefined) => {
    const next = { ...t.layout };
    if (v === undefined) delete next[k];
    else next[k] = v;
    patch({ layout: next });
  };
  return (
    <CollapsibleGroup title="Section layouts (desktop)" changed={Object.keys(t.layout).length > 0} onReset={() => patch({ layout: {} })}>
      <p className="text-[11px] text-black/50">Layouts apply from 768px wide. Phones keep their own approved layouts. The hero option and Section style apply at every width; ?hero=a|b|c|d and ?style=current|brand preview one without saving.</p>
      {(Object.keys(LAYOUT_OPTIONS) as (keyof LayoutChoices)[]).map((k) => {
        const o = LAYOUT_OPTIONS[k];
        return (
          <Choice
            key={k}
            label={o.label}
            value={t.layout[k] as string | undefined}
            options={o.options as unknown as [string, string][]}
            autoLabel={`${o.auto} (now)`}
            onChange={(v) => set(k, v as LayoutChoices[typeof k] | undefined)}
          />
        );
      })}
    </CollapsibleGroup>
  );
}
