export interface PilotCourseSummary {
  id: string;
  title: string;
}

export interface PilotAssignmentInput {
  studentId: string;
  trackId: string;
}

export interface PilotAssignmentSummary extends PilotAssignmentInput {
  assignedAt: string;
}

export interface PilotAssignmentOptions {
  students: { id: string; displayName: string; email: string }[];
  pendingStudents: { id: string; displayName: string; email: string }[];
  courses: PilotCourseSummary[];
}
