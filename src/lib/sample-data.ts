import type { ShipmentInput } from "./calculations";

export interface ChannelPreset {
  id: string;
  label: string;
  paymentFeePct: number;
  paymentFeeFixed: number;
  fulfillmentFee: number;
  shippingSubsidy: number;
  returnRatePct: number;
  blendedCac: number;
}

export const CHANNEL_PRESETS: ChannelPreset[] = [
  {
    id: "shopify_payments",
    label: "Shopify Payments (2.9% + $0.30)",
    paymentFeePct: 2.9,
    paymentFeeFixed: 0.3,
    fulfillmentFee: 3.75,
    shippingSubsidy: 2.5,
    returnRatePct: 6.0,
    blendedCac: 14.0,
  },
  {
    id: "shopify_advanced",
    label: "Shopify Advanced (2.5% + $0.30)",
    paymentFeePct: 2.5,
    paymentFeeFixed: 0.3,
    fulfillmentFee: 3.5,
    shippingSubsidy: 2.0,
    returnRatePct: 5.5,
    blendedCac: 12.0,
  },
  {
    id: "paypal_express",
    label: "PayPal Checkout (3.49% + $0.49)",
    paymentFeePct: 3.49,
    paymentFeeFixed: 0.49,
    fulfillmentFee: 3.75,
    shippingSubsidy: 2.5,
    returnRatePct: 6.0,
    blendedCac: 14.0,
  },
  {
    id: "amazon_fba",
    label: "Amazon FBA (15% Referral)",
    paymentFeePct: 15.0,
    paymentFeeFixed: 0.0,
    fulfillmentFee: 5.4,
    shippingSubsidy: 0.0,
    returnRatePct: 8.5,
    blendedCac: 9.0,
  },
  {
    id: "wholesale_b2b",
    label: "Wholesale / Faire (0% Card, Freight Only)",
    paymentFeePct: 0.0,
    paymentFeeFixed: 0.0,
    fulfillmentFee: 1.5,
    shippingSubsidy: 0.0,
    returnRatePct: 1.5,
    blendedCac: 2.0,
  },
];

/**
 * Clearly labeled sample data so first-time visitors can test multi-SKU freight
 * allocation, tariff shock simulation, and reverse pricing immediately.
 */
export const SAMPLE_SHIPMENT: ShipmentInput = {
  name: "Sample PO-2026-04 — Shenzhen to Los Angeles (Demo Data)",
  supplierName: "HarborCraft Goods Co. (Sample)",
  originCountry: "China",
  destinationCountry: "United States",
  currency: "USD",
  allocationMethod: "weight",
  freightCost: 3450,
  insuranceCost: 210,
  brokerageCost: 385,
  portDrayageCost: 690,
  otherSharedCost: 145,
  channelPreset: "shopify_payments",
  paymentFeePct: 2.9,
  paymentFeeFixed: 0.3,
  fulfillmentFee: 3.75,
  shippingSubsidy: 2.5,
  returnRatePct: 6.0,
  blendedCac: 14.0,
  items: [
    {
      id: "sample-sku-1",
      sku: "HC-BOTTLE-32",
      name: "Insulated Steel Bottle 32oz",
      quantity: 600,
      factoryUnitCost: 6.4,
      unitWeightKg: 0.52,
      unitVolumeCbm: 0.0028,
      dutyRatePct: 12.5,
      shrinkagePct: 1.5,
      retailPrice: 38.0,
    },
    {
      id: "sample-sku-2",
      sku: "HC-CARAFE-64",
      name: "Heavy Camp Carafe 64oz",
      quantity: 250,
      factoryUnitCost: 11.8,
      unitWeightKg: 1.15,
      unitVolumeCbm: 0.0065,
      dutyRatePct: 18.0,
      shrinkagePct: 2.0,
      retailPrice: 44.0,
    },
    {
      id: "sample-sku-3",
      sku: "HC-LID-STRAW",
      name: "Replacement Flip-Straw Lid",
      quantity: 800,
      factoryUnitCost: 1.35,
      unitWeightKg: 0.09,
      unitVolumeCbm: 0.0005,
      dutyRatePct: 6.5,
      shrinkagePct: 1.0,
      retailPrice: 14.0,
    },
  ],
};
