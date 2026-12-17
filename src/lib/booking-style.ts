"use client";

import * as React from "react";

/*
  Booking style: "current" (the three-step booking card) or "premium" (Apple-style: visit, day strip, times, summary bar).
  Set from the Theme panel (Dev Tools), remembered in localStorage like the Starter Packs style (lib/packs-style.ts).
  ?booking=premium / ?booking=current in the URL wins on load, so a link can open either one. Default: current.
  A tiny external store, so every booking component switches live, with no reload (desktop and phone together).
*/
export type BookingStyle = "current" | "premium";
export const BOOKING_STYLE_KEY = "fordents-booking-style";
export const BOOKING_STYLE_DEFAULT: BookingStyle = "current";

const isStyle = (v: unknown): v is BookingStyle => v === "current" || v === "premium";
const listeners = new Set<() => void>();
let value: BookingStyle | null = null;

/** Final choice (2026-12-17): locked to BOOKING_STYLE_DEFAULT for everyone; links and saved picks are ignored (and cleared).
 *  The other style stays in the code. false = the Theme panel switch works again. */
export const BOOKING_STYLE_LOCKED = true;

function read(): BookingStyle {
  try {
    if (BOOKING_STYLE_LOCKED) {
      localStorage.removeItem(BOOKING_STYLE_KEY);
      return BOOKING_STYLE_DEFAULT;
    }
    const q = new URLSearchParams(window.location.search).get("booking");
    if (isStyle(q)) return q;
    const s = localStorage.getItem(BOOKING_STYLE_KEY);
    if (isStyle(s)) return s;
  } catch {}
  return BOOKING_STYLE_DEFAULT;
}

export function setBookingStyle(next: BookingStyle) {
  value = next;
  try {
    if (next === BOOKING_STYLE_DEFAULT) localStorage.removeItem(BOOKING_STYLE_KEY);
    else localStorage.setItem(BOOKING_STYLE_KEY, next);
    // A ?booking= link must not keep overriding the choice made in the panel after a reload.
    const u = new URL(window.location.href);
    if (u.searchParams.has("booking")) {
      u.searchParams.delete("booking");
      window.history.replaceState(window.history.state, "", u);
    }
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const getSnapshot = (): BookingStyle => (value ??= read());
const getServerSnapshot = (): BookingStyle => BOOKING_STYLE_DEFAULT;

export function useBookingStyle(): BookingStyle {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
