export type PlanTier = "free" | "pro" | "brand" | "team";

export interface PlanEntitlements {
  tier: PlanTier;
  displayName: string;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  maxSavedShipments: number | null; // null = unlimited
  maxSkusPerShipment: number | null; // null = unlimited
  canExportCsv: boolean;
  canUseAllAllocationMethods: boolean;
  prioritySupport: boolean;
}

export const PLAN_ENTITLEMENTS: Record<PlanTier, PlanEntitlements> = {
  free: {
    tier: "free",
    displayName: "Free Starter",
    monthlyPriceUsd: 0,
    annualPriceUsd: 0,
    maxSavedShipments: 1,
    maxSkusPerShipment: 3,
    canExportCsv: false,
    canUseAllAllocationMethods: true,
    prioritySupport: false,
  },
  pro: {
    tier: "pro",
    displayName: "Pro Merchant",
    monthlyPriceUsd: 19,
    annualPriceUsd: 180,
    maxSavedShipments: null,
    maxSkusPerShipment: null,
    canExportCsv: true,
    canUseAllAllocationMethods: true,
    prioritySupport: false,
  },
  brand: {
    tier: "brand",
    displayName: "Brand Operations",
    monthlyPriceUsd: 49,
    annualPriceUsd: 468,
    maxSavedShipments: null,
    maxSkusPerShipment: null,
    canExportCsv: true,
    canUseAllAllocationMethods: true,
    prioritySupport: true,
  },
  team: {
    tier: "team",
    displayName: "LandedLedger Team",
    monthlyPriceUsd: 49,
    annualPriceUsd: 468,
    maxSavedShipments: null,
    maxSkusPerShipment: null,
    canExportCsv: true,
    canUseAllAllocationMethods: true,
    prioritySupport: true,
  },
};

export function getEntitlements(plan: string | undefined | null): PlanEntitlements {
  if (plan === "pro" || plan === "brand" || plan === "team") {
    return PLAN_ENTITLEMENTS[plan];
  }
  return PLAN_ENTITLEMENTS.free;
}

export function checkShipmentSaveLimit(params: {
  plan: PlanTier;
  existingShipmentCount: number;
  isUpdatingExisting: boolean;
  skuCount: number;
}): { allowed: true } | { allowed: false; code: string; message: string } {
  const ent = getEntitlements(params.plan);

  if (
    !params.isUpdatingExisting &&
    ent.maxSavedShipments !== null &&
    params.existingShipmentCount >= ent.maxSavedShipments
  ) {
    return {
      allowed: false,
      code: "SHIPMENT_LIMIT_REACHED",
      message: `Your ${ent.displayName} plan allows up to ${ent.maxSavedShipments} saved shipment. Upgrade to Pro ($19/mo) for unlimited saved shipments.`,
    };
  }

  if (ent.maxSkusPerShipment !== null && params.skuCount > ent.maxSkusPerShipment) {
    return {
      allowed: false,
      code: "SKU_LIMIT_REACHED",
      message: `Your ${ent.displayName} plan allows up to ${ent.maxSkusPerShipment} SKUs per saved shipment. Upgrade to Pro ($19/mo) for unlimited SKUs.`,
    };
  }

  return { allowed: true };
}
