import { ConvertRequest } from '../types/currency.types';

/**
 * Extracts and validates the /convert query parameters from the request URL.
 * Normalises `from` and `to` to uppercase.
 * @param url - The parsed request URL
 * @returns Validated ConvertRequest
 * @throws Error with a descriptive message on validation failure
 */
export function validateConvertParams(url: URL): ConvertRequest {
  const amountParam = url.searchParams.get('amount');
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');

  if (amountParam === null || from === null || to === null) {
    throw new Error('Missing required parameters: amount, from, to');
  }

  const amount = Number(amountParam);

  if (!isFinite(amount) || amount <= 0) {
    throw new Error('amount must be a positive number');
  }

  return {
    amount,
    from: from.toUpperCase(),
    to: to.toUpperCase(),
  };
}
