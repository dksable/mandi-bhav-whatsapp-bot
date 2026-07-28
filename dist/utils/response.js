export const successResponse = (res, message, data, statusCode = 200, meta) => {
    const body = {
        success: true,
        message,
        ...(data !== undefined ? { data } : {}),
        ...(meta !== undefined ? { meta } : {}),
    };
    return res.status(statusCode).json(body);
};
export const errorResponse = (res, message, statusCode = 500, options) => {
    return res.status(statusCode).json({
        success: false,
        message,
        ...(options?.errors !== undefined ? { errors: options.errors } : {}),
        ...(options?.requestId !== undefined
            ? { requestId: options.requestId }
            : {}),
    });
};
//# sourceMappingURL=response.js.map