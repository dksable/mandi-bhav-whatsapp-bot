import type { RequestHandler } from 'express';
import type { ZodError } from 'zod';
import { AppError } from '../errors/app-error.js';
import {
  parseMessageRequestSchema,
  searchMessageRequestSchema,
} from '../schemas/message.schema.js';
import { MessageQueryService } from '../services/message-query.service.js';
import { successResponse } from '../utils/response.js';

const messageQueryService = new MessageQueryService();

const toFieldErrors = (
  error: ZodError,
): Array<{ field: string; message: string }> =>
  error.issues.map((issue) => ({
    field: issue.path.join('.') || 'message',
    message: issue.message,
  }));

const parseRequestBody = <T>(
  parser: {
    safeParse: (
      value: unknown,
    ) => { success: true; data: T } | { success: false; error: ZodError };
  },
  body: unknown,
): T => {
  const parsedBody = parser.safeParse(body);

  if (!parsedBody.success) {
    throw new AppError('Invalid message', 400, toFieldErrors(parsedBody.error));
  }

  return parsedBody.data;
};

export const parseMessageController: RequestHandler = (req, res, next) => {
  try {
    const body = parseRequestBody(parseMessageRequestSchema, req.body);
    const parsedMessage = messageQueryService.parse(body.message, {
      requestId: req.requestId,
    });

    successResponse(res, 'Message parsed successfully', parsedMessage);
  } catch (error) {
    next(error);
  }
};

export const searchMessageController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const body = parseRequestBody(searchMessageRequestSchema, req.body);
    const result = await messageQueryService.search(body.message, body.limit, {
      requestId: req.requestId,
    });

    successResponse(res, result.message, result.data, 200, result.meta);
  } catch (error) {
    next(error);
  }
};
