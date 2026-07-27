import type { RequestHandler } from 'express';
import { errorResponse } from '../utils/response.js';

export const notFoundMiddleware: RequestHandler = (_req, res) => {
  errorResponse(res, 'Route not found', 404);
};
