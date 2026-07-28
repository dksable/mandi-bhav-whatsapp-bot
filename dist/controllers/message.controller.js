import { AppError } from '../errors/app-error.js';
import { parseMessageRequestSchema, searchMessageRequestSchema, } from '../schemas/message.schema.js';
import { MessageQueryService } from '../services/message-query.service.js';
import { successResponse } from '../utils/response.js';
const messageQueryService = new MessageQueryService();
const toFieldErrors = (error) => error.issues.map((issue) => ({
    field: issue.path.join('.') || 'message',
    message: issue.message,
}));
const parseRequestBody = (parser, body) => {
    const parsedBody = parser.safeParse(body);
    if (!parsedBody.success) {
        throw new AppError('Invalid message', 400, toFieldErrors(parsedBody.error));
    }
    return parsedBody.data;
};
export const parseMessageController = (req, res, next) => {
    try {
        const body = parseRequestBody(parseMessageRequestSchema, req.body);
        const parsedMessage = messageQueryService.parse(body.message, {
            requestId: req.requestId,
        });
        successResponse(res, 'Message parsed successfully', parsedMessage);
    }
    catch (error) {
        next(error);
    }
};
export const searchMessageController = async (req, res, next) => {
    try {
        const body = parseRequestBody(searchMessageRequestSchema, req.body);
        const result = await messageQueryService.search(body.message, body.limit, {
            requestId: req.requestId,
        });
        successResponse(res, result.message, result.data, 200, result.meta);
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=message.controller.js.map