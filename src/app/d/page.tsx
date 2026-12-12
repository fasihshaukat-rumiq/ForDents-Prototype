import { redirect } from "next/navigation";
import { IS_SINGLE, SINGLE_HOME } from "@/lib/site-mode";
import { VariantBar } from "@/components/site/variant-bar";
import { VariantD } from "@/components/variants/variant-d";

export const metadata = { title: "For Dents — Variant D (Apple-style)" };

export default function Page() {
  if (IS_SINGLE) redirect(SINGLE_HOME);
  return (
    <>
      <VariantBar />
      <VariantD />
    </>
  );
}
