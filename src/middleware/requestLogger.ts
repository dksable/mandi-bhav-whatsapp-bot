import type { NextFunction, Request, Response } from 'express';
import { logger } from '../utils/logger.js';
import { sanitizeUrlForLogging } from '../utils/safe-url.js';

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const startedAt = Date.now();

  res.on('finish', () => {
    logger.info('HTTP request completed', {
      requestId: req.requestId,
      method: req.method,
      path: sanitizeUrlForLogging(req.originalUrl),
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });

  next();
};
