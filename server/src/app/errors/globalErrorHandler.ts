import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from './AppError';
import { config } from '../config';

interface ErrorSource {
  path: string | number;
  message: string;
}

export const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = 'An unexpected server error occurred.';
  let errorSources: ErrorSource[] = [{ path: '', message }];

  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed.';
    errorSources = err.issues.map((issue) => ({
      path: issue.path[issue.path.length - 1] ?? '',
      message: issue.message,
    }));
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorSources = [{ path: '', message: err.message }];
  } else if (err?.name === 'ValidationError') {
    statusCode = 400;
    message = 'Database validation failed.';
    const errors = Object.values(err.errors || {}) as Array<{ path: string; message: string }>;
    errorSources = errors.map((e) => ({ path: e.path, message: e.message }));
  } else if (err?.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier: ${err.value}`;
    errorSources = [{ path: err.path || '', message }];
  } else if (err?.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const value = err.keyValue?.[field] ?? '';
    message = `Duplicate value for ${field}: "${value}" already exists.`;
    errorSources = [{ path: field, message }];
  } else if (err instanceof Error) {
    message = err.message;
    errorSources = [{ path: '', message: err.message }];
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errorSources,
    stack: config.nodeEnv === 'development' ? err?.stack : undefined,
  });
};
