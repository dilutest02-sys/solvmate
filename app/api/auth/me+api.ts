import type { MeResponse } from '@/lib/identity/contracts';
import { jsonResponse, withApiRoute } from '@/lib/server/http';
import { resolveRequestPrincipal } from '@/lib/server/identity/runtime';

export const GET = withApiRoute(async (request, { requestId }) => {
  const principal = await resolveRequestPrincipal(request);
  const body: MeResponse = { requestId, principal };
  return jsonResponse(body);
});
