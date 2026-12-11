"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { contrastRatio, rgbToHex } from "@/lib/color";
import { effectiveBg, fixColor, parseColor, scanContrast } from "@/lib/a11y";
import type { Tweaks } from "@/lib/tweaks";
import { PAIRS, resolve } from "./a11y-tab";

/*
  Guardrails: warn when a setting makes text hard to read (below WCAG AA) and skip targets that would break.
  - Colour pairs (brand on white, text on page, ...) are re-measured after every change.
  - The page is scanned live with the same check as Readability > Scan this page.
  - "Card background" is not applied to cards where it would put text below AA (dark cards, cards over photos).
*/

export type Warning = { id: string; text: string; action?: { label: string; run: () => void } };

const AA = 4.5;
const AA_LARGE = 3;

/** Marks cards whose text would be unreadable with the new card background, so the style skips them. Returns how many. */
export function guardCards(active: boolean): number {
  const cards = Array.from(document.querySelectorAll<HTMLElement>(".fd-card"));
  cards.forEach((c) => c.removeAttribute("data-fd-guard"));
  if (!active) return 0;
  let skipped = 0;
  cards.forEach((card) => {
    let bad = false;
    const nodes = [card, ...Array.from(card.querySelectorAll("*"))].slice(0, 80);
    for (const el of nodes) {
      if (el.closest("svg")) continue;
      const own = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.nodeValue ?? "").trim().length > 1);
      if (!own) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility !== "visible" || cs.display === "none") continue;
      const bg = effectiveBg(el);
      const fg = parseColor(cs.color);
      if (!bg || !fg) continue;
      const mixed: [number, number, number] = [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])) as [number, number, number];
      const px = parseFloat(cs.fontSize);
      const large = px >= 24 || (px >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
      if (contrastRatio(rgbToHex(mixed), rgbToHex(bg)) < (large ? AA_LARGE : AA)) {
        bad = true;
        break;
      }
    }
    if (bad) {
      card.setAttribute("data-fd-guard", "");
      skipped++;
    }
  });
  return skipped;
}

export function useGuardrails({
  t,
  live,
  patch,
  open,
  original,
  pathname,
  review,
}: {
  /** Saved settings. */
  t: Tweaks;
  /** What the page shows now. */
  live: Tweaks;
  patch: (p: Partial<Tweaks>) => void;
  open: boolean;
  original: boolean;
  pathname: string;
  review: () => void;
}): Warning[] {
  const [pairWarn, setPairWarn] = React.useState<Warning[]>([]);
  const [skipped, setSkipped] = React.useState(0);
  const [spots, setSpots] = React.useState(0);
  const patchRef = React.useRef(patch);
  React.useEffect(() => {
    patchRef.current = patch;
  }, [patch]);

  // Cards where the card background would break readability are skipped. Runs even while the panel is closed.
  const cardBg = live.ui.card.bg;
  React.useEffect(() => {
    let id2 = 0;
    const run = () => setSkipped(guardCards(!!cardBg));
    const id1 = window.requestAnimationFrame(run);
    id2 = window.setTimeout(run, 900); // cards that render a moment later
    return () => {
      window.cancelAnimationFrame(id1);
      window.clearTimeout(id2);
    };
  }, [cardBg, pathname]);

  // Colour pairs, measured from what the page really shows.
  React.useEffect(() => {
    if (!open || original) return;
    const id = window.setTimeout(() => {
      const rows = PAIRS.map((pair) => {
        const roleKey = pair.id.startsWith("role-") ? (pair.id.slice(5) as keyof Tweaks["roles"]) : null;
        const fg = roleKey ? (t.roles[roleKey] ?? pair.fg) : resolve(pair.fg);
        const bg = resolve(pair.bg);
        return { pair, fg, bg, ratio: contrastRatio(fg, bg) };
      }).filter((r) => r.ratio < AA);
      setPairWarn(
        rows.map((r) => ({
          id: `pair-${r.pair.id}`,
          text: `${r.pair.label} is hard to read (${r.ratio.toFixed(1)} : 1, needs 4.5 : 1).`,
          action: {
            label: "Fix",
            run: () => {
              const hex = r.pair.change === "fg" ? fixColor(r.fg, r.bg, AA) : fixColor(r.bg, r.fg, AA);
              patchRef.current(r.pair.apply(t, hex));
            },
          },
        })),
      );
    }, 150);
    return () => window.clearTimeout(id);
  }, [t, open, original]);

  // Live page scan with the existing contrast check. Text that already failed when Dev Tools was first opened on this page
  // (the site has a few, see Readability > Scan this page) is not reported again, so a warning always means "caused by a change".
  const baseline = React.useRef(new Map<string, Set<string>>());
  React.useEffect(() => {
    if (!open || original) return;
    const id = window.setTimeout(() => {
      const exempt = (el: Element) => !!el.closest('[disabled], [aria-disabled="true"], fieldset:disabled');
      const found = scanContrast().filter((f) => f.others.some((el) => !exempt(el)));
      const key = (f: (typeof found)[number]) => `${f.text}|${f.fg}|${f.bg}`;
      const known = baseline.current.get(pathname);
      if (!known) {
        baseline.current.set(pathname, new Set(found.map(key)));
        setSpots(0);
        return;
      }
      setSpots(found.filter((f) => !known.has(key(f))).reduce((sum, f) => sum + f.count, 0));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [t, open, original, pathname]);

  const out: Warning[] = [...pairWarn];
  if (spots > 0)
    out.push({
      id: "scan",
      text: `${spots} piece${spots === 1 ? "" : "s"} of text on this page ${spots === 1 ? "is" : "are"} now below the readable minimum (AA).`,
      action: { label: "Review", run: review },
    });
  if (skipped > 0)
    out.push({
      id: "cards",
      text: `Card background was skipped on ${skipped} card${skipped === 1 ? "" : "s"} where the text would become hard to read.`,
    });
  return out;
}

export function GuardBanner({ warnings }: { warnings: Warning[] }) {
  if (!warnings.length) return null;
  return (
    <div role="status" className="shrink-0 space-y-1.5 border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-[12px] text-amber-950">
      {warnings.slice(0, 3).map((w) => (
        <div key={w.id} className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <p className="min-w-0 flex-1">{w.text}</p>
          {w.action && (
            <button onClick={w.action.run} className="shrink-0 rounded-md bg-amber-900 px-2.5 py-1 text-[12px] font-medium text-white hover:bg-amber-950">
              {w.action.label}
            </button>
          )}
        </div>
      ))}
      {warnings.length > 3 && <p className="pl-5 text-[11px]">and {warnings.length - 3} more in Readability &amp; access.</p>}
    </div>
  );
}
