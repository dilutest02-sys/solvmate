import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { assignPilotCourse, listPilotAssignmentOptions } from '@/lib/server/pilot/course-access';

export const GET = withApiRoute(async (request, { requestId }) => {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  return jsonResponse({ requestId, ...await listPilotAssignmentOptions(principal) });
});

export const POST = withApiRoute(async (request, { requestId }) => {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  if (principal.kind !== 'teacher' || !principal.isOwner) {
    throw new ApiError(403, 'forbidden', 'This account does not have access.');
  }
  const { studentId, trackId } = await readJsonObject(request);
  if (
    typeof studentId !== 'string' || !studentId.trim() || studentId.length > 128 ||
    typeof trackId !== 'string' || !trackId.trim() || trackId.length > 128
  ) {
    throw new ApiError(400, 'validation_failed', 'Choose a student and a course.');
  }
  const assignment = await assignPilotCourse(principal, { studentId, trackId });
  return jsonResponse({ requestId, assignment });
});
