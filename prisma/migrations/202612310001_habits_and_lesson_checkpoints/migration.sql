BEGIN;

-- Additive student daily study goal (minutes per IST calendar day).
ALTER TABLE "Student"
  ADD COLUMN "dailyTargetMinutes" INTEGER NOT NULL DEFAULT 15,
  ADD CONSTRAINT "Student_dailyTargetMinutes_check" CHECK ("dailyTargetMinutes" >= 5 AND "dailyTargetMinutes" <= 180);

-- Multi-course IST daily study activity rollup for habits and streaks.
CREATE TABLE "StudentDailyActivity" (
  "tenantId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "localDate" TEXT NOT NULL,
  "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  "activeSeconds" INTEGER NOT NULL DEFAULT 0,
  "lessonsCompletedCount" INTEGER NOT NULL DEFAULT 0,
  "quizSubmissionsCount" INTEGER NOT NULL DEFAULT 0,
  "reviewAnswersCount" INTEGER NOT NULL DEFAULT 0,
  "targetMinutesSnapshot" INTEGER NOT NULL DEFAULT 15,
  "targetMet" BOOLEAN NOT NULL DEFAULT false,
  "targetMetAt" TIMESTAMPTZ(3),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StudentDailyActivity_pkey" PRIMARY KEY ("tenantId", "studentId", "localDate"),
  CONSTRAINT "StudentDailyActivity_localDate_check" CHECK ("localDate" ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  CONSTRAINT "StudentDailyActivity_timezone_check" CHECK (char_length(trim("timezone")) >= 1 AND char_length("timezone") <= 64),
  CONSTRAINT "StudentDailyActivity_activeSeconds_check" CHECK ("activeSeconds" >= 0 AND "activeSeconds" <= 86400),
  CONSTRAINT "StudentDailyActivity_lessonsCompletedCount_check" CHECK ("lessonsCompletedCount" >= 0),
  CONSTRAINT "StudentDailyActivity_quizSubmissionsCount_check" CHECK ("quizSubmissionsCount" >= 0),
  CONSTRAINT "StudentDailyActivity_reviewAnswersCount_check" CHECK ("reviewAnswersCount" >= 0),
  CONSTRAINT "StudentDailyActivity_targetMinutesSnapshot_check" CHECK ("targetMinutesSnapshot" >= 5 AND "targetMinutesSnapshot" <= 180),
  CONSTRAINT "StudentDailyActivity_tenantId_studentId_fkey"
    FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "StudentDailyActivity_tenantId_studentId_targetMet_localDate_idx"
  ON "StudentDailyActivity" ("tenantId", "studentId", "targetMet", "localDate");

-- Mid-lesson JSON resume checkpoints (1 per student + course lesson).
CREATE TABLE "StudentLessonCheckpoint" (
  "tenantId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "stateJson" JSONB NOT NULL,
  "schemaVersion" INTEGER NOT NULL DEFAULT 1,
  "progressPct" INTEGER,
  "resumeLabel" TEXT,
  "savedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StudentLessonCheckpoint_pkey" PRIMARY KEY ("tenantId", "studentId", "lessonId"),
  CONSTRAINT "StudentLessonCheckpoint_stateJson_object_check" CHECK (jsonb_typeof("stateJson") = 'object'),
  CONSTRAINT "StudentLessonCheckpoint_stateJson_size_check" CHECK (octet_length("stateJson"::text) <= 16384),
  CONSTRAINT "StudentLessonCheckpoint_schemaVersion_check" CHECK ("schemaVersion" >= 1 AND "schemaVersion" <= 100),
  CONSTRAINT "StudentLessonCheckpoint_progressPct_check" CHECK ("progressPct" IS NULL OR ("progressPct" >= 0 AND "progressPct" <= 100)),
  CONSTRAINT "StudentLessonCheckpoint_resumeLabel_check" CHECK ("resumeLabel" IS NULL OR char_length("resumeLabel") <= 80),
  CONSTRAINT "StudentLessonCheckpoint_tenantId_studentId_fkey"
    FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentLessonCheckpoint_tenantId_trackId_fkey"
    FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentLessonCheckpoint_tenantId_lessonId_fkey"
    FOREIGN KEY ("tenantId", "lessonId") REFERENCES "CourseLesson" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "StudentLessonCheckpoint_tenantId_studentId_trackId_idx"
  ON "StudentLessonCheckpoint" ("tenantId", "studentId", "trackId");

COMMIT;
