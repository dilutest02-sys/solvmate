import { requestAuthenticatedJson } from '@/lib/http/client';
import type {
  CreateOwnerCourseInput,
  OwnerCourseDetail,
  OwnerCourseSummary,
  OwnerLessonDetail,
  OwnerModuleDetail,
  SaveLessonCheckpointInput,
  SetCourseAssignmentInput,
  StudentCourseCard,
  StudentCoursePath,
  StudentLessonCheckpointDto,
  StudentLessonPayload,
  SubmitLessonCheckInput,
  SubmitLessonCheckResult,
  UpdateOwnerCourseInput,
  UpsertOwnerLessonInput,
  UpsertOwnerModuleInput,
} from './contracts';

// Owner endpoints
export function fetchOwnerCourses(token: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<{ courses: OwnerCourseSummary[] }>(
    '/api/owner/courses',
    token,
    { method: 'GET', signal }
  );
}

export function createOwnerCourse(
  token: string,
  input: CreateOwnerCourseInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ course: OwnerCourseSummary }>(
    '/api/owner/courses',
    token,
    { method: 'POST', body: input, signal }
  );
}

export function fetchOwnerCourseDetail(
  token: string,
  courseId: string,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<OwnerCourseDetail>(
    `/api/owner/courses/${encodeURIComponent(courseId)}`,
    token,
    { method: 'GET', signal }
  );
}

export function updateOwnerCourse(
  token: string,
  courseId: string,
  input: UpdateOwnerCourseInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ course: OwnerCourseSummary }>(
    `/api/owner/courses/${encodeURIComponent(courseId)}`,
    token,
    { method: 'PATCH', body: input, signal }
  );
}

export function upsertOwnerModule(
  token: string,
  courseId: string,
  input: UpsertOwnerModuleInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ module: Omit<OwnerModuleDetail, 'lessons'> }>(
    `/api/owner/courses/${encodeURIComponent(courseId)}/modules`,
    token,
    { method: 'POST', body: input, signal }
  );
}

export function archiveOwnerModule(
  token: string,
  courseId: string,
  moduleId: string,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ archived: true }>(
    `/api/owner/courses/${encodeURIComponent(courseId)}/modules`,
    token,
    { method: 'DELETE', body: { moduleId }, signal }
  );
}

export function upsertOwnerLesson(
  token: string,
  courseId: string,
  input: UpsertOwnerLessonInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ lesson: OwnerLessonDetail }>(
    `/api/owner/courses/${encodeURIComponent(courseId)}/lessons`,
    token,
    { method: 'POST', body: input, signal }
  );
}

export function archiveOwnerLesson(
  token: string,
  courseId: string,
  lessonId: string,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ archived: true }>(
    `/api/owner/courses/${encodeURIComponent(courseId)}/lessons`,
    token,
    { method: 'DELETE', body: { lessonId }, signal }
  );
}

export function setStudentCourseAssignment(
  token: string,
  courseId: string,
  input: SetCourseAssignmentInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ studentId: string; courseId: string; assigned: boolean }>(
    `/api/owner/courses/${encodeURIComponent(courseId)}/assignments`,
    token,
    { method: 'POST', body: input, signal }
  );
}

// Student endpoints
export function fetchStudentCourses(token: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<{ courses: StudentCourseCard[] }>(
    '/api/student/courses',
    token,
    { method: 'GET', signal }
  );
}

export function fetchStudentCoursePath(
  token: string,
  courseId: string,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<StudentCoursePath>(
    `/api/student/courses/${encodeURIComponent(courseId)}`,
    token,
    { method: 'GET', signal }
  );
}

export function fetchStudentLesson(
  token: string,
  lessonId: string,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ lesson: StudentLessonPayload }>(
    `/api/student/lessons/${encodeURIComponent(lessonId)}`,
    token,
    { method: 'GET', signal }
  );
}

export function submitStudentLessonCheck(
  token: string,
  lessonId: string,
  input: SubmitLessonCheckInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<SubmitLessonCheckResult>(
    `/api/student/lessons/${encodeURIComponent(lessonId)}`,
    token,
    { method: 'POST', body: input, signal }
  );
}

export function saveStudentLessonCheckpointRequest(
  token: string,
  lessonId: string,
  input: SaveLessonCheckpointInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ checkpoint: StudentLessonCheckpointDto }>(
    `/api/student/lessons/${encodeURIComponent(lessonId)}/checkpoint`,
    token,
    { method: 'PUT', body: input, signal }
  );
}

export function clearStudentLessonCheckpointRequest(
  token: string,
  lessonId: string,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ ok: true; cleared: true }>(
    `/api/student/lessons/${encodeURIComponent(lessonId)}/checkpoint`,
    token,
    { method: 'DELETE', signal }
  );
}
