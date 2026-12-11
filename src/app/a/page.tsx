import { VariantBar } from "@/components/site/variant-bar";
import { VariantA } from "@/components/variants/variant-a";

export const metadata = { title: "For Dents — Variant A" };

export default function Page() {
  return (
    <>
      <VariantBar />
      <VariantA />
    </>
  );
}
