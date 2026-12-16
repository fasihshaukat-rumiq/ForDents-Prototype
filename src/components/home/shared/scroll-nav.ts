/**
 * Robust in-page navigation for header / menu links. Smooth-scrolls to the section, waits until the scroll has
 * settled, then re-checks the target's top and corrects it (at most 2 times) in case lazy content changed the page
 * height on the way. Reduced motion: instant jump. Uses pushState so Next's router never handles the hash.
 */
type LenisLike = { scrollTo: (t: HTMLElement | number, o?: { offset?: number; immediate?: boolean; duration?: number }) => void };
let lenisRef: LenisLike | null = null;
/** Set by SmoothScroll while Lenis is running; null otherwise (then the native path below is used). */
export function setLenis(l: LenisLike | null) {
  lenisRef = l;
}

/** Lenis path: glide to the section, then check (and instantly fix, max 2x) the final offset, also if rAF is throttled. */
function goWithLenis(el: HTMLElement, id: string, offset: number, lenis: LenisLike) {
  // Lenis already subtracts the element's scroll-margin-top (= header height), so only add what is missing.
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const extra = margin - offset;
  lenis.scrollTo(el, { offset: extra, duration: 1.1 });
  if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
  let n = 0;
  const check = () => {
    const d = el.getBoundingClientRect().top - offset;
    if (Math.abs(d) > 2 && n < 2) {
      n++;
      lenis.scrollTo(el, { offset: extra, immediate: true });
      window.setTimeout(check, 250);
    }
  };
  window.setTimeout(check, 1500);
}

/** Scroll the page to a y position: through Lenis when it runs, else native (instant for reduced motion). */
export function scrollToY(y: number) {
  if (lenisRef) return lenisRef.scrollTo(y, { duration: 0.9 });
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-fd-reduced");
  window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
}

export function goToSection(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  if (lenisRef) {
    goWithLenis(el, id, parseFloat(getComputedStyle(el).scrollMarginTop) || 56, lenisRef);
    return true;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-fd-reduced");
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  const offset = parseFloat(getComputedStyle(el).scrollMarginTop) || 56;
  const delta = () => el.getBoundingClientRect().top - offset;

  window.scrollTo({ top: window.scrollY + delta(), behavior });
  if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);

  const startY = window.scrollY;
  let corrections = 0;
  let last = window.scrollY;
  let changedAt = Date.now();
  const started = Date.now();
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
  };
  window.addEventListener("wheel", cancel, { once: true, passive: true });
  window.addEventListener("touchstart", cancel, { once: true, passive: true });
  window.addEventListener("keydown", cancel, { once: true });

  const tick = () => {
    if (cancelled || Date.now() - started > 8000) return;
    const y = window.scrollY;
    // Smooth scrolling never started (throttled tab, interrupted): jump instead of leaving the visitor at the top.
    if (Date.now() - started > 600 && Math.abs(y - startY) < 1 && Math.abs(delta()) > 4) {
      window.scrollTo({ top: y + delta(), behavior: "auto" });
    }
    if (Math.abs(y - last) >= 0.5) {
      changedAt = Date.now();
      last = y;
    }
    // Settled = the position has not moved for 250ms of real time (timers can be throttled in background tabs).
    if (Date.now() - changedAt >= 250) {
      const d = delta();
      if (Math.abs(d) > 4 && corrections < 2) {
        corrections++;
        changedAt = Date.now();
        window.scrollTo({ top: window.scrollY + d, behavior: "auto" }); // corrections are instant
      } else {
        return; // settled
      }
    }
    window.setTimeout(tick, 60);
  };
  window.setTimeout(tick, 120);
  return true;
}

/** onClick for an in-page link: plain left-click only (new tab / modifier keys keep native behaviour).
 *  With `after` (closing a menu) the scroll starts once the menu has released its scroll lock. */
export function navClick(e: React.MouseEvent<HTMLAnchorElement>, id: string, after?: () => void) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (!document.getElementById(id)) return;
  e.preventDefault();
  if (after) {
    after();
    window.setTimeout(() => goToSection(id), 320);
  } else {
    goToSection(id);
  }
}
