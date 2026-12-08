import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "LandedLedger — Multi-SKU Landed Cost, Tariff & Unit Economics Workbench",
    template: "%s | LandedLedger",
  },
  description:
    "Allocate shared ocean/air freight, import duties, and customs brokerage across multi-SKU shipments by weight, CBM, or value. Model tariff shocks, reverse-calculate profitable retail prices, and export Shopify Cost-per-Item CSVs.",
  keywords: [
    "landed cost calculator",
    "shopify cost per item",
    "multi-sku freight allocation",
    "import tariff margin calculator",
    "ecommerce unit economics",
    "reverse pricing calculator",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "LandedLedger",
    title: "LandedLedger — Know Your True Landed Cost & Net Profit Per SKU",
    description:
      "Replace fragile spreadsheets with an auditable multi-SKU landed cost, tariff shock, and reverse-pricing workbench for independent e-commerce brands.",
  },
  twitter: {
    card: "summary_large_image",
    title: "LandedLedger — Multi-SKU Landed Cost & Unit Economics Workbench",
    description:
      "Allocate freight by weight/CBM/value, stress-test tariff hikes, and export Shopify Cost-per-Item CSVs for one flat price.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col font-sans bg-[#FAF9F6] text-slate-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
