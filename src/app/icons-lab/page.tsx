import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IconsLab } from "./icons-lab";

export const metadata: Metadata = { title: "For Dents — Icons lab", robots: { index: false, follow: false } };

/* Local review page for the custom icon directions. Not linked anywhere; never served in a production build. */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <IconsLab />;
}
