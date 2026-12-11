"use client";

import * as React from "react";
import { Check, Copy, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { exportCss, exportTailwind, exportTokens } from "@/lib/export";
import type { Tweaks } from "@/lib/tweaks";
import { CollapsibleGroup, Segmented } from "./controls";

type Format = "css" | "tailwind" | "tokens";
const FILES: Record<Format, { name: string; type: string; hint: string }> = {
  css: { name: "fordents-theme.css", type: "text/css", hint: "Variables, extra rules and element edits. Paste into globals.css." },
  tailwind: { name: "fordents-theme.tailwind.css", type: "text/css", hint: "A Tailwind v4 @theme block with colours, fonts, corners, shadows and spacing." },
  tokens: { name: "fordents-tokens.json", type: "application/json", hint: "W3C design tokens: colours, type, corners, shadows, spacing, motion." },
};

export function ExportTab({ t }: { t: Tweaks }) {
  const [fmt, setFmt] = React.useState<Format>("css");
  const [text, setText] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const [err, setErr] = React.useState("");

  // Values like derived shades are read from the page, so wait a moment after each change.
  React.useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        setText(fmt === "css" ? exportCss(t) : fmt === "tailwind" ? exportTailwind(t) : exportTokens(t));
        setErr("");
      } catch {
        setText("");
        setErr("Could not build this export. Reload the page and try again.");
      }
    }, 120);
    return () => window.clearTimeout(id);
  }, [t, fmt]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setErr("Your browser blocked copying. Select the text and copy it yourself.");
    }
  };

  const download = () => {
    const f = FILES[fmt];
    const url = URL.createObjectURL(new Blob([text], { type: f.type }));
    const a = Object.assign(document.createElement("a"), { href: url, download: f.name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const btn = "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium";

  return (
    <div className="space-y-4">
      <CollapsibleGroup title="Export the current look">
        <Segmented
          label="Format"
          value={fmt}
          options={[
            ["css", "CSS"],
            ["tailwind", "Tailwind theme"],
            ["tokens", "Tokens (JSON)"],
          ]}
          onChange={setFmt}
        />
        <p className="text-[11px] text-black/50">{FILES[fmt].hint}</p>
        <label htmlFor="fd-export-text" className="sr-only">
          Exported {fmt}
        </label>
        <textarea
          id="fd-export-text"
          readOnly
          value={text}
          spellCheck={false}
          onFocus={(e) => e.currentTarget.select()}
          className="h-64 w-full resize-y rounded-xl border border-black/15 bg-black/[0.03] p-3 font-mono text-[11px] leading-relaxed outline-none focus:border-black"
        />
        <p role="alert" className={cn("text-[12px] text-red-700", !err && "hidden")}>
          {err}
        </p>
        <div className="flex gap-2">
          <button onClick={copy} disabled={!text} className={cn(btn, "flex-1 bg-[#0B1114] text-white hover:bg-black disabled:opacity-40")}>
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button onClick={download} disabled={!text} className={cn(btn, "flex-1 border border-black/15 hover:bg-black/5 disabled:opacity-40")}>
            <Download className="size-3.5" /> Save file
          </button>
        </div>
        <p className="text-[11px] text-black/50">Uploaded logos and swapped photo links are not part of these exports. The Debug tab exports the full settings as JSON for importing later.</p>
      </CollapsibleGroup>
    </div>
  );
}
