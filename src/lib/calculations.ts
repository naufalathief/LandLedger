export type AllocationMethod = "weight" | "cbm" | "value" | "units";

export interface SkuItemInput {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  factoryUnitCost: number;
  unitWeightKg: number;
  unitVolumeCbm: number;
  dutyRatePct: number;
  shrinkagePct: number;
  retailPrice: number;
}

export interface ShipmentInput {
  id?: string;
  name: string;
  supplierName: string;
  originCountry: string;
  destinationCountry: string;
  currency: string;
  allocationMethod: AllocationMethod;
  freightCost: number;
  insuranceCost: number;
  brokerageCost: number;
  portDrayageCost: number;
  otherSharedCost: number;
  channelPreset: string;
  paymentFeePct: number;
  paymentFeeFixed: number;
  fulfillmentFee: number;
  shippingSubsidy: number;
  returnRatePct: number;
  blendedCac: number;
  items: SkuItemInput[];
}

export interface ScenarioOverrides {
  tariffDeltaPct: number; // e.g., +15 adds 15 percentage points to duty rate
  freightMultiplier: number; // e.g., 1.25 = +25% freight & port cost
  returnRateDeltaPct: number; // e.g., +3 adds 3 percentage points to return rate
}

export const DEFAULT_SCENARIO: ScenarioOverrides = {
  tariffDeltaPct: 0,
  freightMultiplier: 1,
  returnRateDeltaPct: 0,
};

export interface SkuCalculationResult {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  allocationSharePct: number;
  effectiveAllocationMethod: AllocationMethod;
  factoryUnitCost: number;
  allocatedFreightPerUnit: number;
  allocatedInsurancePerUnit: number;
  allocatedBrokerageAndPortPerUnit: number;
  effectiveDutyRatePct: number;
  dutyPerUnit: number;
  shrinkagePerUnit: number;
  trueLandedCostPerUnit: number;
  landedMultiplier: number; // trueLandedCost / factoryUnitCost
  totalSkuLandedCost: number;
  retailPrice: number;
  paymentFeePerUnit: number;
  effectiveReturnRatePct: number;
  returnLossPerUnit: number;
  fulfillmentFeePerUnit: number;
  shippingSubsidyPerUnit: number;
  fulfillmentAndShippingPerUnit: number;
  blendedCacPerUnit: number;
  grossProfitPerUnit: number;
  grossMarginPct: number;
  contributionBeforeCacPerUnit: number;
  contributionMarginPct: number;
  netProfitPerUnit: number;
  netMarginPct: number;
  breakEvenRoas: number | null;
  totalSkuRevenue: number;
  totalSkuNetProfit: number;
  isUnprofitable: boolean;
}

export interface ShipmentCalculationResult {
  effectiveAllocationMethod: AllocationMethod;
  allocationFallbackUsed: boolean;
  totalUnits: number;
  totalWeightKg: number;
  totalVolumeCbm: number;
  totalFactoryCost: number;
  totalSharedLogisticsCost: number;
  totalDutiesCost: number;
  totalShrinkageCost: number;
  totalLandedCost: number;
  totalChannelAnd3plCost: number;
  totalBlendedCacCost: number;
  totalProjectedRevenue: number;
  totalProjectedNetProfit: number;
  blendedGrossMarginPct: number;
  blendedNetMarginPct: number;
  unprofitableSkuCount: number;
  skus: SkuCalculationResult[];
}

export interface ReversePricingResult {
  feasible: boolean;
  requiredRetailPrice: number | null;
  reason?: string;
}

function safeNumber(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return n;
}

function clampMin(n: number, min: number): number {
  return Math.max(min, safeNumber(n));
}

export function calculateShipment(
  shipment: ShipmentInput,
  scenario: ScenarioOverrides = DEFAULT_SCENARIO
): ShipmentCalculationResult {
  const items = shipment.items ?? [];
  const freightMult = clampMin(scenario.freightMultiplier, 0);
  const tariffDelta = safeNumber(scenario.tariffDeltaPct);
  const returnDelta = safeNumber(scenario.returnRateDeltaPct);

  const scaledFreight = clampMin(shipment.freightCost, 0) * freightMult;
  const scaledPortDrayage = clampMin(shipment.portDrayageCost, 0) * freightMult;
  const insurance = clampMin(shipment.insuranceCost, 0);
  const brokerage = clampMin(shipment.brokerageCost, 0);
  const otherShared = clampMin(shipment.otherSharedCost, 0);

  const brokerageAndPortPool = brokerage + scaledPortDrayage + otherShared;
  const totalSharedLogisticsCost = scaledFreight + insurance + brokerageAndPortPool;

  const totalUnits = items.reduce((sum, i) => sum + clampMin(i.quantity, 0), 0);
  const totalWeightKg = items.reduce(
    (sum, i) => sum + clampMin(i.quantity, 0) * clampMin(i.unitWeightKg, 0),
    0
  );
  const totalVolumeCbm = items.reduce(
    (sum, i) => sum + clampMin(i.quantity, 0) * clampMin(i.unitVolumeCbm, 0),
    0
  );
  const totalFactoryCost = items.reduce(
    (sum, i) => sum + clampMin(i.quantity, 0) * clampMin(i.factoryUnitCost, 0),
    0
  );

  // Determine effective allocation basis (safe fallback to units if selected basis sums to 0)
  let effectiveMethod: AllocationMethod = shipment.allocationMethod;
  let allocationFallbackUsed = false;

  const getBasisTotal = (method: AllocationMethod): number => {
    switch (method) {
      case "weight":
        return totalWeightKg;
      case "cbm":
        return totalVolumeCbm;
      case "value":
        return totalFactoryCost;
      case "units":
        return totalUnits;
    }
  };

  let basisTotal = getBasisTotal(effectiveMethod);
  if (basisTotal <= 0 && totalUnits > 0) {
    effectiveMethod = "units";
    basisTotal = totalUnits;
    allocationFallbackUsed = shipment.allocationMethod !== "units";
  }

  const effectiveReturnRatePct = Math.min(
    95,
    clampMin(shipment.returnRatePct + returnDelta, 0)
  );
  const paymentFeePct = clampMin(shipment.paymentFeePct, 0);
  const paymentFeeFixed = clampMin(shipment.paymentFeeFixed, 0);
  const fulfillmentFee = clampMin(shipment.fulfillmentFee, 0);
  const shippingSubsidy = clampMin(shipment.shippingSubsidy, 0);
  const blendedCac = clampMin(shipment.blendedCac, 0);

  let totalDutiesCost = 0;
  let totalShrinkageCost = 0;
  let totalLandedCost = 0;
  let totalChannelAnd3plCost = 0;
  let totalBlendedCacCost = 0;
  let totalProjectedRevenue = 0;
  let totalProjectedNetProfit = 0;
  let unprofitableSkuCount = 0;

  const skus: SkuCalculationResult[] = items.map((item) => {
    const qty = clampMin(item.quantity, 0);
    const factoryUnitCost = clampMin(item.factoryUnitCost, 0);
    const retailPrice = clampMin(item.retailPrice, 0);
    const effectiveDutyRatePct = clampMin(item.dutyRatePct + tariffDelta, 0);
    const shrinkagePct = Math.min(50, clampMin(item.shrinkagePct, 0));

    let itemBasis = 0;
    if (effectiveMethod === "weight") {
      itemBasis = qty * clampMin(item.unitWeightKg, 0);
    } else if (effectiveMethod === "cbm") {
      itemBasis = qty * clampMin(item.unitVolumeCbm, 0);
    } else if (effectiveMethod === "value") {
      itemBasis = qty * factoryUnitCost;
    } else {
      itemBasis = qty;
    }

    const share = basisTotal > 0 ? itemBasis / basisTotal : 0;

    const allocatedFreightTotal = scaledFreight * share;
    const allocatedInsuranceTotal = insurance * share;
    const allocatedBrokerageTotal = brokerageAndPortPool * share;

    const allocatedFreightPerUnit = qty > 0 ? allocatedFreightTotal / qty : 0;
    const allocatedInsurancePerUnit = qty > 0 ? allocatedInsuranceTotal / qty : 0;
    const allocatedBrokerageAndPortPerUnit =
      qty > 0 ? allocatedBrokerageTotal / qty : 0;

    // US/standard FOB customs duty applies to factory customs value
    const dutyPerUnit = factoryUnitCost * (effectiveDutyRatePct / 100);
    const preShrinkageLanded =
      factoryUnitCost +
      allocatedFreightPerUnit +
      allocatedInsurancePerUnit +
      allocatedBrokerageAndPortPerUnit +
      dutyPerUnit;
    const shrinkagePerUnit = preShrinkageLanded * (shrinkagePct / 100);
    const trueLandedCostPerUnit = preShrinkageLanded + shrinkagePerUnit;

    const totalSkuLandedCost = trueLandedCostPerUnit * qty;
    totalDutiesCost += dutyPerUnit * qty;
    totalShrinkageCost += shrinkagePerUnit * qty;
    totalLandedCost += totalSkuLandedCost;

    const paymentFeePerUnit =
      retailPrice > 0 ? retailPrice * (paymentFeePct / 100) + paymentFeeFixed : 0;
    const returnLossPerUnit = retailPrice * (effectiveReturnRatePct / 100);
    const fulfillmentAndShippingPerUnit = fulfillmentFee + shippingSubsidy;

    const grossProfitPerUnit = retailPrice - trueLandedCostPerUnit;
    const grossMarginPct =
      retailPrice > 0 ? (grossProfitPerUnit / retailPrice) * 100 : 0;

    const contributionBeforeCacPerUnit =
      retailPrice -
      trueLandedCostPerUnit -
      paymentFeePerUnit -
      fulfillmentAndShippingPerUnit -
      returnLossPerUnit;
    const contributionMarginPct =
      retailPrice > 0 ? (contributionBeforeCacPerUnit / retailPrice) * 100 : 0;

    const netProfitPerUnit = contributionBeforeCacPerUnit - blendedCac;
    const netMarginPct =
      retailPrice > 0 ? (netProfitPerUnit / retailPrice) * 100 : 0;

    const breakEvenRoas =
      contributionBeforeCacPerUnit > 0 && retailPrice > 0
        ? retailPrice / contributionBeforeCacPerUnit
        : null;

    const totalSkuRevenue = retailPrice * qty;
    const totalSkuNetProfit = netProfitPerUnit * qty;

    totalProjectedRevenue += totalSkuRevenue;
    totalProjectedNetProfit += totalSkuNetProfit;
    totalChannelAnd3plCost +=
      (paymentFeePerUnit + returnLossPerUnit + fulfillmentAndShippingPerUnit) * qty;
    totalBlendedCacCost += blendedCac * qty;

    const isUnprofitable = netProfitPerUnit < 0;
    if (isUnprofitable) {
      unprofitableSkuCount += 1;
    }

    return {
      id: item.id,
      sku: item.sku,
      name: item.name,
      quantity: qty,
      allocationSharePct: share * 100,
      effectiveAllocationMethod: effectiveMethod,
      factoryUnitCost,
      allocatedFreightPerUnit,
      allocatedInsurancePerUnit,
      allocatedBrokerageAndPortPerUnit,
      effectiveDutyRatePct,
      dutyPerUnit,
      shrinkagePerUnit,
      trueLandedCostPerUnit,
      landedMultiplier:
        factoryUnitCost > 0 ? trueLandedCostPerUnit / factoryUnitCost : 1,
      totalSkuLandedCost,
      retailPrice,
      paymentFeePerUnit,
      effectiveReturnRatePct,
      returnLossPerUnit,
      fulfillmentFeePerUnit: fulfillmentFee,
      shippingSubsidyPerUnit: shippingSubsidy,
      fulfillmentAndShippingPerUnit,
      blendedCacPerUnit: blendedCac,
      grossProfitPerUnit,
      grossMarginPct,
      contributionBeforeCacPerUnit,
      contributionMarginPct,
      netProfitPerUnit,
      netMarginPct,
      breakEvenRoas,
      totalSkuRevenue,
      totalSkuNetProfit,
      isUnprofitable,
    };
  });

  const blendedGrossMarginPct =
    totalProjectedRevenue > 0
      ? ((totalProjectedRevenue - totalLandedCost) / totalProjectedRevenue) * 100
      : 0;
  const blendedNetMarginPct =
    totalProjectedRevenue > 0
      ? (totalProjectedNetProfit / totalProjectedRevenue) * 100
      : 0;

  return {
    effectiveAllocationMethod: effectiveMethod,
    allocationFallbackUsed,
    totalUnits,
    totalWeightKg,
    totalVolumeCbm,
    totalFactoryCost,
    totalSharedLogisticsCost,
    totalDutiesCost,
    totalShrinkageCost,
    totalLandedCost,
    totalChannelAnd3plCost,
    totalBlendedCacCost,
    totalProjectedRevenue,
    totalProjectedNetProfit,
    blendedGrossMarginPct,
    blendedNetMarginPct,
    unprofitableSkuCount,
    skus,
  };
}

/**
 * Reverse Pricing Solver:
 * Solves exact retail price required to achieve either a target net profit ($)
 * or a target net margin (%) per unit after payment fees, returns, fulfillment, and CAC.
 */
export function solveReversePrice(params: {
  trueLandedCostPerUnit: number;
  paymentFeePct: number;
  paymentFeeFixed: number;
  fulfillmentFee: number;
  shippingSubsidy: number;
  returnRatePct: number;
  blendedCac: number;
  mode: "profit_dollars" | "margin_pct";
  targetValue: number;
}): ReversePricingResult {
  const varRate =
    clampMin(params.paymentFeePct, 0) / 100 +
    Math.min(95, clampMin(params.returnRatePct, 0)) / 100;
  const fixedCosts =
    clampMin(params.trueLandedCostPerUnit, 0) +
    clampMin(params.paymentFeeFixed, 0) +
    clampMin(params.fulfillmentFee, 0) +
    clampMin(params.shippingSubsidy, 0) +
    clampMin(params.blendedCac, 0);

  if (params.mode === "profit_dollars") {
    const denom = 1 - varRate;
    if (denom <= 0.01) {
      return {
        feasible: false,
        requiredRetailPrice: null,
        reason: "Combined variable fee and return rate exceeds 99%.",
      };
    }
    const price = (fixedCosts + safeNumber(params.targetValue)) / denom;
    return {
      feasible: price > 0,
      requiredRetailPrice: Math.ceil(price * 100) / 100,
    };
  }

  // mode === "margin_pct"
  const targetMargin = safeNumber(params.targetValue) / 100;
  const denom = 1 - varRate - targetMargin;
  if (denom <= 0.01) {
    return {
      feasible: false,
      requiredRetailPrice: null,
      reason: `Target margin (${params.targetValue}%) plus variable fees/returns (${(varRate * 100).toFixed(1)}%) cannot exceed 99%.`,
    };
  }
  const price = fixedCosts / denom;
  return {
    feasible: price > 0,
    requiredRetailPrice: Math.ceil(price * 100) / 100,
  };
}

/**
 * Protects exported CSV files against spreadsheet formula injection (=, +, -, @, tab, CR).
 */
export function sanitizeCsvCell(value: string | number): string {
  const str = String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function generateShopifyCostCsv(
  shipment: ShipmentInput,
  result: ShipmentCalculationResult
): string {
  const headers = [
    "Handle",
    "Title",
    "Variant SKU",
    "Variant Price",
    "Cost per item",
    "Shipment Reference",
    "Allocation Method",
  ];
  const rows = result.skus.map((sku) => {
    const handle = sku.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    return [
      sanitizeCsvCell(handle || sku.sku.toLowerCase()),
      sanitizeCsvCell(sku.name),
      sanitizeCsvCell(sku.sku),
      sku.retailPrice.toFixed(2),
      sku.trueLandedCostPerUnit.toFixed(2),
      sanitizeCsvCell(shipment.name),
      sanitizeCsvCell(result.effectiveAllocationMethod),
    ].join(",");
  });
  return [headers.join(","), ...rows].join("\n");
}

export function generateFullLedgerCsv(
  shipment: ShipmentInput,
  result: ShipmentCalculationResult
): string {
  const headers = [
    "SKU",
    "Product Name",
    "Qty",
    "Allocation Share %",
    "Factory Unit Cost",
    "Allocated Freight/Unit",
    "Allocated Insurance/Unit",
    "Allocated Brokerage & Port/Unit",
    "Duty Rate %",
    "Duty/Unit",
    "Shrinkage/Unit",
    "True Landed Cost/Unit",
    "Retail Price",
    "Gross Margin %",
    "Contribution Before CAC/Unit",
    "Net Profit/Unit",
    "Net Margin %",
    "Break-Even ROAS",
    "Total SKU Net Profit",
  ];
  const rows = result.skus.map((s) =>
    [
      sanitizeCsvCell(s.sku),
      sanitizeCsvCell(s.name),
      s.quantity,
      s.allocationSharePct.toFixed(2),
      s.factoryUnitCost.toFixed(2),
      s.allocatedFreightPerUnit.toFixed(2),
      s.allocatedInsurancePerUnit.toFixed(2),
      s.allocatedBrokerageAndPortPerUnit.toFixed(2),
      s.effectiveDutyRatePct.toFixed(2),
      s.dutyPerUnit.toFixed(2),
      s.shrinkagePerUnit.toFixed(2),
      s.trueLandedCostPerUnit.toFixed(2),
      s.retailPrice.toFixed(2),
      s.grossMarginPct.toFixed(2),
      s.contributionBeforeCacPerUnit.toFixed(2),
      s.netProfitPerUnit.toFixed(2),
      s.netMarginPct.toFixed(2),
      s.breakEvenRoas !== null ? s.breakEvenRoas.toFixed(2) : "N/A",
      s.totalSkuNetProfit.toFixed(2),
    ].join(",")
  );
  const metaRow = `# LandedLedger Report: ${sanitizeCsvCell(shipment.name)} | Allocation: ${result.effectiveAllocationMethod} | Total Landed: ${result.totalLandedCost.toFixed(2)}`;
  return [metaRow, headers.join(","), ...rows].join("\n");
}
