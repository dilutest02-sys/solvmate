import { jsonResponse, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { listStudentAssignedCourses } from '@/lib/server/courses/service';

export const GET = withApiRoute(async (request, { requestId }) => {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  return jsonResponse({ requestId, courses: await listStudentAssignedCourses(principal) });
});
