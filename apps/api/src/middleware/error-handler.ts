import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.js';

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = req.requestId;

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      requestId,
      details: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    res.status(status).json({
      error: err.code === 'LIMIT_FILE_SIZE' ? 'File exceeds the 15 MB upload limit.' : err.message,
      requestId,
    });
    return;
  }

  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      error: err.message,
      requestId,
      details: err.details,
    });
    return;
  }

  // Handle malformed JSON bodies cleanly
  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({
      error: 'Malformed JSON request payload.',
      requestId,
    });
    return;
  }

  const rawMessage = err instanceof Error ? err.message : 'Internal server error';
  if (env.nodeEnv !== 'test') {
    console.error(
      JSON.stringify({
        ts: new Date().toISOString(),
        level: 'error',
        requestId,
        method: req.method,
        path: req.originalUrl,
        error: rawMessage,
      }),
    );
  }

  res.status(500).json({
    error: env.isProduction ? 'Internal server error' : rawMessage,
    requestId,
  });
}
