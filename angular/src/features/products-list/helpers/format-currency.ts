export const formatCurrency = (price: number, currency = 'PLN'): string =>
  price.toLocaleString('pl-PL', { style: 'currency', currency });
