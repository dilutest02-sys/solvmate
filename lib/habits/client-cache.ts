import { registerCourseCacheInvalidator } from '@/lib/courses/client-cache';
import { registerReviewCacheInvalidator } from '@/lib/review/client-cache';
import type { StudentHabitSummary } from './contracts';

const DEFAULT_TTL_MS = 60_000;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cacheByUser = new Map<string, CacheEntry<StudentHabitSummary>>();

export function getCachedHabits(
  userId: string | undefined,
  now = Date.now()
): { data: StudentHabitSummary; isFresh: boolean } | null {
  if (!userId) return null;
  const entry = cacheByUser.get(userId);
  if (!entry) return null;
  return {
    data: entry.data,
    isFresh: entry.expiresAt > now,
  };
}

export function setCachedHabits(
  userId: string | undefined,
  data: StudentHabitSummary,
  ttlMs = DEFAULT_TTL_MS,
  now = Date.now()
): void {
  if (!userId) return;
  cacheByUser.set(userId, {
    data,
    expiresAt: now + ttlMs,
  });
}

export function invalidateHabitsCache(userId?: string): void {
  if (userId) {
    cacheByUser.delete(userId);
    return;
  }
  cacheByUser.clear();
}

// Automatically clear Habits cache whenever course progress or Daily Review caches invalidate.
registerCourseCacheInvalidator(invalidateHabitsCache);
registerReviewCacheInvalidator(invalidateHabitsCache);
