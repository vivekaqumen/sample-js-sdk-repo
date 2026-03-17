const SUPPORTED_CURRENCIES: Record<string, { symbol: string; decimals: number; name: string }> = {
  USD: { symbol: '$', decimals: 2, name: 'US Dollar' },
  EUR: { symbol: '€', decimals: 2, name: 'Euro' },
  GBP: { symbol: '£', decimals: 2, name: 'British Pound' },
  JPY: { symbol: '¥', decimals: 0, name: 'Japanese Yen' },
  CAD: { symbol: 'C$', decimals: 2, name: 'Canadian Dollar' },
  AUD: { symbol: 'A$', decimals: 2, name: 'Australian Dollar' },
};

export function validateCurrency(currency: string | null | undefined): boolean {
  if (!currency) return false;
  return currency.toUpperCase() in SUPPORTED_CURRENCIES;
}

export function formatAmount(amountInSmallestUnit: number, currency: string): string {
  const config = SUPPORTED_CURRENCIES[currency.toUpperCase()];
  if (!config) throw new Error(`Unsupported currency: ${currency}`);
  if (config.decimals === 0) {
    return `${config.symbol}${amountInSmallestUnit}`;
  }
  const divisor = Math.pow(10, config.decimals);
  const formatted = (amountInSmallestUnit / divisor).toFixed(config.decimals);
  return `${config.symbol}${formatted}`;
}

export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rate: number
): number {
  if (!validateCurrency(fromCurrency)) throw new Error(`Invalid source currency: ${fromCurrency}`);
  if (!validateCurrency(toCurrency)) throw new Error(`Invalid target currency: ${toCurrency}`);
  if (amount < 0) throw new Error('Amount cannot be negative');
  if (rate <= 0) throw new Error('Exchange rate must be positive');
  const toConfig = SUPPORTED_CURRENCIES[toCurrency.toUpperCase()];
  const converted = amount * rate;
  return Math.round(converted);
}

export function getSmallestUnitName(currency: string): string {
  const names: Record<string, string> = { USD: 'cents', EUR: 'cents', GBP: 'pence', JPY: 'yen', CAD: 'cents', AUD: 'cents' };
  return names[currency.toUpperCase()] || 'units';
}
