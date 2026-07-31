import type { NormalizedMandiReplyPrice } from '../types/whatsapp-presentation.types.js';

export const formatMarketHeading = (
  market: string,
  marketSuffix: string,
): string => {
  const lowerMarket = market.toLocaleLowerCase('en-IN');

  return lowerMarket.includes('mandi') || lowerMarket.includes('market')
    ? market
    : `${market} ${marketSuffix}`;
};

export const formatLocationLine = (
  price: Pick<NormalizedMandiReplyPrice, 'market' | 'district' | 'state'>,
): string | null => {
  const parts = [price.district, price.state]
    .filter((value): value is string => Boolean(value?.trim()))
    .filter(
      (value, index, values) =>
        values.findIndex(
          (candidate) =>
            candidate.toLocaleLowerCase('en-IN') ===
            value.toLocaleLowerCase('en-IN'),
        ) === index,
    );

  if (parts.length === 0) {
    return null;
  }

  return parts.join(', ');
};
