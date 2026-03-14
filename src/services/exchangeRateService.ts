import { RatesMap } from '../types/currency.types';

/**
 * Parses the Treasury exchange-rate CSV into an in-memory lookup map.
 * All rates are expressed as: 1 USD = X foreign currency.
 * USD itself is added implicitly with a rate of 1.0.
 * @param csv - Raw CSV string from the RATES_CSV text_blob binding
 * @returns Map of ISO currency code → exchange rate
 */
export function parseRates(csv: string): RatesMap {
  const rates: RatesMap = new Map();

  // USD is the pivot currency — always 1:1 with itself
  rates.set('USD', 1.0);

  const lines = csv.split('\n');

  // Skip the header row (index 0)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const columns = line.split(',');
    const isoCode = columns[4]?.trim();
    const rate = parseFloat(columns[2]?.trim());

    if (isoCode && !isNaN(rate)) {
      rates.set(isoCode, rate);
    }
  }

  return rates;
}
