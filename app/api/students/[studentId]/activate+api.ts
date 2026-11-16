import type { ActivateStudentResponse } from '@/lib/identity/contracts';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { IdentityError } from '@/lib/server/identity/errors';
import { jsonResponse, withApiRoute } from '@/lib/server/http';
import { getIdentityService } from '@/lib/server/identity/runtime';

export const POST = withApiRoute(async (request, { requestId, params }) => {
  const studentId = params.studentId?.trim();
  if (!studentId) {
    throw new IdentityError(400, 'validation_failed', 'A student ID is required.');
  }

  const identity = await verifyClerkRequest(request);
  const student = await getIdentityService().activateStudent(identity, studentId);
  const body: ActivateStudentResponse = { requestId, student };
  return jsonResponse(body);
});
