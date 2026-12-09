/**
 * Centralized legal entity & support contact configuration.
 * Update these values in one place whenever your legal entity name
 * or custom-domain support email changes.
 */
export const LEGAL_CONFIG = {
  entityName: "LandLedger",
  productName: "LandedLedger",
  supportEmail: "landledgercorp@gmail.com",
  effectiveDate: "December 9, 2026",
  refundWindowDays: 14,
  deletionSlaDays: 30,
  // Active billing / checkout platform shown on legal pages.
  billingProviderName: "Whop",
  billingProviderDomain: "whop.com",
  billingProviderPrivacyUrl: "https://whop.com/privacy",
  billingProviderBuyerTermsUrl: "https://whop.com/buyer-terms/",
} as const;
