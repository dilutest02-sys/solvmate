BEGIN;

CREATE TABLE "PilotCourseAssignment" (
  "tenantId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PilotCourseAssignment_pkey" PRIMARY KEY ("tenantId", "studentId", "trackId"),
  CONSTRAINT "PilotCourseAssignment_tenantId_studentId_fkey"
    FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "PilotCourseAssignment_tenantId_trackId_fkey"
    FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "PilotCourseAssignment_tenantId_trackId_idx" ON "PilotCourseAssignment" ("tenantId", "trackId");

COMMIT;
