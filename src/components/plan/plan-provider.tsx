"use client";

import * as React from "react";
import { ALL_ITEMS, PHASES, type PlanItem } from "@/lib/data";

type PlanContextValue = {
  ids: string[];
  items: PlanItem[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  /** Add several items at once (skips ones already in the plan). */
  addMany: (ids: string[]) => void;
  remove: (id: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  coveredPhases: string[];
  lastAdded: string | null;
};

const PlanContext = React.createContext<PlanContextValue | null>(null);
const STORAGE_KEY = "fordents-plan-v1";

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = React.useState<string[]>([]);
  const [open, setOpen] = React.useState(false);
  const [lastAdded, setLastAdded] = React.useState<string | null>(null);
  const autoOpened = React.useRef(false);

  // Restore a saved plan after mount (keeps server and client HTML identical).
  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved) && saved.length) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restore after hydration
        setIds(saved.filter((id) => ALL_ITEMS.some((i) => i.id === id)));
        autoOpened.current = true;
      }
    } catch {}
  }, []);

  React.useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }, [ids]);

  // Any link to "#plan" (e.g. "Book a call") opens the plan drawer, where the request form lives.
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href="#plan"]');
      if (!a) return;
      e.preventDefault();
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const toggle = React.useCallback(
    (id: string) => {
      if (ids.includes(id)) {
        setIds(ids.filter((x) => x !== id));
        return;
      }
      // Starter Packs are alternatives (each is a full setup), so a plan holds one.
      const isPack = id.startsWith("pack-");
      setIds([...ids.filter((x) => !(isPack && x.startsWith("pack-"))), id]);
      setLastAdded(id);
      // Open the drawer automatically only for the very first item.
      if (!autoOpened.current) {
        autoOpened.current = true;
        // Short delay so the add-to-plan animation can land first.
        window.setTimeout(() => setOpen(true), 650);
      }
    },
    [ids],
  );

  const value = React.useMemo<PlanContextValue>(() => {
    const items = ids.map((id) => ALL_ITEMS.find((i) => i.id === id)!).filter(Boolean);
    return {
      ids,
      items,
      has: (id) => ids.includes(id),
      toggle,
      addMany: (add) => {
        setIds((p) => [...p, ...add.filter((x) => !p.includes(x))]);
        if (add.length) setLastAdded(add[add.length - 1]);
        if (!autoOpened.current) {
          autoOpened.current = true;
          window.setTimeout(() => setOpen(true), 650);
        }
      },
      remove: (id) => setIds((p) => p.filter((x) => x !== id)),
      clear: () => setIds([]),
      open,
      setOpen,
      coveredPhases: PHASES.filter((p) => items.some((i) => i.group === p)),
      lastAdded,
    };
  }, [ids, open, toggle, lastAdded]);

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan() {
  const ctx = React.useContext(PlanContext);
  if (!ctx) throw new Error("usePlan must be used inside PlanProvider");
  return ctx;
}
