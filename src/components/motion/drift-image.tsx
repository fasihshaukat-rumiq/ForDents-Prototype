"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useFxReduced, useIsPhone } from "./fx";

/**
 * A photo that drifts inside its frame while the frame crosses the screen (scrubbed): scale 1.08 and -4% to +4%
 * vertically (phone: half strength). The frame is the parent box, which keeps its size and rounded corners; the scale
 * gives exactly the 4% of spare picture that the drift uses, so no edge ever shows. Reduced motion: a still photo.
 */
export function DriftImage({ boxRef, ...img }: { boxRef: React.RefObject<HTMLElement | null> } & React.ImgHTMLAttributes<HTMLImageElement>) {
  const reduced = useFxReduced();
  const half = useIsPhone();
  const { scrollYProgress } = useScroll({ target: boxRef, offset: ["start end", "end start"] });
  const amp = half ? 2 : 4;
  const y = useTransform(scrollYProgress, [0, 1], [`-${amp}%`, `${amp}%`]);
  return <motion.img alt="" {...(img as object)} style={reduced ? undefined : { y, scale: half ? 1.04 : 1.08 }} />;
}
