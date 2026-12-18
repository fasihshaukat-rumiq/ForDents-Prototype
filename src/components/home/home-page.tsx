"use client";

import * as React from "react";
import { FONTS } from "@/lib/tweaks";
import { HOME_SECTION_IDS, hiddenLinksCss } from "@/lib/sections";
import { IS_SINGLE, SINGLE_HIDDEN_SECTIONS, SINGLE_ONLY_SECTIONS } from "@/lib/site-mode";
import { useSectionPlan } from "@/components/devtools/tweaks-provider";
import { AppleFooter, LocalNav, Tiles } from "@/components/variants/variant-d";
import { SkipLink } from "@/components/site/shared";
import { USE_CUSTOM_ICONS } from "@/components/site/icons";
import { SectionPair, ViewportOnly } from "./section-pair";
import { HomeStateProvider } from "./shared/home-state";
import { JourneySection } from "./desktop/journey";
import { JourneyVariantSlot } from "./journey-variants/slot"; // JOURNEY
import { FaqSection } from "./desktop/faq";
import { DesktopPacks } from "./desktop/packs";
import { DesktopFinance } from "./desktop/finance";
import { HowWePaid } from "./desktop/how-we-earn";
import { PhoneReveal } from "@/components/motion/phone-reveal";
import { AfterCarePromise } from "./desktop/aftercare-promise";
import { DesktopBooking } from "./desktop/visit";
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
import { PhoneBookPill } from "./mobile/book-pill";
import { PhoneFooter } from "./mobile/footer";
import { SingleHeader } from "./shared/site-header";
import { HowWeWork } from "./shared/how-we-work";
import { SingleFooter } from "./shared/site-footer";

const APPLE_FONT = FONTS.system.css;
// Dev Tools sets --fd-app-font / --fd-app-heading only when a font other than the default is chosen.
const APP_BODY = `var(--fd-app-font, ${APPLE_FONT})`;
const APP_HEADING = `var(--fd-app-heading, ${APPLE_FONT})`;

/*
  "For Dents mix" (single mode): Aqua is the base; Sky tones the information sections (payment calculator, planning band,
  Locations, booking); Rose is used sparingly (after-care promise, final call to action). `data-fd-tone` swaps the colour tokens
  inside one section; `data-fd-bg` sets its background so tinted sections never touch (see globals.css).
*/
const TONE: Record<string, { "data-fd-tone": string; "data-fd-bg": string }> = {
  "journey": { "data-fd-tone": "aqua", "data-fd-bg": "mist" },
  "packs": { "data-fd-tone": "aqua", "data-fd-bg": "white" },
  "finance": { "data-fd-tone": "sky", "data-fd-bg": "mist" },
  "how-we-earn": { "data-fd-tone": "aqua", "data-fd-bg": "white" },
  "services": { "data-fd-tone": "aqua", "data-fd-bg": "mist" },
  "tiles": { "data-fd-tone": "aqua", "data-fd-bg": "white" },
  "aftercare-promise": { "data-fd-tone": "rose", "data-fd-bg": "white" },
  "protect": { "data-fd-tone": "aqua", "data-fd-bg": "mist" },
  "locations": { "data-fd-tone": "sky", "data-fd-bg": "white" },
  "visit": { "data-fd-tone": "sky", "data-fd-bg": "mist" },
  "faq": { "data-fd-tone": "aqua", "data-fd-bg": "white" },
  "planning-band": { "data-fd-tone": "sky", "data-fd-bg": "white" },
  "final-cta": { "data-fd-tone": "rose", "data-fd-bg": "white" },
};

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
    journey: <JourneyVariantSlot {...TONE["journey"]} fallback={<SectionPair {...TONE["journey"]} id="journey" mobile={<M.JourneyMobile />} desktop={<JourneySection />} />} />, // JOURNEY (?journey=1|2|3|4; none = this one)
    packs: <SectionPair {...TONE["packs"]} id="packs" mobile={<M.PacksMobile />} desktop={<DesktopPacks />} />,
    finance: <SectionPair {...TONE["finance"]} id="finance" mobile={<M.FinanceMobile />} desktop={<DesktopFinance />} />,
    "how-we-earn": <SectionPair {...TONE["how-we-earn"]} id="how-we-earn" mobile={brand ? <BrandHowWePaidMobile /> : <M.HowWePaidMobile />} desktop={brand ? <BrandHowWePaidDesktop /> : <HowWePaid />} />,
    services: <SectionPair {...TONE["services"]} id="services" aliases={[{ id: "roadmap" }]} mobile={<M.ServicesMobile />} desktop={<ServicesDesktop />} />,
    tiles: <SectionPair {...TONE["tiles"]} id="all-services" mobile={<Tiles id={null} phone />} desktop={<Tiles id={null} />} />,
    "aftercare-promise": <SectionPair {...TONE["aftercare-promise"]} mobile={brand ? <BrandAftercareMobile /> : <M.AfterCareMobile />} desktop={brand ? <BrandAftercareDesktop /> : <AfterCarePromise />} />,
    protect: <SectionPair {...TONE["protect"]} id="aftercare" mobile={brand ? <BrandProtectMobile /> : <M.ProtectMobile />} desktop={brand ? <BrandProtectDesktop /> : <ProtectDesktop />} />,
    locations: <SectionPair {...TONE["locations"]} id="resources" aliases={[{ id: "book", bottom: "7rem" }]} mobile={brand ? <BrandLocationsMobile /> : <M.LocationsMobile />} desktop={brand ? <BrandLocationsDesktop /> : <LocationsDesktop />} />,
    visit: <SectionPair {...TONE["visit"]} id="visit" mobile={<M.VisitMobile />} desktop={<DesktopBooking />} />,
    faq: <SectionPair {...TONE["faq"]} id="faq" mobile={<M.FaqMobile />} desktop={<FaqSection />} />,
    "planning-band": <SectionPair {...TONE["planning-band"]} mobile={<PlanningBand />} desktop={<PlanningBand />} />,
    "final-cta": IS_SINGLE ? <SectionPair {...TONE["final-cta"]} mobile={<FinalCtaCard />} desktop={<FinalCtaCard />} /> : <SectionPair {...TONE["final-cta"]} mobile={<M.FinalCtaMobile />} desktop={<FinalCta />} />,
  };
  return (
    <HomeStateProvider>
    <div
      id="top"
      data-fd-icons={USE_CUSTOM_ICONS ? "custom" : "lucide"}
      className="bg-surface text-ink antialiased"
      style={{ fontFamily: APP_BODY, ["--fd-font-heading" as string]: APP_HEADING }}
    >
      {IS_SINGLE && <PhoneReveal />}
      {IS_SINGLE ? (
        <SingleHeader />
      ) : (
        <>
          {/* Desktop nav from 768px (display: contents keeps it sticky); the phone header below 768px. */}
          <div className="hidden md:contents">
            <ViewportOnly only="desktop">
              <LocalNav overviewHref="#journey" phone />
            </ViewportOnly>
          </div>
          <ViewportOnly only="mobile">
            <PhoneHeader />
          </ViewportOnly>
        </>
      )}
      <SkipLink />
      {hiddenCss && <style>{hiddenCss}</style>}
      {/* Target for "#plan" links (the plan drawer opens from plan-provider). Fixed, so following it never scrolls the page. */}
      <span id="plan" aria-hidden className="pointer-events-none fixed left-0 top-0 size-px" />
      <main ref={main} id="main-content" tabIndex={-1} className="outline-none">
        <SectionPair id="about" data-fd-hero mobile={<M.HeroMobile />} desktop={<HeroOptionsDesktop />} />
        {/* PromiseTicker kept (unused): replaced by the "How we work" marquee. */}
        {IS_SINGLE && <HowWeWork />}
        {order.map((id) => (
          <React.Fragment key={id}>{sections[id]}</React.Fragment>
        ))}
      </main>
      <div className="hidden md:block">
        <ViewportOnly only="desktop">
          {IS_SINGLE ? <SingleFooter /> : <AppleFooter />}
        </ViewportOnly>
      </div>
      <ViewportOnly only="mobile">
        {IS_SINGLE ? <SingleFooter /> : <PhoneFooter />}
        {IS_SINGLE ? <PhoneBookPill /> : <PhoneBottomBar />}
      </ViewportOnly>
    </div>
    </HomeStateProvider>
  );
}
