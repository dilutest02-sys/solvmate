import { validateSetAssignmentInput } from '@/lib/courses/validation';
import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { setStudentCourseAssignment } from '@/lib/server/courses/service';

export const POST = withApiRoute(async (request, { requestId, params }) => {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  if (principal.kind !== 'teacher' || !principal.isOwner) {
    throw new ApiError(403, 'forbidden', 'This account does not have access.');
  }
  const courseId = params.courseId?.trim();
  if (!courseId || courseId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Invalid course ID.');
  }
  const parsed = validateSetAssignmentInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({
    requestId,
    ...(await setStudentCourseAssignment(principal, courseId, parsed.value)),
  });
});
