import { validateUpsertModuleInput } from '@/lib/courses/validation';
import { authenticateAgentRequest } from '@/lib/server/agent-api/keys';
import { archiveOwnerModule, upsertOwnerModule } from '@/lib/server/courses/service';
import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';

function courseIdParam(params: Record<string, string>): string {
  const id = params.courseId?.trim();
  if (!id || id.length > 128) throw new ApiError(400, 'validation_failed', 'Invalid course ID.');
  return id;
}

export const POST = withApiRoute(async (request, { requestId, params }) => {
  const principal = await authenticateAgentRequest(request);
  const parsed = validateUpsertModuleInput(await readJsonObject(request));
  if (!parsed.ok) throw new ApiError(400, 'validation_failed', parsed.message);
  const saved = await upsertOwnerModule(principal, courseIdParam(params), parsed.value);
  return jsonResponse({ requestId, module: saved });
});

export const DELETE = withApiRoute(async (request, { requestId, params }) => {
  const principal = await authenticateAgentRequest(request);
  const body = await readJsonObject(request);
  const moduleId = typeof body.moduleId === 'string' ? body.moduleId.trim() : '';
  if (!moduleId || moduleId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Provide a valid module ID.');
  }
  await archiveOwnerModule(principal, courseIdParam(params), moduleId);
  return jsonResponse({ requestId, archived: true });
});
