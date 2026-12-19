import type { Server } from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDatabasePool } from './db/postgres.js';
import { workspaceRepository } from './repositories/workspace.repository.js';

const app = createApp();

let server: Server | null = null;
let shuttingDown = false;

async function bootstrap(): Promise<void> {
  await workspaceRepository.init();

  server = app.listen(env.port, () => {
    console.log(`\n===================================================================`);
    console.log(` RecoupOS Control Plane API running on http://localhost:${env.port}`);
    console.log(` Storage Driver : ${workspaceRepository.driver.toUpperCase()}`);
    console.log(` Security       : scrypt + Revocable HS256 Sessions + RBAC + Helmet`);
    console.log(` AI Extractor   : ${env.geminiApiKey ? 'Gemini 4 Hydrogen (ZDR Mode)' : 'Deterministic Local Fallback'}`);
    console.log(` CORS Origins   : ${env.corsOrigins.join(', ')}`);
    console.log(`===================================================================\n`);
  });

  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
}

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n[RecoupOS API] Received ${signal}. Draining connections cleanly...`);

  await new Promise<void>((resolve) => {
    if (!server) {
      resolve();
      return;
    }
    server.close(() => resolve());
    setTimeout(() => resolve(), 10_000).unref();
  });

  await closeDatabasePool();
  console.log('[RecoupOS API] PostgreSQL pool closed. Shutdown complete.');
  process.exit(0);
}

// On Vercel Functions (Fluid Compute), Vercel imports the default exported Express app directly.
if (!env.isVercel && env.nodeEnv !== 'test') {
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });

  bootstrap().catch((err) => {
    console.error('[RecoupOS API] Fatal startup error:', err);
    process.exit(1);
  });
}

export default app;
