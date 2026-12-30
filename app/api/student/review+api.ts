import {
  clampReviewQueueLimit,
  validateAdjustReviewRatingInput,
  validateReviewQueueCourseFilter,
  validateSubmitReviewAnswerInput,
} from '@/lib/review/validation';
import {
  adjustStudentReviewRating,
  getStudentDailyReviewQueue,
  submitStudentReviewAnswer,
} from '@/lib/server/review/service';
import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { resolveRequestPrincipal } from '@/lib/server/identity/runtime';

export const GET = withApiRoute(async (request, { requestId }) => {
  const principal = await resolveRequestPrincipal(request);
  const url = new URL(request.url);
  const courseFilter = validateReviewQueueCourseFilter(url.searchParams.get('courseId'));
  if (!courseFilter.ok) throw new ApiError(400, 'validation_failed', courseFilter.message);
  const limit = clampReviewQueueLimit(url.searchParams.get('limit'));
  const data = await getStudentDailyReviewQueue(principal, {
    courseId: courseFilter.value,
    limit,
  });
  return jsonResponse({ requestId, ...data });
});

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await resolveRequestPrincipal(request);
  const parsed = validateSubmitReviewAnswerInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({
    requestId,
    ...(await submitStudentReviewAnswer(principal, parsed.value)),
  });
});

export const PATCH = withApiRoute(async (request, { requestId }) => {
  const principal = await resolveRequestPrincipal(request);
  const parsed = validateAdjustReviewRatingInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({
    requestId,
    ...(await adjustStudentReviewRating(principal, parsed.value)),
  });
});
