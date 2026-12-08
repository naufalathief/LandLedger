import { z } from "zod";
import { SUPPORTED_CURRENCY_CODES } from "./currencies";

export const signupSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(200),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
  name: z.string().trim().min(1, "Please enter your name.").max(100),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(200),
  password: z.string().min(1, "Password is required.").max(128),
});

export const skuItemSchema = z.object({
  id: z.string().trim().min(1).max(64),
  sku: z.string().trim().min(1, "SKU code is required.").max(64),
  name: z.string().trim().min(1, "Product name is required.").max(140),
  quantity: z.number().int().min(1, "Quantity must be at least 1.").max(10_000_000),
  factoryUnitCost: z.number().min(0).max(1_000_000_000),
  unitWeightKg: z.number().min(0).max(100_000),
  unitVolumeCbm: z.number().min(0).max(10_000),
  dutyRatePct: z.number().min(0).max(500),
  shrinkagePct: z.number().min(0).max(50),
  retailPrice: z.number().min(0).max(1_000_000_000),
});

export const shipmentSchema = z.object({
  name: z.string().trim().min(1, "Shipment name is required.").max(140),
  supplierName: z.string().trim().max(120).default(""),
  originCountry: z.string().trim().max(80).default("China"),
  destinationCountry: z.string().trim().max(80).default("United States"),
  currency: z.enum(SUPPORTED_CURRENCY_CODES).default("USD"),
  allocationMethod: z.enum(["weight", "cbm", "value", "units"]).default("weight"),
  freightCost: z.number().min(0).max(100_000_000_000),
  insuranceCost: z.number().min(0).max(100_000_000_000),
  brokerageCost: z.number().min(0).max(100_000_000_000),
  portDrayageCost: z.number().min(0).max(100_000_000_000),
  otherSharedCost: z.number().min(0).max(100_000_000_000),
  channelPreset: z.string().trim().max(60).default("shopify_payments"),
  paymentFeePct: z.number().min(0).max(50),
  paymentFeeFixed: z.number().min(0).max(100_000_000),
  fulfillmentFee: z.number().min(0).max(100_000_000),
  shippingSubsidy: z.number().min(0).max(100_000_000),
  returnRatePct: z.number().min(0).max(95),
  blendedCac: z.number().min(0).max(100_000_000),
  items: z
    .array(skuItemSchema)
    .min(1, "Add at least one SKU to the shipment.")
    .max(200, "Maximum 200 SKUs per shipment."),
});

export const checkoutSchema = z.object({
  plan: z.enum(["pro", "brand", "team"]),
  interval: z.enum(["month", "year"]).default("month"),
});

export const exportCsvSchema = z.object({
  format: z.enum(["shopify", "ledger"]).default("shopify"),
  shipment: shipmentSchema,
  scenario: z
    .object({
      tariffDeltaPct: z.number().min(-50).max(200).default(0),
      freightMultiplier: z.number().min(0.1).max(5).default(1),
      returnRateDeltaPct: z.number().min(-50).max(50).default(0),
    })
    .optional(),
});
