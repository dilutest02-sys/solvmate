import type { IdentityErrorBody } from './contracts';

/** Client-safe transport error, shared with the lifecycle without Expo imports. */
export class IdentityApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: IdentityErrorBody['error']['code'],
    message: string,
    readonly requestId: string | null
  ) {
    super(message);
    this.name = 'IdentityApiError';
  }
}
