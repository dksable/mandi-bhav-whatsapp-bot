import { MessageLanguage } from '../types/message.types.js';
import type { ResolvedLocationCandidate } from '../types/location.types.js';

const locationName = (location: {
  market?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
}): string =>
  [location.market ?? location.city ?? location.district, location.state]
    .filter(Boolean)
    .join(', ');

export const formatLocationSaved = (
  location: ResolvedLocationCandidate,
  language: MessageLanguage,
): string => {
  const name = locationName(location);

  if (language === MessageLanguage.ENGLISH) {
    return `📍 ${name} has been set as your preferred location.\n\nNow send a commodity name.\nExample: Wheat price`;
  }

  if (language === MessageLanguage.HINDI) {
    return `📍 ${name} आपकी preferred location set कर दी गई है।\n\nअब फसल का नाम लिखें।\nExample: गेहूं का भाव`;
  }

  return `📍 ${name} ko aapki preferred location set kar diya gaya hai.\n\nAb fasal ka naam likhein.\nExample: Gehu ka bhav`;
};

export const formatLocationCleared = (language: MessageLanguage): string => {
  if (language === MessageLanguage.ENGLISH) {
    return 'Your preferred location has been cleared.';
  }

  if (language === MessageLanguage.HINDI) {
    return 'आपकी preferred location हटा दी गई है।';
  }

  return 'Aapki preferred location clear kar di gayi hai.';
};

export const formatAmbiguousLocation = (
  candidates: ResolvedLocationCandidate[],
  language: MessageLanguage,
): string => {
  const list = candidates
    .slice(0, 5)
    .map((candidate, index) => `${index + 1}. ${locationName(candidate)}`)
    .join('\n');

  if (language === MessageLanguage.ENGLISH) {
    return `More than one location matched.\n\n${list}\n\nPlease also send the state or district name.`;
  }

  return `Is naam ki ek se zyada locations mili hain.\n\n${list}\n\nKripya state ya district ka naam bhi batayein.`;
};

export const formatLocationReceived = (
  location: ResolvedLocationCandidate,
  nearbyMarkets: string[],
  language: MessageLanguage,
): string => {
  const name = locationName(location);
  const list =
    nearbyMarkets.length > 0
      ? `\n\nNearby supported mandis:\n${nearbyMarkets
          .map((market, index) => `${index + 1}. ${market}`)
          .join('\n')}`
      : '';

  if (language === MessageLanguage.ENGLISH) {
    return `📍 Your location was detected as ${name}.${list}\n\nWhich commodity price would you like?\nExample: Wheat price`;
  }

  if (language === MessageLanguage.HINDI) {
    return `📍 आपकी location ${name} मिली।${list}\n\nकिस फसल का भाव जानना चाहते हैं?\nExample: गेहूं का भाव`;
  }

  return `📍 Aapki location ${name} mili.${list}\n\nKis fasal ka bhav chahiye?\nExample: Gehu ka bhav`;
};

export const formatLocationNotFound = (language: MessageLanguage): string => {
  if (language === MessageLanguage.ENGLISH) {
    return 'Location samajh nahi aayi. Please send mandi, city, district, or WhatsApp location.';
  }

  if (language === MessageLanguage.HINDI) {
    return 'Location समझ नहीं आई। कृपया मंडी, शहर, जिला या WhatsApp location भेजें।';
  }

  return 'Location samajh nahi aayi. Kripya mandi, city, district ya WhatsApp location bhejein.';
};
