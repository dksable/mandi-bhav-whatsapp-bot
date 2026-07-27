import type { RequestHandler } from 'express';

export const requireRawBodyMiddleware: RequestHandler = (req, res, next) => {
  if (!req.rawBody) {
    res.status(400).json({
      success: false,
      message: 'Raw request body is required',
      requestId: req.requestId,
    });
    return;
  }

  next();
};
