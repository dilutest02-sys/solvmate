export type LabResourceKindName = 'email_resource' | 'lab_environment';

export type LabRequestStatusName = 'pending' | 'approved' | 'denied' | 'withdrawn';

export interface LabResourceSummary {
  id: string;
  kind: LabResourceKindName;
  label: string;
  expiresAt: string | null;
  /** True when the Owner has stored a delivery bundle for this resource. */
  deliveryReady: boolean;
}

/**
 * The credential payload is encrypted at rest and is only returned inside an
 * authorized open-session response. It never enters the catalogue.
 */
export interface LabEmailDelivery {
  kind: 'email_resource';
  loginUrl: string;
  email: string;
  password: string;
  instructions: string | null;
}

export interface LabBrowserDelivery {
  kind: 'lab_environment';
  launchUrl: string;
  accessCode: string | null;
  instructions: string | null;
}

export type LabDelivery = LabEmailDelivery | LabBrowserDelivery;

export type LabDeliveryInput = LabDelivery;

export type LabSessionStatusName = 'open' | 'closed';

export type LabSessionCloseReason =
  | 'student'
  | 'expired'
  | 'grant_revoked'
  | 'resource_archived'
  | 'delivery_updated';

export interface LabSessionSummary {
  id: string;
  resourceId: string;
  resourceLabel: string;
  status: LabSessionStatusName;
  openedAt: string;
  expiresAt: string;
  closedAt: string | null;
  closeReason: LabSessionCloseReason | null;
}

export interface LabOpenSession {
  session: LabSessionSummary & { status: 'open' };
  delivery: LabDelivery;
}

export interface LabCloseSessionInput {
  sessionId: string;
}

export interface LabRequestSummary {
  id: string;
  studentId: string;
  resourceId: string;
  resourceLabel: string;
  status: LabRequestStatusName;
  requestedAt: string;
  decidedAt: string | null;
  note: string | null;
  /** The first instant a new request is allowed after an approved/denied decision. */
  retryAt: string | null;
}

export type LabDecision = 'approve' | 'deny';

export interface LabDecisionInput {
  requestId: string;
  decision: LabDecision;
  note?: string;
  /** 1, 7 or 31 days; omitted means end of the current day in Asia/Kolkata. */
  expiresInDays?: 1 | 7 | 31;
}

export interface LabGrantSummary {
  studentId: string;
  resourceId: string;
  status: 'active' | 'completed' | 'expired' | 'revoked';
  expiresAt: string;
}

export interface LabRevokeInput {
  studentId: string;
  resourceId: string;
}
export interface LabOwnerGrantSummary {
  studentId: string;
  studentName: string;
  resourceId: string;
  resourceLabel: string;
  status: 'active' | 'completed' | 'expired' | 'revoked';
  expiresAt: string;
}

export interface LabPriorDenialSummary {
  decidedAt: string;
  note: string | null;
}

export interface LabOwnerRequestSummary extends LabRequestSummary {
  studentName: string;
  priorDenial: LabPriorDenialSummary | null;
}

export interface LabOwnerResourceSummary {
  id: string;
  kind: LabResourceKindName;
  label: string;
  archivedAt: string | null;
  createdAt: string;
  deliveryReady: boolean;
  deliveryUpdatedAt: string | null;
}

export interface LabResourceCreateInput {
  kind: LabResourceKindName;
  label: string;
}

export interface LabOwnerOverview {
  pending: LabOwnerRequestSummary[];
  grants: LabOwnerGrantSummary[];
  resources: LabOwnerResourceSummary[];
}

export interface LabStudentOverview {
  resources: LabResourceSummary[];
  requests: LabRequestSummary[];
}