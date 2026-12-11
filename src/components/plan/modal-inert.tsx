"use client";

import * as React from "react";

/*
  While any sheet or drawer (plan drawer, menus, film) is open, everything else on the page is made inert:
  it can't be focused or clicked and screen readers skip it, so the Tab key cycles inside the open panel.
  Dev Tools stays usable. Only elements this component marked are released again.
*/
export function ModalInert() {
  React.useEffect(() => {
    const MARK = "data-fd-inert";
    let frame = 0;
    const apply = () => {
      const open = Array.from(document.querySelectorAll('[data-slot="sheet-content"]'));
      const keep = new Set<Element>();
      open.forEach((d) => {
        let el: Element | null = d;
        while (el && el.parentElement !== document.body) el = el.parentElement;
        if (el) keep.add(el);
      });
      Array.from(document.body.children).forEach((el) => {
        if (/^(SCRIPT|STYLE|LINK|NEXT-ROUTE-ANNOUNCER)$/.test(el.tagName) || el.hasAttribute("data-fd-devtools")) return;
        const should = open.length > 0 && !keep.has(el);
        if (should && !el.hasAttribute("inert")) {
          el.setAttribute("inert", "");
          el.setAttribute(MARK, "");
        } else if (!should && el.hasAttribute(MARK)) {
          el.removeAttribute("inert");
          el.removeAttribute(MARK);
        }
      });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    };
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    apply();
    return () => {
      mo.disconnect();
      cancelAnimationFrame(frame);
      document.querySelectorAll(`[${MARK}]`).forEach((el) => {
        el.removeAttribute("inert");
        el.removeAttribute(MARK);
      });
    };
  }, []);
  return null;
}
