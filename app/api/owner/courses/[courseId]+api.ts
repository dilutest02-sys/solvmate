import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { getOwnerCourseDetail, updateOwnerCourse } from '@/lib/server/courses/service';
import { validateUpdateCourseInput } from '@/lib/courses/validation';

async function ownerPrincipal(request: Request) {
  const identity = await verifyClerkRequest(request);
  return getIdentityService().resolvePrincipal(identity);
}

function courseIdParam(params: Record<string, string>): string {
  const id = params.courseId?.trim();
  if (!id || id.length > 128) throw new ApiError(400, 'validation_failed', 'Invalid course ID.');
  return id;
}

export const GET = withApiRoute(async (request, { requestId, params }) => {
  const principal = await ownerPrincipal(request);
  return jsonResponse({ requestId, ...(await getOwnerCourseDetail(principal, courseIdParam(params))) });
});

export const PATCH = withApiRoute(async (request, { requestId, params }) => {
  const principal = await ownerPrincipal(request);
  if (principal.kind !== 'teacher' || !principal.isOwner) {
    throw new ApiError(403, 'forbidden', 'This account does not have access.');
  }
  const parsed = validateUpdateCourseInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({
    requestId,
    course: await updateOwnerCourse(principal, courseIdParam(params), parsed.value),
  });
});
