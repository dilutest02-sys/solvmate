import { registerCourseCacheInvalidator } from '@/lib/courses/client-cache';
import type { StudentDailyReviewResponse } from './contracts';

const DEFAULT_TTL_MS = 60_000;
const ALL_COURSES_KEY = '__all__';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cacheByUser = new Map<string, Map<string, CacheEntry<StudentDailyReviewResponse>>>();
const invalidationListeners = new Set<(userId?: string) => void>();

export function registerReviewCacheInvalidator(
  listener: (userId?: string) => void
): () => void {
  invalidationListeners.add(listener);
  return () => {
    invalidationListeners.delete(listener);
  };
}

function notifyInvalidationListeners(userId?: string): void {
  for (const listener of invalidationListeners) {
    listener(userId);
  }
}

function filterKey(courseId?: string | null): string {
  const trimmed = courseId?.trim();
  return trimmed ? trimmed : ALL_COURSES_KEY;
}

function getOrCreateBucket(
  userId: string
): Map<string, CacheEntry<StudentDailyReviewResponse>> {
  let bucket = cacheByUser.get(userId);
  if (!bucket) {
    bucket = new Map();
    cacheByUser.set(userId, bucket);
  }
  return bucket;
}

export function getCachedDailyReview(
  userId: string | undefined,
  courseFilter?: string | null,
  now = Date.now()
): { data: StudentDailyReviewResponse; isFresh: boolean } | null {
  if (!userId) return null;
  const entry = cacheByUser.get(userId)?.get(filterKey(courseFilter));
  if (!entry) return null;
  return {
    data: entry.data,
    isFresh: entry.expiresAt > now,
  };
}

export function setCachedDailyReview(
  userId: string | undefined,
  data: StudentDailyReviewResponse,
  courseFilter?: string | null,
  ttlMs = DEFAULT_TTL_MS,
  now = Date.now()
): void {
  if (!userId) return;
  getOrCreateBucket(userId).set(filterKey(courseFilter), {
    data,
    expiresAt: now + ttlMs,
  });
}

export function invalidateReviewCache(userId?: string): void {
  if (userId) {
    cacheByUser.delete(userId);
  } else {
    cacheByUser.clear();
  }
  notifyInvalidationListeners(userId);
}

// Automatically clear Daily Review cache whenever course/progress caches invalidate (zero circular imports).
registerCourseCacheInvalidator(invalidateReviewCache);
