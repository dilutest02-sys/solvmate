import { jsonResponse, withApiRoute } from '@/lib/server/http';
import { resolveRequestPrincipal } from '@/lib/server/identity/runtime';
import { listStudentAssignedCourses } from '@/lib/server/courses/service';

export const GET = withApiRoute(async (request, { requestId }) => {
  const principal = await resolveRequestPrincipal(request);
  return jsonResponse({ requestId, courses: await listStudentAssignedCourses(principal) });
});
