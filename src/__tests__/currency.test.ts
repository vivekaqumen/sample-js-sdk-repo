import { validateCurrency, formatAmount, convertCurrency } from '../utils/currency';

describe('validateCurrency', () => {
  it('accepts valid currencies', () => {
    expect(validateCurrency('USD')).toBe(true);
    expect(validateCurrency('EUR')).toBe(true);
  });

  it('rejects null and undefined', () => {
    expect(validateCurrency(null)).toBe(false);
    expect(validateCurrency(undefined)).toBe(false);
  });
});

describe('convertCurrency', () => {
  it('rejects negative amounts', () => {
    expect(() => convertCurrency(-100, 'USD', 'EUR', 0.85)).toThrow('negative');
  });

  it('returns integer result', () => {
    const result = convertCurrency(1000, 'USD', 'EUR', 0.85);
    expect(Number.isInteger(result)).toBe(true);
  });
});
