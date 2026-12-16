"use client";

import { SERVICE_ICONS } from "@/components/site/icons";
const Phone = SERVICE_ICONS.call;
import { LOCATIONS } from "@/lib/data";
import { Sample } from "@/components/site/shared";
import { PhoneHead, telHref } from "./ui";
import { useServiceDesk } from "./header";

/** Locations on phones: three short rows, then Book a visit and tap-to-call. */
export function PhoneLocations() {
  const desk = useServiceDesk();
  return (
    <section className="bg-mist px-5 py-14">
      <PhoneHead title="Close to your practice." />
      <ul data-fd-reveal className="mt-6 divide-y divide-line rounded-panel bg-surface ring-1 ring-line">
        {LOCATIONS.map((l) => (
          <li key={l.t} className="px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-brand">
              {l.status}
              {l.sample && <Sample />}
            </p>
            <p className="mt-1 text-[length:calc(22px*var(--fd-heading-scale))] font-semibold tracking-[-0.01em]">{l.t}</p>
            <p className="mt-1 text-[length:calc(15px*var(--fd-body-scale))] text-ink-2">{l.d}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-2">
        <a href="#visit" className="inline-flex h-12 items-center justify-center rounded-full bg-brand text-[length:calc(16px*var(--fd-body-scale))] font-semibold text-white">
          Book a visit
        </a>
        {desk && (
          <a href={telHref(desk.cta)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-surface text-[length:calc(16px*var(--fd-body-scale))] font-medium">
            <Phone className="size-4 text-brand" />
            Call {desk.cta}
            <Sample />
          </a>
        )}
      </div>
    </section>
  );
}
