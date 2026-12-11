"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { FONTS, fontCss, type BuiltinFont, type FontKey } from "@/lib/tweaks";
import { groupKey, setPanelPrefs, usePanelPrefs } from "@/lib/panel-prefs";

/* Small, self-styled controls used only inside the Dev Tools panel. */

export const HEX = /^#[0-9a-fA-F]{6}$/;

export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[11px] font-medium uppercase tracking-wider text-black/50", className)}>{children}</p>;
}

export function Group({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("space-y-4 border-t border-black/10 pt-4 first:border-t-0 first:pt-0", className)}>
      <p className="text-[13px] font-semibold">{title}</p>
      {children}
    </section>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label?: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      {label && <SectionLabel>{label}</SectionLabel>}
      <div className={cn("flex flex-wrap gap-1 rounded-xl bg-black/[0.04] p-1", label && "mt-2")}>
        {options.map(([v, l]) => (
          <button
            key={v}
            onClick={() => onChange(v)}
            aria-pressed={value === v}
            className={cn(
              "h-8 flex-1 whitespace-nowrap rounded-lg px-2.5 text-[12.5px] transition-colors",
              value === v ? "bg-white font-medium shadow-sm" : "text-black/60 hover:text-black",
            )}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
  defaultValue,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
  defaultValue?: number;
}) {
  const id = React.useId();
  const changed = defaultValue !== undefined && value !== defaultValue;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[11px] font-medium uppercase tracking-wider text-black/50">
          {label}
        </label>
        <span className="flex items-center gap-2">
          {changed && (
            <button onClick={() => onChange(defaultValue)} className="text-[11px] text-black/45 underline hover:text-black">
              reset
            </button>
          )}
          <span className="font-mono text-[12px] text-black/70">{format(value)}</span>
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-black"
      />
    </div>
  );
}

export function Toggle({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex w-full items-center gap-3 rounded-xl border border-black/10 p-3 text-left hover:border-black/30"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium">{label}</span>
        {hint && <span className="block text-[11px] text-black/50">{hint}</span>}
      </span>
      <span className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", on ? "bg-black" : "bg-black/15")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", on ? "left-[18px]" : "left-0.5")} />
      </span>
    </button>
  );
}

/** Swatch + hex input. `value` may be empty, meaning "automatic". */
export function ColorField({
  label,
  hint,
  value,
  fallback,
  onChange,
  clearable,
}: {
  label: string;
  hint?: string;
  value: string;
  fallback?: string;
  onChange: (v: string) => void;
  clearable?: boolean;
}) {
  const [draft, setDraft] = React.useState(value);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- keep the text box in sync with outside changes
    setDraft(value);
  }, [value]);
  const shown = value || fallback || "#000000";
  return (
    <div className="flex items-center gap-3 rounded-xl border border-black/10 p-2">
      <label className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-1 ring-black/10">
        <span className="absolute inset-0" style={{ background: value || fallback }} />
        {!value && clearable && (
          <span className="absolute inset-x-0 bottom-0 bg-black/55 text-center text-[8px] font-semibold uppercase leading-3 text-white">
            auto
          </span>
        )}
        <input
          type="color"
          value={HEX.test(shown) ? shown : "#000000"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          aria-label={`${label} color`}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium">{label}</p>
        {hint && <p className="truncate text-[11px] text-black/50">{hint}</p>}
      </div>
      <input
        value={draft}
        placeholder={clearable ? "auto" : ""}
        onChange={(e) => {
          const v = e.target.value.trim();
          setDraft(v);
          if (HEX.test(v)) onChange(v.toUpperCase());
          else if (!v && clearable) onChange("");
        }}
        spellCheck={false}
        aria-label={`${label} hex value`}
        className={cn(
          "h-8 w-[84px] rounded-lg border px-2 font-mono text-[12px] uppercase outline-none focus:border-black",
          !draft || HEX.test(draft) ? "border-black/10" : "border-red-400",
        )}
      />
      {clearable && value && (
        <button onClick={() => onChange("")} className="text-[11px] text-black/45 underline hover:text-black">
          auto
        </button>
      )}
    </div>
  );
}

export function FontPicker({
  label,
  value,
  onChange,
  custom = [],
}: {
  label: string;
  value: FontKey;
  onChange: (v: FontKey) => void;
  custom?: string[];
}) {
  const options: { key: FontKey; label: string; kind: string }[] = [
    ...(Object.keys(FONTS) as BuiltinFont[]).map((k) => ({ key: k as FontKey, label: FONTS[k].label, kind: FONTS[k].kind })),
    ...custom.map((n) => ({ key: `g:${n}` as FontKey, label: n, kind: "Google Font" })),
  ];
  return (
    <div>
      <SectionLabel>{label}</SectionLabel>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {options.map((o) => (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            aria-pressed={value === o.key}
            className={cn(
              "rounded-xl border px-3 py-2 text-left transition-colors",
              value === o.key ? "border-black ring-1 ring-black" : "border-black/10 hover:border-black/30",
            )}
          >
            <span className="block truncate text-[15px]" style={{ fontFamily: fontCss(o.key) }}>
              {o.label}
            </span>
            <span className="block text-[11px] text-black/45">{o.kind}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function CopyButton({ label, text, className, dark = true }: { label: string; text: () => string; className?: string; dark?: boolean }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text());
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium",
        dark ? "bg-[#0B1114] text-white hover:bg-black" : "border border-black/10 hover:bg-black/5",
        className,
      )}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : label}
    </button>
  );
}

export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

export function ContrastRow({ label, ratio }: { label: string; ratio: number }) {
  const pass = ratio >= 4.5;
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-black/60">{label}</span>
      <span className={cn("font-mono font-medium", pass ? "text-emerald-700" : "text-red-600")}>
        {ratio.toFixed(1)}:1 {pass ? "AA ✓" : "fails AA"}
      </span>
    </div>
  );
}

/** Which tab a group lives on, so two groups with the same title on different tabs remember their own state. */
export const GroupScope = React.createContext("");

/**
  When set, only groups whose title starts with one of these are drawn (all open). Used by "Pick element" to show just
  the settings that affect the picked element, with the real controls.
*/
const GroupFilter = React.createContext<readonly string[] | null>(null);
export function OnlyGroups({ titles, children }: { titles: readonly string[]; children: React.ReactNode }) {
  return <GroupFilter.Provider value={titles}>{children}</GroupFilter.Provider>;
}

/** Collapsible group with a "changed" dot and a reset button for just this group. Remembers if it is open. */
export function CollapsibleGroup({
  title,
  changed,
  onReset,
  defaultOpen = true,
  children,
}: {
  title: string;
  changed?: boolean;
  onReset?: () => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const filter = React.useContext(GroupFilter);
  const scope = React.useContext(GroupScope);
  const prefs = usePanelPrefs();
  const key = groupKey(scope, title);
  const open = filter ? true : (prefs.open[key] ?? defaultOpen);
  const setOpen = (fn: (o: boolean) => boolean) => setPanelPrefs({ open: { ...prefs.open, [key]: fn(open) } });
  const id = React.useId();
  if (filter && !filter.some((f) => title === f || title.startsWith(`${f} (`) || title.startsWith(f))) return null;
  return (
    <section className="border-t border-black/10 pt-3 first:border-t-0 first:pt-0">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="flex min-h-8 flex-1 items-center gap-2 text-left text-[13px] font-semibold"
        >
          <span aria-hidden className={cn("text-[10px] text-black/40 transition-transform", open && "rotate-90")}>
            ▶
          </span>
          {title}
          {changed && <span className="size-1.5 rounded-full bg-amber-500" role="img" aria-label="Changed from default" />}
        </button>
        {changed && onReset && (
          <button onClick={onReset} className="text-[11px] text-black/50 underline hover:text-black">
            reset group
          </button>
        )}
      </div>
      {open && (
        <div id={id} className="mt-3 space-y-4">
          {children}
        </div>
      )}
    </section>
  );
}

/** Number box that keeps what you type until you leave it, and only applies valid values. */
export function NumField({
  label,
  value,
  min,
  max,
  step = 1,
  suffix,
  prefix,
  changed,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  prefix?: string;
  changed?: boolean;
  onChange: (v: number) => void;
}) {
  const id = React.useId();
  const [draft, setDraft] = React.useState<string | null>(null);
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-black/50">
        {label}
        {changed && <span className="size-1.5 rounded-full bg-amber-500" role="img" aria-label="Changed from default" />}
      </label>
      <div className="mt-1.5 flex h-9 items-center rounded-lg border border-black/15 bg-white px-2.5 focus-within:border-black">
        {prefix && <span className="mr-1 text-[12px] text-black/45">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={draft ?? String(value)}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value !== "" && Number.isFinite(n) && n >= min && n <= max) onChange(n);
          }}
          onBlur={() => setDraft(null)}
          className="w-full min-w-0 bg-transparent font-mono text-[13px] outline-none"
        />
        {suffix && <span className="ml-1 text-[12px] text-black/45">{suffix}</span>}
      </div>
    </div>
  );
}

export function TextField({
  label,
  value,
  placeholder,
  maxLength = 40,
  changed,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  maxLength?: number;
  changed?: boolean;
  onChange: (v: string) => void;
}) {
  const id = React.useId();
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-black/50">
        {label}
        {changed && <span className="size-1.5 rounded-full bg-amber-500" role="img" aria-label="Changed from default" />}
      </label>
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 h-9 w-full rounded-lg border border-black/15 bg-white px-2.5 text-[13px] outline-none focus:border-black"
      />
    </div>
  );
}
