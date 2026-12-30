import {
  validateHabitDaysParam,
  validateRecordStudyTimeInput,
  validateUpdateDailyTargetInput,
} from '@/lib/habits/validation';
import {
  getStudentHabitSummary,
  recordStudentStudyTime,
  updateStudentDailyTarget,
} from '@/lib/server/habits/service';
import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { resolveRequestPrincipal } from '@/lib/server/identity/runtime';

export const GET = withApiRoute(async (request, { requestId }) => {
  const principal = await resolveRequestPrincipal(request);
  const url = new URL(request.url);
  const days = validateHabitDaysParam(url.searchParams.get('days'));
  if (!days.ok) throw new ApiError(400, 'validation_failed', days.message);
  return jsonResponse({
    requestId,
    ...(await getStudentHabitSummary(principal, { days: days.value })),
  });
});

export const PATCH = withApiRoute(async (request, { requestId }) => {
  const principal = await resolveRequestPrincipal(request);
  const parsed = validateUpdateDailyTargetInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({
    requestId,
    ...(await updateStudentDailyTarget(principal, parsed.value)),
  });
});

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await resolveRequestPrincipal(request);
  const parsed = validateRecordStudyTimeInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  return jsonResponse({
    requestId,
    ...(await recordStudentStudyTime(principal, parsed.value)),
  });
});
