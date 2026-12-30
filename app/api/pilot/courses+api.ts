import { jsonResponse, withApiRoute } from '@/lib/server/http';
import { resolveRequestPrincipal } from '@/lib/server/identity/runtime';
import { listPilotCourses } from '@/lib/server/pilot/course-access';

export const GET = withApiRoute(async (request, { requestId }) => {
  const principal = await resolveRequestPrincipal(request);
  return jsonResponse({ requestId, courses: await listPilotCourses(principal) });
});
