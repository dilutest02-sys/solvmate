BEGIN;

-- Additive concept tags on multi-course lessons and questions.
ALTER TABLE "CourseLesson"
  ADD COLUMN "conceptTags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "CourseLessonQuestion"
  ADD COLUMN "conceptTags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

-- Per-course normalized concept tags for multi-course LMS mastery tracking.
CREATE TABLE "ConceptTag" (
  "tenantId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ConceptTag_pkey" PRIMARY KEY ("tenantId", "id"),
  CONSTRAINT "ConceptTag_slug_check" CHECK (
    char_length(trim("slug")) >= 1
    AND char_length("slug") <= 64
    AND "slug" ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
  ),
  CONSTRAINT "ConceptTag_label_check" CHECK (char_length(trim("label")) >= 1 AND char_length("label") <= 80),
  CONSTRAINT "ConceptTag_tenantId_trackId_fkey"
    FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "ConceptTag_tenantId_trackId_slug_key" ON "ConceptTag" ("tenantId", "trackId", "slug");
CREATE INDEX "ConceptTag_tenantId_trackId_idx" ON "ConceptTag" ("tenantId", "trackId");

-- Multi-course FSRS review cards (1 per student + course lesson question).
CREATE TABLE "StudentReviewCard" (
  "tenantId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "questionId" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "state" "FsrsState" NOT NULL DEFAULT 'new_card',
  "stabilityDays" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "difficulty" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "elapsedDays" INTEGER NOT NULL DEFAULT 0,
  "scheduledDays" INTEGER NOT NULL DEFAULT 0,
  "reps" INTEGER NOT NULL DEFAULT 0,
  "lapses" INTEGER NOT NULL DEFAULT 0,
  "consecutiveUnassistedCorrect" INTEGER NOT NULL DEFAULT 0,
  "inWeakReviewQueue" BOOLEAN NOT NULL DEFAULT false,
  "lastReviewAt" TIMESTAMPTZ(3),
  "dueAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "schedulerVersion" TEXT NOT NULL DEFAULT 'fsrs-v1',
  "version" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StudentReviewCard_pkey" PRIMARY KEY ("tenantId", "studentId", "questionId"),
  CONSTRAINT "StudentReviewCard_stabilityDays_check" CHECK ("stabilityDays" >= 0),
  CONSTRAINT "StudentReviewCard_difficulty_check" CHECK ("difficulty" >= 0 AND "difficulty" <= 10),
  CONSTRAINT "StudentReviewCard_elapsedDays_check" CHECK ("elapsedDays" >= 0),
  CONSTRAINT "StudentReviewCard_scheduledDays_check" CHECK ("scheduledDays" >= 0),
  CONSTRAINT "StudentReviewCard_reps_check" CHECK ("reps" >= 0),
  CONSTRAINT "StudentReviewCard_lapses_check" CHECK ("lapses" >= 0),
  CONSTRAINT "StudentReviewCard_consecutiveUnassistedCorrect_check" CHECK ("consecutiveUnassistedCorrect" >= 0),
  CONSTRAINT "StudentReviewCard_version_check" CHECK ("version" >= 0),
  CONSTRAINT "StudentReviewCard_tenantId_studentId_fkey"
    FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentReviewCard_tenantId_trackId_fkey"
    FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentReviewCard_tenantId_lessonId_fkey"
    FOREIGN KEY ("tenantId", "lessonId") REFERENCES "CourseLesson" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentReviewCard_tenantId_questionId_fkey"
    FOREIGN KEY ("tenantId", "questionId") REFERENCES "CourseLessonQuestion" ("tenantId", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "StudentReviewCard_tenantId_studentId_dueAt_idx" ON "StudentReviewCard" ("tenantId", "studentId", "dueAt");
CREATE INDEX "StudentReviewCard_tenantId_studentId_trackId_dueAt_idx" ON "StudentReviewCard" ("tenantId", "studentId", "trackId", "dueAt");
CREATE INDEX "StudentReviewCard_tenantId_lessonId_idx" ON "StudentReviewCard" ("tenantId", "lessonId");

-- Multi-course review attempt audit log storing pre-review snapshot for deterministic rating adjustment.
CREATE TABLE "StudentReviewAttempt" (
  "tenantId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "questionId" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "source" TEXT NOT NULL DEFAULT 'daily_review',
  "selectedOptionId" TEXT NOT NULL,
  "isCorrect" BOOLEAN NOT NULL,
  "usedHint" BOOLEAN NOT NULL DEFAULT false,
  "rating" INTEGER NOT NULL,
  "responseTimeMs" INTEGER,
  "cardStateBeforeJson" JSONB NOT NULL,
  "stabilityBefore" DOUBLE PRECISION NOT NULL,
  "stabilityAfter" DOUBLE PRECISION NOT NULL,
  "difficultyAfter" DOUBLE PRECISION NOT NULL,
  "scheduledDays" INTEGER NOT NULL,
  "dueAtAfter" TIMESTAMPTZ(3) NOT NULL,
  "schedulerVersion" TEXT NOT NULL DEFAULT 'fsrs-v1',
  "reviewedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ratingAdjustedAt" TIMESTAMPTZ(3),
  CONSTRAINT "StudentReviewAttempt_pkey" PRIMARY KEY ("tenantId", "id"),
  CONSTRAINT "StudentReviewAttempt_source_check" CHECK ("source" IN ('lesson_quiz', 'daily_review')),
  CONSTRAINT "StudentReviewAttempt_rating_check" CHECK ("rating" >= 1 AND "rating" <= 4),
  CONSTRAINT "StudentReviewAttempt_responseTimeMs_check" CHECK ("responseTimeMs" IS NULL OR "responseTimeMs" >= 0),
  CONSTRAINT "StudentReviewAttempt_tenantId_studentId_questionId_fkey"
    FOREIGN KEY ("tenantId", "studentId", "questionId") REFERENCES "StudentReviewCard" ("tenantId", "studentId", "questionId") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "StudentReviewAttempt_tenantId_studentId_fkey"
    FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentReviewAttempt_tenantId_trackId_fkey"
    FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentReviewAttempt_tenantId_lessonId_fkey"
    FOREIGN KEY ("tenantId", "lessonId") REFERENCES "CourseLesson" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentReviewAttempt_tenantId_questionId_fkey"
    FOREIGN KEY ("tenantId", "questionId") REFERENCES "CourseLessonQuestion" ("tenantId", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "StudentReviewAttempt_tenantId_studentId_reviewedAt_idx" ON "StudentReviewAttempt" ("tenantId", "studentId", "reviewedAt");
CREATE INDEX "StudentReviewAttempt_tenantId_studentId_questionId_reviewedAt_i" ON "StudentReviewAttempt" ("tenantId", "studentId", "questionId", "reviewedAt");

-- Per-student, per-concept mastery state for multi-course LMS tracks.
CREATE TABLE "StudentConceptMastery" (
  "tenantId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "conceptTagId" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "status" "MasteryStatus" NOT NULL DEFAULT 'not_assessed',
  "totalAttempts" INTEGER NOT NULL DEFAULT 0,
  "correctAttempts" INTEGER NOT NULL DEFAULT 0,
  "recentAccuracyPct" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "highestCognitiveLevelPassed" INTEGER NOT NULL DEFAULT 0,
  "hasPassedHigherOrder" BOOLEAN NOT NULL DEFAULT false,
  "consecutiveUnassistedCorrect" INTEGER NOT NULL DEFAULT 0,
  "inWeakReviewQueue" BOOLEAN NOT NULL DEFAULT false,
  "provisionalAchievedAt" TIMESTAMPTZ(3),
  "retainedAchievedAt" TIMESTAMPTZ(3),
  "lastAssessedAt" TIMESTAMPTZ(3),
  "engineVersion" TEXT NOT NULL DEFAULT 'mastery-v1',
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StudentConceptMastery_pkey" PRIMARY KEY ("tenantId", "studentId", "conceptTagId"),
  CONSTRAINT "StudentConceptMastery_totalAttempts_check" CHECK ("totalAttempts" >= 0),
  CONSTRAINT "StudentConceptMastery_correctAttempts_check" CHECK ("correctAttempts" >= 0 AND "correctAttempts" <= "totalAttempts"),
  CONSTRAINT "StudentConceptMastery_recentAccuracyPct_check" CHECK ("recentAccuracyPct" >= 0 AND "recentAccuracyPct" <= 100),
  CONSTRAINT "StudentConceptMastery_highestCognitiveLevelPassed_check" CHECK ("highestCognitiveLevelPassed" >= 0 AND "highestCognitiveLevelPassed" <= 5),
  CONSTRAINT "StudentConceptMastery_consecutiveUnassistedCorrect_check" CHECK ("consecutiveUnassistedCorrect" >= 0),
  CONSTRAINT "StudentConceptMastery_tenantId_studentId_fkey"
    FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentConceptMastery_tenantId_trackId_fkey"
    FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentConceptMastery_tenantId_conceptTagId_fkey"
    FOREIGN KEY ("tenantId", "conceptTagId") REFERENCES "ConceptTag" ("tenantId", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "StudentConceptMastery_tenantId_studentId_trackId_status_idx" ON "StudentConceptMastery" ("tenantId", "studentId", "trackId", "status");

COMMIT;
