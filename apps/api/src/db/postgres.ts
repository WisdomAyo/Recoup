import { attachDatabasePool } from '@vercel/functions';
import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';
import { env } from '../config/env.js';
import { SCHEMA_SQL } from './schema-sql.js';

let pool: Pool | null = null;

export interface DatabaseHealth {
  driver: 'postgresql' | 'json-fallback';
  connected: boolean;
  latencyMs: number;
  pool?: {
    total: number;
    idle: number;
    waiting: number;
    max: number;
  };
  warning?: string;
  error?: string;
}

function shouldUseSsl(connectionString: string): boolean {
  if (/sslmode=disable/i.test(connectionString)) return false;
  if (/[@/](localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/i.test(connectionString)) return false;
  return true;
}

export function getPool(): Pool {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL is not configured.');
  }
  if (!pool) {
    const useSsl = shouldUseSsl(env.databaseUrl);
    pool = new Pool({
      connectionString: env.databaseUrl,
      max: env.pgPoolMax,
      idleTimeoutMillis: env.isVercel ? 10_000 : 30_000,
      connectionTimeoutMillis: 8_000,
      statement_timeout: 15_000,
      application_name: 'recoupos-api',
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    });

    if (env.isVercel) {
      attachDatabasePool(pool);
    }

    pool.on('error', (err) => {
      console.error('[PostgreSQL Pool Error]', err.message);
    });
  }
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params?: unknown[],
): Promise<QueryResult<T>> {
  return getPool().query<T>(sql, params);
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function runSchemaMigrations(): Promise<void> {
  await getPool().query(SCHEMA_SQL);
}

export async function checkDatabaseHealth(): Promise<DatabaseHealth> {
  if (!env.databaseUrl) {
    return {
      driver: 'json-fallback',
      connected: true,
      latencyMs: 0,
      ...(env.localDbIgnoredOnVercel
        ? {
            warning:
              'Localhost DATABASE_URL ignored on Vercel; attach a cloud Postgres store (e.g. Neon) in Vercel Storage for permanent ACID persistence.',
          }
        : {}),
    };
  }
  const startedAt = performance.now();
  try {
    const p = getPool();
    await p.query('SELECT 1');
    return {
      driver: 'postgresql',
      connected: true,
      latencyMs: Number((performance.now() - startedAt).toFixed(2)),
      pool: {
        total: p.totalCount,
        idle: p.idleCount,
        waiting: p.waitingCount,
        max: env.pgPoolMax,
      },
    };
  } catch (err) {
    return {
      driver: 'postgresql',
      connected: false,
      latencyMs: Number((performance.now() - startedAt).toFixed(2)),
      error: err instanceof Error ? err.message : 'Database connection error',
    };
  }
}

export async function closeDatabasePool(): Promise<void> {
  if (pool) {
    const closing = pool;
    pool = null;
    await closing.end();
  }
}
