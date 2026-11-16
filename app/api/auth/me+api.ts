import type { MeResponse } from '@/lib/identity/contracts';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { jsonResponse, withApiRoute } from '@/lib/server/http';
import { getIdentityService } from '@/lib/server/identity/runtime';

export const GET = withApiRoute(async (request, { requestId }) => {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  const body: MeResponse = { requestId, principal };
  return jsonResponse(body);
});
