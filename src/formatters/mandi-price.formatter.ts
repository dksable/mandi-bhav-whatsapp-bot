import { LOCATION_ALIASES } from '../data/location-stopwords.js';
import { getTemplates } from '../templates/index.js';
import type { MandiPrice } from '../types/mandi.types.js';
import { MessageLanguage, type ParsedMessage } from '../types/message.types.js';
import { ConversationStatus } from '../types/conversation.types.js';
import {
  formatSourceDate,
  isSourceDateOlderThanToday,
} from '../utils/date-format.js';
import {
  enforceReplyLength,
  clampRecordsToShow,
} from '../utils/message-length.js';
import { formatPrice, formatPriceWithUnit } from '../utils/price-format.js';

const COMMODITY_DISPLAY_NAMES: Record<
  string,
  Record<
    MessageLanguage.HINDI | MessageLanguage.HINGLISH | MessageLanguage.ENGLISH,
    string
  >
> = {
  Wheat: { HINDI: 'गेहूं', HINGLISH: 'Gehu', ENGLISH: 'Wheat' },
  Soybean: { HINDI: 'सोयाबीन', HINGLISH: 'Soyabean', ENGLISH: 'Soybean' },
  Onion: { HINDI: 'प्याज', HINGLISH: 'Pyaz', ENGLISH: 'Onion' },
  Potato: { HINDI: 'आलू', HINGLISH: 'Aloo', ENGLISH: 'Potato' },
  Mustard: { HINDI: 'सरसों', HINGLISH: 'Sarson', ENGLISH: 'Mustard' },
  Tomato: { HINDI: 'टमाटर', HINGLISH: 'Tamatar', ENGLISH: 'Tomato' },
  Maize: { HINDI: 'मक्का', HINGLISH: 'Makka', ENGLISH: 'Maize' },
  Rice: { HINDI: 'चावल', HINGLISH: 'Chawal', ENGLISH: 'Rice' },
  Paddy: { HINDI: 'धान', HINGLISH: 'Dhan', ENGLISH: 'Paddy' },
  Gram: { HINDI: 'चना', HINGLISH: 'Chana', ENGLISH: 'Gram' },
  Bajra: { HINDI: 'बाजरा', HINGLISH: 'Bajra', ENGLISH: 'Bajra' },
  Cotton: { HINDI: 'कपास', HINGLISH: 'Kapas', ENGLISH: 'Cotton' },
  Groundnut: { HINDI: 'मूंगफली', HINGLISH: 'Moongfali', ENGLISH: 'Groundnut' },
  Garlic: { HINDI: 'लहसुन', HINGLISH: 'Lahsun', ENGLISH: 'Garlic' },
  Ginger: { HINDI: 'अदरक', HINGLISH: 'Adrak', ENGLISH: 'Ginger' },
  Chilli: { HINDI: 'मिर्च', HINGLISH: 'Mirchi', ENGLISH: 'Chilli' },
  Turmeric: { HINDI: 'हल्दी', HINGLISH: 'Haldi', ENGLISH: 'Turmeric' },
};

const displayLanguage = (
  language: MessageLanguage,
):
  MessageLanguage.HINDI | MessageLanguage.HINGLISH | MessageLanguage.ENGLISH =>
  language === MessageLanguage.HINDI || language === MessageLanguage.HINGLISH
    ? language
    : MessageLanguage.ENGLISH;

export const getCommodityDisplayName = (
  commodity: string,
  language: MessageLanguage,
): string => {
  const names = COMMODITY_DISPLAY_NAMES[commodity];
  return names?.[displayLanguage(language)] ?? commodity;
};

export const getLocationDisplayName = (
  location: string,
  language: MessageLanguage,
): string => {
  if (language !== MessageLanguage.HINDI) {
    return location;
  }

  const knownLocation = LOCATION_ALIASES.find(
    (entry) => entry.canonicalName.toLowerCase() === location.toLowerCase(),
  );
  const hindiAlias = knownLocation?.aliases.find((alias) =>
    /[\u0900-\u097F]/u.test(alias),
  );

  return hindiAlias ?? location;
};

const hasOlderDataWarning = (prices: MandiPrice[]): boolean =>
  prices.some((price) => isSourceDateOlderThanToday(price.arrivalDate));

export const shouldUseSingleResultFormat = (
  prices: MandiPrice[],
  parsedQuery: ParsedMessage,
): boolean => {
  if (prices.length <= 1) {
    return true;
  }

  const exactMatches = prices.filter(
    (price) =>
      parsedQuery.market !== null &&
      price.market.toLowerCase() === parsedQuery.market.toLowerCase() &&
      parsedQuery.commodity !== null &&
      price.commodity.toLowerCase() === parsedQuery.commodity.toLowerCase(),
  );

  return exactMatches.length === 1;
};

export const formatSingleMandiPrice = (
  price: MandiPrice,
  parsedQuery: ParsedMessage,
): { replyText: string; staleDataWarningAdded: boolean } => {
  const templates = getTemplates(parsedQuery.language);
  const commodity = getCommodityDisplayName(
    price.commodity,
    parsedQuery.language,
  );
  const market = getLocationDisplayName(price.market, parsedQuery.language);
  const lines = [
    templates.title(commodity, false),
    `📍 ${templates.mandiLabel}: ${market}`,
    `📅 ${templates.dataDateLabel}: ${formatSourceDate(
      price.arrivalDate,
      parsedQuery.language,
    )}`,
  ];

  if (price.variety) {
    lines.push(`${templates.varietyLabel}: ${price.variety}`);
  }

  if (price.grade) {
    lines.push(`${templates.gradeLabel}: ${price.grade}`);
  }

  lines.push(
    `${templates.minimumPriceLabel}: ${formatPriceWithUnit(
      price.minimumPrice,
      parsedQuery.language,
    )}`,
    `${templates.maximumPriceLabel}: ${formatPriceWithUnit(
      price.maximumPrice,
      parsedQuery.language,
    )}`,
    `${templates.modalPriceLabel}: ${formatPriceWithUnit(
      price.modalPrice,
      parsedQuery.language,
    )}`,
    `${templates.sourceLabel}: ${templates.source}`,
  );

  const staleDataWarningAdded = isSourceDateOlderThanToday(price.arrivalDate);

  if (staleDataWarningAdded) {
    lines.push(templates.staleDataWarning);
  }

  return {
    replyText: enforceReplyLength([
      lines.slice(0, 1).join('\n'),
      lines.slice(1, 3).join('\n'),
      lines.slice(3, -1).join('\n'),
      lines[lines.length - 1] ?? '',
    ]),
    staleDataWarningAdded,
  };
};

export const formatMultipleMandiPrices = (
  prices: MandiPrice[],
  parsedQuery: ParsedMessage,
  requestedLimit: number,
): {
  replyText: string;
  shownPrices: MandiPrice[];
  staleDataWarningAdded: boolean;
} => {
  const templates = getTemplates(parsedQuery.language);
  const recordsToShow = clampRecordsToShow(requestedLimit);
  const shownPrices = prices.slice(0, recordsToShow);
  const commodity = getCommodityDisplayName(
    parsedQuery.commodity ?? shownPrices[0]?.commodity ?? 'Mandi',
    parsedQuery.language,
  );
  const dates = new Set(shownPrices.map((price) => price.arrivalDate));
  const allSameDate = dates.size === 1;
  const titleSection = [
    templates.title(commodity, true),
    allSameDate && shownPrices[0]
      ? `📅 ${templates.dataDateLabel}: ${formatSourceDate(
          shownPrices[0].arrivalDate,
          parsedQuery.language,
        )}`
      : null,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const recordSections = shownPrices.map((price, index) => {
    const lines = [
      `${index + 1}. *${getLocationDisplayName(price.market, parsedQuery.language)}*`,
    ];

    if (price.variety) {
      lines.push(`   ${templates.varietyLabel}: ${price.variety}`);
    }

    if (price.grade) {
      lines.push(`   ${templates.gradeLabel}: ${price.grade}`);
    }

    lines.push(
      `   ${templates.modalPriceLabel}: ${formatPriceWithUnit(
        price.modalPrice,
        parsedQuery.language,
      )}`,
      `   ${templates.rangeLabel}: ${formatPrice(
        price.minimumPrice,
        parsedQuery.language,
      )}–${formatPrice(price.maximumPrice, parsedQuery.language)}`,
    );

    if (!allSameDate) {
      lines.push(
        `   ${templates.dateLabel}: ${formatSourceDate(
          price.arrivalDate,
          parsedQuery.language,
        )}`,
      );
    }

    return lines.join('\n');
  });

  const footerLines = [`${templates.sourceLabel}: ${templates.source}`];
  const remainingCount = prices.length - shownPrices.length;

  if (remainingCount > 0) {
    footerLines.push(templates.additionalResults(remainingCount));
    footerLines.push(templates.refineSearchSuggestion);
  }

  const staleDataWarningAdded = hasOlderDataWarning(shownPrices);

  if (staleDataWarningAdded) {
    footerLines.push(templates.staleDataWarning);
  }

  return {
    replyText: enforceReplyLength([
      titleSection,
      ...recordSections,
      footerLines.join('\n'),
    ]),
    shownPrices,
    staleDataWarningAdded,
  };
};

export const formatNoDataResponse = (parsedQuery: ParsedMessage): string => {
  const templates = getTemplates(parsedQuery.language);
  const commodity =
    parsedQuery.commodity !== null
      ? getCommodityDisplayName(parsedQuery.commodity, parsedQuery.language)
      : templates.unavailable;
  const market =
    parsedQuery.market !== null
      ? getLocationDisplayName(parsedQuery.market, parsedQuery.language)
      : templates.unavailable;

  return [
    templates.noData,
    `${templates.commodityLabel}: ${commodity}\n${templates.mandiLabel}: ${market}`,
    `${templates.refineSearchSuggestion}\n${templates.examples.exact}`,
  ].join('\n\n');
};

export const getPriceConversationStatus = (
  prices: MandiPrice[],
  parsedQuery: ParsedMessage,
): ConversationStatus => {
  if (prices.length === 0) {
    return ConversationStatus.NO_DATA;
  }

  return shouldUseSingleResultFormat(prices, parsedQuery)
    ? ConversationStatus.DATA_FOUND
    : ConversationStatus.MULTIPLE_RESULTS;
};
