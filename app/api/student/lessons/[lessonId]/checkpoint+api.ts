import { validateSaveLessonCheckpointInput } from '@/lib/courses/checkpoint-validation';
import {
  clearStudentLessonCheckpoint,
  saveStudentLessonCheckpoint,
} from '@/lib/server/courses/checkpoints';
import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { resolveRequestPrincipal } from '@/lib/server/identity/runtime';

const MAX_CHECKPOINT_BODY_BYTES = 32 * 1024;

function lessonIdParam(params: Record<string, string>): string {
  const id = params.lessonId?.trim();
  if (!id || id.length > 128) throw new ApiError(400, 'validation_failed', 'Invalid lesson ID.');
  return id;
}

export const PUT = withApiRoute(async (request, { requestId, params }) => {
  const principal = await resolveRequestPrincipal(request);
  const parsed = validateSaveLessonCheckpointInput(
    await readJsonObject(request, MAX_CHECKPOINT_BODY_BYTES)
  );
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  const checkpoint = await saveStudentLessonCheckpoint(
    principal,
    lessonIdParam(params),
    parsed.value
  );
  return jsonResponse({ requestId, checkpoint });
});

export const DELETE = withApiRoute(async (request, { requestId, params }) => {
  const principal = await resolveRequestPrincipal(request);
  await clearStudentLessonCheckpoint(principal, lessonIdParam(params));
  return jsonResponse({ requestId, ok: true, cleared: true });
});
