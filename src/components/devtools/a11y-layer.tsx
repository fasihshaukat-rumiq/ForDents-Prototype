"use client";

import * as React from "react";
import { smallTargets } from "@/lib/a11y";

/** Outlines small tap targets while active, and styles the "show me" flash used by the Accessibility tab. */
export function A11yLayer({ targets }: { targets: boolean }) {
  React.useEffect(() => {
    if (!targets) return;
    let marked: Element[] = [];
    const run = () => {
      marked.forEach((el) => el.removeAttribute("data-fd-small"));
      marked = smallTargets();
      marked.forEach((el) => el.setAttribute("data-fd-small", ""));
    };
    let timer = 0;
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 200);
    };
    run();
    window.addEventListener("resize", later);
    window.addEventListener("scroll", later, { passive: true });
    const mo = new MutationObserver(later);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", later);
      window.removeEventListener("scroll", later);
      mo.disconnect();
      marked.forEach((el) => el.removeAttribute("data-fd-small"));
    };
  }, [targets]);

  return (
    <style>{`[data-fd-small]{outline:2px dashed #FF005C !important;outline-offset:2px !important}[data-fd-flash]{outline:3px solid #FF005C !important;outline-offset:4px !important;transition:outline-offset 200ms ease}`}</style>
  );
}
