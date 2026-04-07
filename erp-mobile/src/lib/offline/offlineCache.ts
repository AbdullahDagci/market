import { get, set } from 'idb-keyval';
import apiClient from '../api/client';

const CACHE_PREFIX = 'cache_';
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

export async function getCached<T>(key: string): Promise<T | null> {
  const entry = await get<CacheEntry<T>>(`${CACHE_PREFIX}${key}`);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) return null;
  return entry.data;
}

export async function setCache<T>(key: string, data: T): Promise<void> {
  await set(`${CACHE_PREFIX}${key}`, { data, timestamp: Date.now() });
}

export async function fetchWithCache<T>(
  key: string,
  url: string,
  forceRefresh = false
): Promise<T | null> {
  if (!forceRefresh) {
    const cached = await getCached<T>(key);
    if (cached) return cached;
  }

  if (!navigator.onLine) {
    const cached = await getCached<T>(key);
    return cached;
  }

  try {
    const response = await apiClient.get(url);
    const data = (response as { data: T }).data;
    await setCache(key, data);
    return data;
  } catch {
    const cached = await getCached<T>(key);
    return cached;
  }
}
