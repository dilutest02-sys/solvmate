BEGIN;

CREATE TYPE "LabSessionStatus" AS ENUM ('open', 'closed');

CREATE TABLE "LabResourceDelivery" (
  "tenantId" TEXT NOT NULL,
  "resourceId" TEXT NOT NULL,
  "ciphertext" TEXT NOT NULL,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedByUserId" TEXT,
  CONSTRAINT "LabResourceDelivery_pkey" PRIMARY KEY ("tenantId", "resourceId"),
  CONSTRAINT "LabResourceDelivery_tenantId_resourceId_fkey" FOREIGN KEY ("tenantId", "resourceId") REFERENCES "LabResource" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "LabSession" (
  "tenantId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "resourceId" TEXT NOT NULL,
  "status" "LabSessionStatus" NOT NULL DEFAULT 'open',
  "openedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL,
  "closedAt" TIMESTAMPTZ(3),
  "closeReason" TEXT,
  CONSTRAINT "LabSession_pkey" PRIMARY KEY ("tenantId", "id"),
  CONSTRAINT "LabSession_tenantId_studentId_fkey" FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "LabSession_tenantId_resourceId_fkey" FOREIGN KEY ("tenantId", "resourceId") REFERENCES "LabResource" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "LabSession_tenantId_studentId_status_idx" ON "LabSession" ("tenantId", "studentId", "status");
CREATE INDEX "LabSession_tenantId_resourceId_status_idx" ON "LabSession" ("tenantId", "resourceId", "status");
CREATE INDEX "LabSession_tenantId_status_expiresAt_idx" ON "LabSession" ("tenantId", "status", "expiresAt");

COMMIT;
