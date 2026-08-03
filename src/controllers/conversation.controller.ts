import type { RequestHandler } from 'express';
import type { ZodError, ZodSchema } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../errors/app-error.js';
import { formatSingleMandiPrice } from '../formatters/mandi-price.formatter.js';
import {
  conversationPreviewRequestSchema,
  conversationRespondRequestSchema,
} from '../schemas/conversation.schema.js';
import { ConversationService } from '../services/conversation.service.js';
import { parseMessage } from '../parsers/message.parser.js';
import { successResponse } from '../utils/response.js';

const conversationService = new ConversationService();

const toFieldErrors = (
  error: ZodError,
): Array<{ field: string; message: string }> =>
  error.issues.map((issue) => ({
    field: issue.path.join('.') || 'message',
    message: issue.message,
  }));

const parseRequestBody = <T>(schema: ZodSchema<T>, body: unknown): T => {
  const parsedBody = schema.safeParse(body);

  if (!parsedBody.success) {
    throw new AppError('Invalid message', 400, toFieldErrors(parsedBody.error));
  }

  return parsedBody.data;
};

export const respondToConversationController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const body = parseRequestBody(conversationRespondRequestSchema, req.body);
    const result = await conversationService.respond(body.message, body.limit, {
      requestId: req.requestId,
    });

    successResponse(
      res,
      'Conversation response generated successfully',
      {
        status: result.status,
        language: result.language,
        intent: result.intent,
        parsedQuery: {
          commodity: result.parsedQuery.commodity,
          market: result.parsedQuery.market,
          district: result.parsedQuery.district,
          state: result.parsedQuery.state,
          missingFields: result.parsedQuery.missingFields,
          confidence: result.parsedQuery.confidence,
        },
        replyText: result.replyText,
        prices: result.prices,
      },
      200,
      {
        requestId: req.requestId,
        source: result.source,
        cache: result.cache,
        data: result.data,
        generatedAt: result.generatedAt,
      },
    );
  } catch (error) {
    next(error);
  }
};

export const previewConversationController: RequestHandler = (
  req,
  res,
  next,
) => {
  try {
    if (env.isProduction) {
      throw new AppError('Route not found', 404);
    }

    const body = parseRequestBody(conversationPreviewRequestSchema, req.body);
    const parsedMessage = parseMessage(
      `${body.sample.market} mandi ${body.sample.commodity} price`,
    );
    const { replyText } = formatSingleMandiPrice(
      {
        state: '',
        district: '',
        market: body.sample.market,
        commodity: body.sample.commodity,
        variety: null,
        grade: null,
        arrivalDate: body.sample.arrivalDate,
        minimumPrice: body.sample.minimumPrice,
        maximumPrice: body.sample.maximumPrice,
        modalPrice: body.sample.modalPrice,
        unit: 'INR_PER_QUINTAL',
        source: 'DATA_GOV_IN',
      },
      {
        ...parsedMessage,
        language: body.language,
        commodity: body.sample.commodity,
        market: body.sample.market,
      },
    );

    successResponse(res, 'Conversation preview generated successfully', {
      replyText,
    });
  } catch (error) {
    next(error);
  }
};
