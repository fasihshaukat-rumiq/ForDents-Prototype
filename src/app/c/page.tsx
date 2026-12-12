import { redirect } from "next/navigation";
import { IS_SINGLE, SINGLE_HOME } from "@/lib/site-mode";
import { VariantBar } from "@/components/site/variant-bar";
import { VariantC } from "@/components/variants/variant-c";

export const metadata = { title: "For Dents — Variant C" };

export default function Page() {
  if (IS_SINGLE) redirect(SINGLE_HOME);
  return (
    <>
      <VariantBar />
      <VariantC />
    </>
  );
}
