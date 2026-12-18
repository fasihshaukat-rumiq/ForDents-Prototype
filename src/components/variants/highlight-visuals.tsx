"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Check, Search } from "lucide-react";
import { SERVICE_ICONS, USE_CUSTOM_ICONS } from "@/components/site/icons";
import { DARK_ICON_VARS } from "@/components/site/brand-icons/brand-icon";

// Concept icons come from the site registry (the For Dents set, or the previous lucide icons when USE_CUSTOM_ICONS is off).
const Armchair = SERVICE_ICONS.equipment;
const CalendarDays = SERVICE_ICONS.booking;
const FileText = SERVICE_ICONS.design;
const Landmark = SERVICE_ICONS.financing;
const MapPin = SERVICE_ICONS["map-pin"];
const Truck = SERVICE_ICONS.delivery;
const Video = SERVICE_ICONS.triage;
const Bell = SERVICE_ICONS.notify;
const Wrench = SERVICE_ICONS.aftercare;
import { cn } from "@/lib/utils";
import { usePacks } from "@/components/devtools/tweaks-provider";
import { ToothMark, useFx } from "@/components/motion/dental-motion";
import { Sample } from "@/components/site/shared";
import { DIST, DUR, EASE, SPRING, STAGGER } from "@/lib/motion";
import { TrialDesignPlan } from "@/components/home/trial/design-plan"; // TRIAL

/*
  Interface-style illustrations for the "Get the highlights" cards (Variant D).
  They stand in for photography, show what each phase feels like, and contain
  no prices, stats or claims. Values that would need real data are [bracketed].
*/


/** Glassy app window used by most illustrations. */
function Window({ title, icon: Icon, children, className }: { title: string; icon: React.ElementType; children: React.ReactNode; className?: string }) {
  return (
    <div
      data-fd-win
      className={cn(
        "overflow-hidden rounded-2xl max-md:flex max-md:flex-col bg-[color-mix(in_oklab,var(--fd-night)_70%,white_6%)] shadow-[0_18px_48px_-24px_rgba(11,17,20,0.22)] ring-1 ring-white/10 backdrop-blur-xl",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </span>
        <Icon className={cn("ml-2 text-glow", USE_CUSTOM_ICONS ? "size-4" : "size-3.5")} style={DARK_ICON_VARS} />
        <span className="text-[12px] font-medium text-white/70">{title}</span>
      </div>
      {/* Phone: the body takes the space left under the title bar, so nothing hangs off the bottom. */}
      <div className="md:contents max-md:relative max-md:min-h-0 max-md:flex-1 [&>*]:max-md:h-full">{children}</div>
    </div>
  );
}

/** Staggered entrance that runs when the card scrolls into view. */
function Stagger({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const fx = useFx();
  return (
    <motion.div
      className={className}
      initial={fx ? "hidden" : false}
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: STAGGER.reveal, delayChildren: delay } } }}
    >
      {children}
    </motion.div>
  );
}

const item = {
  hidden: { opacity: 0, y: DIST.reveal },
  show: { opacity: 1, y: 0, transition: { duration: DUR.reveal, ease: EASE.out } },
};
function Item({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div variants={item} className={className}>
      {children}
    </motion.div>
  );
}

/* ---------- 01 Lease: space search ---------- */

function LeaseVisual() {
  const pins = [
    { x: "22%", y: "38%", on: false },
    { x: "58%", y: "28%", on: true },
    { x: "74%", y: "62%", on: false },
    { x: "38%", y: "70%", on: false },
  ];
  return (
    <Window title="Space search" icon={Search} className="h-full">
      <Stagger className="relative h-full">
        <svg aria-hidden className="absolute inset-0 h-full w-full text-white/[0.07]" preserveAspectRatio="none">
          <defs>
            <pattern id="streets" width="64" height="64" patternUnits="userSpaceOnUse">
              <path d="M0 32H64M32 0V64" stroke="currentColor" strokeWidth="6" />
              <path d="M0 0H64V64" stroke="currentColor" strokeWidth="1" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#streets)" />
          <path d="M-20 220 C 120 160, 260 260, 520 120" stroke="currentColor" strokeWidth="14" fill="none" />
        </svg>
        {pins.map((p, i) => (
          <motion.span
            key={i}
            variants={{ hidden: { opacity: 0, scale: 0.4, y: -10 }, show: { opacity: 1, scale: 1, y: 0, transition: SPRING.snappy } }}
            className="absolute -translate-x-1/2 -translate-y-full"
            style={{ left: p.x, top: p.y }}
          >
            <span className={cn("relative grid size-8 place-items-center rounded-full", p.on ? (USE_CUSTOM_ICONS ? "bg-glow text-brand" : "bg-glow text-ink") : "bg-white/15 text-white")}>
              <MapPin className={USE_CUSTOM_ICONS ? "size-7" : "size-4"} style={p.on ? undefined : DARK_ICON_VARS} />
              {p.on && <span className="absolute inset-0 rounded-full bg-glow/40 motion-safe:animate-ping motion-safe:[animation-iteration-count:3]" />}
            </span>
          </motion.span>
        ))}
        <Item className="absolute left-4 right-4 top-12 rounded-xl bg-white p-3 text-ink shadow-xl sm:bottom-20 sm:left-5 sm:right-auto sm:top-auto sm:w-[260px] sm:p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-brand">
            Example listing
            <Sample />
          </p>
          <p className="mt-1 text-[15px] font-semibold">Suite 210 · Orlando, FL</p>
          <p className="mt-0.5 text-[12px] text-ink-3">2,400 sq ft · plumbed for 4 operatories</p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-2.5 py-1 text-[11px] font-medium text-brand">
            <Check className="size-3" /> Free lease evaluation
          </span>
        </Item>
      </Stagger>
    </Window>
  );
}

/* ---------- 02 Design: blueprint ---------- */

function DesignVisual() {
  const fx = useFx();
  const rooms = [
    { x: 10, y: 10, w: 120, h: 90, t: "Op 1" },
    { x: 130, y: 10, w: 120, h: 90, t: "Op 2" },
    { x: 250, y: 10, w: 120, h: 90, t: "Op 3" },
    { x: 10, y: 100, w: 150, h: 110, t: "Reception" },
    { x: 160, y: 100, w: 110, h: 110, t: "Sterilization" },
    { x: 270, y: 100, w: 100, h: 110, t: "Lab" },
  ];
  return (
    <Window title="Floor plan · 3D preview" icon={FileText} className="h-full">
      <div className="relative h-full p-5">
        <svg viewBox="0 0 380 220" className="h-full w-full" aria-label="Dental office floor plan sketch">
          <defs>
            <pattern id="bp" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M10 0H0V10" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-white/10" />
            </pattern>
          </defs>
          <rect width="380" height="220" fill="url(#bp)" />
          {rooms.map((r, i) => (
            <g key={r.t}>
              <motion.rect
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                rx="2"
                fill="color-mix(in oklab, var(--fd-glow) 6%, transparent)"
                stroke="var(--fd-glow)"
                strokeWidth="1.5"
                initial={fx ? { pathLength: 0, opacity: 0.2 } : false}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: DUR.draw, delay: i * 0.12, ease: EASE.inOut }}
              />
              <motion.text
                x={r.x + 10}
                y={r.y + 20}
                fill="white"
                fillOpacity="0.75"
                fontSize="11"
                fontWeight="600"
                initial={fx ? { opacity: 0 } : false}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6 + i * 0.12 }}
              >
                {r.t}
              </motion.text>
            </g>
          ))}
          {/* chairs in operatories */}
          {[70, 190, 310].map((cx, i) => (
            <motion.g
              key={cx}
              initial={fx ? { opacity: 0, scale: 0.6 } : false}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ ...SPRING.calm, delay: 1 + i * 0.1 }}
              style={{ transformOrigin: `${cx}px 65px` }}
            >
              <rect x={cx - 9} y={48} width="18" height="34" rx="9" fill="white" fillOpacity="0.85" />
              <circle cx={cx} cy={44} r="6" fill="var(--fd-glow)" />
            </motion.g>
          ))}
          <path d="M60 210 V 200 M 60 200 H 100" stroke="white" strokeOpacity="0.3" strokeDasharray="3 3" />
        </svg>
        <span className="absolute bottom-6 right-6 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-ink shadow-lg">
          Free floor-plan review
        </span>
      </div>
    </Window>
  );
}

/* ---------- 03 Equipment: pack picker ---------- */

function EquipmentVisual() {
  const PACKS = usePacks();
  return (
    <Window title="Starter Packs" icon={Armchair} className="h-full">
      <Stagger className="grid content-start gap-3 p-4">
        <div className="grid grid-cols-3 gap-2">
          {PACKS.map((p, i) => (
            <Item
              key={p.id}
              className={cn(
                "rounded-xl p-3 text-[11px] leading-snug",
                i === 1 ? "bg-glow text-ink" : "bg-white/[0.06] text-white/70 ring-1 ring-white/10",
              )}
            >
              <p className="font-semibold">{p.name.replace(" Starter Pack", "")}</p>
              <p className={cn("mt-1 font-mono text-[10px]", i === 1 ? "text-ink/80" : "text-white/60")}>{p.price}</p>
            </Item>
          ))}
        </div>
        <Item className="rounded-xl bg-white p-4 text-ink">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-brand">Digital pack includes</p>
          <ul className="mt-2 space-y-2 text-[13px]">
            {["Intra-oral scanner", "Chairside milling", "Sintering furnace", "Install · training · warranty"].map((x, i) => (
              <motion.li
                key={x}
                variants={{ hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0, transition: { delay: 0.3 + i * 0.1 } } }}
                className="flex items-center gap-2"
              >
                <span className="grid size-5 place-items-center rounded-full bg-brand text-white">
                  <Check className="size-3" />
                </span>
                {x}
              </motion.li>
            ))}
          </ul>
        </Item>
      </Stagger>
    </Window>
  );
}

/* ---------- 04 Financing: options compared ---------- */

function FinanceVisual() {
  const rows = [
    { t: "Startup loan", d: "Build-out, equipment and first months" },
    { t: "Equipment financing", d: "Chairs, imaging and CAD/CAM" },
    { t: "Real estate", d: "Buy or build your space" },
    { t: "Working capital", d: "Payroll and cash flow while you ramp up" },
  ];
  return (
    <Window title="Compare financing options" icon={Landmark} className="h-full">
      <Stagger className="flex h-full flex-col gap-3 p-5">
        {rows.map((r, i) => (
          <Item key={r.t} className="flex items-center gap-3 rounded-xl bg-white/[0.05] p-3.5 ring-1 ring-white/10">
            <motion.span
              variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: { ...SPRING.snappy, delay: 0.4 + i * 0.12 } } }}
              className="grid size-7 shrink-0 place-items-center rounded-full bg-glow text-ink"
            >
              <Check className="size-3.5" />
            </motion.span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium text-white">{r.t}</span>
              <span className="block text-[11.5px] text-white/60">{r.d}</span>
            </span>
            
          </Item>
        ))}
        <Item className="pt-1 text-[11px] text-white/60">Guidance only. Not a loan offer.</Item>
      </Stagger>
    </Window>
  );
}

/* ---------- 05 Software: schedule ---------- */

function SoftwareVisual() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const appts = [
    { d: 0, s: 0, h: 2, t: "New patient", c: "bg-glow text-ink" },
    { d: 0, s: 3, h: 1, t: "Cleaning", c: "bg-white/15 text-white" },
    { d: 1, s: 1, h: 2, t: "Crown prep", c: "bg-white text-ink" },
    { d: 2, s: 0, h: 1, t: "Exam", c: "bg-white/15 text-white" },
    { d: 2, s: 2, h: 2, t: "Implant consult", c: "bg-glow text-ink" },
    { d: 3, s: 1, h: 1, t: "Cleaning", c: "bg-white/15 text-white" },
    { d: 3, s: 3, h: 1, t: "Whitening", c: "bg-white text-ink" },
    { d: 4, s: 0, h: 3, t: "Root canal", c: "bg-white text-ink" },
  ];
  return (
    <Window title="Schedule" icon={CalendarDays} className="h-full">
      <div className="flex h-full flex-col p-4">
        <div className="grid grid-cols-5 gap-2 text-center text-[11px] font-medium text-white/60">
          {days.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <Stagger className="relative mt-2 grid flex-1 grid-cols-5 grid-rows-4 gap-2">
          {days.map((d, i) => (
            <span key={d} className="rounded-lg bg-white/[0.03] ring-1 ring-white/5" style={{ gridColumn: i + 1, gridRow: "1 / span 4" }} />
          ))}
          {appts.map((a, i) => (
            <motion.div
              key={i}
              variants={{ hidden: { opacity: 0, scale: 0.85 }, show: { opacity: 1, scale: 1, transition: SPRING.calm } }}
              className={cn("relative z-10 m-1 overflow-hidden rounded-md px-2 py-1.5 text-[10.5px] font-semibold leading-tight", a.c)}
              style={{ gridColumn: a.d + 1, gridRow: `${a.s + 1} / span ${a.h}` }}
            >
              {a.t}
            </motion.div>
          ))}
        </Stagger>
      </div>
    </Window>
  );
}

/* ---------- 06 Marketing: phone booking ---------- */

function MarketingVisual() {
  return (
    <div className="relative mx-auto flex h-full items-end justify-center gap-4">
      <Stagger className="fd-win relative h-[94%] w-[min(240px,62%)] rounded-t-[34px] border-[6px] border-b-0 border-white/15 bg-[color-mix(in_oklab,var(--fd-night)_80%,white_4%)] p-3 pb-0 shadow-[0_18px_48px_-24px_rgba(11,17,20,0.22)]">
        <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-white/15" />
        <Item className="rounded-xl bg-white/[0.07] px-3 py-2 text-[11px] text-white/60">
          <Search className="mr-1.5 inline size-3" />
          dentist near me
        </Item>
        <Item className="mt-3 rounded-2xl bg-white p-3 text-ink">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-brand text-white">
              <ToothMark className={USE_CUSTOM_ICONS ? "size-6" : "size-4"} />
            </span>
            <div>
              <p className="text-[12px] font-semibold leading-tight">Your Practice</p>
              <p className="text-[10px] text-ink-3">Orlando, FL · Open today</p>
            </div>
          </div>
          <span className="mt-3 block rounded-full bg-brand py-2 text-center text-[11px] font-semibold text-white">Book online</span>
        </Item>
        <Item className="mt-3 grid grid-cols-3 gap-1.5">
          {["9:00", "11:30", "2:15"].map((t, i) => (
            <span key={t} className={cn("rounded-lg py-1.5 text-center text-[10px] font-medium", i === 1 ? "bg-glow text-ink" : "bg-white/[0.07] text-white/70")}>
              {t}
            </span>
          ))}
        </Item>
      </Stagger>
      <Stagger delay={0.5} className="absolute right-0 top-[18%] hidden sm:block">
        <Item className="flex items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-ink shadow-xl">
          <span className="grid size-8 place-items-center rounded-full bg-brand-tint text-brand">
            <Bell className={USE_CUSTOM_ICONS ? "size-6" : "size-4"} />
          </span>
          <div>
            <p className="text-[12px] font-semibold leading-tight">New booking</p>
            <p className="text-[10px] text-ink-3">From your website</p>
          </div>
        </Item>
      </Stagger>
    </div>
  );
}

/* ---------- 07 After-care: service tracker ---------- */

function AftercareVisual() {
  const steps = [
    { t: "Request received", d: "Handpiece not spinning", icon: Bell },
    { t: "Video triage", d: "Technician reviews it live", icon: Video },
    { t: "Technician scheduled", d: "On-site visit tomorrow, 9:00 AM", icon: Truck },
    { t: "Back in service", d: "Repaired and tested", icon: Wrench },
  ];
  return (
    <Window title="Service request" icon={Wrench} className="h-full">
      <Stagger className="relative h-full p-5">
        <span aria-hidden className="absolute bottom-10 left-[38px] top-9 w-px bg-white/10" />
        {steps.map((s, i) => {
          const done = i < 3;
          return (
            <Item key={s.t} className="relative flex gap-4 pb-5 last:pb-0">
              <span
                className={cn(
                  "relative z-10 grid size-9 shrink-0 place-items-center rounded-full",
                  done ? "bg-glow text-ink" : "bg-white/10 text-white/60 ring-1 ring-white/15",
                )}
              >
                {done ? <Check className="size-4" /> : <s.icon className={USE_CUSTOM_ICONS ? "size-7" : "size-4"} style={DARK_ICON_VARS} />}
              </span>
              <div className="pt-1">
                <p className={cn("text-[13px] font-semibold", done ? "text-white" : "text-white/60")}>{s.t}</p>
                <p className="text-[11.5px] text-white/60">{s.d}</p>
              </div>
            </Item>
          );
        })}
      </Stagger>
    </Window>
  );
}

const VISUALS: Record<string, () => React.ReactElement> = {
  lease: LeaseVisual,
  design: DesignVisual,
  equipment: EquipmentVisual,
  finance: FinanceVisual,
  software: SoftwareVisual,
  marketing: MarketingVisual,
  warranty: AftercareVisual,
};

export function HighlightVisual({ id }: { id: string }) {
  const V = VISUALS[id];
  if (V && id === "design") return <TrialDesignPlan fallback={<V />} />; // TRIAL (3D floor plan; the SVG visual is the fallback)
  return V ? <V /> : null;
}
