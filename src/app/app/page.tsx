import type { Metadata } from "next";
import { Workbench } from "@/components/Workbench";
import { ClaimPurchaseBanner } from "@/components/ClaimPurchaseBanner";

export const metadata: Metadata = {
  title: "Interactive Workbench",
  description:
    "Calculate multi-SKU landed costs, allocate shared freight by weight/CBM/value, simulate tariff shocks, and reverse-calculate retail prices.",
};

export default async function AppPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string | string[] }>;
}) {
  const params = await searchParams;
  const checkout = Array.isArray(params.checkout) ? params.checkout[0] : params.checkout;
  return (
    <>
      {checkout === "success" && <ClaimPurchaseBanner />}
      <Workbench />
    </>
  );
}
