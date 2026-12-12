"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePresenting } from "@/components/devtools/tweaks-provider";
import { Sample } from "./shared";
import { IS_SINGLE } from "@/lib/site-mode";

const VARIANTS = [
  { href: "/home", label: "Final", name: "Homepage" },
  { href: "/a", label: "A", name: "Editorial" },
  { href: "/b", label: "B", name: "Guided" },
  { href: "/c", label: "C", name: "Studio" },
  { href: "/d", label: "D", name: "Apple-style" },
];

export function VariantBar() {
  const path = usePathname();
  const presenting = usePresenting(); // the legend about Sample tags goes away when tags are hidden
  if (IS_SINGLE) return null; // single-site mode: no variant switcher (SITE_MODE in lib/site-mode.ts)
  return (
    <div className="relative z-50 bg-night text-white">
      <div className="mx-auto flex max-w-[1280px] items-center gap-2 px-3 py-1 sm:px-6">
        <Link
          href="/"
          aria-label="All variants"
          className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs text-white/60 hover:text-white"
        >
          <LayoutGrid className="size-4" />
          <span className="hidden sm:inline">All variants</span>
        </Link>
        <nav aria-label="Variants" className="flex gap-1 rounded-full bg-white/10 p-1">
          {VARIANTS.map((v) => {
            const on = path === v.href;
            return (
              <Link
                key={v.href}
                href={v.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 min-w-11 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors",
                  on ? "bg-surface text-ink" : "text-white/70 hover:text-white",
                )}
              >
                {v.label}
                <span className="hidden sm:inline">&nbsp;· {v.name}</span>
              </Link>
            );
          })}
        </nav>
        {!presenting && (
          <span className="ml-auto hidden items-center text-xs text-white/60 lg:inline-flex">
            Values tagged
            <Sample dark className="mx-1.5" />
            are illustrative
          </span>
        )}
      </div>
    </div>
  );
}
