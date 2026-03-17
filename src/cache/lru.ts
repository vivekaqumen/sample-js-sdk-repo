interface CacheEntry<V> {
  value: V;
  expiresAt: number | null;
}

export class LRUCache<V = any> {
  private cache = new Map<string, CacheEntry<V>>();
  private capacity: number;
  private defaultTTL: number | null;

  constructor(capacity: number, defaultTTL: number | null = null) {
    if (capacity <= 0) {
      throw new Error('Cache capacity must be positive');
    }
    this.capacity = capacity;
    this.defaultTTL = defaultTTL;
  }

  get(key: string): V | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt !== null && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return undefined;
    }
    // Move to front (delete and re-insert)
    this.cache.delete(key);
    this.cache.set(key, entry);
    return entry.value;
  }

  set(key: string, value: V, ttlMs?: number): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }
    const ttl = ttlMs ?? this.defaultTTL;
    const entry: CacheEntry<V> = {
      value,
      expiresAt: ttl ? Date.now() + ttl : null,
    };
    if (this.cache.size >= this.capacity) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) this.cache.delete(oldestKey);
    }
    this.cache.set(key, entry);
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  private evictExpired(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache) {
      if (entry.expiresAt !== null && now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  size(): number {
    this.evictExpired();
    return this.cache.size;
  }
}
