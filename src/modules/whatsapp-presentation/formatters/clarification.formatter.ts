import { env } from '../../../config/env.js';
import { getPresentationTemplates } from '../templates/index.js';
import type {
  AmbiguityReplyInput,
  NoDataReplyInput,
} from '../types/whatsapp-presentation.types.js';
import { fitWhatsAppMessageWithinLimit } from './message-length.formatter.js';

export const formatPresentationNoData = (input: NoDataReplyInput): string => {
  const templates = getPresentationTemplates(input.language);
  const requiredSections = [
    templates.noDataTitle,
    [
      input.commodity
        ? `${templates.commodityLabel}: ${input.commodity}`
        : null,
      input.location ? `${templates.locationLabel}: ${input.location}` : null,
    ]
      .filter(Boolean)
      .join('\n'),
  ].filter(Boolean);

  return fitWhatsAppMessageWithinLimit(
    requiredSections,
    [templates.noDataTips, templates.noDataExample],
    env.whatsapp.replyMaxCharacters,
  );
};

export const formatPresentationMissingCommodity = (
  language: NoDataReplyInput['language'],
): string => getPresentationTemplates(language).missingCommodity;

export const formatPresentationMissingLocation = (
  language: NoDataReplyInput['language'],
): string => getPresentationTemplates(language).missingLocation;

export const formatPresentationAmbiguity = (
  input: AmbiguityReplyInput,
): string => {
  const templates = getPresentationTemplates(input.language);
  const title =
    input.type === 'COMMODITY'
      ? templates.ambiguityCommodityTitle
      : templates.ambiguityLocationTitle;
  const instruction =
    input.type === 'COMMODITY'
      ? templates.chooseOption
      : templates.chooseLocation;
  const candidateLines = input.candidates
    .slice(0, env.whatsapp.replyMaxResults)
    .map((candidate, index) => `${index + 1}. ${candidate}`);

  return [title, candidateLines.join('\n'), instruction].join('\n\n');
};
