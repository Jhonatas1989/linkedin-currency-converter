import { describe, it, expect } from 'vitest';
import { parseRates } from './exchangeRateService';

const SAMPLE_CSV = `Record Date,Country - Currency Description,Exchange Rate,Effective Date,ISO Code
2025-03-31,Euro Zone - Euro,0.9240,03/31/2025,EUR
2025-03-31,Japan - Yen,155.0000,03/31/2025,JPY
2025-03-31,Canada - Dollar,1.3380,03/31/2025,CAD`;

describe('parseRates', () => {
  it('always adds USD at rate 1.0', () => {
    const rates = parseRates(SAMPLE_CSV);
    expect(rates.get('USD')).toBe(1.0);
  });

  it('parses ISO codes and exchange rates from the CSV', () => {
    const rates = parseRates(SAMPLE_CSV);
    expect(rates.get('EUR')).toBe(0.924);
    expect(rates.get('JPY')).toBe(155.0);
    expect(rates.get('CAD')).toBe(1.338);
  });

  it('does not include the header row as a currency', () => {
    const rates = parseRates(SAMPLE_CSV);
    expect(rates.has('Record Date')).toBe(false);
    expect(rates.has('ISO Code')).toBe(false);
  });

  it('skips empty lines without error', () => {
    const csvWithBlanks = `Record Date,A,B,C,ISO Code\n\n2025-03-31,Foo,0.5,03/31/2025,FOO\n\n`;
    const rates = parseRates(csvWithBlanks);
    expect(rates.get('FOO')).toBe(0.5);
  });

  it('skips lines where the exchange rate is not a number', () => {
    const csv = `Record Date,A,B,C,ISO Code\n2025-03-31,Bad Country,not-a-number,03/31/2025,BAD`;
    const rates = parseRates(csv);
    expect(rates.has('BAD')).toBe(false);
  });

  it('skips lines with a missing ISO code', () => {
    const csv = `Record Date,A,B,C,ISO Code\n2025-03-31,No ISO,1.5000,03/31/2025,`;
    const rates = parseRates(csv);
    // Empty ISO code should not be stored
    expect(rates.has('')).toBe(false);
  });

  it('returns only USD for an empty CSV (header only)', () => {
    const rates = parseRates('Record Date,A,B,C,ISO Code');
    expect(rates.size).toBe(1);
    expect(rates.get('USD')).toBe(1.0);
  });
});
