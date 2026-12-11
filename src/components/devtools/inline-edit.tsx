"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import type { Edit } from "@/lib/tweaks";
import { describe, pathSelector, singleTextNode } from "./inspector";

/*
  Inline text editing: click any text on the page, type, Enter saves, Esc cancels.
  Saves into the same Edit[] the Element tab uses (text field), so it is undoable,
  shared by links, versions and exports. Only elements holding a single piece of
  text (no child elements) can be edited this way.
*/

const HOVER_ATTR = "data-fd-text-hover";

function candidate(target: EventTarget | null): HTMLElement | null {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body) {
    if (el.closest("[data-fd-devtools]")) return null;
    const node = singleTextNode(el);
    if (node && node.nodeValue?.trim()) return el as HTMLElement;
    el = el.parentElement;
  }
  return null;
}

export function InlineTextEditor({
  active,
  onExit,
  edits,
  setEdits,
}: {
  active: boolean;
  onExit: () => void;
  edits: Edit[];
  setEdits: (e: Edit[]) => void;
}) {
  const pathname = usePathname();
  const editsRef = React.useRef(edits);
  React.useEffect(() => {
    editsRef.current = edits;
  }, [edits]);

  React.useEffect(() => {
    if (!active) return;
    let hovered: HTMLElement | null = null;
    let editing: { el: HTMLElement; node: Text; start: string } | null = null;

    const clearHover = () => {
      hovered?.removeAttribute(HOVER_ATTR);
      hovered = null;
    };

    const finish = (commit: boolean) => {
      if (!editing) return;
      const { el, node, start } = editing;
      editing = null;
      const typed = (el.textContent ?? "").replace(/\s+/g, " ").trim();
      el.removeAttribute("contenteditable");
      el.removeAttribute("spellcheck");
      // Put the original text back first: the edits applier then owns the displayed text.
      el.textContent = "";
      el.appendChild(node); // React keeps pointing at this same node
      node.nodeValue = start;
      if (!commit || !typed || typed === start.trim()) return;
      const selector = pathSelector(el);
      const existing = editsRef.current.find((e) => e.selector === selector && e.route === pathname);
      const next: Edit = {
        id: existing?.id ?? Math.random().toString(36).slice(2),
        selector,
        route: pathname,
        label: existing?.label ?? describe(el),
        styles: existing?.styles ?? {},
        text: typed,
      };
      setEdits([...editsRef.current.filter((e) => e.id !== next.id), next]);
    };

    const onMove = (e: MouseEvent) => {
      if (editing) return;
      const c = candidate(e.target);
      if (c === hovered) return;
      clearHover();
      if (c) {
        c.setAttribute(HOVER_ATTR, "");
        hovered = c;
      }
    };

    const onClick = (e: MouseEvent) => {
      if (editing) {
        if (editing.el.contains(e.target as Node)) return; // caret placement inside the text
        finish(true);
      }
      const c = candidate(e.target);
      if (!c) return;
      e.preventDefault();
      e.stopPropagation();
      const node = singleTextNode(c)!;
      clearHover();
      editing = { el: c, node, start: node.nodeValue ?? "" };
      c.setAttribute("contenteditable", "plaintext-only");
      if (c.contentEditable !== "plaintext-only") c.setAttribute("contenteditable", "true");
      c.setAttribute("spellcheck", "true");
      c.focus();
      const range = document.createRange();
      range.selectNodeContents(c);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    };

    const onKey = (e: KeyboardEvent) => {
      if (editing) {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          finish(true);
        } else if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          finish(false);
        } else if (e.key === " ") {
          e.stopPropagation(); // keep Space from "clicking" a button being edited
        }
      } else if (e.key === "Escape") {
        onExit();
      }
    };

    const onFocusOut = (e: FocusEvent) => {
      if (editing && e.target === editing.el) finish(true);
    };

    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("focusout", onFocusOut, true);
    return () => {
      finish(false);
      clearHover();
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("focusout", onFocusOut, true);
    };
  }, [active, onExit, pathname, setEdits]);

  return active ? (
    <style>{`[${HOVER_ATTR}]{outline:2px dashed #2563EB !important;outline-offset:3px;cursor:text !important}[contenteditable]{outline:2px solid #2563EB !important;outline-offset:3px;border-radius:2px}`}</style>
  ) : null;
}
