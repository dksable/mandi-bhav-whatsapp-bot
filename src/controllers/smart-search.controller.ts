import type { RequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';
import { smartSearchQueryBodySchema } from '../schemas/smart-search.schema.js';
import { commodityMatcherService } from '../modules/smart-search/services/commodity-matcher.service.js';
import { smartSearchExtractionService } from '../modules/smart-search/services/smart-search-extraction.service.js';
import type { SmartSearchMatch } from '../modules/smart-search/types/smart-search.types.js';
import { successResponse } from '../utils/response.js';

const toMatchDto = (match: SmartSearchMatch | null) =>
  match === null
    ? null
    : {
        canonicalName: match.entity.canonicalName,
        governmentApiValue: match.entity.governmentApiValue,
        entityType: match.entity.type,
        matchType: match.matchType,
        matchedAlias: match.matchedAlias,
      };

const parseBody = (body: unknown): { query: string } => {
  const parsed = smartSearchQueryBodySchema.safeParse(body);

  if (!parsed.success) {
    throw new AppError(
      'Invalid smart search query',
      400,
      parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    );
  }

  return parsed.data;
};

export const matchCommodity: RequestHandler = (req, res, next) => {
  try {
    const { query } = parseBody(req.body);
    const resolution = commodityMatcherService.matchCommodity(query);

    successResponse(res, 'Smart commodity search completed', {
      status: resolution.status,
      selected: toMatchDto(resolution.selected),
      candidates: resolution.candidates.map(toMatchDto),
    });
  } catch (error) {
    next(error);
  }
};

export const extractEntities: RequestHandler = (req, res, next) => {
  try {
    const { query } = parseBody(req.body);
    const entities = smartSearchExtractionService.extract(query);

    successResponse(res, 'Smart entity extraction completed', {
      commodity: toMatchDto(entities.commodity),
      market: toMatchDto(entities.market),
      district: toMatchDto(entities.district),
      city: toMatchDto(entities.city),
      state: toMatchDto(entities.state),
      ambiguities: entities.ambiguities.map((ambiguity) => ({
        entityType: ambiguity.entityType,
        candidates: ambiguity.candidates.map(toMatchDto),
      })),
    });
  } catch (error) {
    next(error);
  }
};
