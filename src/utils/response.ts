import type { Response } from 'express';

type ApiResponse<TData> = {
  success: boolean;
  message: string;
  data?: TData;
  meta?: Record<string, unknown>;
  errors?: Array<{
    field: string;
    message: string;
  }>;
  requestId?: string;
};

export const successResponse = <TData>(
  res: Response,
  message: string,
  data?: TData,
  statusCode = 200,
  meta?: Record<string, unknown>,
): Response => {
  const body: ApiResponse<TData> = {
    success: true,
    message,
    ...(data !== undefined ? { data } : {}),
    ...(meta !== undefined ? { meta } : {}),
  };

  return res.status(statusCode).json(body);
};

export const errorResponse = (
  res: Response,
  message: string,
  statusCode = 500,
  options?: {
    errors?: Array<{ field: string; message: string }> | undefined;
    requestId?: string | undefined;
  },
): Response => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(options?.errors !== undefined ? { errors: options.errors } : {}),
    ...(options?.requestId !== undefined
      ? { requestId: options.requestId }
      : {}),
  });
};
