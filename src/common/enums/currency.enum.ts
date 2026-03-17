export enum Currency {
  NGN = 'NGN',
  USD = 'USD',
  EUR = 'EUR',
  GBP = 'GBP',
  CAD = 'CAD',
  JPY = 'JPY',
}

export const SUPPORTED_CURRENCIES = Object.values(Currency);

export const CURRENCY_DESCRIPTIONS = {
  [Currency.NGN]: 'Nigerian Naira',
  [Currency.USD]: 'US Dollar',
  [Currency.EUR]: 'Euro',
  [Currency.GBP]: 'British Pound',
  [Currency.CAD]: 'Canadian Dollar',
  [Currency.JPY]: 'Japanese Yen',
};
