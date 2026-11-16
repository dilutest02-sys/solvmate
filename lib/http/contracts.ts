// Transport contracts shared by clients and server routes. No runtime server imports.
export interface ApiErrorBody<Code extends string = string> {
  requestId: string;
  error: { code: Code; message: string };
}

export interface HealthResponse {
  requestId: string;
  status: 'ok';
  service: 'solvmate-api';
}
