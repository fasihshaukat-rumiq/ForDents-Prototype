import * as React from "react";
import {
  Armchair,
  Building2,
  CalendarCheck,
  Bell,
  Check,
  ClipboardCheck,
  ClipboardList,
  FileText,
  Gauge,
  Receipt,
  Scale,
  UserRound,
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
import { BrandIcon, DARK_ICON_VARS, type IconStyle } from "./brand-icons/brand-icon";
import type { GlyphKey } from "./brand-icons/glyphs";

/*
  One icon per concept, used everywhere on /home. Same concept = same icon in every section; add new concepts here, never
  pick an icon inline.

  USE_CUSTOM_ICONS switches the whole site between the For Dents icon system (src/components/site/brand-icons, approved in
  the icons lab) and the previous lucide set, which stays below untouched. false = every icon is exactly as before.
*/
export const USE_CUSTOM_ICONS = true;

export const ICON_STROKE = 1.5;

/** The previous lucide set (the fallback when USE_CUSTOM_ICONS is false). */
export const LUCIDE_SERVICE_ICONS = {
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
  /** Video triage (After-care promise). */
  triage: Headset,
  "map-pin": MapPin,
  dentist: Stethoscope,
  preowned: Recycle,
  delivery: Truck,
  time: Clock,
  /** Loaner handpieces (After-care promise); was "time". */
  loaner: Clock,
  /** My Practice Plan (header). */
  plan: ClipboardList,
  /** Booking option "Digital demo" (scanner and mill). */
  demo: MonitorSmartphone,
  /** Service request received (Services mock-up). */
  notify: Bell,
  check: Check,
  // How we work
  contract: FileText,
  contact: UserRound,
  neutral: Scale,
  fees: Receipt,
  permits: ClipboardCheck,
  calibrated: Gauge,
  // Journey stages
  opening: DoorOpen,
  acquiring: KeyRound,
  expanding: SquarePlus,
} as const satisfies Record<string, LucideIcon>;

export type ServiceIconKey = keyof typeof LUCIDE_SERVICE_ICONS;

/*
  Concept -> custom glyph. Wrong metaphors replaced: equipment = operatory chair (not an armchair), dentist = tooth (not a
  stethoscope), calibrated = spirit level (not a car gauge), service = video call (not a call-centre headset), loaner = parcel.
  UI controls (check, arrows, chevrons, close, plus) stay lucide.
*/
const CONCEPT_GLYPHS: Partial<Record<ServiceIconKey, GlyphKey>> = {
  leasing: "building",
  design: "floorplan",
  equipment: "chair",
  financing: "banknote",
  software: "monitor",
  marketing: "megaphone",
  aftercare: "wrench",
  showroom: "store",
  call: "phone",
  booking: "visit",
  warranty: "aftercare",
  // Journey stage "Equipment needs attention": the headset, redrawn in the house style. Video triage keeps "video".
  service: "headset",
  triage: "video",
  "map-pin": "pin",
  dentist: "tooth",
  preowned: "preowned",
  delivery: "truck",
  time: "parcel",
  loaner: "parcel",
  plan: "plan",
  contract: "contract",
  contact: "contact",
  neutral: "neutral",
  fees: "receipt",
  permits: "permits",
  calibrated: "level",
  opening: "door",
  acquiring: "key",
  expanding: "wing",
  // Was "scanner" (read as a toothbrush), then a monitor with a tooth (cluttered); now a monitor with a play mark.
  demo: "screenplay",
  notify: "bell",
};

/** Tailwind size class -> px, so a drop-in icon picks the right master for the size it is shown at. */
export function sizeFromClass(className?: string): number | undefined {
  if (!className) return undefined;
  const n = /(?:^|\s)size-(\d+(?:\.\d+)?)(?=\s|$)/.exec(className);
  if (n) return Number(n[1]) * 4;
  const px = /(?:^|\s)size-\[(\d+(?:\.\d+)?)px\](?=\s|$)/.exec(className);
  if (px) return Number(px[1]);
  return undefined;
}

type DropInIcon = LucideIcon & { fdGlyph?: GlyphKey };

/**
  A custom glyph behind lucide's component shape (className, size, style), so every call site, IconBadge, PHASE_ICONS and the
  Dev Tools picker keep working unchanged. Drop-ins are style A (fine line, gold detail). The gold follows --fd-icon-gold
  (DARK_ICON_VARS on navy), else the light-surface gold.
*/
function dropIn(glyph: GlyphKey, fallback: LucideIcon): DropInIcon {
  function FdIcon({ className, size, style }: React.ComponentProps<LucideIcon>) {
    const px = typeof size === "number" ? size : Number(size) || sizeFromClass(className) || 24;
    return <BrandIcon name={glyph} look="A" size={px} className={cn("fd-icon", className)} style={style} />;
  }
  const C = FdIcon as unknown as DropInIcon;
  C.displayName = `FdIcon(${glyph})`;
  C.fdGlyph = glyph;
  // Keep a pointer to the lucide original (handy in Dev Tools and when debugging).
  (C as unknown as { fdLucide: LucideIcon }).fdLucide = fallback;
  return C;
}

const CUSTOM_SERVICE_ICONS = Object.fromEntries(
  Object.entries(LUCIDE_SERVICE_ICONS).map(([k, I]) => {
    const g = CONCEPT_GLYPHS[k as ServiceIconKey];
    return [k, g ? dropIn(g, I) : I];
  }),
) as unknown as Record<ServiceIconKey, LucideIcon>;

export const SERVICE_ICONS: Record<ServiceIconKey, LucideIcon> = USE_CUSTOM_ICONS ? CUSTOM_SERVICE_ICONS : LUCIDE_SERVICE_ICONS;

/** The custom glyph behind an icon component, if it is one (and the custom set is on). */
export function glyphOf(icon: unknown): GlyphKey | undefined {
  return USE_CUSTOM_ICONS ? (icon as { fdGlyph?: GlyphKey } | null)?.fdGlyph : undefined;
}

/**
  A concept icon at a known size in a given style. Custom set on: the glyph in style A, B or C. Off: the lucide icon at the
  same size, exactly as before (className and strokeWidth pass through).
*/
export function ConceptIcon({
  name,
  look = "A",
  size,
  tone = "light",
  className,
  lucideClassName,
}: {
  name: ServiceIconKey;
  look?: IconStyle;
  size: number;
  tone?: "light" | "dark";
  className?: string;
  /** Class for the lucide fallback only. */
  lucideClassName?: string;
}) {
  const g = glyphOf(SERVICE_ICONS[name]);
  if (!g) {
    const I = LUCIDE_SERVICE_ICONS[name];
    return <I aria-hidden className={lucideClassName ?? className} strokeWidth={ICON_STROKE} />;
  }
  return <BrandIcon name={g} look={look} size={size} tone={tone} className={cn("shrink-0", className)} />;
}


const SIZE = {
  sm: { box: "size-8", icon: "size-4" },
  md: { box: "size-10", icon: "size-5" },
  lg: { box: "size-12", icon: "size-6" },
} as const;

const BOX_PX = { sm: 32, md: 40, lg: 48 } as const;
/* Glyph size inside each tile (custom set, visibility pass 2): the drawing, line included, fills at least 55–60% of the tile
   (24 in 32, 32 in 40, 40 in 48). Enlarged glyphs drop the fine detail layer: bigger, not busier. The lucide badge keeps its
   50% icon (SIZE above). */
const ICON_PX = { sm: 24, md: 32, lg: 40 } as const;

/**
  Rounded-square badge: radius 30% of the size, icon at 50%, stroke 1.5. Light = brand tint, dark = white/12 with a white/15 ring.

  With the custom icon set on, the place decides the style (`look`):
    A (default) – the same square badge with the fine-line glyph inside (small, everyday UI).
    B – the duotone glyph at the badge's own size, no badge (medium icons on light sections). Light only.
    C – the gold arch emblem at the badge's size (large feature icons, navy first). Never below 40px.
  The hexagon ("How we work") becomes the C arch: the arch is the only gold frame on the site.
  With it off, or for an icon that has no custom glyph (a Dev Tools pick), everything renders exactly as before.
*/
export function IconBadge({
  icon: Icon,
  size = "md",
  tone = "light",
  variant = "square",
  look,
  className,
}: {
  icon: LucideIcon | React.ElementType;
  size?: keyof typeof SIZE;
  tone?: "light" | "dark";
  /** "hex": thin hexagon outline (40px) with the icon inside; used by "How we work" only. */
  variant?: "square" | "hex";
  /** Custom icon style for this place (see above). */
  look?: IconStyle;
  className?: string;
}) {
  const glyph = glyphOf(Icon);
  if (glyph && (variant === "hex" || look === "C")) {
    // The arch emblem: on navy the frame and the glyph's detail are glow and the line white. fd-hex-fill / fd-hex-icon keep the
    // trust strip's hover (a soft gold fill, the glyph brightening; opacity only, globals.css).
    // The trust strip ("hex") uses a 48px arch: at 40 the arch is only 32px wide and its glyph too small to read.
    const px = variant === "hex" ? 48 : Math.max(40, BOX_PX[size]);
    return (
      <span
        aria-hidden
        className={cn("relative grid shrink-0 place-items-center", tone === "dark" ? "text-white" : "text-brand", className)}
        // Fixed box, like the hexagon's size-10: never stretched by a flex column.
        style={{ width: px, height: px, ...(tone === "dark" ? DARK_ICON_VARS : undefined) }}
      >
        <BrandIcon name={glyph} look="C" size={px} tone={tone} emblemFillClassName="fd-hex-fill" emblemGlyphClassName="fd-hex-icon" />
      </span>
    );
  }
  if (glyph && look === "B") {
    return <BrandIcon name={glyph} look="B" size={BOX_PX[size]} className={cn("block shrink-0 text-brand", className)} />;
  }
  if (glyph) {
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
        style={tone === "dark" ? DARK_ICON_VARS : undefined}
      >
        <BrandIcon name={glyph} look="A" size={ICON_PX[size]} tone={tone} detailed={false} />
      </span>
    );
  }
  return <LucideIconBadge icon={Icon} size={size} tone={tone} variant={variant} className={className} />;
}

/** The previous badge, unchanged: lucide icons, and the fallback when the custom set is off. */
function LucideIconBadge({
  icon: Icon,
  size = "md",
  tone = "light",
  variant = "square",
  className,
}: {
  icon: LucideIcon | React.ElementType;
  size?: keyof typeof SIZE;
  tone?: "light" | "dark";
  variant?: "square" | "hex";
  className?: string;
}) {
  if (variant === "hex" && tone === "dark") {
    // On navy: gold outline and gold icon. A gold fill layer (fd-hex-fill) and the icon (fd-hex-icon) are driven by the parent's
    // hover in CSS, opacity only (globals.css, "How we work").
    return (
      <span aria-hidden className={cn("relative grid size-10 shrink-0 place-items-center text-glow", className)}>
        <svg viewBox="0 0 40 40" className="absolute inset-0 size-10" fill="none">
          <polygon className="fd-hex-fill" points="20,1.5 36.5,10.75 36.5,29.25 20,38.5 3.5,29.25 3.5,10.75" fill="var(--color-glow)" stroke="none" />
          <polygon points="20,1.5 36.5,10.75 36.5,29.25 20,38.5 3.5,29.25 3.5,10.75" stroke="var(--color-glow)" strokeOpacity="0.7" strokeWidth={ICON_STROKE} strokeLinejoin="round" />
        </svg>
        <Icon className="fd-hex-icon relative size-5" strokeWidth={ICON_STROKE} />
      </span>
    );
  }
  if (variant === "hex") {
    return (
      <span aria-hidden className={cn("relative grid size-10 shrink-0 place-items-center text-brand", className)}>
        <svg viewBox="0 0 40 40" className="absolute inset-0 size-10" fill="none">
          <polygon points="20,1.5 36.5,10.75 36.5,29.25 20,38.5 3.5,29.25 3.5,10.75" stroke="var(--color-brand)" strokeOpacity="0.3" strokeWidth={ICON_STROKE} strokeLinejoin="round" />
        </svg>
        <Icon className="relative size-5" strokeWidth={ICON_STROKE} />
      </span>
    );
  }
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
