import { ApiError, jsonResponse, withApiRoute } from '@/lib/server/http';
import { resolveRequestPrincipal } from '@/lib/server/identity/runtime';
import { getStudentCoursePath } from '@/lib/server/courses/service';

export const GET = withApiRoute(async (request, { requestId, params }) => {
  const principal = await resolveRequestPrincipal(request);
  const courseId = params.courseId?.trim();
  if (!courseId || courseId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Invalid course ID.');
  }
  return jsonResponse({ requestId, ...(await getStudentCoursePath(principal, courseId)) });
});
