"use client";

import * as React from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { FX_PACKS_SUB, useFxReduced, useIsPhone } from "./fx";

function Word({ w, i, n, progress }: { w: string; i: number; n: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.25, 1]);
  return <motion.span style={{ opacity }}>{w}</motion.span>;
}

function Scrubbed({ text, end }: { text: string; end: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  // From entering the screen until the line is 40% from the top (phone: 60%). Scrubbed, so it also runs backwards.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", `start ${end}`] });
  const words = text.split(" ");
  return (
    <span ref={ref} className="text-ink">
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <Word w={w} i={i} n={words.length} progress={scrollYProgress} />
          {i < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </span>
  );
}

/** Text whose words go from ink 25% to full ink, one by one, as you scroll. Reduced motion / flag off: plain full ink. */
export function ScrubWords({ text }: { text: string }) {
  const reduced = useFxReduced();
  const phone = useIsPhone();
  if (!FX_PACKS_SUB || reduced) return <span className={FX_PACKS_SUB ? "text-ink" : undefined}>{text}</span>;
  return <Scrubbed key={phone ? "p" : "d"} text={text} end={phone ? 0.6 : 0.4} />;
}

/** The Starter Packs sub-line, shared by both pack styles on desktop and phone. */
export function PacksSubLine() {
  return <ScrubWords text="Installation, staff training and warranty included in every pack. No “call for price”." />;
}
