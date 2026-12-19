import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
  error?: string;
}

export function getPool(): Pool {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL is not configured.');
  }
  if (!pool) {
    pool = new Pool({
      connectionString: env.databaseUrl,
      max: env.pgPoolMax,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      statement_timeout: 15_000,
      application_name: 'recoupos-api',
    });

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
  const candidates = [
    path.resolve(__dirname, 'schema.sql'),
    path.resolve(process.cwd(), 'src/db/schema.sql'),
    path.resolve(process.cwd(), 'apps/api/src/db/schema.sql'),
  ];
  const schemaPath = candidates.find((p) => fs.existsSync(p));
  if (!schemaPath) {
    throw new Error(`Could not locate schema.sql in: ${candidates.join(', ')}`);
  }
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  await getPool().query(sql);
}

export async function checkDatabaseHealth(): Promise<DatabaseHealth> {
  if (!env.databaseUrl) {
    return {
      driver: 'json-fallback',
      connected: true,
      latencyMs: 0,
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
