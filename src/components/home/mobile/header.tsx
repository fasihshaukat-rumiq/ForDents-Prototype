"use client";

import * as React from "react";
import { ClipboardList, Menu, Phone, X } from "lucide-react";
import { NAV } from "@/lib/data";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useRoutes, useUi } from "@/components/devtools/tweaks-provider";
import { usePlan } from "@/components/plan/plan-provider";
import { Sample } from "@/components/site/shared";
import { telHref } from "./ui";

/** NAV (shared with the other pages) plus the two sections /home adds. */
const MENU_LINKS = [...NAV.map((n) => (n.label === "Start a Practice" ? { ...n, href: "#journey" } : n)), { label: "Financing", href: "#finance" }, { label: "FAQ", href: "#faq" }];

/** The service desk number, read through useRoutes() so Dev Tools edits apply. */
export function useServiceDesk() {
  const routes = useRoutes();
  return routes.find((r) => r.cta.startsWith("(")) ?? null;
}

/** Phone header: logo, plan, menu. The menu sheet carries every link, Book a visit and tap-to-call. */
export function PhoneHeader() {
  const plan = usePlan();
  const [open, setOpen] = React.useState(false);
  const menuStyle = useUi().menu.style;
  const desk = useServiceDesk();
  const count = plan.items.length;
  return (
    <div className="sticky top-0 z-40 border-b border-ink/10 bg-[color-mix(in_oklab,var(--fd-surface)_78%,transparent)] backdrop-blur-xl backdrop-saturate-150 md:hidden">
      <div className="mx-auto flex h-13 max-w-[1024px] items-center gap-2 px-4">
        <a href="#top" aria-label="For Dents home" className="flex min-h-11 items-center gap-2 text-[length:calc(19px*var(--fd-body-scale))] font-semibold tracking-[-0.01em]">
          <span aria-hidden className="grid size-7 place-items-center rounded-[7px] bg-night text-[10px] font-bold text-white">FD</span>
          For Dents
        </a>
        <div className="ml-auto flex items-center">
          {desk && (
            <a href={telHref(desk.cta)} aria-label={`Call the service desk, ${desk.cta}`} className="relative grid size-11 place-items-center rounded-full active:bg-ink/5">
              <Phone className="size-5" />
              {/* The number is a sample; the tag rides on the icon so the header stays one row. */}
              <Sample className="absolute -bottom-0.5 left-1/2 ml-0 -translate-x-1/2 px-1 py-px text-[8px]" />
            </a>
          )}
          <button
            data-plan-target
            onClick={() => plan.setOpen(true)}
            aria-label={`My Practice Plan, ${count} ${count === 1 ? "item" : "items"}`}
            className="relative grid size-11 place-items-center rounded-full active:bg-ink/5"
          >
            <ClipboardList className="size-5" />
            {count > 0 && (
              <span key={count} className="absolute right-0.5 top-0.5 grid size-4.5 place-items-center rounded-full bg-brand text-[10px] font-semibold text-white animate-in zoom-in-50 duration-300">
                {count}
              </span>
            )}
          </button>
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-11 place-items-center rounded-full active:bg-ink/5">
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side={menuStyle === "right" ? "right" : "left"}
          data-fd-menu={menuStyle === "full" ? "full" : undefined}
          showCloseButton={false}
          className="gap-0 bg-surface p-0 data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-11 place-items-center rounded-full border border-line">
              <X className="size-4" />
            </button>
          </div>
          <nav aria-label="Sections" className="flex-1 overflow-y-auto px-3 py-2">
            <ul>
              {MENU_LINKS.map((n) => (
                <li key={n.label}>
                  <a
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-14 items-center rounded-control px-3 text-[length:calc(19px*var(--fd-body-scale))] font-medium active:bg-mist"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-2 border-t border-line p-5 pb-[max(20px,env(safe-area-inset-bottom))]">
            <a
              href="#visit"
              onClick={() => setOpen(false)}
              className="flex h-12 items-center justify-center rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white"
            >
              Book a call
            </a>
            {desk && (
              <a href={telHref(desk.cta)} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-line text-[length:calc(16px*var(--fd-body-scale))] font-medium">
                <Phone className="size-4 text-brand" />
                Call the service desk · {desk.cta}
                <Sample />
              </a>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
