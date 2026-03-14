import { ConvertRequest, ConvertResult, RatesMap } from '../types/currency.types';

/**
 * Converts an amount between two currencies using USD as the pivot.
 * Supports USD→Foreign and Foreign→USD only.
 * @param rates - Exchange rate map produced by parseRates()
 * @param req   - Validated conversion request (amount, from, to)
 * @returns ConvertResult containing convertedAmount and exchangeRate
 * @throws Error if either currency is unknown or neither is USD
 */
export function convert(rates: RatesMap, req: ConvertRequest): ConvertResult {
  const { amount, from, to } = req;

  if (from !== 'USD' && to !== 'USD') {
    throw new Error('Only conversions involving USD are supported');
  }

  if (from === 'USD') {
    const exchangeRate = rates.get(to);

    if (exchangeRate === undefined) {
      throw new Error(`Unknown currency code: ${to}`);
    }

    return {
      convertedAmount: amount * exchangeRate,
      exchangeRate,
    };
  } else {
    const exchangeRate = rates.get(from);

    if (exchangeRate === undefined) {
      throw new Error(`Unknown currency code: ${from}`);
    }

    return {
      convertedAmount: amount / exchangeRate,
      exchangeRate,
    };
  }
}
