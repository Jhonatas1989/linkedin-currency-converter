/** Lookup map of ISO currency code → exchange rate (1 USD = X foreign) */
export type RatesMap = Map<string, number>;

/** Validated input parameters for a conversion request */
export interface ConvertRequest {
  amount: number; // The monetary value to convert
  from: string;   // Source currency ISO code (e.g. "USD")
  to: string;     // Target currency ISO code (e.g. "EUR")
}

/** Intermediate result returned by conversionService */
export interface ConvertResult {
  convertedAmount: number; // The converted monetary value
  exchangeRate: number;    // The rate applied (1 USD = X foreign)
}

/** Full API response shape for a successful /convert request */
export interface ConvertResponse extends ConvertRequest, ConvertResult {
  timestamp: string; // ISO 8601 datetime of the conversion e.g. "2026-03-12T10:00:00.000Z"
}

/** Cloudflare Worker environment bindings */
export interface Env {
  RATES_CSV: string; // Bundled CSV content via wrangler text_blobs
}
