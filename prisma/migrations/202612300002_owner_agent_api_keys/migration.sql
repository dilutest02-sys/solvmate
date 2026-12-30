BEGIN;

CREATE TABLE "OwnerApiKey" (
  "tenantId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "createdByUserId" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "keyPrefix" TEXT NOT NULL,
  "keyHash" TEXT NOT NULL,
  "lastUsedAt" TIMESTAMPTZ(3),
  "revokedAt" TIMESTAMPTZ(3),
  "revokedByUserId" TEXT,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "OwnerApiKey_pkey" PRIMARY KEY ("tenantId", "id"),
  CONSTRAINT "OwnerApiKey_label_check" CHECK (char_length(trim("label")) >= 1 AND char_length("label") <= 80),
  CONSTRAINT "OwnerApiKey_keyHash_check" CHECK (char_length("keyHash") = 64),
  CONSTRAINT "OwnerApiKey_tenantId_fkey"
    FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "OwnerApiKey_keyHash_key" ON "OwnerApiKey" ("keyHash");
CREATE INDEX "OwnerApiKey_tenantId_revokedAt_idx" ON "OwnerApiKey" ("tenantId", "revokedAt");

COMMIT;
