import { redirect } from "next/navigation";
import { IS_SINGLE, SINGLE_HOME } from "@/lib/site-mode";
import { VariantBar } from "@/components/site/variant-bar";
import { VariantA } from "@/components/variants/variant-a";

export const metadata = { title: "For Dents — Variant A" };

export default function Page() {
  if (IS_SINGLE) redirect(SINGLE_HOME);
  return (
    <>
      <VariantBar />
      <VariantA />
    </>
  );
}
