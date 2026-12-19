import { env } from '../config/env.js';
import { JsonFileWorkspaceRepository } from './json.repository.js';
import { PostgresWorkspaceRepository } from './postgres.repository.js';
import type { WorkspaceStorage } from './storage.types.js';

export type {
  AuditLeadRecord,
  AuditLeadStatus,
  CaseOverrideState,
  LeadQueryOptions,
  SafeUser,
  SessionRecord,
  UserRecord,
  UserRole,
  WorkspaceStorage,
} from './storage.types.js';
export { toSafeUser } from './storage.types.js';

/**
 * Storage Driver Selection
 * ------------------------
 * Automatically uses ACID PostgreSQL 16 whenever DATABASE_URL is configured,
 * falling back cleanly to the async atomic JSON store only if DATABASE_URL is unset.
 */
export const workspaceRepository: WorkspaceStorage = env.databaseUrl
  ? new PostgresWorkspaceRepository()
  : new JsonFileWorkspaceRepository(env.dataFile);
