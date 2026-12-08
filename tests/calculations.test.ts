import { describe, expect, it } from "vitest";
import {
  calculateShipment,
  DEFAULT_SCENARIO,
  generateFullLedgerCsv,
  generateShopifyCostCsv,
  sanitizeCsvCell,
  solveReversePrice,
} from "@/lib/calculations";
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
});
