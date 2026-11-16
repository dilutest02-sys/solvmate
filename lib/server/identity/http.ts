// Compatibility exports for the existing identity callers. New routes use lib/server/http.
export {
  jsonResponse,
  readJsonObject,
  withApiRoute as withIdentityRoute,
} from '@/lib/server/http';
export type { ApiRouteContext as IdentityRouteContext } from '@/lib/server/http';
