import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';

async function principalFor(request: Request) {
  const identity = await verifyClerkRequest(request);
  return getIdentityService().resolvePrincipal(identity);
}
import { decideLabRequest } from '@/lib/server/lab-studio/access';

const EXPIRY_DAYS = [1, 7, 31];

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await principalFor(request);
  const body = await readJsonObject(request);
  const { requestId: labRequestId, decision, note, expiresInDays } = body;
  if (typeof labRequestId !== 'string' || !labRequestId.trim() || labRequestId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Choose a request to decide.');
  }
  if (decision !== 'approve' && decision !== 'deny') {
    throw new ApiError(400, 'validation_failed', 'Choose approve or deny.');
  }
  if (note !== undefined && (typeof note !== 'string' || note.length > 500)) {
    throw new ApiError(400, 'validation_failed', 'Keep the reason under 500 characters.');
  }
  if (
    expiresInDays !== undefined &&
    !(typeof expiresInDays === 'number' && EXPIRY_DAYS.includes(expiresInDays))
  ) {
    throw new ApiError(400, 'validation_failed', 'Choose 1, 7 or 31 days.');
  }
  const result = await decideLabRequest(principal, {
    requestId: labRequestId,
    decision,
    ...(typeof note === 'string' && note.trim() ? { note: note.trim() } : {}),
    ...(typeof expiresInDays === 'number' ? { expiresInDays: expiresInDays as 1 | 7 | 31 } : {}),
  });
  return jsonResponse({ requestId, decision: result });
});
