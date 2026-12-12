import * as React from "react";
import { IconBadge, SERVICE_ICONS, type ServiceIconKey } from "@/components/site/icons";

// The seven services in journey order: one team, start to finish (the hero ticks already cover the promises).
const ITEMS: { t: string; icon: ServiceIconKey }[] = [
  { t: "Leasing", icon: "leasing" },
  { t: "Interior design", icon: "design" },
  { t: "Equipment", icon: "equipment" },
  { t: "Financing guidance", icon: "financing" },
  { t: "Practice software", icon: "software" },
  { t: "Marketing", icon: "marketing" },
  { t: "After-care", icon: "aftercare" },
];

function Items({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className={"fd-ticker-set flex shrink-0 items-center gap-14 pr-14" + (hidden ? " fd-ticker-dup" : "")}>
      {ITEMS.map(({ t, icon }) => (
        <li key={t} className="fd-ticker-item flex items-center gap-3 whitespace-nowrap">
          <IconBadge icon={SERVICE_ICONS[icon]} size="sm" />
          <span className="font-medium tracking-[-0.005em]">{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** Slim services strip under the hero (single mode). Slow endless loop via transform only, soft faded edges,
 *  pauses on hover; static centred row for reduced motion. */
export function PromiseTicker() {
  return (
    <div
      aria-label="Our services"
      role="group"
      className="fd-ticker overflow-hidden border-b border-line bg-surface text-[length:calc(15px*var(--fd-body-scale))] text-ink"
    >
      <div className="fd-ticker-track flex min-h-16 w-max items-center">
        {/* Several copies so the strip never shows a gap on wide screens; all but the first are aria-hidden duplicates. */}
        <Items />
        <Items hidden />
        <Items hidden />
        <Items hidden />
      </div>
    </div>
  );
}
