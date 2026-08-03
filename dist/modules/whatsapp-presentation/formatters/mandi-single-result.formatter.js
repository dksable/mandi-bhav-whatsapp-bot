import { env } from '../../../config/env.js';
import { GOVERNMENT_SOURCE_LABEL } from '../constants/whatsapp-presentation.constants.js';
import { getPresentationTemplates } from '../templates/index.js';
import { calculateFreshnessState, formatWhatsAppDate, } from './date.formatter.js';
import { formatLocationLine, formatMarketHeading, } from './location.formatter.js';
import { fitWhatsAppMessageWithinLimit } from './message-length.formatter.js';
import { buildPriceLines } from './price.formatter.js';
export const formatSingleMandiReply = (input) => {
    const [price] = input.results;
    if (!price) {
        return '';
    }
    const templates = getPresentationTemplates(input.language);
    const heading = formatMarketHeading(price.market, templates.marketSuffix);
    const locationLine = formatLocationLine(price);
    const date = formatWhatsAppDate(price.arrivalDate, input.language);
    const freshnessState = calculateFreshnessState(price.arrivalDate);
    const priceLines = buildPriceLines(price.price, templates);
    const requiredSections = [
        templates.mandiTitle(input.commodity || price.commodity),
        [`📍 *${heading}*`, locationLine].filter(Boolean).join('\n'),
        ...(env.whatsapp.replyShowVariety && price.variety
            ? [`🌱 ${templates.varietyLabel}: ${price.variety}`]
            : []),
        ...(env.whatsapp.replyShowGrade && price.grade
            ? [`🏷️ ${templates.gradeLabel}: ${price.grade}`]
            : []),
        ...priceLines,
        date ? `📅 *${templates.dataDateLabel}*\n${date}` : '',
    ];
    const optionalSections = [
        ...(env.whatsapp.replyShowSource
            ? [`🇮🇳 ${templates.sourceLabel}: ${GOVERNMENT_SOURCE_LABEL}`]
            : []),
        ...buildFreshnessNotes(input, freshnessState),
    ];
    return fitWhatsAppMessageWithinLimit(requiredSections, optionalSections, env.whatsapp.replyMaxCharacters);
};
const buildFreshnessNotes = (input, freshnessState) => {
    if (!env.whatsapp.replyShowFreshnessNote) {
        return [];
    }
    const templates = getPresentationTemplates(input.language);
    const notes = [];
    if (input.data?.dataStatus === 'CACHED_FALLBACK' ||
        input.data?.dataStatus === 'EMPTY_FALLBACK') {
        if (freshnessState === 'VERY_OLD') {
            notes.push(templates.veryOldFallbackNote);
        }
        else if (freshnessState === 'OLD') {
            notes.push(templates.oldFallbackNote);
        }
        else {
            notes.push(templates.latestAvailableFallbackNote);
        }
        if (input.data.fallbackLevel === 'DISTRICT') {
            notes.push(templates.districtFallbackNote);
        }
        if (input.data.fallbackLevel === 'STATE') {
            notes.push(templates.stateFallbackNote);
        }
        notes.push(templates.publishUpdateNote);
        return notes;
    }
    if (input.cacheStatus === 'STALE') {
        notes.push(templates.staleCacheNote);
    }
    if (freshnessState === 'OLD' || freshnessState === 'VERY_OLD') {
        notes.push(templates.oldDataNote);
    }
    return notes;
};
//# sourceMappingURL=mandi-single-result.formatter.js.map