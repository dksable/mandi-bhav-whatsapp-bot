import type { RequestHandler } from 'express';
import type { ZodError } from 'zod';
import { DATA_SOURCE } from '../config/constants.js';
import { AppError } from '../errors/app-error.js';
import {
  mandiDistrictQuerySchema,
  mandiLatestQuerySchema,
  mandiMarketQuerySchema,
  mandiQuerySchema,
  mandiSearchQuerySchema,
} from '../schemas/mandi-query.schema.js';
import { MandiGovService } from '../services/mandi-gov.service.js';
import { MandiService } from '../services/mandi.service.js';
import type { GovernmentMandiPricesResult } from '../types/mandi.types.js';
import { successResponse } from '../utils/response.js';

const mandiService = new MandiService();
const mandiGovService = new MandiGovService();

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
        data: result.data,
      },
    );
  } catch (error) {
    next(error);
  }
};

const sendGovernmentMandiResponse = (
  res: Parameters<RequestHandler>[1],
  result: GovernmentMandiPricesResult,
): void => {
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
      data: result.data,
    },
  );
};

const throwValidationError = (
  error: ZodError,
  message = 'Invalid query parameters',
): never => {
  throw new AppError(message, 400, toFieldErrors(error));
};

export const getLatestMandiPrices: RequestHandler = async (req, res, next) => {
  try {
    const parsedQuery = mandiLatestQuerySchema.safeParse(req.query);

    if (!parsedQuery.success) {
      throwValidationError(parsedQuery.error);
    }

    const query = parsedQuery.data!;
    const result = await mandiGovService.getLatestPrices(
      { requestId: req.requestId },
      query.limit,
      query.offset,
    );

    sendGovernmentMandiResponse(res, result);
  } catch (error) {
    next(error);
  }
};

export const searchMandiCommodity: RequestHandler = async (req, res, next) => {
  try {
    const parsedQuery = mandiSearchQuerySchema.safeParse(req.query);

    if (!parsedQuery.success) {
      throwValidationError(parsedQuery.error);
    }

    const query = parsedQuery.data!;
    const result = await mandiGovService.searchCommodity(
      query.commodity,
      query.state,
      query.district,
      query.market,
      { requestId: req.requestId },
      query.limit,
      query.offset,
    );

    sendGovernmentMandiResponse(res, result);
  } catch (error) {
    next(error);
  }
};

export const getMarketMandiPrices: RequestHandler = async (req, res, next) => {
  try {
    const parsedQuery = mandiMarketQuerySchema.safeParse(req.query);

    if (!parsedQuery.success) {
      throwValidationError(parsedQuery.error);
    }

    const query = parsedQuery.data!;
    const result = await mandiGovService.getMarketPrices(
      query.market,
      query.state,
      { requestId: req.requestId },
      query.limit,
      query.offset,
    );

    sendGovernmentMandiResponse(res, result);
  } catch (error) {
    next(error);
  }
};

export const getDistrictMandiPrices: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const parsedQuery = mandiDistrictQuerySchema.safeParse(req.query);

    if (!parsedQuery.success) {
      throwValidationError(parsedQuery.error);
    }

    const query = parsedQuery.data!;
    const result = await mandiGovService.getDistrictPrices(
      query.district,
      query.state,
      { requestId: req.requestId },
      query.limit,
      query.offset,
    );

    sendGovernmentMandiResponse(res, result);
  } catch (error) {
    next(error);
  }
};
