// One icon per phase, used wherever a phase appears (phase path, roadmap, cards). Comes from the site icon system.
import type { LucideIcon } from "lucide-react";
import { SERVICE_ICONS } from "@/components/site/icons";
import type { Phase } from "@/lib/data";

export const PHASE_ICONS: Record<Phase, LucideIcon> = {
  Leasing: SERVICE_ICONS.leasing,
  "Interior design": SERVICE_ICONS.design,
  Equipment: SERVICE_ICONS.equipment,
  Financing: SERVICE_ICONS.financing,
  Software: SERVICE_ICONS.software,
  Marketing: SERVICE_ICONS.marketing,
  "After-care": SERVICE_ICONS.aftercare,
};
