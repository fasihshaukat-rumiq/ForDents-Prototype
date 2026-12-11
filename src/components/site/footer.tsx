import { cn } from "@/lib/utils";
import { FOOTER_COLS } from "@/lib/data";
import { Logo } from "./shared";

export function Footer({ dark }: { dark?: boolean }) {
  return (
    <footer className={cn("border-t", dark ? "border-night-line bg-night text-white" : "border-line bg-surface text-ink")}>
      <div className="mx-auto max-w-page px-6 py-16">
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-[1.4fr_repeat(5,1fr)]">
          <div className="sm:col-span-3 lg:col-span-1">
            <Logo dark={dark} />
            <p className={cn("mt-4 max-w-xs text-sm leading-relaxed", dark ? "text-white/60" : "text-ink-2")}>
              By Dents, For Dents. One dentist-led team for everything it takes to open and grow a practice.
            </p>
          </div>
          {FOOTER_COLS.map((c) => (
            <div key={c.t}>
              <p className="text-sm font-semibold">{c.t}</p>
              <ul className={cn("mt-2 text-sm", dark ? "text-white/60" : "text-ink-2")}>
                {c.l.map((x) => (
                  <li key={x.label}>
                    <a href={x.href} className={cn("inline-flex min-h-11 items-center", dark ? "hover:text-white" : "hover:text-ink")}>
                      {x.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div
          className={cn(
            "mt-14 flex flex-col justify-between gap-3 border-t pt-6 text-xs sm:flex-row",
            dark ? "border-night-line text-white/50" : "border-line text-ink-2",
          )}
        >
          <span>© For Dents · Florida · Northern Virginia · New Jersey coming soon</span>
          <span>Institutional buyers: procurement details on request</span>
        </div>
      </div>
    </footer>
  );
}
