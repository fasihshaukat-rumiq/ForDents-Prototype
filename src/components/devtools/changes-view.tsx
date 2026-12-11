"use client";

import * as React from "react";
import { Undo2 } from "lucide-react";
import { HEX } from "./controls";
import { ResetButton } from "./quick";
import type { Change } from "@/lib/changes";
import type { Tweaks } from "@/lib/tweaks";

/** Everything that differs from the original design, in plain words, with undo for each item and Reset all. */
export function ChangesView({ changes, t, setTweaks, onReset }: { changes: Change[]; t: Tweaks; setTweaks: (t: Tweaks) => void; onReset: () => void }) {
  const [msg, setMsg] = React.useState("");
  if (changes.length === 0)
    return (
      <div className="rounded-xl border border-dashed border-black/20 p-6 text-center">
        <p className="text-[13px] font-medium">Nothing changed yet</p>
        <p className="mt-1 text-[12px] text-black/60">The site looks exactly as designed. Anything you change will be listed here, with an Undo for each item.</p>
      </div>
    );
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <p className="flex-1 text-[13px] font-semibold" aria-live="polite">
          {changes.length} change{changes.length === 1 ? "" : "s"} from the original
        </p>
        <ResetButton count={changes.length} onReset={onReset} />
      </div>
      <ul className="divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10">
        {changes.map((c) => (
          <li key={c.id} className="flex items-center gap-2 px-3 py-2">
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium">{c.label}</span>
              <span className="block break-words text-[12px] text-black/65">
                {HEX.test(c.detail) && <span className="mr-1.5 inline-block size-3 rounded-sm align-middle ring-1 ring-black/20" style={{ background: c.detail }} aria-hidden />}
                {c.detail}
              </span>
            </span>
            <button
              onClick={() => {
                setTweaks(c.revert(t));
                setMsg(`Undid “${c.label}”.`);
              }}
              aria-label={`Undo ${c.label}`}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-black/15 px-2.5 text-[12px] font-medium hover:bg-black/5"
            >
              <Undo2 className="size-3.5" aria-hidden />
              Undo
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="min-h-4 text-[12px] text-black/60">
        {msg}
      </p>
    </div>
  );
}
