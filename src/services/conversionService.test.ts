import { describe, it, expect } from 'vitest';
import { convert } from './conversionService';

describe('convert', () => {
  const rates = new Map([
    ['USD', 1.0],
    ['EUR', 0.924],
    ['JPY', 155.0],
    ['CAD', 1.338],
  ]);

  it('converts USD to a foreign currency', () => {
    const result = convert(rates, { amount: 100, from: 'USD', to: 'EUR' });
    expect(result.convertedAmount).toBeCloseTo(92.4);
    expect(result.exchangeRate).toBe(0.924);
  });

  it('converts a foreign currency to USD', () => {
    const result = convert(rates, { amount: 155, from: 'JPY', to: 'USD' });
    expect(result.convertedAmount).toBeCloseTo(1.0);
    expect(result.exchangeRate).toBe(155.0);
  });

  it('throws when neither currency is USD', () => {
    expect(() => convert(rates, { amount: 100, from: 'EUR', to: 'JPY' }))
      .toThrow('Only conversions involving USD are supported');
  });

  it('throws for an unknown target currency (USD → X)', () => {
    expect(() => convert(rates, { amount: 100, from: 'USD', to: 'XYZ' }))
      .toThrow('Unknown currency code: XYZ');
  });

  it('throws for an unknown source currency (X → USD)', () => {
    expect(() => convert(rates, { amount: 100, from: 'XYZ', to: 'USD' }))
      .toThrow('Unknown currency code: XYZ');
  });

  it('converts correctly with fractional amounts', () => {
    const result = convert(rates, { amount: 0.5, from: 'USD', to: 'CAD' });
    expect(result.convertedAmount).toBeCloseTo(0.669);
    expect(result.exchangeRate).toBe(1.338);
  });
});
