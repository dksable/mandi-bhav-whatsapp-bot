import { env } from '../../../config/env.js';
import { GOVERNMENT_SOURCE_LABEL } from '../constants/whatsapp-presentation.constants.js';
import { getPresentationTemplates } from '../templates/index.js';
import type {
  MandiReplyInput,
  NormalizedMandiReplyPrice,
} from '../types/whatsapp-presentation.types.js';
import {
  calculateFreshnessState,
  formatWhatsAppDate,
} from './date.formatter.js';
import {
  formatLocationLine,
  formatMarketHeading,
} from './location.formatter.js';
import { fitWhatsAppMessageWithinLimit } from './message-length.formatter.js';
import { buildPriceLines } from './price.formatter.js';

export const formatMultipleMandiReply = (
  input: MandiReplyInput,
): { message: string; shownResults: NormalizedMandiReplyPrice[] } => {
  const templates = getPresentationTemplates(input.language);
  const maxResults = Math.min(
    env.whatsapp.replyMaxResults,
    input.results.length,
  );
  const shownResults: NormalizedMandiReplyPrice[] = [];
  const requiredSections = [
    templates.mandiTitle(
      input.commodity || input.results[0]?.commodity || 'Mandi',
    ),
    formatQueryLocation(input),
  ].filter(Boolean);
  const optionalSections: string[] = [];

  for (const result of input.results.slice(0, maxResults)) {
    const section = formatResultSection(
      result,
      shownResults.length + 1,
      input.language,
    );
    const candidate = [...requiredSections, ...optionalSections, section].join(
      '\n\n',
    );

    if (candidate.length > env.whatsapp.replyMaxCharacters) {
      break;
    }

    shownResults.push(result);
    optionalSections.push(section);
  }

  const remainingCount = input.totalCount - shownResults.length;

  if (remainingCount > 0) {
    optionalSections.push(
      `${templates.moreRecords(remainingCount)}\n${templates.exactMarketSuggestion}`,
    );
  }

  if (env.whatsapp.replyShowSource) {
    optionalSections.push(
      `🇮🇳 ${templates.sourceLabel}: ${GOVERNMENT_SOURCE_LABEL}`,
    );
  }

  if (env.whatsapp.replyShowFreshnessNote && input.cacheStatus === 'STALE') {
    optionalSections.push(templates.staleCacheNote);
  } else if (
    env.whatsapp.replyShowFreshnessNote &&
    shownResults.some(
      (result) => calculateFreshnessState(result.arrivalDate) === 'OLD',
    )
  ) {
    optionalSections.push(templates.oldDataNote);
  }

  return {
    message: fitWhatsAppMessageWithinLimit(
      requiredSections,
      optionalSections,
      env.whatsapp.replyMaxCharacters,
    ),
    shownResults,
  };
};

const formatResultSection = (
  price: NormalizedMandiReplyPrice,
  index: number,
  language: MandiReplyInput['language'],
): string => {
  const templates = getPresentationTemplates(language);
  const lines = [
    `*${index}. ${formatMarketHeading(price.market, templates.marketSuffix)}*`,
    ...buildPriceLines(price.price, templates, true),
  ];
  const locationLine = formatLocationLine(price);
  const date = formatWhatsAppDate(price.arrivalDate, language);

  if (env.whatsapp.replyShowVariety && price.variety) {
    lines.push(`🌱 ${templates.varietyLabel}: ${price.variety}`);
  }

  if (env.whatsapp.replyShowGrade && price.grade) {
    lines.push(`🏷️ ${templates.gradeLabel}: ${price.grade}`);
  }

  if (locationLine) {
    lines.push(`📍 ${locationLine}`);
  }

  if (date) {
    lines.push(`📅 ${date}`);
  }

  return lines.join('\n');
};

const formatQueryLocation = (input: MandiReplyInput): string => {
  const values = [
    input.requestedMarket,
    input.requestedDistrict,
    input.requestedState,
    input.queryLocation,
  ].filter((value): value is string => Boolean(value?.trim()));
  const uniqueValues = values.filter(
    (value, index) =>
      values.findIndex(
        (candidate) =>
          candidate.toLocaleLowerCase('en-IN') ===
          value.toLocaleLowerCase('en-IN'),
      ) === index,
  );

  return uniqueValues.length > 0 ? `📍 ${uniqueValues.join(', ')}` : '';
};
