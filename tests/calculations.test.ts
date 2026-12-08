import { describe, expect, it } from "vitest";
import {
  calculateShipment,
  DEFAULT_SCENARIO,
  generateFullLedgerCsv,
  generateShopifyCostCsv,
  sanitizeCsvCell,
  solveReversePrice,
} from "@/lib/calculations";
import {
  CURRENCIES,
  formatMoney,
  getCurrencyDecimals,
  getCurrencySymbol,
  SUPPORTED_CURRENCY_CODES,
} from "@/lib/currencies";
import { shipmentSchema } from "@/lib/validation";
import { SAMPLE_SHIPMENT } from "@/lib/sample-data";

describe("LandedLedger Calculation Engine", () => {
  it("allocates 100% of shared logistics costs across SKUs under every allocation method", () => {
    const methods = ["weight", "cbm", "value", "units"] as const;
    for (const method of methods) {
      const result = calculateShipment({
        ...SAMPLE_SHIPMENT,
        allocationMethod: method,
      });

      const allocatedTotal = result.skus.reduce(
        (sum, s) =>
          sum +
          (s.allocatedFreightPerUnit +
            s.allocatedInsurancePerUnit +
            s.allocatedBrokerageAndPortPerUnit) *
            s.quantity,
        0
      );

      expect(allocatedTotal).toBeCloseTo(result.totalSharedLogisticsCost, 4);
      const shareSum = result.skus.reduce((sum, s) => sum + s.allocationSharePct, 0);
      expect(shareSum).toBeCloseTo(100, 4);
    }
  });

  it("reconciles Total Landed Cost exactly with FOB + Logistics + Duty + Shrinkage (zero unexplained drift)", () => {
    const result = calculateShipment(SAMPLE_SHIPMENT, DEFAULT_SCENARIO);

    const breakdownSum =
      result.totalFactoryCost +
      result.totalSharedLogisticsCost +
      result.totalDutiesCost +
      result.totalShrinkageCost;

    expect(result.totalFactoryCost).toBeCloseTo(7870.0, 2);
    expect(result.totalSharedLogisticsCost).toBeCloseTo(4880.0, 2);
    expect(result.totalDutiesCost).toBeCloseTo(1081.2, 2);
    expect(result.totalShrinkageCost).toBeCloseTo(226.95, 2);
    expect(result.totalLandedCost).toBeCloseTo(14058.15, 2);
    expect(Math.abs(result.totalLandedCost - breakdownSum)).toBeLessThan(0.0001);
  });

  it("reconciles Net Profit / Unit exactly with Retail Price minus all itemized costs (including HC-CARAFE-64 regression)", () => {
    const result = calculateShipment(SAMPLE_SHIPMENT, DEFAULT_SCENARIO);

    for (const sku of result.skus) {
      const landedSum =
        sku.factoryUnitCost +
        sku.allocatedFreightPerUnit +
        sku.allocatedInsurancePerUnit +
        sku.allocatedBrokerageAndPortPerUnit +
        sku.dutyPerUnit +
        sku.shrinkagePerUnit;
      expect(Math.abs(sku.trueLandedCostPerUnit - landedSum)).toBeLessThan(0.0001);

      const totalUnitCosts =
        sku.trueLandedCostPerUnit +
        sku.paymentFeePerUnit +
        sku.returnLossPerUnit +
        sku.fulfillmentFeePerUnit +
        sku.shippingSubsidyPerUnit +
        sku.blendedCacPerUnit;

      const reconciledNetProfit = sku.retailPrice - totalUnitCosts;
      expect(Math.abs(sku.netProfitPerUnit - reconciledNetProfit)).toBeLessThan(0.0001);
    }

    // Explicit regression check for HC-CARAFE-64
    const carafe = result.skus.find((s) => s.sku === "HC-CARAFE-64");
    expect(carafe).toBeDefined();
    expect(carafe!.retailPrice).toBe(44);
    expect(carafe!.trueLandedCostPerUnit).toBeCloseTo(22.73, 2);
    expect(carafe!.paymentFeePerUnit).toBeCloseTo(1.58, 2);
    expect(carafe!.returnLossPerUnit).toBeCloseTo(2.64, 2);
    expect(carafe!.fulfillmentFeePerUnit).toBe(3.75);
    expect(carafe!.shippingSubsidyPerUnit).toBe(2.5);
    expect(carafe!.blendedCacPerUnit).toBe(14);
    expect(carafe!.netProfitPerUnit).toBeCloseTo(-3.19, 2);
  });

  it("falls back safely to equal units when selected basis totals zero", () => {
    const zeroWeightShipment = {
      ...SAMPLE_SHIPMENT,
      allocationMethod: "weight" as const,
      items: SAMPLE_SHIPMENT.items.map((i) => ({ ...i, unitWeightKg: 0 })),
    };

    const result = calculateShipment(zeroWeightShipment);
    expect(result.effectiveAllocationMethod).toBe("units");
    expect(result.allocationFallbackUsed).toBe(true);
    expect(Number.isFinite(result.totalLandedCost)).toBe(true);
  });

  it("applies tariff shock and freight multiplier accurately and flags unprofitable SKUs", () => {
    const base = calculateShipment(SAMPLE_SHIPMENT, DEFAULT_SCENARIO);
    const shocked = calculateShipment(SAMPLE_SHIPMENT, {
      tariffDeltaPct: 25,
      freightMultiplier: 1.5,
      returnRateDeltaPct: 3,
    });

    expect(shocked.totalDutiesCost).toBeGreaterThan(base.totalDutiesCost);
    expect(shocked.totalSharedLogisticsCost).toBeGreaterThan(
      base.totalSharedLogisticsCost
    );
    expect(shocked.totalProjectedNetProfit).toBeLessThan(
      base.totalProjectedNetProfit
    );
    expect(shocked.unprofitableSkuCount).toBeGreaterThan(0);
  });

  it("solves reverse pricing mathematically for target margin % and target profit $", () => {
    const base = calculateShipment(SAMPLE_SHIPMENT);
    const sku = base.skus[0];

    const marginSolution = solveReversePrice({
      trueLandedCostPerUnit: sku.trueLandedCostPerUnit,
      paymentFeePct: SAMPLE_SHIPMENT.paymentFeePct,
      paymentFeeFixed: SAMPLE_SHIPMENT.paymentFeeFixed,
      fulfillmentFee: SAMPLE_SHIPMENT.fulfillmentFee,
      shippingSubsidy: SAMPLE_SHIPMENT.shippingSubsidy,
      returnRatePct: SAMPLE_SHIPMENT.returnRatePct,
      blendedCac: SAMPLE_SHIPMENT.blendedCac,
      mode: "margin_pct",
      targetValue: 30,
    });

    expect(marginSolution.feasible).toBe(true);
    expect(marginSolution.requiredRetailPrice).not.toBeNull();

    // Plug solved retail price back in and verify achieved margin >= 30%
    const verified = calculateShipment({
      ...SAMPLE_SHIPMENT,
      items: SAMPLE_SHIPMENT.items.map((item, i) =>
        i === 0
          ? { ...item, retailPrice: marginSolution.requiredRetailPrice! }
          : item
      ),
    });
    expect(verified.skus[0].netMarginPct).toBeGreaterThanOrEqual(29.95);

    // Impossible target margin (95% + fees > 99%)
    const impossible = solveReversePrice({
      trueLandedCostPerUnit: 10,
      paymentFeePct: 5,
      paymentFeeFixed: 0.3,
      fulfillmentFee: 3,
      shippingSubsidy: 2,
      returnRatePct: 5,
      blendedCac: 10,
      mode: "margin_pct",
      targetValue: 92,
    });
    expect(impossible.feasible).toBe(false);
    expect(impossible.requiredRetailPrice).toBeNull();
  });

  it("sanitizes CSV cells against spreadsheet formula injection", () => {
    expect(sanitizeCsvCell("=SUM(A1:A10)")).toBe("'=SUM(A1:A10)");
    expect(sanitizeCsvCell("+cmd|' /C calc'!A0")).toBe("'+cmd|' /C calc'!A0");
    expect(sanitizeCsvCell("@HYPERLINK")).toBe("'@HYPERLINK");

    const maliciousShipment = {
      ...SAMPLE_SHIPMENT,
      name: "=MALICIOUS_PO",
      items: [
        {
          ...SAMPLE_SHIPMENT.items[0],
          sku: "=SKU",
          name: "Normal, Quoted \"Item\"",
        },
      ],
    };
    const calc = calculateShipment(maliciousShipment);
    const shopifyCsv = generateShopifyCostCsv(maliciousShipment, calc);
    const ledgerCsv = generateFullLedgerCsv(maliciousShipment, calc);

    expect(shopifyCsv).toContain("'=SKU");
    expect(shopifyCsv).toContain("\"=MALICIOUS_PO\"".replace("\"", "'") ? "'=MALICIOUS_PO" : "");
    expect(ledgerCsv).toContain("'=SKU");
  });

  it("reconciles stacked revenue breakdown (FOB + Logistics/Duty/Shrinkage + Channel/3PL + CAC + NetProfit === ProjectedRevenue)", () => {
    const result = calculateShipment(SAMPLE_SHIPMENT, DEFAULT_SCENARIO);
    const logisticsDutyShrink =
      result.totalSharedLogisticsCost +
      result.totalDutiesCost +
      result.totalShrinkageCost;
    const sum =
      result.totalFactoryCost +
      logisticsDutyShrink +
      result.totalChannelAnd3plCost +
      result.totalBlendedCacCost +
      result.totalProjectedNetProfit;

    expect(Math.abs(sum - result.totalProjectedRevenue)).toBeLessThan(0.001);
  });

  it("supports all 19 global currencies with 0 decimals for IDR/JPY/KRW/VND and 2 decimals for standard currencies", () => {
    expect(SUPPORTED_CURRENCY_CODES).toHaveLength(19);
    expect(CURRENCIES).toHaveLength(19);

    // Zero-decimal currencies
    for (const code of ["IDR", "JPY", "KRW", "VND"] as const) {
      expect(getCurrencyDecimals(code)).toBe(0);
    }
    expect(formatMoney(150000, "IDR")).toBe("Rp150,000");
    expect(formatMoney(-4250, "JPY")).toBe("-¥4,250");
    expect(formatMoney(89000, "KRW")).toBe("₩89,000");
    expect(formatMoney(1250000, "VND")).toBe("₫1,250,000");

    // Standard 2-decimal currencies
    expect(formatMoney(1234.5, "USD")).toBe("$1,234.50");
    expect(formatMoney(99.9, "SGD")).toBe("S$99.90");
    expect(formatMoney(250, "CHF")).toBe("CHF 250.00");
    expect(getCurrencySymbol("AED")).toBe("د.إ");

    // Zod validation accepts newly added currencies including high-denomination IDR amounts
    const idrShipment = shipmentSchema.safeParse({
      ...SAMPLE_SHIPMENT,
      currency: "IDR",
      freightCost: 45_000_000,
      blendedCac: 150_000,
    });
    expect(idrShipment.success).toBe(true);
  });
});
