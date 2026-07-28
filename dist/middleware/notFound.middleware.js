import { errorResponse } from '../utils/response.js';
export const notFoundMiddleware = (_req, res) => {
    errorResponse(res, 'Route not found', 404);
};
//# sourceMappingURL=notFound.middleware.js.map