"use client";

import { SERVICE_ICONS } from "@/components/site/icons";
const Phone = SERVICE_ICONS.call;
import { FOOTER_COLS } from "@/lib/data";
import { useBrand } from "@/components/devtools/tweaks-provider";
import { Sample } from "@/components/site/shared";
import { telHref } from "./ui";
import { useServiceDesk } from "./header";

/** Phone footer: the same notes and links as AppleFooter, with the link groups folded into native disclosures. */
export function PhoneFooter() {
  const brand = useBrand();
  const desk = useServiceDesk();
  return (
    <footer className="bg-mist pb-[calc(96px+env(safe-area-inset-bottom))] text-[length:calc(13px*var(--fd-body-scale))] text-ink-2 md:hidden">
      <div className="px-5 pt-8">
        <div className="space-y-3 border-b border-line pb-6 leading-relaxed">
          <p>Values tagged “Sample” (prices, plan terms, hours, contact details) are illustrative until confirmed. Photos and clips are stand-ins until the brand shoot.</p>
          <p>Financing guidance is general information, not a loan offer. Partners are independent companies.</p>
        </div>
        {desk && (
          <a href={telHref(desk.cta)} className="flex min-h-14 items-center gap-3 border-b border-line text-[length:calc(16px*var(--fd-body-scale))] font-medium text-ink">
            <Phone className="size-4 text-brand" />
            <span>
              Call the service desk · {desk.cta}
              <Sample />
            </span>
          </a>
        )}
        {FOOTER_COLS.map((c) => (
          <details key={c.t} className="group border-b border-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {c.t}
              <span aria-hidden className="text-lg leading-none transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <ul className="pb-2">
              {c.l.map((x) => (
                <li key={x.label}>
                  <a href={x.href} className="flex min-h-11 items-center">
                    {x.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        ))}
        <div className="space-y-1 pt-6">
          <p>{`Copyright © 2026 ${brand.name}. All rights reserved.`}</p>
          <p>Florida · Georgia · North & South Carolina</p>
        </div>
      </div>
    </footer>
  );
}
