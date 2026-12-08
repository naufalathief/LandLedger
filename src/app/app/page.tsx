import type { Metadata } from "next";
import { Workbench } from "@/components/Workbench";

export const metadata: Metadata = {
  title: "Interactive Workbench",
  description:
    "Calculate multi-SKU landed costs, allocate shared freight by weight/CBM/value, simulate tariff shocks, and reverse-calculate retail prices.",
};

export default function AppPage() {
  return <Workbench />;
}
