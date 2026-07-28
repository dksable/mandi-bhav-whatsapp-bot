export const requireRawBodyMiddleware = (req, res, next) => {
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
//# sourceMappingURL=raw-body.middleware.js.map