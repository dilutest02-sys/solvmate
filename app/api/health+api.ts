import type { HealthResponse } from '@/lib/http/contracts';
import { jsonResponse, withApiRoute } from '@/lib/server/http';

// Liveness only: intentionally does not probe Clerk, PostgreSQL or configuration.
export const GET = withApiRoute(async (_request, { requestId }) => {
  const body: HealthResponse = { requestId, status: 'ok', service: 'solvmate-api' };
  return jsonResponse(body);
});
