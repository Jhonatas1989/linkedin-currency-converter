import { describe, it, expect } from 'vitest';
import { validateConvertParams } from './validation';

function makeUrl(params: Record<string, string>): URL {
  const url = new URL('https://api.example.com/convert');
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url;
}

describe('validateConvertParams', () => {
  it('returns a valid ConvertRequest for correct input', () => {
    const result = validateConvertParams(makeUrl({ amount: '100', from: 'USD', to: 'EUR' }));
    expect(result).toEqual({ amount: 100, from: 'USD', to: 'EUR' });
  });

  it('normalises from and to to uppercase', () => {
    const result = validateConvertParams(makeUrl({ amount: '50', from: 'eur', to: 'usd' }));
    expect(result.from).toBe('EUR');
    expect(result.to).toBe('USD');
  });

  it('throws when amount is missing', () => {
    expect(() => validateConvertParams(makeUrl({ from: 'USD', to: 'EUR' })))
      .toThrow('Missing required parameters: amount, from, to');
  });

  it('throws when from is missing', () => {
    expect(() => validateConvertParams(makeUrl({ amount: '100', to: 'EUR' })))
      .toThrow('Missing required parameters: amount, from, to');
  });

  it('throws when to is missing', () => {
    expect(() => validateConvertParams(makeUrl({ amount: '100', from: 'USD' })))
      .toThrow('Missing required parameters: amount, from, to');
  });

  it('throws for a non-numeric amount', () => {
    expect(() => validateConvertParams(makeUrl({ amount: 'abc', from: 'USD', to: 'EUR' })))
      .toThrow('amount must be a positive number');
  });

  it('throws for amount equal to zero', () => {
    expect(() => validateConvertParams(makeUrl({ amount: '0', from: 'USD', to: 'EUR' })))
      .toThrow('amount must be a positive number');
  });

  it('throws for a negative amount', () => {
    expect(() => validateConvertParams(makeUrl({ amount: '-10', from: 'USD', to: 'EUR' })))
      .toThrow('amount must be a positive number');
  });

  it('accepts decimal amounts', () => {
    const result = validateConvertParams(makeUrl({ amount: '1.5', from: 'USD', to: 'EUR' }));
    expect(result.amount).toBe(1.5);
  });
});
