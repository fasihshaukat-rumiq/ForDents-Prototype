import { redirect } from "next/navigation";
import { IS_SINGLE, SINGLE_HOME } from "@/lib/site-mode";
import { VariantBar } from "@/components/site/variant-bar";
import { VariantB } from "@/components/variants/variant-b";

export const metadata = { title: "For Dents — Variant B" };

export default function Page() {
  if (IS_SINGLE) redirect(SINGLE_HOME);
  return (
    <>
      <VariantBar />
      <VariantB />
    </>
  );
}
