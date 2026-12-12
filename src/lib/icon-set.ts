// Curated Lucide icons Dev Tools can assign to each phase and journey stage. No extra packages.
// Pages read icons through usePhaseIcons() / useStageIcons(): they return the designed icons for the
// server snapshot and during hydration, then the saved choice (useSyncExternalStore, no timers).

import * as React from "react";
import {
  Armchair, BadgeDollarSign, Banknote, Brush, Building2, Calculator, CalendarCheck, Cloud, Compass, Cpu, DoorOpen, Hammer, Handshake,
  HeartPulse, Home, Key, KeyRound, Landmark, Laptop, Lightbulb, MapPin, Megaphone, Monitor, Package, PenTool, Rocket, Ruler,
  Shield, ShieldCheck, Smartphone, Sparkles, SquarePlus, Stethoscope, Star, Store, Truck, Users, Wallet, Wrench, type LucideIcon,
} from "lucide-react";
import { PHASE_ICONS } from "./phase-icons";
import { SERVICE_ICONS } from "@/components/site/icons";
import { PHASES, type Phase } from "./data";

export const ICON_CHOICES: Record<string, LucideIcon> = {
  Armchair, BadgeDollarSign, Banknote, Brush, Building2, Calculator, CalendarCheck, Cloud, Compass, Cpu, DoorOpen, Hammer, Handshake,
  HeartPulse, Home, Key, KeyRound, Landmark, Laptop, Lightbulb, MapPin, Megaphone, Monitor, Package, PenTool, Rocket, Ruler,
  Shield, ShieldCheck, Smartphone, Sparkles, SquarePlus, Stethoscope, Star, Store, Truck, Users, Wallet, Wrench,
};

export const DEFAULT_PHASE_ICONS: Record<Phase, LucideIcon> = { ...PHASE_ICONS };

export const STAGE_IDS = ["opening", "acquiring", "expanding", "service"] as const;
export type StageId = (typeof STAGE_IDS)[number];
export const STAGE_LABELS: Record<StageId, string> = { opening: "Opening", acquiring: "Acquiring", expanding: "Expanding", service: "Need service" };
export const DEFAULT_STAGE_ICONS: Record<StageId, LucideIcon> = { opening: SERVICE_ICONS.opening, acquiring: SERVICE_ICONS.acquiring, expanding: SERVICE_ICONS.expanding, service: SERVICE_ICONS.service };

/* ---------- Tiny external store holding the saved choice ---------- */

type Choice = { phase: Record<string, string>; stage: Record<string, string> };
const EMPTY: Choice = { phase: {}, stage: {} };
let choice: Choice = EMPTY;
const listeners = new Set<() => void>();

/** Called by the Dev Tools provider whenever settings change. */
export function setIconChoice(next: Choice) {
  const same = JSON.stringify(next.phase) === JSON.stringify(choice.phase) && JSON.stringify(next.stage) === JSON.stringify(choice.stage);
  if (same) return;
  choice = Object.keys(next.phase).length || Object.keys(next.stage).length ? next : EMPTY;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getSnapshot = () => choice;
const getServerSnapshot = () => EMPTY;

function useChoice() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Icon for each phase (designed icons unless Dev Tools picked another). */
export function usePhaseIcons(): Record<Phase, LucideIcon> {
  const c = useChoice();
  return React.useMemo(() => {
    const out = { ...DEFAULT_PHASE_ICONS };
    PHASES.forEach((p) => {
      const pick = ICON_CHOICES[c.phase[p]];
      if (pick) out[p] = pick;
    });
    return out;
  }, [c]);
}

/** Icon for each journey stage (opening, acquiring, expanding, service). */
export function useStageIcons(): Record<StageId, LucideIcon> {
  const c = useChoice();
  return React.useMemo(() => {
    const out = { ...DEFAULT_STAGE_ICONS };
    STAGE_IDS.forEach((s) => {
      const pick = ICON_CHOICES[c.stage[s]];
      if (pick) out[s] = pick;
    });
    return out;
  }, [c]);
}
