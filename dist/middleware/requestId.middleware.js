import crypto from 'node:crypto';
export const requestIdMiddleware = (req, res, next) => {
    const headerRequestId = req.header('X-Request-Id')?.trim();
    const requestId = headerRequestId || crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    next();
};
//# sourceMappingURL=requestId.middleware.js.map