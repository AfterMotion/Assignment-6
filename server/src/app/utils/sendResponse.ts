import { Response } from 'express';

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  meta?: Record<string, unknown>;
  data: T;
}

export const sendResponse = <T>(res: Response, payload: ApiResponse<T>): void => {
  res.status(payload.statusCode).json({
    success: payload.success,
    statusCode: payload.statusCode,
    message: payload.message,
    meta: payload.meta,
    data: payload.data,
  });
};
