"use client";

import * as React from "react";
import { FONTS } from "@/lib/tweaks";
import { HOME_SECTION_IDS, hiddenLinksCss } from "@/lib/sections";
import { IS_SINGLE, SINGLE_HIDDEN_SECTIONS, SINGLE_ONLY_SECTIONS } from "@/lib/site-mode";
import { useSectionPlan } from "@/components/devtools/tweaks-provider";
import { AppleFooter, LocalNav, Tiles } from "@/components/variants/variant-d";
import { SkipLink } from "@/components/site/shared";
import { SectionPair, ViewportOnly } from "./section-pair";
import { HomeStateProvider } from "./shared/home-state";
import { JourneySection } from "./desktop/journey";
import { JourneyVariantSlot } from "./journey-variants/slot"; // JOURNEY
import { FaqSection } from "./desktop/faq";
import { PricedPacks } from "./desktop/packs";
import { PaymentCalculator } from "./desktop/finance";
import { HowWePaid } from "./desktop/how-we-earn";
import { AfterCarePromise } from "./desktop/aftercare-promise";
import { ShowroomBooking } from "./desktop/visit";
import { FinalCta } from "./desktop/final-cta";
import { FinalCtaCard } from "./desktop/final-cta-card";
import { PlanningBand } from "./desktop/planning-band";
import { LocationsDesktop, ProtectDesktop, ServicesDesktop } from "./desktop/variant-d-sections";
import { HeroOptionsDesktop } from "./desktop/hero-options";
import * as M from "./mobile/sections";
import { useIsBrand } from "./shared/section-style";
import { BrandHowWePaidDesktop, BrandHowWePaidMobile } from "./brand/how-we-earn";
import { BrandAftercareDesktop, BrandAftercareMobile } from "./brand/aftercare";
import { BrandProtectDesktop, BrandProtectMobile } from "./brand/protect";
import { BrandLocationsDesktop, BrandLocationsMobile } from "./brand/locations";
import { PhoneHeader } from "./mobile/header";
import { PhoneBottomBar } from "./mobile/bottom-bar";
import { PhoneFooter } from "./mobile/footer";

const APPLE_FONT = FONTS.system.css;
// Dev Tools sets --fd-app-font / --fd-app-heading only when a font other than the default is chosen.
const APP_BODY = `var(--fd-app-font, ${APPLE_FONT})`;
const APP_HEADING = `var(--fd-app-heading, ${APPLE_FONT})`;

/*
  The combined homepage: D's Apple-style look, B's journey tour, and the sections the
  market research called for (prices, payments, how we're paid, an after-care promise,
  online booking). Order follows the homepage plan.
*/
export function HomePage() {
  // Dev Tools > Layout > Section style (or ?style=brand): five sections swap to the equipment-brand versions.
  const brand = useIsBrand();
  // Dev Tools > Content can hide or reorder these. LocalNav, Hero and AppleFooter stay put.
  const planned = useSectionPlan(HOME_SECTION_IDS);
  // Single-site mode hides "How we get paid".
  const order = React.useMemo(() => planned.filter((id) => !SINGLE_HIDDEN_SECTIONS.includes(id) && (IS_SINGLE || !SINGLE_ONLY_SECTIONS.includes(id))), [planned]);
  const hiddenCss = hiddenLinksCss(HOME_SECTION_IDS.filter((id) => !order.includes(id)));
  // Tag each section root so element edits can be stored relative to it (survives hide and reorder).
  const main = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    const roots = Array.from(main.current?.children ?? []).slice(1); // after the hero
    if (roots.length === order.length) roots.forEach((el, i) => el.setAttribute("data-fd-section", order[i]));
  }, [order]);
  // Each section is ONE root element: the phone copy and the desktop copy, switched by CSS. The anchor id sits here.
  const sections: Record<string, React.ReactNode> = {
    journey: <JourneyVariantSlot fallback={<SectionPair id="journey" mobile={<M.JourneyMobile />} desktop={<JourneySection />} />} />, // JOURNEY (?journey=1|2|3|4; none = this one)
    packs: <SectionPair id="packs" mobile={<M.PacksMobile />} desktop={<PricedPacks />} />,
    finance: <SectionPair id="finance" mobile={<M.FinanceMobile />} desktop={<PaymentCalculator />} />,
    "how-we-earn": <SectionPair id="how-we-earn" mobile={brand ? <BrandHowWePaidMobile /> : <M.HowWePaidMobile />} desktop={brand ? <BrandHowWePaidDesktop /> : <HowWePaid />} />,
    services: <SectionPair id="services" aliases={[{ id: "roadmap" }]} mobile={<M.ServicesMobile />} desktop={<ServicesDesktop />} />,
    tiles: <SectionPair id="all-services" mobile={<Tiles id={null} />} desktop={<Tiles id={null} />} />,
    "aftercare-promise": <SectionPair mobile={brand ? <BrandAftercareMobile /> : <M.AfterCareMobile />} desktop={brand ? <BrandAftercareDesktop /> : <AfterCarePromise />} />,
    protect: <SectionPair id="aftercare" mobile={brand ? <BrandProtectMobile /> : <M.ProtectMobile />} desktop={brand ? <BrandProtectDesktop /> : <ProtectDesktop />} />,
    locations: <SectionPair id="resources" aliases={[{ id: "book", bottom: "7rem" }]} mobile={brand ? <BrandLocationsMobile /> : <M.LocationsMobile />} desktop={brand ? <BrandLocationsDesktop /> : <LocationsDesktop />} />,
    visit: <SectionPair id="visit" mobile={<M.VisitMobile />} desktop={<ShowroomBooking />} />,
    faq: <SectionPair id="faq" mobile={<M.FaqMobile />} desktop={<FaqSection />} />,
    "planning-band": <SectionPair mobile={<PlanningBand />} desktop={<PlanningBand />} />,
    "final-cta": IS_SINGLE ? <SectionPair mobile={<FinalCtaCard />} desktop={<FinalCtaCard />} /> : <SectionPair mobile={<M.FinalCtaMobile />} desktop={<FinalCta />} />,
  };
  return (
    <HomeStateProvider>
    <div
      id="top"
      className="bg-surface text-ink antialiased"
      style={{ fontFamily: APP_BODY, ["--fd-font-heading" as string]: APP_HEADING }}
    >
      {/* Desktop nav from 768px (display: contents keeps it sticky); the phone header below 768px. */}
      <div className="hidden md:contents">
        <ViewportOnly only="desktop">
          <LocalNav overviewHref="#journey" phone />
        </ViewportOnly>
      </div>
      <ViewportOnly only="mobile">
        <PhoneHeader />
      </ViewportOnly>
      <SkipLink />
      {hiddenCss && <style>{hiddenCss}</style>}
      {/* Target for "#plan" links (the plan drawer opens from plan-provider). Fixed, so following it never scrolls the page. */}
      <span id="plan" aria-hidden className="pointer-events-none fixed left-0 top-0 size-px" />
      <main ref={main} id="main-content" tabIndex={-1} className="outline-none">
        <SectionPair id="about" data-fd-hero mobile={<M.HeroMobile />} desktop={<HeroOptionsDesktop />} />
        {order.map((id) => (
          <React.Fragment key={id}>{sections[id]}</React.Fragment>
        ))}
      </main>
      <div className="hidden md:block">
        <ViewportOnly only="desktop">
          <AppleFooter />
        </ViewportOnly>
      </div>
      <ViewportOnly only="mobile">
        <PhoneFooter />
        <PhoneBottomBar />
      </ViewportOnly>
    </div>
    </HomeStateProvider>
  );
}
