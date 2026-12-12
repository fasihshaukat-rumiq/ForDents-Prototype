import * as React from "react";
import {
  Armchair,
  Building2,
  CalendarCheck,
  Check,
  Clock,
  DoorOpen,
  Headset,
  KeyRound,
  Landmark,
  MapPin,
  Megaphone,
  MonitorSmartphone,
  PencilRuler,
  Phone,
  Recycle,
  Truck,
  ShieldCheck,
  SquarePlus,
  Stethoscope,
  Store,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/*
  One icon per concept, used everywhere on /home. Lucide outline icons, one stroke width (1.5), one family.
  Same concept = same icon in every section; add new concepts here, never pick an icon inline.
*/
export const ICON_STROKE = 1.5;

export const SERVICE_ICONS = {
  leasing: Building2,
  design: PencilRuler,
  equipment: Armchair,
  financing: Landmark,
  software: MonitorSmartphone,
  marketing: Megaphone,
  aftercare: Wrench,
  showroom: Store,
  call: Phone,
  booking: CalendarCheck,
  warranty: ShieldCheck,
  service: Headset,
  "map-pin": MapPin,
  dentist: Stethoscope,
  preowned: Recycle,
  delivery: Truck,
  time: Clock,
  check: Check,
  // Journey stages
  opening: DoorOpen,
  acquiring: KeyRound,
  expanding: SquarePlus,
} as const satisfies Record<string, LucideIcon>;

export type ServiceIconKey = keyof typeof SERVICE_ICONS;

const SIZE = {
  sm: { box: "size-8", icon: "size-4" },
  md: { box: "size-10", icon: "size-5" },
  lg: { box: "size-12", icon: "size-6" },
} as const;

/** Rounded-square badge: radius 30% of the size, icon at 50%, stroke 1.5. Light = brand tint, dark = white/12 with a white/15 ring. */
export function IconBadge({
  icon: Icon,
  size = "md",
  tone = "light",
  className,
}: {
  icon: LucideIcon | React.ElementType;
  size?: keyof typeof SIZE;
  tone?: "light" | "dark";
  className?: string;
}) {
  const s = SIZE[size];
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-[30%]",
        s.box,
        tone === "dark" ? "bg-white/12 text-white ring-1 ring-inset ring-white/15" : "bg-brand-tint text-brand",
        className,
      )}
    >
      <Icon className={s.icon} strokeWidth={ICON_STROKE} />
    </span>
  );
}

/** The one check style: 16px, stroke 1.5, brand on light or glow on dark. */
export function CheckIcon({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  return <Check aria-hidden className={cn("size-4 shrink-0", tone === "dark" ? "text-glow" : "text-brand", className)} strokeWidth={ICON_STROKE} />;
}
