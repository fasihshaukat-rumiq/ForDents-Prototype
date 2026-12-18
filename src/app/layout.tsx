import type { Metadata } from "next";
import {
  DM_Sans,
  Fraunces,
  Geist,
  Geist_Mono,
  Inter,
  Manrope,
  Newsreader,
  Outfit,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { PlanProvider } from "@/components/plan/plan-provider";
import { PlanDrawer } from "@/components/plan/plan-drawer";
import { TweaksProvider } from "@/components/devtools/tweaks-provider";
import { ACCENT_DENSITY_JSON, DEFAULT_THEME, IS_SINGLE, THEME_COLORS_JSON, THEME_STORAGE_KEY } from "@/lib/site-mode";
import { DevTools } from "@/components/devtools/dev-tools";
import { FlyLayer } from "@/components/motion/dental-motion";
import { DemoToast } from "@/components/site/shared";
import { SmoothScroll } from "@/components/home/shared/smooth-scroll";
import "./globals.css";

// Default fonts (preloaded)
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], style: ["italic"], weight: ["400"] });

// Alternative fonts for the Dev Tools "Type" tab (loaded only when used)
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], preload: false });
const dmsans = DM_Sans({ variable: "--font-dmsans", subsets: ["latin"], preload: false });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], preload: false });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], preload: false });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], preload: false });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], preload: false });

const fontVars = [geist, geistMono, newsreader, inter, manrope, dmsans, jakarta, outfit, fraunces, playfair]
  .map((f) => f.variable)
  .join(" ");

export const metadata: Metadata = {
  title: "For Dents — Homepage prototype",
  description: "By Dents, For Dents. One team for equipment, lease, design, financing, marketing and software.",
  // Prototype: keep it out of search results.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVars} h-full antialiased`} data-fd-single={IS_SINGLE ? "" : undefined}
      // Final look (2026-12-17, locked in lib/header-style.ts and lib/look-preview.ts, which are client-only, so the values are
      // written here): on the server, so the first paint is already right.
      data-fd-header={IS_SINGLE ? "glass" : undefined}
      data-fd-grad={IS_SINGLE ? "off" : undefined}
      data-fd-herotext={IS_SINGLE ? "white" : undefined}
      suppressHydrationWarning>
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla's cz-shortcut-listen) add attributes to <body> before React loads. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {IS_SINGLE && (
          // Single-site mode: paint the chosen theme before React loads, so there is no flash of the old colours.
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{var m=${THEME_COLORS_JSON};var q=new URLSearchParams(location.search);var k=q.get("theme");if(!m[k])k=localStorage.getItem("${THEME_STORAGE_KEY}");if(!m[k])k="${DEFAULT_THEME}";var c=m[k],r=document.documentElement,s=r.style;for(var n in c)s.setProperty("--fd-"+n,c[n]);if(k==="mix")r.setAttribute("data-fd-mix","");var D=${ACCENT_DENSITY_JSON};if(D.themes.indexOf(k)>=0){var dm={};try{dm=JSON.parse(localStorage.getItem(D.key)||"{}")||{}}catch(x){}var dv=D.locked?NaN:parseFloat(dm[k]);if(!isFinite(dv))dv=D.start[k]||0;dv=Math.round(Math.min(D.max,Math.max(D.min,dv)));if(dv!==0){var t=dv<0?1+dv/100:1-dv/100,e=dv<0?255:0,g=c.glow,o="#";for(var i=1;i<7;i+=2){var v=Math.round(parseInt(g.substr(i,2),16)*t+e*(1-t));o+=(v<16?"0":"")+v.toString(16)}s.setProperty("--fd-glow",o.toUpperCase())}}localStorage.removeItem("fordents-hero-dim")}catch(e){}})()`,
            }}
          />
        )}
        {IS_SINGLE && <SmoothScroll />}
        <TweaksProvider>
          <PlanProvider>
            {children}
            <PlanDrawer />
            <FlyLayer />
            <DemoToast />
            <DevTools />
          </PlanProvider>
        </TweaksProvider>
      </body>
    </html>
  );
}
