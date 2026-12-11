import { VariantBar } from "@/components/site/variant-bar";
import { HomePage } from "@/components/home/home-page";

export const metadata = { title: "For Dents — Your practice, built by dentists" };

export default function Page() {
  return (
    <>
      <VariantBar />
      <HomePage />
    </>
  );
}
