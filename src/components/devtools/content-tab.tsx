"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Lock, Type } from "lucide-react";
import { cn } from "@/lib/utils";
import { FINANCE_SAMPLE, PACKS } from "@/lib/data";
import {
  DEFAULT_CONTENT,
  DEFAULT_PHONE,
  DEFAULT_TRIAGE_HOURS,
  DEFAULT_VISIT,
  type Content,
} from "@/lib/content";
import { HOME_ROUTE, HOME_SECTIONS, HOME_SECTION_IDS } from "@/lib/sections";
import type { Tweaks } from "@/lib/tweaks";
import { CollapsibleGroup, NumField, Segmented, Slider, TextField, Toggle } from "./controls";

type Props = { t: Tweaks; patch: (p: Partial<Tweaks>) => void; onEditText: () => void };

/** Drop values that equal the data.ts default so "changed" dots stay honest. */
function clean(c: Content): Content {
  const out: Content = { packs: {}, finance: {}, response: {} };
  PACKS.forEach((p) => {
    const o = c.packs[p.id];
    if (!o) return;
    const min = o.min !== undefined && o.min !== p.min ? o.min : undefined;
    const max = o.max !== undefined && o.max !== p.max ? o.max : undefined;
    if (min !== undefined || max !== undefined) out.packs[p.id] = { ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}) };
  });
  (["rate", "years", "deferMonths", "crownFee"] as const).forEach((k) => {
    if (c.finance[k] !== undefined && c.finance[k] !== FINANCE_SAMPLE[k]) out.finance[k] = c.finance[k];
  });
  if (c.phone && c.phone !== DEFAULT_PHONE) out.phone = c.phone;
  if (c.response.triageHours !== undefined && c.response.triageHours !== DEFAULT_TRIAGE_HOURS) out.response.triageHours = c.response.triageHours;
  if (c.response.visit && c.response.visit !== DEFAULT_VISIT) out.response.visit = c.response.visit;
  return out;
}

export function ContentTab({ t, patch, onEditText }: Props) {
  const c = t.content;
  const set = (next: Content) => patch({ content: clean(next) });

  const packsChanged = Object.keys(c.packs).length > 0;
  const financeChanged = Object.keys(c.finance).length > 0;
  const deskChanged = !!c.phone || Object.keys(c.response).length > 0;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Toggle
          label="Presenting"
          hint="Hides every Sample tag. Values stay unconfirmed."
          on={t.presenting}
          onChange={(v) => patch({ presenting: v })}
        />
        <button
          onClick={onEditText}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-black/10 p-3 text-left text-[13px] font-medium hover:border-black/30"
        >
          <Type className="size-4 shrink-0" />
          <span className="flex-1">
            Edit text on the page
            <span className="block text-[11px] font-normal text-black/50">Click any text, type, Enter to save, Esc to cancel (Alt+T)</span>
          </span>
        </button>
      </div>

      <CollapsibleGroup title="Starter Pack prices" changed={packsChanged} onReset={() => set({ ...c, packs: {} })}>
        <p className="text-[11px] text-black/50">Flows into the pack cards, “from $X/mo”, the calculator, the compare tables and the plan estimate.</p>
        {PACKS.map((p) => {
          const o = c.packs[p.id] ?? {};
          const min = o.min ?? p.min;
          const max = o.max ?? p.max;
          return (
            <div key={p.id}>
              <p className="text-[12px] font-medium">{p.name}</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <NumField
                  label="From ($k)"
                  prefix="$"
                  suffix="k"
                  value={Math.round(min / 1000)}
                  min={1}
                  max={5000}
                  changed={o.min !== undefined}
                  onChange={(v) => set({ ...c, packs: { ...c.packs, [p.id]: { ...o, min: v * 1000 } } })}
                />
                <NumField
                  label="To ($k)"
                  prefix="$"
                  suffix="k"
                  value={Math.round(max / 1000)}
                  min={1}
                  max={5000}
                  changed={o.max !== undefined}
                  onChange={(v) => set({ ...c, packs: { ...c.packs, [p.id]: { ...o, max: v * 1000 } } })}
                />
              </div>
            </div>
          );
        })}
      </CollapsibleGroup>

      <CollapsibleGroup title="Monthly finance assumptions" changed={financeChanged} onReset={() => set({ ...c, finance: {} })}>
        <Slider
          label="Interest rate"
          value={c.finance.rate ?? FINANCE_SAMPLE.rate}
          min={4}
          max={12}
          step={0.25}
          format={(v) => `${v.toFixed(2)}%`}
          defaultValue={FINANCE_SAMPLE.rate}
          onChange={(v) => set({ ...c, finance: { ...c.finance, rate: v } })}
        />
        <Segmented
          label="Term"
          value={String(c.finance.years ?? FINANCE_SAMPLE.years)}
          options={[
            ["5", "5 yrs"],
            ["7", "7 yrs"],
            ["10", "10 yrs"],
            ["15", "15 yrs"],
          ]}
          onChange={(v) => set({ ...c, finance: { ...c.finance, years: Number(v) } })}
        />
        <Slider
          label="Interest-only months"
          value={c.finance.deferMonths ?? FINANCE_SAMPLE.deferMonths}
          min={0}
          max={12}
          step={1}
          format={(v) => `${v} mo`}
          defaultValue={FINANCE_SAMPLE.deferMonths}
          onChange={(v) => set({ ...c, finance: { ...c.finance, deferMonths: v } })}
        />
        <Slider
          label="Average crown fee"
          value={c.finance.crownFee ?? FINANCE_SAMPLE.crownFee}
          min={500}
          max={2500}
          step={50}
          format={(v) => `$${v.toLocaleString("en-US")}`}
          defaultValue={FINANCE_SAMPLE.crownFee}
          onChange={(v) => set({ ...c, finance: { ...c.finance, crownFee: v } })}
        />
      </CollapsibleGroup>

      <CollapsibleGroup
        title="Phone and response times"
        changed={deskChanged}
        onReset={() => set({ ...c, phone: undefined, response: {} })}
      >
        <TextField
          label="Service desk phone"
          value={c.phone ?? ""}
          placeholder={DEFAULT_PHONE}
          maxLength={24}
          changed={!!c.phone}
          onChange={(v) => set({ ...c, phone: v.trim() ? v : undefined })}
        />
        <NumField
          label="Video triage response"
          suffix="business hrs"
          value={c.response.triageHours ?? DEFAULT_TRIAGE_HOURS}
          min={1}
          max={72}
          changed={c.response.triageHours !== undefined}
          onChange={(v) => set({ ...c, response: { ...c.response, triageHours: Math.round(v) } })}
        />
        <TextField
          label="On-site visit window"
          value={c.response.visit ?? ""}
          placeholder={DEFAULT_VISIT}
          changed={!!c.response.visit}
          onChange={(v) => set({ ...c, response: { ...c.response, visit: v.trim() ? v : undefined } })}
        />
      </CollapsibleGroup>

      <SectionsGroup t={t} patch={patch} />

      {JSON.stringify(c) !== JSON.stringify(DEFAULT_CONTENT) && (
        <p className="text-[11px] text-black/45">Edited values keep their Sample tag until “Presenting” is on.</p>
      )}
    </div>
  );
}

/* ---------- Show, hide and reorder sections (/home) ---------- */

function SectionsGroup({ t, patch }: { t: Tweaks; patch: (p: Partial<Tweaks>) => void }) {
  const plan = t.sections[HOME_ROUTE];
  const known = new Set(HOME_SECTION_IDS);
  const saved = (plan?.order ?? []).filter((id) => known.has(id));
  const order = [...saved, ...HOME_SECTION_IDS.filter((id) => !saved.includes(id))];
  const hidden = new Set(plan?.hidden ?? []);
  const label = (id: string) => HOME_SECTIONS.find((s) => s.id === id)?.label ?? id;

  const write = (nextOrder: string[], nextHidden: Set<string>) => {
    const sections = { ...t.sections };
    const isDefault = nextOrder.every((id, i) => id === HOME_SECTION_IDS[i]) && nextHidden.size === 0;
    if (isDefault) delete sections[HOME_ROUTE];
    else sections[HOME_ROUTE] = { order: nextOrder, ...(nextHidden.size ? { hidden: [...nextHidden] } : {}) };
    patch({ sections });
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...order];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    write(next, hidden);
  };
  const toggle = (id: string) => {
    const h = new Set(hidden);
    if (h.has(id)) h.delete(id);
    else h.add(id);
    write(order, h);
  };

  const lockedRow = (name: string) => (
    <li className="flex min-h-9 items-center gap-2 rounded-lg bg-black/[0.03] px-2.5 text-[12px] text-black/50">
      <Lock className="size-3.5" aria-hidden />
      {name}
      <span className="ml-auto text-[10px] uppercase tracking-wider">locked</span>
    </li>
  );

  return (
    <CollapsibleGroup title="Sections on /home" changed={!!plan} onReset={() => write([...HOME_SECTION_IDS], new Set())} defaultOpen={false}>
      <p className="text-[11px] text-black/50">Only the sections between the hero and the footer can move. Links to a hidden section simply do nothing.</p>
      <ul className="space-y-1">
        {lockedRow("Navigation + Hero")}
        {order.map((id, i) => {
          const off = hidden.has(id);
          return (
            <li key={id} className={cn("flex min-h-9 items-center gap-1 rounded-lg border border-black/10 pl-2.5 pr-1 text-[12.5px]", off && "bg-black/[0.03] text-black/40")}>
              <span className={cn("flex-1", off && "line-through")}>{label(id)}</span>
              <button
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label={`Move ${label(id)} up`}
                className="grid size-8 place-items-center rounded-md hover:bg-black/5 disabled:opacity-25"
              >
                <ArrowUp className="size-3.5" />
              </button>
              <button
                onClick={() => move(i, 1)}
                disabled={i === order.length - 1}
                aria-label={`Move ${label(id)} down`}
                className="grid size-8 place-items-center rounded-md hover:bg-black/5 disabled:opacity-25"
              >
                <ArrowDown className="size-3.5" />
              </button>
              <button
                onClick={() => toggle(id)}
                aria-pressed={!off}
                aria-label={off ? `Show ${label(id)}` : `Hide ${label(id)}`}
                className="grid size-8 place-items-center rounded-md hover:bg-black/5"
              >
                {off ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </li>
          );
        })}
        {lockedRow("Footer")}
      </ul>
    </CollapsibleGroup>
  );
}
