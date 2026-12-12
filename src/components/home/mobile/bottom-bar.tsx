"use client";

import * as React from "react";
import { ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlan } from "@/components/plan/plan-provider";
import { useFx } from "@/components/motion/dental-motion";

const TEXT_FIELD = 'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]),textarea,select,[contenteditable="true"]';

/**
 * Sticky bottom action bar on phones: My Plan and Book a visit, inside the thumb zone.
 * Fades out (no movement) while the plan drawer is open, while a text field has focus, and while the
 * booking section is on screen (it has its own sticky button there).
 */
export function PhoneBottomBar() {
  const plan = usePlan();
  const fx = useFx();
  const [typing, setTyping] = React.useState(false);
  const [booking, setBooking] = React.useState(false);

  React.useEffect(() => {
    const onIn = (e: FocusEvent) => setTyping((e.target as Element | null)?.matches?.(TEXT_FIELD) ?? false);
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  React.useEffect(() => {
    const el = document.getElementById("visit");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBooking(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The booking section no longer has its own sticky button, so the bar stays visible there (only hidden while typing / plan open).
  void booking;
  const hidden = plan.open || typing;
  const count = plan.items.length;
  return (
    <div
      inert={hidden}
      aria-hidden={hidden}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-[color-mix(in_oklab,var(--fd-surface)_88%,transparent)] px-4 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden",
        fx && "transition-opacity duration-200",
        hidden && "pointer-events-none opacity-0",
      )}
    >
      <div className="mx-auto flex max-w-[480px] gap-2.5">
        <button
          data-plan-target
          onClick={() => plan.setOpen(true)}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface text-[length:calc(15px*var(--fd-body-scale))] font-semibold"
        >
          <ClipboardList className="size-4.5" />
          My Plan
          <span key={count} className="grid h-6 min-w-6 place-items-center rounded-full bg-brand px-1.5 text-xs font-semibold text-white animate-in zoom-in-75 duration-300">
            {count}
          </span>
        </button>
        <a href="#visit" className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-brand text-[length:calc(15px*var(--fd-body-scale))] font-semibold text-white">
          Book a visit
        </a>
      </div>
    </div>
  );
}
