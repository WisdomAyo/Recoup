import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { ApiError, errorHandler } from './middleware/error-handler.js';
import {
  generalApiRateLimiter,
  requestObservability,
} from './middleware/security.middleware.js';
import { createApiRouter } from './routes/index.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.trustProxy) {
    app.set('trust proxy', 1);
  }

  // Security headers (Helmet)
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false, // API serves JSON/PDFs; Next.js sets page CSP
    }),
  );

  // Strict origin allowlist with credentials support for HttpOnly session cookies
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new ApiError(403, `Origin "${origin}" is not allowed by CORS policy.`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
      exposedHeaders: ['X-Request-Id', 'X-Response-Time', 'Server-Timing'],
    }),
  );

  // Fast gzip/deflate compression for JSON & text responses
  app.use(
    compression({
      threshold: 1024,
      filter(req, res) {
        if (req.headers['x-no-compression']) return false;
        return compression.filter(req, res);
      },
    }),
  );

  app.use(cookieParser());

  // Capture raw request buffer for cryptographic HMAC webhook signature checks
  app.use(
    express.json({
      limit: '5mb',
      verify(req, _res, buf) {
        (req as express.Request).rawBody = buf;
      },
    }),
  );

  app.use(requestObservability);
  app.use('/api/v1', generalApiRateLimiter, createApiRouter());

  app.use((req, res) => {
    res.status(404).json({
      error: 'Route not found',
      requestId: req.requestId,
    });
  });

  app.use(errorHandler);

  return app;
}
