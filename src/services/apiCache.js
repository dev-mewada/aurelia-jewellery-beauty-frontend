const responseCache = new Map();
const inFlightRequests = new Map();
const MAX_CACHE_ENTRIES = 120;
let testCacheEnabled = false;

export function setApiCacheEnabledInTest(enabled) {
  testCacheEnabled = Boolean(enabled);
  if (!testCacheEnabled) clearApiCache();
}

function isCacheActive() {
  if (import.meta.env.MODE === 'test' && !testCacheEnabled) {
    return false;
  }
  return true;
}

export function buildCacheKey(namespace, params = {}) {
  if (!params || typeof params !== 'object') {
    return `${namespace}:${String(params || '')}`;
  }
  const normalized = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      const val = params[key];
      if (val !== undefined && val !== null && val !== '') {
        acc[key] = val;
      }
      return acc;
    }, {});
  return `${namespace}:${JSON.stringify(normalized)}`;
}

export function cachedRequest(key, ttlMs, fetcher) {
  if (!isCacheActive()) {
    return fetcher();
  }

  const cached = responseCache.get(key);
  if (cached && Date.now() <= cached.expiresAt) {
    return Promise.resolve(cached.data);
  }
  if (cached) {
    responseCache.delete(key);
  }

  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const pending = Promise.resolve()
    .then(() => fetcher())
    .then((data) => {
      if (ttlMs > 0) {
        if (responseCache.size >= MAX_CACHE_ENTRIES && !responseCache.has(key)) {
          const oldestKey = responseCache.keys().next().value;
          if (oldestKey !== undefined) responseCache.delete(oldestKey);
        }
        responseCache.set(key, {
          data,
          expiresAt: Date.now() + ttlMs,
        });
      }
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, pending);
  return pending;
}

export function invalidateCachePrefix(prefix) {
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) {
      responseCache.delete(key);
    }
  }
}

export function clearApiCache() {
  responseCache.clear();
  inFlightRequests.clear();
}
