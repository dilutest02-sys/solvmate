import type {
  StudentCourseCard,
  StudentCoursePath,
  StudentLessonCheckpointDto,
  StudentLessonPayload,
} from './contracts';

const DEFAULT_TTL_MS = 60_000;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

interface UserCourseCache {
  courses: CacheEntry<StudentCourseCard[]> | null;
  coursePaths: Map<string, CacheEntry<StudentCoursePath>>;
  lessons: Map<string, CacheEntry<StudentLessonPayload>>;
}

const cacheByUser = new Map<string, UserCourseCache>();
const invalidationListeners = new Set<(userId?: string) => void>();

export function registerCourseCacheInvalidator(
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

function getOrCreateBucket(userId: string): UserCourseCache {
  let bucket = cacheByUser.get(userId);
  if (!bucket) {
    bucket = {
      courses: null,
      coursePaths: new Map(),
      lessons: new Map(),
    };
    cacheByUser.set(userId, bucket);
  }
  return bucket;
}

function readEntry<T>(
  entry: CacheEntry<T> | null | undefined,
  now: number
): { data: T; isFresh: boolean } | null {
  if (!entry) return null;
  return {
    data: entry.data,
    isFresh: entry.expiresAt > now,
  };
}

export function getCachedStudentCourses(
  userId: string | undefined,
  now = Date.now()
): { data: StudentCourseCard[]; isFresh: boolean } | null {
  if (!userId) return null;
  return readEntry(cacheByUser.get(userId)?.courses, now);
}

export function setCachedStudentCourses(
  userId: string | undefined,
  courses: StudentCourseCard[],
  ttlMs = DEFAULT_TTL_MS,
  now = Date.now()
): void {
  if (!userId) return;
  getOrCreateBucket(userId).courses = { data: courses, expiresAt: now + ttlMs };
}

export function getCachedCoursePath(
  userId: string | undefined,
  courseId: string,
  now = Date.now()
): { data: StudentCoursePath; isFresh: boolean } | null {
  if (!userId) return null;
  return readEntry(cacheByUser.get(userId)?.coursePaths.get(courseId), now);
}

export function setCachedCoursePath(
  userId: string | undefined,
  courseId: string,
  path: StudentCoursePath,
  ttlMs = DEFAULT_TTL_MS,
  now = Date.now()
): void {
  if (!userId) return;
  getOrCreateBucket(userId).coursePaths.set(courseId, { data: path, expiresAt: now + ttlMs });
}

export function getCachedStudentLesson(
  userId: string | undefined,
  lessonId: string,
  now = Date.now()
): { data: StudentLessonPayload; isFresh: boolean } | null {
  if (!userId) return null;
  return readEntry(cacheByUser.get(userId)?.lessons.get(lessonId), now);
}

export function setCachedStudentLesson(
  userId: string | undefined,
  lessonId: string,
  lesson: StudentLessonPayload,
  ttlMs = DEFAULT_TTL_MS,
  now = Date.now()
): void {
  if (!userId) return;
  getOrCreateBucket(userId).lessons.set(lessonId, { data: lesson, expiresAt: now + ttlMs });
}

export function invalidateCourseCache(userId?: string): void {
  if (userId) {
    cacheByUser.delete(userId);
  } else {
    cacheByUser.clear();
  }
  notifyInvalidationListeners(userId);
}

export function invalidateCourseProgressCache(
  userId: string | undefined,
  courseId: string,
  lessonId?: string
): void {
  if (!userId) return;
  const bucket = cacheByUser.get(userId);
  if (bucket) {
    bucket.courses = null;
    bucket.coursePaths.delete(courseId);
    if (lessonId) {
      bucket.lessons.delete(lessonId);
    }
  }
  notifyInvalidationListeners(userId);
}

export function patchCachedStudentLessonCheckpoint(
  userId: string | undefined,
  lessonId: string,
  checkpoint: StudentLessonCheckpointDto | null
): void {
  if (!userId) return;
  const bucket = cacheByUser.get(userId);
  const existing = bucket?.lessons.get(lessonId);
  if (!existing) return;
  existing.data = {
    ...existing.data,
    checkpoint,
  };
}
