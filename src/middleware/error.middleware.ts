import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { errorResponse } from '../utils/response.js';

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message =
    error instanceof AppError ? error.message : 'Internal server error';

  const logContext = {
    requestId: _req.requestId,
    message: error instanceof Error ? error.message : 'Unknown error',
    stack:
      env.isProduction || !(error instanceof Error) ? undefined : error.stack,
  };

  if (statusCode >= 500) {
    logger.error('Application error handled', logContext);
  } else {
    logger.warn('Client request error handled', logContext);
  }

  errorResponse(res, message, statusCode, {
    errors: error instanceof AppError ? error.errors : undefined,
    requestId: _req.requestId,
  });
};
