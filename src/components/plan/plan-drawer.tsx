"use client";

import * as React from "react";
import { Check, Plus, Trash2, X } from "lucide-react";
import { SERVICE_ICONS } from "@/components/site/icons";

// My Practice Plan: the concept icon comes from the site registry (custom set, or lucide when USE_CUSTOM_ICONS is off).
const ClipboardList = SERVICE_ICONS.plan;
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { DUR, EASE, SPRING } from "@/lib/motion";
import { PHASES, SERVICES, WHO } from "@/lib/data";
import { usePacks, useUi } from "@/components/devtools/tweaks-provider";
import { PhaseMeter } from "@/components/motion/dental-motion";
import { Sample } from "@/components/site/shared";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { usePlan } from "./plan-provider";
import { ModalInert } from "./modal-inert";

export function PlanDrawer() {
  const plan = usePlan();
  const PACKS = usePacks();
  const drawerSide = useUi().drawer.side ?? "right";
  // Plan items with edited pack prices applied (Dev Tools > Content).
  const items = plan.items.map((i) => PACKS.find((p) => p.id === i.id) ?? i);
  const [who, setWho] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState(false);

  const canSend = plan.items.length > 0 && !!who;
  const covered = plan.coveredPhases.length;

  const suggestions = [PACKS[0], SERVICES[0], SERVICES[1]].filter((s) => !plan.has(s.id));

  return (
    <>
    <ModalInert />
    <Sheet open={plan.open} onOpenChange={(o) => plan.setOpen(o)}>
      <SheetContent
        side={drawerSide}
        data-fd-plan=""
        showCloseButton={false}
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[440px] data-[side=left]:w-full data-[side=left]:sm:max-w-[440px] bg-surface"
      >
        {/* Header */}
        <div className="flex items-start gap-3 border-b border-line px-6 pt-6 pb-5">
          <div className="flex-1">
            <SheetTitle className="text-xl font-semibold tracking-tight text-ink">My Practice Plan</SheetTitle>
            <SheetDescription className="mt-1 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
              {plan.items.length} {plan.items.length === 1 ? "item" : "items"} · {covered} of 7 phases covered
            </SheetDescription>
          </div>
          {plan.items.length > 0 && !sent && (
            <button
              onClick={plan.clear}
              className="h-10 rounded-full px-3 text-[length:calc(13px*var(--fd-body-scale))] text-ink-2 hover:bg-mist hover:text-ink transition-colors"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => plan.setOpen(false)}
            aria-label="Close plan"
            className="grid size-10 place-items-center rounded-full border border-line hover:bg-mist transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Phase progress */}
        <div className="px-6 py-4 border-b border-line">
          <PhaseMeter covered={plan.coveredPhases} height="h-1.5" />
          <div className="mt-2 flex justify-between text-[length:calc(11px*var(--fd-body-scale))] text-ink-2">
            <span>Lease</span>
            <span>Opening day</span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {sent ? (
            <div className="rounded-card-sm bg-brand-tint p-6">
              <div className="grid size-10 place-items-center rounded-full bg-brand text-white">
                <Check className="size-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">Plan received</h3>
              <p className="mt-2 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink">
                Your For Dents coordinator will contact you within <span className="font-medium">1 business day</span>.<Sample />
                Partners in your plan get one shared request, so you only explain your project once.
              </p>
              <ol className="mt-5 space-y-2 text-sm text-ink-2">
                <li>1. Coordinator call to confirm scope</li>
                <li>2. Combined proposal across every partner</li>
                <li>3. Your roadmap with dates</li>
              </ol>
              <button
                onClick={() => {
                  setSent(false);
                  plan.clear();
                  setWho(null);
                }}
                className="mt-6 text-sm font-medium text-brand hover:underline"
              >
                Start a new plan
              </button>
            </div>
          ) : plan.items.length === 0 ? (
            <div>
              <div className="rounded-card-sm border border-dashed border-line p-6 text-center fd-card shadow-card">
                <ClipboardList className="mx-auto size-6 text-ink-3" />
                <p className="mt-3 text-[length:calc(15px*var(--fd-body-scale))] leading-relaxed text-ink-2">
                  Your plan is empty. Add anything you need and send it as one request.
                </p>
              </div>
              <p className="mt-6 text-xs font-medium uppercase tracking-wider text-ink-2">Popular first steps</p>
              <div className="mt-3 space-y-2">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => plan.toggle(s.id)}
                    className="flex w-full items-center gap-3 rounded-control border border-line p-3 text-left hover:border-brand hover:bg-brand-tint/40 transition-colors"
                  >
                    <span className="grid size-8 place-items-center rounded-full bg-mist">
                      <Plus className="size-4" />
                    </span>
                    <span className="text-sm">
                      <span className="block font-medium">{s.name}</span>
                      <span className="block text-ink-2">{s.group}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Groups and items enter and leave with AnimatePresence; the rest of the list slides up to close the gap (layout). */}
              <AnimatePresence initial={false} mode="popLayout">
              {PHASES.filter((p) => plan.items.some((i) => i.group === p)).map((phase) => (
                <motion.div
                  key={phase}
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: DUR.ui, ease: EASE.ui, layout: SPRING.ui }}
                >
                  <p className="text-xs font-medium uppercase tracking-wider text-brand">{phase}</p>
                  <ul className="relative mt-2 space-y-2">
                    <AnimatePresence initial={false} mode="popLayout">
                    {items
                      .filter((i) => i.group === phase)
                      .map((i) => (
                        <motion.li
                          key={i.id}
                          layout="position"
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 12 }}
                          transition={{ duration: DUR.ui, ease: EASE.ui, layout: SPRING.ui }}
                          className={cn(
                            "flex items-center gap-3 rounded-control border border-line p-3.5",
                            plan.lastAdded === i.id && "border-brand/40",
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[length:calc(15px*var(--fd-body-scale))] font-medium">{i.name}</p>
                            <p className="text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">{i.price ? `${i.price} · ${i.note}` : i.note}</p>
                          </div>
                          <button
                            onClick={() => plan.remove(i.id)}
                            aria-label={`Remove ${i.name}`}
                            className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-mist hover:text-ink transition-colors"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </motion.div>
              ))}
              </AnimatePresence>

              <fieldset>
                <legend className="text-[length:calc(15px*var(--fd-body-scale))] font-semibold">Which describes you best?</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {WHO.map((w) => (
                    <button
                      key={w}
                      aria-pressed={who === w}
                      onClick={() => setWho(w)}
                      className={cn(
                        "h-10 rounded-full border px-4 text-[length:calc(13px*var(--fd-body-scale))] transition-colors",
                        who === w ? "border-brand bg-brand text-white" : "border-line hover:border-ink-3",
                      )}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm">
                <span className="font-medium">Referral code</span>{" "}
                <span className="text-ink-2">(10% off your next purchase)</span>
                <input
                  placeholder="Optional"
                  className="mt-2 h-11 w-full rounded-control border border-line px-3 text-[length:calc(15px*var(--fd-body-scale))] outline-none focus:border-brand focus:ring-3 focus:ring-glow/30"
                />
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        {!sent && (
          <div className="border-t border-line px-6 py-5 space-y-3">
            <div className="flex justify-between text-[length:calc(13px*var(--fd-body-scale))] text-ink-2">
              <span>Equipment estimate</span>
              <span className="font-mono">
                {estimate(items)}
                {estimate(items) !== "Custom quote" && <Sample />}
              </span>
            </div>
            <button
              disabled={!canSend}
              onClick={() => setSent(true)}
              className="h-12 w-full rounded-control bg-brand text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-white transition-all hover:bg-brand-hover disabled:cursor-not-allowed disabled:bg-ink-3/60"
            >
              {plan.items.length === 0 ? "Add items to request a plan" : who ? "Request my plan" : "Choose what describes you"}
            </button>
            <p className="text-center text-xs text-ink-2">
              Estimate, not a quote. Shared only with the partners in your plan.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
    </>
  );
}

/** Sum the sample price ranges of Starter Packs in the plan, e.g. "$85k – $120k". */
function estimate(items: { id: string; min?: number; max?: number }[]) {
  const packs = items.filter((i) => i.min !== undefined && i.max !== undefined);
  if (!packs.length) return "Custom quote";
  const lo = packs.reduce((a, p) => a + Math.round(p.min! / 1000), 0);
  const hi = packs.reduce((a, p) => a + Math.round(p.max! / 1000), 0);
  return `$${lo}k – $${hi}k`;
}
