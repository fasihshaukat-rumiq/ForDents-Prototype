"use client";

import * as React from "react";
import type { JourneyStore } from "@/components/site/journey";

/*
  State that the phone and desktop copies of a section share, so rotating a phone or resizing the
  window keeps the visitor's choices. Markup is never shared, only state.
*/

export type CalcState = { amountPick: number | null; yearsPick: number | null; ratePick: number | null; defer: boolean };
export type BookingState = { typePick: string | null; day: number; slot: string | null; sent: boolean };

type Ctx = {
  journey: JourneyStore;
  calc: CalcState;
  patchCalc: (p: Partial<CalcState>) => void;
  booking: BookingState;
  patchBooking: (p: Partial<BookingState>) => void;
};

const HomeStateContext = React.createContext<Ctx | null>(null);

export function HomeStateProvider({ children }: { children: React.ReactNode }) {
  const [stageId, setStageId] = React.useState<string | null>(null);
  const [touring, setTouring] = React.useState(true);
  const [calc, setCalc] = React.useState<CalcState>({ amountPick: null, yearsPick: null, ratePick: null, defer: true });
  const [booking, setBooking] = React.useState<BookingState>({ typePick: null, day: -1, slot: null, sent: false });
  const patchCalc = React.useCallback((p: Partial<CalcState>) => setCalc((c) => ({ ...c, ...p })), []);
  const patchBooking = React.useCallback((p: Partial<BookingState>) => setBooking((b) => ({ ...b, ...p })), []);

  const value = React.useMemo<Ctx>(
    () => ({ journey: { stageId, setStageId, touring, setTouring }, calc, patchCalc, booking, patchBooking }),
    [stageId, touring, calc, patchCalc, booking, patchBooking],
  );
  return <HomeStateContext.Provider value={value}>{children}</HomeStateContext.Provider>;
}

function useHomeState() {
  const ctx = React.useContext(HomeStateContext);
  if (!ctx) throw new Error("Home sections must render inside <HomeStateProvider>.");
  return ctx;
}

export const useJourneyState = () => useHomeState().journey;
export function useCalcState() {
  const { calc, patchCalc } = useHomeState();
  return [calc, patchCalc] as const;
}
export function useBookingState() {
  const { booking, patchBooking } = useHomeState();
  return [booking, patchBooking] as const;
}
