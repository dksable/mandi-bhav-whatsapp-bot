import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export const requestIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const headerRequestId = req.header('X-Request-Id')?.trim();
  const requestId = headerRequestId || crypto.randomUUID();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  next();
};
