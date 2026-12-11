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
import { DevTools } from "@/components/devtools/dev-tools";
import { FlyLayer } from "@/components/motion/dental-motion";
import { DemoToast } from "@/components/site/shared";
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
    <html lang="en" className={`${fontVars} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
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
