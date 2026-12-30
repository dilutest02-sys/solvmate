BEGIN;

-- Extend Track (Courses) additively so existing rows and relations stay intact.
ALTER TABLE "Track"
  ADD COLUMN "subtitle" TEXT,
  ADD COLUMN "description" TEXT,
  ADD COLUMN "accentColor" TEXT NOT NULL DEFAULT 'primary',
  ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "publishedAt" TIMESTAMPTZ(3),
  ADD CONSTRAINT "Track_accentColor_check" CHECK ("accentColor" IN ('primary', 'secondary', 'amber', 'emerald')),
  ADD CONSTRAINT "Track_sortOrder_check" CHECK ("sortOrder" >= 0);

-- New enums for multi-course lessons and student progress.
CREATE TYPE "CourseLessonKind" AS ENUM ('mixed', 'video', 'interactive_html', 'infographic', 'quiz');
CREATE TYPE "LessonProgressStatus" AS ENUM ('not_started', 'in_progress', 'completed');

-- Course modules within a course (Track).
CREATE TABLE "CourseModule" (
  "tenantId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "archivedAt" TIMESTAMPTZ(3),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CourseModule_pkey" PRIMARY KEY ("tenantId", "id"),
  CONSTRAINT "CourseModule_sortOrder_check" CHECK ("sortOrder" >= 0),
  CONSTRAINT "CourseModule_tenantId_trackId_fkey"
    FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "CourseModule_tenantId_trackId_sortOrder_idx" ON "CourseModule" ("tenantId", "trackId", "sortOrder");

-- Rich interactive lessons within a module.
CREATE TABLE "CourseLesson" (
  "tenantId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "moduleId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "summary" TEXT,
  "lessonKind" "CourseLessonKind" NOT NULL DEFAULT 'mixed',
  "estimatedMinutes" INTEGER NOT NULL DEFAULT 5,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "videoUrl" TEXT,
  "infographicUrl" TEXT,
  "htmlContent" TEXT,
  "htmlAssetUrl" TEXT,
  "markdownNotes" TEXT,
  "requiresQuizPass" BOOLEAN NOT NULL DEFAULT false,
  "publishedAt" TIMESTAMPTZ(3),
  "archivedAt" TIMESTAMPTZ(3),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CourseLesson_pkey" PRIMARY KEY ("tenantId", "id"),
  CONSTRAINT "CourseLesson_estimatedMinutes_check" CHECK ("estimatedMinutes" >= 1 AND "estimatedMinutes" <= 120),
  CONSTRAINT "CourseLesson_sortOrder_check" CHECK ("sortOrder" >= 0),
  CONSTRAINT "CourseLesson_htmlContent_length_check" CHECK ("htmlContent" IS NULL OR char_length("htmlContent") <= 524288),
  CONSTRAINT "CourseLesson_tenantId_trackId_fkey"
    FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "CourseLesson_tenantId_moduleId_fkey"
    FOREIGN KEY ("tenantId", "moduleId") REFERENCES "CourseModule" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "CourseLesson_tenantId_trackId_moduleId_sortOrder_idx" ON "CourseLesson" ("tenantId", "trackId", "moduleId", "sortOrder");

-- Server-only MCQ grading bank; correctOptionId never enters Student DTOs.
CREATE TABLE "CourseLessonQuestion" (
  "tenantId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "prompt" TEXT NOT NULL,
  "optionsJson" JSONB NOT NULL,
  "correctOptionId" TEXT NOT NULL,
  "hint" TEXT,
  "explanation" TEXT,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CourseLessonQuestion_pkey" PRIMARY KEY ("tenantId", "id"),
  CONSTRAINT "CourseLessonQuestion_sortOrder_check" CHECK ("sortOrder" >= 0),
  CONSTRAINT "CourseLessonQuestion_tenantId_lessonId_fkey"
    FOREIGN KEY ("tenantId", "lessonId") REFERENCES "CourseLesson" ("tenantId", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "CourseLessonQuestion_tenantId_lessonId_sortOrder_idx" ON "CourseLessonQuestion" ("tenantId", "lessonId", "sortOrder");

-- Per-student lesson progress and quiz best score.
CREATE TABLE "StudentLessonProgress" (
  "tenantId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "status" "LessonProgressStatus" NOT NULL DEFAULT 'in_progress',
  "bestScorePct" INTEGER,
  "attemptsCount" INTEGER NOT NULL DEFAULT 0,
  "completedAt" TIMESTAMPTZ(3),
  "lastActivityAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StudentLessonProgress_pkey" PRIMARY KEY ("tenantId", "studentId", "lessonId"),
  CONSTRAINT "StudentLessonProgress_bestScorePct_check" CHECK ("bestScorePct" IS NULL OR ("bestScorePct" >= 0 AND "bestScorePct" <= 100)),
  CONSTRAINT "StudentLessonProgress_attemptsCount_check" CHECK ("attemptsCount" >= 0),
  CONSTRAINT "StudentLessonProgress_tenantId_studentId_fkey"
    FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentLessonProgress_tenantId_trackId_fkey"
    FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StudentLessonProgress_tenantId_lessonId_fkey"
    FOREIGN KEY ("tenantId", "lessonId") REFERENCES "CourseLesson" ("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "StudentLessonProgress_tenantId_studentId_trackId_idx" ON "StudentLessonProgress" ("tenantId", "studentId", "trackId");

COMMIT;
