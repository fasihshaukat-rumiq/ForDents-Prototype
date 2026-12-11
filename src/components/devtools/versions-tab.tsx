"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Check, Link2, Redo2, Save, Trash2, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { MAX_VERSIONS, addVersion, loadVersions, saveVersions, shareUrl, type Version } from "@/lib/share";
import type { Tweaks } from "@/lib/tweaks";
import { diffSettings } from "@/lib/compare";
import { HEX } from "./controls";
import { CollapsibleGroup } from "./controls";
import { useTweaks } from "./tweaks-provider";

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

function Swatch({ v }: { v: string }) {
  return HEX.test(v) ? <span className="mr-1.5 inline-block size-3 rounded-sm align-middle ring-1 ring-black/15" style={{ background: v }} aria-hidden /> : null;
}

function Compare({ versions, current }: { versions: Version[]; current: Tweaks }) {
  const [a, setA] = React.useState("current");
  const [b, setB] = React.useState("");
  const pick = (id: string) => (id === "current" ? current : versions.find((v) => v.id === id)?.tweaks);
  const ta = pick(a);
  const tb = b ? pick(b) : undefined;
  const rows = ta && tb ? diffSettings(ta, tb) : [];
  const opts = [{ id: "current", name: "Current settings" }, ...versions.map((v) => ({ id: v.id, name: v.name }))];
  const select = "h-9 min-w-0 flex-1 rounded-lg border border-black/15 bg-white px-2 text-[12px]";
  return (
    <>
      <div className="flex gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="fd-cmp-a" className="text-[11px] font-medium uppercase tracking-wider text-black/50">Left</label>
          <select id="fd-cmp-a" value={a} onChange={(e) => setA(e.target.value)} className={cn(select, "mt-1.5 w-full")}>
            {opts.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </div>
        <div className="min-w-0 flex-1">
          <label htmlFor="fd-cmp-b" className="text-[11px] font-medium uppercase tracking-wider text-black/50">Right</label>
          <select id="fd-cmp-b" value={b} onChange={(e) => setB(e.target.value)} className={cn(select, "mt-1.5 w-full")}>
            <option value="">Choose…</option>
            {opts.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </div>
      </div>
      {tb && (
        <p role="status" className="text-[12px] font-medium">
          {rows.length === 0 ? "These two are identical." : `${rows.length} difference${rows.length === 1 ? "" : "s"}`}
        </p>
      )}
      {rows.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-black/10 text-[11.5px]">
          <div className="grid grid-cols-[1.1fr_1fr_1fr] gap-2 bg-black/[0.04] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-black/50">
            <span>Setting</span><span>Left</span><span>Right</span>
          </div>
          <ul className="max-h-72 divide-y divide-black/[0.06] overflow-y-auto">
            {rows.slice(0, 80).map((r) => (
              <li key={r.path} className="grid grid-cols-[1.1fr_1fr_1fr] gap-2 px-2.5 py-1.5">
                <span className="break-words text-black/70">{r.path}</span>
                <span className="break-words font-mono"><Swatch v={r.a} />{r.a}</span>
                <span className="break-words font-mono"><Swatch v={r.b} />{r.b}</span>
              </li>
            ))}
          </ul>
          {rows.length > 80 && <p className="px-2.5 py-1.5 text-[11px] text-black/50">Showing the first 80.</p>}
        </div>
      )}
    </>
  );
}

export function VersionsTab({ t, setTweaks }: { t: Tweaks; setTweaks: (t: Tweaks) => void }) {
  const { undo, redo, canUndo, canRedo } = useTweaks();
  const pathname = usePathname();
  const [versions, setVersions] = React.useState<Version[]>([]);
  const [name, setName] = React.useState("");
  const [note, setNote] = React.useState("");
  const [copied, setCopied] = React.useState<string | null>(null);
  const [confirmId, setConfirmId] = React.useState<string | null>(null);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setVersions(loadVersions());
  }, []);

  const save = () => {
    const { list, dropped } = addVersion(versions, name, t);
    setVersions(list);
    saveVersions(list);
    setName("");
    setNote(
      dropped
        ? `Saved. The limit is ${MAX_VERSIONS} versions, so the oldest one was removed.`
        : `Saved (${list.length} of ${MAX_VERSIONS}).`,
    );
  };

  const remove = (id: string) => {
    const list = versions.filter((v) => v.id !== id);
    setVersions(list);
    saveVersions(list);
    setConfirmId(null);
    setNote("Version deleted.");
  };

  const copyLink = async (tw: Tweaks = t, id = "current") => {
    try {
      await navigator.clipboard.writeText(shareUrl(tw, pathname));
      setCopied(id);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setNote("Could not copy. Your browser blocked clipboard access.");
    }
  };

  const btn = "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium";

  return (
    <div className="space-y-4">
      <CollapsibleGroup title="Undo and redo">
        <div className="flex gap-2">
          <button onClick={undo} disabled={!canUndo} className={cn(btn, "flex-1 border border-black/15 hover:bg-black/5 disabled:opacity-35")}>
            <Undo2 className="size-3.5" /> Undo
          </button>
          <button onClick={redo} disabled={!canRedo} className={cn(btn, "flex-1 border border-black/15 hover:bg-black/5 disabled:opacity-35")}>
            <Redo2 className="size-3.5" /> Redo
          </button>
        </div>
        <p className="text-[11px] text-black/50">
          <kbd className="rounded border border-black/15 px-1 font-mono">Ctrl/⌘ Z</kbd> and{" "}
          <kbd className="rounded border border-black/15 px-1 font-mono">Shift Z</kbd> while the panel is open. Keeps the last 50 changes; quick slider drags count as one.
        </p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Share link">
        <p className="text-[11px] text-black/50">
          Copies a link to this page with your current settings inside it (only what differs from the defaults). Anyone who opens it sees the same look, content and section order.
        </p>
        <button onClick={() => copyLink()} className={cn(btn, "w-full bg-[#0B1114] text-white hover:bg-black")}>
          {copied === "current" ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
          {copied === "current" ? "Link copied" : "Copy share link"}
        </button>
      </CollapsibleGroup>

      <CollapsibleGroup title="Compare two versions" defaultOpen={false}>
        <Compare versions={versions} current={t} />
      </CollapsibleGroup>

      <CollapsibleGroup title={`Named versions (${versions.length} of ${MAX_VERSIONS})`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="flex gap-2"
        >
          <label className="sr-only" htmlFor="fd-version-name">
            Version name
          </label>
          <input
            id="fd-version-name"
            value={name}
            maxLength={60}
            placeholder="Name this version"
            onChange={(e) => setName(e.target.value)}
            className="h-9 min-w-0 flex-1 rounded-lg border border-black/15 px-2.5 text-[13px] outline-none focus:border-black"
          />
          <button type="submit" className={cn(btn, "bg-[#0B1114] text-white hover:bg-black")}>
            <Save className="size-3.5" /> Save
          </button>
        </form>
        <p role="status" className="min-h-4 text-[11px] text-black/55">
          {note}
        </p>
        {versions.length === 0 ? (
          <p className="text-[12px] text-black/45">No saved versions yet. Saved versions stay in this browser.</p>
        ) : (
          <ul className="space-y-1.5">
            {versions.map((v) => (
              <li key={v.id} className="flex items-center gap-2 rounded-xl border border-black/10 p-2.5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{v.name}</span>
                  <span className="block text-[11px] text-black/50">{fmt(v.date)}</span>
                </span>
                <button
                  onClick={() => {
                    setTweaks(v.tweaks);
                    setNote(`Loaded “${v.name}”. Undo goes back.`);
                  }}
                  className={cn(btn, "h-8 border border-black/15 px-2.5 hover:bg-black/5")}
                >
                  Load
                </button>
                <button
                  onClick={() => copyLink(v.tweaks, v.id)}
                  className={cn(btn, "h-8 border border-black/15 px-2.5 hover:bg-black/5")}
                  aria-label={`Copy share link for version ${v.name}`}
                >
                  {copied === v.id ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
                  {copied === v.id ? "Copied" : "Copy link"}
                </button>
                {confirmId === v.id ? (
                  <button onClick={() => remove(v.id)} className={cn(btn, "h-8 bg-red-600 px-2.5 text-white")}>
                    Delete?
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmId(v.id)}
                    onBlur={() => setConfirmId((c) => (c === v.id ? null : c))}
                    aria-label={`Delete version ${v.name}`}
                    className="grid size-8 place-items-center rounded-md hover:bg-black/5"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </CollapsibleGroup>
    </div>
  );
}
