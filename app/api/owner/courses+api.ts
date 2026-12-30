import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { createOwnerCourse, listOwnerCourses } from '@/lib/server/courses/service';
import { validateCreateCourseInput } from '@/lib/courses/validation';

async function ownerPrincipal(request: Request) {
  const identity = await verifyClerkRequest(request);
  return getIdentityService().resolvePrincipal(identity);
}

export const GET = withApiRoute(async (request, { requestId }) => {
  const principal = await ownerPrincipal(request);
  return jsonResponse({ requestId, courses: await listOwnerCourses(principal) });
});

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await ownerPrincipal(request);
  if (principal.kind !== 'teacher' || !principal.isOwner) {
    throw new ApiError(403, 'forbidden', 'This account does not have access.');
  }
  const parsed = validateCreateCourseInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({ requestId, course: await createOwnerCourse(principal, parsed.value) }, 201);
});
