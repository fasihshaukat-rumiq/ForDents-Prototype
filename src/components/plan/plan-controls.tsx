"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Plus } from "lucide-react";
import { SERVICE_ICONS } from "@/components/site/icons";
import { DARK_ICON_VARS } from "@/components/site/brand-icons/brand-icon";

// My Practice Plan: the concept icon comes from the site registry (custom set, or lucide when USE_CUSTOM_ICONS is off).
const ClipboardList = SERVICE_ICONS.plan;
import { cn } from "@/lib/utils";
import { usePlan } from "./plan-provider";
import { flyToPlan } from "@/components/motion/dental-motion";
import { PlusCheckIcon } from "@/components/motion/plus-check";
import { FX_PLUS_CHECK, shine } from "@/components/motion/fx";

type Tone = "brand" | "outline" | "dark" | "light" | "glass" | "apple" | "appleDark";

const toneOff: Record<Tone, string> = {
  brand: "bg-brand text-white hover:bg-brand-hover",
  outline: "border border-ink/80 text-ink hover:bg-night hover:text-white",
  dark: "bg-night text-white hover:bg-night/85",
  light: "bg-surface text-ink hover:bg-white/90",
  glass: "bg-white/10 text-white border border-white/15 hover:bg-white/20",
  apple: "border border-brand text-brand hover:bg-brand hover:text-white",
  // Hover fills white with dark text, like every main button on a dark panel (accent fill + white text failed contrast in every theme).
  appleDark: "border border-white/60 text-white hover:border-white hover:bg-white hover:text-night", // white outline, like "Visit the showroom", in every theme
};

const toneOn: Record<Tone, string> = {
  brand: "bg-brand-tint text-brand border border-brand/30",
  outline: "bg-brand-tint text-brand border border-brand/30",
  dark: "bg-brand-tint text-brand border border-brand/30",
  light: "bg-glow/15 text-glow border border-glow/40",
  glass: "bg-glow/15 text-glow border border-glow/40",
  apple: "bg-brand-tint text-brand border border-brand/30",
  appleDark: "bg-glow/15 text-glow border border-glow/40",
};

export function AddToPlanButton({
  id,
  tone = "brand",
  label = "Add to My Practice Plan",
  shortLabel = "Added to plan",
  className,
  pill,
}: {
  id: string;
  tone?: Tone;
  label?: string;
  shortLabel?: string;
  className?: string;
  pill?: boolean;
}) {
  const plan = usePlan();
  const on = plan.has(id);
  const reduce = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;
  const d = reduce ? 0 : 0.1; // two 100ms legs = 200ms
  return (
    <button
      onClick={(e) => {
        if (!on) flyToPlan(e.currentTarget);
        plan.toggle(id);
      }}
      aria-pressed={on}
      className={cn(
        "group inline-flex h-11 items-center justify-center gap-2 px-4 text-sm font-semibold transition-all duration-200 active:scale-[0.98]",
        pill ? "rounded-btn" : "rounded-control",
        on ? toneOn[tone] : toneOff[tone],
        tone === "brand" && !on && shine(),
        className,
      )}
    >
      {/* "+" turns into a tick (rotates 90°), and the label crossfades; 200ms total. Reduced motion: instant swap. */}
      <span className="relative grid size-4 place-items-center">
        {/* FX_PLUS_CHECK: the plus morphs into the tick (0.35s). The crossfade below is kept for when the flag is off. */}
        {FX_PLUS_CHECK ? (
          <PlusCheckIcon on={on} className="size-4" />
        ) : (
        <AnimatePresence mode="wait" initial={false}>
          {on ? (
            <motion.span key="on" initial={{ rotate: reduce ? 0 : -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: d, ease }} className="grid place-items-center">
              <Check className="size-4" />
            </motion.span>
          ) : (
            <motion.span key="off" initial={{ rotate: 0, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: reduce ? 0 : 90, opacity: 0 }} transition={{ duration: d, ease }} className="grid place-items-center">
              <Plus className="size-4" />
            </motion.span>
          )}
        </AnimatePresence>
        )}
      </span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={on ? "on" : "off"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: d, ease }}>
          {on ? shortLabel : label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function PlanButton({ dark, className }: { dark?: boolean; className?: string }) {
  const plan = usePlan();
  return (
    <button
      data-plan-target
      onClick={() => plan.setOpen(true)}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-btn border pl-4 pr-1.5 text-sm font-medium transition-colors",
        dark ? "border-white/15 text-white hover:bg-white/10" : "border-line bg-surface text-ink hover:bg-mist",
        className,
      )}
    >
      <ClipboardList className="size-4" style={dark ? DARK_ICON_VARS : undefined} />
      <span className="hidden sm:inline">My Plan</span>
      <span
        key={plan.items.length}
        className={cn(
          "grid h-8 min-w-8 place-items-center rounded-full px-2 text-xs font-semibold animate-in zoom-in-75 duration-300",
          dark ? "bg-glow text-ink" : "bg-brand text-white",
        )}
      >
        {plan.items.length}
      </span>
    </button>
  );
}

export function PlanFab({ className }: { className?: string }) {
  const plan = usePlan();
  return (
    <button
      data-plan-target
      onClick={() => plan.setOpen(true)}
      className={cn(
        "fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-3 rounded-btn bg-night pl-5 pr-2 text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-white shadow-[0_16px_40px_rgba(11,17,20,0.28)] transition-transform hover:-translate-y-0.5",
        className,
      )}
    >
      <ClipboardList className="size-5" style={DARK_ICON_VARS} />
      My Practice Plan
      <span
        key={plan.items.length}
        className="grid size-10 place-items-center rounded-full bg-glow text-sm text-ink animate-in zoom-in-75 duration-300"
      >
        {plan.items.length}
      </span>
    </button>
  );
}
