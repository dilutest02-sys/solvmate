export type LabResourceKindName = 'email_resource' | 'lab_environment';

export type LabRequestStatusName = 'pending' | 'approved' | 'denied' | 'withdrawn';

export interface LabResourceSummary {
  id: string;
  kind: LabResourceKindName;
  label: string;
  expiresAt: string | null;
}

export interface LabRequestSummary {
  id: string;
  studentId: string;
  resourceId: string;
  status: LabRequestStatusName;
  requestedAt: string;
  decidedAt: string | null;
  note: string | null;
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

export interface LabOwnerRequestSummary extends LabRequestSummary {
  studentName: string;
  resourceLabel: string;
}

export interface LabOwnerOverview {
  pending: LabOwnerRequestSummary[];
  grants: LabOwnerGrantSummary[];
}

export interface LabStudentOverview {
  resources: LabResourceSummary[];
  requests: LabRequestSummary[];
}