import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError, isMongoDuplicateError } from '../utils/errors.js';
import { env } from '../config/env.js';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND'));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const fieldErrors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    res.status(400).json({
      error: fieldErrors[0]?.message ?? 'Invalid request data.',
      code: 'VALIDATION_ERROR',
      details: fieldErrors,
    });
    return;
  }

  if (isMongoDuplicateError(err)) {
    res.status(409).json({
      error: 'A record with this unique value already exists.',
      code: 'DUPLICATE_RESOURCE',
    });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      error: 'Malformed JSON request body.',
      code: 'INVALID_JSON',
    });
    return;
  }

  if (!env.isTest) {
    console.error('Unhandled server error:', err);
  }

  res.status(500).json({
    error: env.isProduction
      ? 'An unexpected server error occurred.'
      : err instanceof Error
        ? err.message
        : 'Internal server error.',
    code: 'INTERNAL_ERROR',
  });
}
