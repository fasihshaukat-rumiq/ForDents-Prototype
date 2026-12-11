"use client";

import type { Tweaks } from "@/lib/tweaks";
import { themeCss } from "@/lib/theme-css";

/** Injects per-style typography, link, status-colour and gradient rules. Renders nothing with default settings. */
export function ThemeStyle({ tweaks }: { tweaks: Tweaks }) {
  const css = themeCss(tweaks);
  return css ? <style data-fd-theme dangerouslySetInnerHTML={{ __html: css }} /> : null;
}
