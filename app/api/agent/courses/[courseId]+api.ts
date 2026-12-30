import { validateUpdateCourseInput } from '@/lib/courses/validation';
import { authenticateAgentRequest } from '@/lib/server/agent-api/keys';
import { getOwnerCourseDetail, updateOwnerCourse } from '@/lib/server/courses/service';
import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';

function courseIdParam(params: Record<string, string>): string {
  const id = params.courseId?.trim();
  if (!id || id.length > 128) throw new ApiError(400, 'validation_failed', 'Invalid course ID.');
  return id;
}

export const GET = withApiRoute(async (request, { requestId, params }) => {
  const principal = await authenticateAgentRequest(request);
  return jsonResponse({ requestId, ...(await getOwnerCourseDetail(principal, courseIdParam(params))) });
});

export const PATCH = withApiRoute(async (request, { requestId, params }) => {
  const principal = await authenticateAgentRequest(request);
  const parsed = validateUpdateCourseInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({
    requestId,
    course: await updateOwnerCourse(principal, courseIdParam(params), parsed.value),
  });
});
