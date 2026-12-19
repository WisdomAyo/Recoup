interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  tags: readonly string[];
}

export interface CacheStats {
  entries: number;
  hits: number;
  misses: number;
  invalidations: number;
  hitRatePct: number;
}

/**
 * Bounded LRU + TTL Read-Through Cache with Tag-Based Invalidation
 * ----------------------------------------------------------------
 * Eliminates repeated O(N*M) fuzzy entity matching on hot dashboard/audit reads
 * while guaranteeing immediate consistency on every ledger write.
 */
export class CacheService {
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private hits = 0;
  private misses = 0;
  private invalidations = 0;

  constructor(private readonly maxEntries = 200) {}

  get<T>(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses += 1;
      return undefined;
    }
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.misses += 1;
      return undefined;
    }
    // Refresh recency for LRU behavior
    this.store.delete(key);
    this.store.set(key, entry);
    this.hits += 1;
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlMs = 30_000, tags: readonly string[] = []): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
      tags,
    });
  }

  async getOrSet<T>(
    key: string,
    loader: () => Promise<T>,
    ttlMs = 30_000,
    tags: readonly string[] = [],
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== undefined) {
      return cached;
    }
    const fresh = await loader();
    this.set(key, fresh, ttlMs, tags);
    return fresh;
  }

  invalidateTag(tag: string): void {
    let removed = 0;
    for (const [key, entry] of this.store.entries()) {
      if (entry.tags.includes(tag)) {
        this.store.delete(key);
        removed += 1;
      }
    }
    this.invalidations += removed;
  }

  invalidateAll(): void {
    this.invalidations += this.store.size;
    this.store.clear();
  }

  stats(): CacheStats {
    const total = this.hits + this.misses;
    return {
      entries: this.store.size,
      hits: this.hits,
      misses: this.misses,
      invalidations: this.invalidations,
      hitRatePct: total === 0 ? 0 : Number(((this.hits / total) * 100).toFixed(1)),
    };
  }
}

export const apiCache = new CacheService(250);
