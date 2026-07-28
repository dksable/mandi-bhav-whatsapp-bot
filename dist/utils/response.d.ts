import type { Response } from 'express';
export declare const successResponse: <TData>(res: Response, message: string, data?: TData, statusCode?: number, meta?: Record<string, unknown>) => Response;
export declare const errorResponse: (res: Response, message: string, statusCode?: number, options?: {
    errors?: Array<{
        field: string;
        message: string;
    }> | undefined;
    requestId?: string | undefined;
}) => Response;
