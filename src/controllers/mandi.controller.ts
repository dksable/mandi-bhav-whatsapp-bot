import type { RequestHandler } from 'express';
import type { ZodError } from 'zod';
import { DATA_SOURCE } from '../config/constants.js';
import { AppError } from '../errors/app-error.js';
import { mandiQuerySchema } from '../schemas/mandi-query.schema.js';
import { MandiService } from '../services/mandi.service.js';
import { successResponse } from '../utils/response.js';

const mandiService = new MandiService();

const toFieldErrors = (
  error: ZodError,
): Array<{ field: string; message: string }> =>
  error.issues.map((issue) => ({
    field: issue.path.join('.') || 'query',
    message: issue.message,
  }));

export const getMandiPrices: RequestHandler = async (req, res, next) => {
  try {
    const parsedQuery = mandiQuerySchema.safeParse(req.query);

    if (!parsedQuery.success) {
      const fieldErrors = toFieldErrors(parsedQuery.error);
      const missingFiltersError = fieldErrors.find(
        (error) => error.field === 'query',
      );

      throw new AppError(
        missingFiltersError
          ? 'At least one search filter is required'
          : 'Invalid query parameters',
        400,
        fieldErrors,
      );
    }

    const result = await mandiService.getMandiPrices(parsedQuery.data, {
      requestId: req.requestId,
    });

    const message =
      result.count === 0
        ? 'No mandi price data found for the provided filters'
        : 'Mandi prices fetched successfully';

    successResponse(
      res,
      message,
      {
        query: {
          commodity: result.query.commodity ?? null,
          market: result.query.market ?? null,
          state: result.query.state ?? null,
          district: result.query.district ?? null,
        },
        count: result.count,
        prices: result.prices,
      },
      200,
      {
        limit: result.limit,
        offset: result.offset,
        source: DATA_SOURCE.dataGovIn,
        fetchedAt: result.fetchedAt,
        cache: result.cache,
      },
    );
  } catch (error) {
    next(error);
  }
};
