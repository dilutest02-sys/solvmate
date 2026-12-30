import { MAX_OWNER_LESSON_BODY_BYTES } from '@/lib/courses/contracts';
import { validateUpsertLessonInput } from '@/lib/courses/validation';
import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { archiveOwnerLesson, upsertOwnerLesson } from '@/lib/server/courses/service';

async function ownerPrincipal(request: Request) {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  if (principal.kind !== 'teacher' || !principal.isOwner) {
    throw new ApiError(403, 'forbidden', 'This account does not have access.');
  }
  return principal;
}

function courseIdParam(params: Record<string, string>): string {
  const id = params.courseId?.trim();
  if (!id || id.length > 128) throw new ApiError(400, 'validation_failed', 'Invalid course ID.');
  return id;
}

export const POST = withApiRoute(async (request, { requestId, params }) => {
  const principal = await ownerPrincipal(request);
  const parsed = validateUpsertLessonInput(
    await readJsonObject(request, MAX_OWNER_LESSON_BODY_BYTES)
  );
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  const lesson = await upsertOwnerLesson(principal, courseIdParam(params), parsed.value);
  return jsonResponse({ requestId, lesson });
});

export const DELETE = withApiRoute(async (request, { requestId, params }) => {
  const principal = await ownerPrincipal(request);
  const body = await readJsonObject(request);
  const lessonId = typeof body.lessonId === 'string' ? body.lessonId.trim() : '';
  if (!lessonId || lessonId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Provide a valid lesson ID.');
  }
  await archiveOwnerLesson(principal, courseIdParam(params), lessonId);
  return jsonResponse({ requestId, archived: true });
});
