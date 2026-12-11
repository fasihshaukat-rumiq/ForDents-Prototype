// One icon per phase, used wherever a phase appears (phase path, roadmap, cards).
import { Armchair, Building2, Cloud, Landmark, Megaphone, Ruler, Wrench, type LucideIcon } from "lucide-react";
import type { Phase } from "@/lib/data";

export const PHASE_ICONS: Record<Phase, LucideIcon> = {
  Leasing: Building2,
  "Interior design": Ruler,
  Equipment: Armchair,
  Financing: Landmark,
  Software: Cloud,
  Marketing: Megaphone,
  "After-care": Wrench,
};
