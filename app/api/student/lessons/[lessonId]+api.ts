import { validateSubmitLessonCheckInput } from '@/lib/courses/validation';
import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { getStudentLesson, submitStudentLessonAction } from '@/lib/server/courses/service';

function lessonIdParam(params: Record<string, string>): string {
  const id = params.lessonId?.trim();
  if (!id || id.length > 128) throw new ApiError(400, 'validation_failed', 'Invalid lesson ID.');
  return id;
}

export const GET = withApiRoute(async (request, { requestId, params }) => {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  return jsonResponse({ requestId, lesson: await getStudentLesson(principal, lessonIdParam(params)) });
});

export const POST = withApiRoute(async (request, { requestId, params }) => {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  const parsed = validateSubmitLessonCheckInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({
    requestId,
    ...(await submitStudentLessonAction(principal, lessonIdParam(params), parsed.value)),
  });
});
