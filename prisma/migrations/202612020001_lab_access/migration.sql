BEGIN;

CREATE TYPE "LabResourceKind" AS ENUM ('email_resource', 'lab_environment');
CREATE TYPE "LabRequestStatus" AS ENUM ('pending', 'approved', 'denied', 'withdrawn');

CREATE TABLE "LabResource" (
  "tenantId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "kind" "LabResourceKind" NOT NULL,
  "label" TEXT NOT NULL,
  "archivedAt" TIMESTAMPTZ(3),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LabResource_pkey" PRIMARY KEY ("tenantId", "id"),
  CONSTRAINT "LabResource_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "LabResource_tenantId_kind_archivedAt_idx" ON "LabResource" ("tenantId", "kind", "archivedAt");

CREATE TABLE "LabAccessRequest" (
  "tenantId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "resourceId" TEXT NOT NULL,
  "status" "LabRequestStatus" NOT NULL DEFAULT 'pending',
  "requestedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "decidedAt" TIMESTAMPTZ(3),
  "decidedByUserId" TEXT,
  "note" TEXT,
  CONSTRAINT "LabAccessRequest_pkey" PRIMARY KEY ("tenantId", "id"),
  CONSTRAINT "LabAccessRequest_tenantId_studentId_fkey" FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "LabAccessRequest_tenantId_resourceId_fkey" FOREIGN KEY ("tenantId", "resourceId") REFERENCES "LabResource" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "LabAccessRequest_tenantId_studentId_resourceId_status_idx" ON "LabAccessRequest" ("tenantId", "studentId", "resourceId", "status");
CREATE INDEX "LabAccessRequest_tenantId_status_requestedAt_idx" ON "LabAccessRequest" ("tenantId", "status", "requestedAt");

-- One open request per student and resource. Prisma cannot express this partial
-- index, so it lives here and the module treats the conflict as idempotency.
CREATE UNIQUE INDEX "LabAccessRequest_open_per_resource_key" ON "LabAccessRequest" ("tenantId", "studentId", "resourceId") WHERE "status" = 'pending';

CREATE TABLE "LabAccessGrant" (
  "tenantId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "resourceId" TEXT NOT NULL,
  "status" "GrantStatus" NOT NULL DEFAULT 'active',
  "grantedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL,
  "revokedAt" TIMESTAMPTZ(3),
  "revokedByUserId" TEXT,
  "operationKey" TEXT NOT NULL,
  CONSTRAINT "LabAccessGrant_pkey" PRIMARY KEY ("tenantId", "studentId", "resourceId"),
  CONSTRAINT "LabAccessGrant_tenantId_studentId_fkey" FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "LabAccessGrant_tenantId_resourceId_fkey" FOREIGN KEY ("tenantId", "resourceId") REFERENCES "LabResource" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "LabAccessGrant_tenantId_status_expiresAt_idx" ON "LabAccessGrant" ("tenantId", "status", "expiresAt");
CREATE UNIQUE INDEX "LabAccessGrant_tenantId_operationKey_key" ON "LabAccessGrant" ("tenantId", "operationKey");

COMMIT;
