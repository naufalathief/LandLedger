import type { Metadata } from "next";
import { PricingClient } from "@/components/PricingClient";

export const metadata: Metadata = {
  title: "Flat Pricing",
  description:
    "Simple, flat monthly or annual pricing for LandedLedger. No Shopify order-volume overages.",
};

export default function PricingPage() {
  return <PricingClient />;
}
