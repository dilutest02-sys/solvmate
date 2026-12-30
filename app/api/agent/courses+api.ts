import { validateCreateCourseInput } from '@/lib/courses/validation';
import { authenticateAgentRequest } from '@/lib/server/agent-api/keys';
import { createOwnerCourse, listOwnerCourses } from '@/lib/server/courses/service';
import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';

export const GET = withApiRoute(async (request, { requestId }) => {
  const principal = await authenticateAgentRequest(request);
  return jsonResponse({ requestId, courses: await listOwnerCourses(principal) });
});

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await authenticateAgentRequest(request);
  const parsed = validateCreateCourseInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({ requestId, course: await createOwnerCourse(principal, parsed.value) }, 201);
});
