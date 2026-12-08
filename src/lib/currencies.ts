export const SUPPORTED_CURRENCY_CODES = [
  "USD",
  "EUR",
  "GBP",
  "CAD",
  "AUD",
  "NZD",
  "SGD",
  "IDR",
  "MYR",
  "THB",
  "PHP",
  "VND",
  "CNY",
  "JPY",
  "KRW",
  "HKD",
  "INR",
  "AED",
  "CHF",
] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCY_CODES)[number];

export type CurrencyGroup = "Major" | "Asia-Pacific" | "Other";

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  group: CurrencyGroup;
  decimals: 0 | 2;
}

export const CURRENCIES: readonly CurrencyMeta[] = [
  // Major
  { code: "USD", symbol: "$", label: "USD ($) — US Dollar", group: "Major", decimals: 2 },
  { code: "EUR", symbol: "€", label: "EUR (€) — Euro", group: "Major", decimals: 2 },
  { code: "GBP", symbol: "£", label: "GBP (£) — British Pound", group: "Major", decimals: 2 },
  { code: "CAD", symbol: "C$", label: "CAD (C$) — Canadian Dollar", group: "Major", decimals: 2 },
  { code: "AUD", symbol: "A$", label: "AUD (A$) — Australian Dollar", group: "Major", decimals: 2 },
  { code: "CHF", symbol: "CHF", label: "CHF (CHF) — Swiss Franc", group: "Major", decimals: 2 },
  // Asia-Pacific
  { code: "SGD", symbol: "S$", label: "SGD (S$) — Singapore Dollar", group: "Asia-Pacific", decimals: 2 },
  { code: "IDR", symbol: "Rp", label: "IDR (Rp) — Indonesian Rupiah", group: "Asia-Pacific", decimals: 0 },
  { code: "MYR", symbol: "RM", label: "MYR (RM) — Malaysian Ringgit", group: "Asia-Pacific", decimals: 2 },
  { code: "THB", symbol: "฿", label: "THB (฿) — Thai Baht", group: "Asia-Pacific", decimals: 2 },
  { code: "PHP", symbol: "₱", label: "PHP (₱) — Philippine Peso", group: "Asia-Pacific", decimals: 2 },
  { code: "VND", symbol: "₫", label: "VND (₫) — Vietnamese Dong", group: "Asia-Pacific", decimals: 0 },
  { code: "CNY", symbol: "¥", label: "CNY (¥) — Chinese Yuan", group: "Asia-Pacific", decimals: 2 },
  { code: "JPY", symbol: "¥", label: "JPY (¥) — Japanese Yen", group: "Asia-Pacific", decimals: 0 },
  { code: "KRW", symbol: "₩", label: "KRW (₩) — South Korean Won", group: "Asia-Pacific", decimals: 0 },
  { code: "HKD", symbol: "HK$", label: "HKD (HK$) — Hong Kong Dollar", group: "Asia-Pacific", decimals: 2 },
  { code: "NZD", symbol: "NZ$", label: "NZD (NZ$) — New Zealand Dollar", group: "Asia-Pacific", decimals: 2 },
  // Other
  { code: "INR", symbol: "₹", label: "INR (₹) — Indian Rupee", group: "Other", decimals: 2 },
  { code: "AED", symbol: "د.إ", label: "AED (د.إ) — UAE Dirham", group: "Other", decimals: 2 },
];

export const CURRENCY_GROUPS: readonly CurrencyGroup[] = [
  "Major",
  "Asia-Pacific",
  "Other",
];

const CURRENCY_MAP: Record<string, CurrencyMeta> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c])
);

export function getCurrencyMeta(code: string | undefined | null): CurrencyMeta {
  if (code && code in CURRENCY_MAP) {
    return CURRENCY_MAP[code];
  }
  return CURRENCY_MAP.USD;
}

export function getCurrencySymbol(code: string | undefined | null): string {
  return getCurrencyMeta(code).symbol;
}

export function getCurrencyDecimals(code: string | undefined | null): 0 | 2 {
  return getCurrencyMeta(code).decimals;
}

export function formatMoney(amount: number, currency: string): string {
  const meta = getCurrencyMeta(currency);
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? "-" : "";
  const formatted = Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  });
  const spacer = meta.symbol.length > 2 ? `${meta.symbol} ` : meta.symbol;
  return `${sign}${spacer}${formatted}`;
}
