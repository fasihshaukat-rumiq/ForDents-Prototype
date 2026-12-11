"use client";

import * as React from "react";
import type { Tweaks } from "@/lib/tweaks";
import type { UiSettings } from "@/lib/ui-settings";
import { Segmented } from "./controls";

export type UiProps = { t: Tweaks; patch: (p: Partial<Tweaks>) => void };

/** Update one field group of the ui settings. Passing undefined for a field clears it back to "as designed". */
export function useUiSetter({ t, patch }: UiProps) {
  return React.useCallback(
    <G extends keyof UiSettings>(group: G, p: Partial<UiSettings[G]>) => {
      const next = { ...(t.ui[group] as object), ...(p as object) } as Record<string, unknown>;
      Object.keys(next).forEach((k) => next[k] === undefined && delete next[k]);
      patch({ ui: { ...t.ui, [group]: next } });
    },
    [t.ui, patch],
  );
}

/** Segmented control where the first option, "As designed", means "not set". */
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
  autoLabel = "As designed",
}: {
  label: string;
  value: T | undefined;
  options: [T, string][];
  onChange: (v: T | undefined) => void;
  autoLabel?: string;
}) {
  return (
    <Segmented
      label={label}
      value={(value ?? "auto") as T | "auto"}
      options={[["auto", autoLabel] as [T | "auto", string], ...options]}
      onChange={(v) => onChange(v === "auto" ? undefined : (v as T))}
    />
  );
}

/** Slider with an "as designed" state. */
export function OptRange({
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
          <span className="font-mono text-[12px] text-black/70">{value === undefined ? "as designed" : format(value)}</span>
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
        className={value === undefined ? "mt-2 w-full accent-black opacity-50" : "mt-2 w-full accent-black"}
      />
    </div>
  );
}
