-- This foundation targets a NEW dedicated database, never the legacy database.
BEGIN;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
      AND schemaname NOT LIKE 'pg_toast%' AND tablename <> '_prisma_migrations') THEN
    RAISE EXCEPTION 'Solvmate V1 baseline requires an empty dedicated database; existing tables are preserved';
  END IF;
END $$;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "AppRole" AS ENUM ('admin_teacher', 'student');

-- CreateEnum
CREATE TYPE "StudentTier" AS ENUM ('regular_mcq', 'vip_voice');

-- CreateEnum
CREATE TYPE "StudentStatus" AS ENUM ('awaiting_activation', 'active', 'suspended', 'archived');

-- CreateEnum
CREATE TYPE "SchoolLevel" AS ENUM ('grade_10', 'plus_1', 'plus_2');

-- CreateEnum
CREATE TYPE "PublicationStatus" AS ENUM ('draft', 'published', 'archived');

-- CreateEnum
CREATE TYPE "NodeArchetype" AS ENUM ('pre_video_agenda', 'video_takeaway', 'swipeable_carousel', 'interactive_graph_lab', 'procedure_cloze_occlusion', 'tap_reveal_table', 'student_mindmap_builder', 'irt_quiz_arena', 'optional_concept_viva', 'career_brain_game');

-- CreateEnum
CREATE TYPE "LessonSource" AS ENUM ('uploaded_html', 'pasted_html', 'generated_html', 'prebuilt', 'legacy_import');

-- CreateEnum
CREATE TYPE "MindMapMode" AS ENUM ('standard_2d', 'vip_simulation_3d');

-- CreateEnum
CREATE TYPE "AssetVisibility" AS ENUM ('public_lesson', 'private_student', 'private_authoring');

-- CreateEnum
CREATE TYPE "AttemptStatus" AS ENUM ('active', 'submitted', 'completed', 'abandoned', 'rejected');

-- CreateEnum
CREATE TYPE "QuestionKind" AS ENUM ('mcq', 'one_word', 'long_answer', 'cloze', 'image_occlusion');

-- CreateEnum
CREATE TYPE "MasteryStatus" AS ENUM ('not_assessed', 'learning_in_progress', 'needs_reinforcement', 'provisional_mastery', 'retained_mastery');

-- CreateEnum
CREATE TYPE "FsrsState" AS ENUM ('new_card', 'learning', 'review', 'relearning');

-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('pending', 'approved', 'rejected', 'applied', 'cancelled');

-- CreateEnum
CREATE TYPE "DebtKind" AS ENUM ('partial_day', 'missed_day', 'carry_over');

-- CreateEnum
CREATE TYPE "DebtUnlockKind" AS ENUM ('medical_exam_reset', 'carry_over_60_minutes', 'prove_it_48_hours');

-- CreateEnum
CREATE TYPE "GrantStatus" AS ENUM ('active', 'completed', 'expired', 'revoked');

-- CreateEnum
CREATE TYPE "ChestTier" AS ENUM ('bronze', 'silver', 'gold', 'diamond');

-- CreateEnum
CREATE TYPE "CardRarity" AS ENUM ('common', 'rare', 'epic', 'legendary');

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('xp', 'card_points', 'study_sparks');

-- CreateEnum
CREATE TYPE "PerkKind" AS ENUM ('xp_surge', 'streak_freeze');

-- CreateEnum
CREATE TYPE "VoucherStatus" AS ENUM ('pending', 'fulfilled', 'cancelled');

-- CreateEnum
CREATE TYPE "SensorAvailability" AS ENUM ('available', 'denied', 'unavailable', 'not_requested');

-- CreateEnum
CREATE TYPE "SleepReport" AS ENUM ('under_6_hours', 'six_to_seven_hours', 'eight_plus_hours');

-- CreateEnum
CREATE TYPE "ActivityReport" AS ENUM ('none', 'twenty_plus_minutes');

-- CreateEnum
CREATE TYPE "CareerEvidenceKind" AS ENUM ('vapi_transcript', 'node_career_answer', 'career_brain_game');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('pending', 'running', 'succeeded', 'failed', 'cancelled');

-- CreateEnum
CREATE TYPE "AiPurpose" AS ENUM ('studio_generation', 'studio_tweak', 'vip_opening_viva', 'vip_optional_viva', 'vip_mindmap_grading', 'vip_hobby_tutor', 'vip_career_synthesis', 'teacher_morning_audit');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "clerkUserId" TEXT NOT NULL,
    "verifiedEmail" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "disabledAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tenant" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "activeEpoch" INTEGER NOT NULL DEFAULT 1,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tenant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Membership" (
    "tenantId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "AppRole" NOT NULL,
    "revokedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Membership_pkey" PRIMARY KEY ("tenantId","userId")
);

-- CreateTable
CREATE TABLE "TeacherInvitation" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "normalizedEmail" TEXT NOT NULL,
    "clerkInvitationId" TEXT,
    "tokenHash" CHAR(64),
    "issuedByUserId" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "acceptedAt" TIMESTAMPTZ(3),
    "revokedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeacherInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Student" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "StudentStatus" NOT NULL DEFAULT 'awaiting_activation',
    "tier" "StudentTier" NOT NULL DEFAULT 'regular_mcq',
    "schoolLevel" "SchoolLevel",
    "hobbies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "biggestStudyStruggle" TEXT,
    "onboardingAt" TIMESTAMPTZ(3),
    "activatedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "Enrollment" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "epoch" INTEGER NOT NULL DEFAULT 1,
    "dailyTargetMinutes" INTEGER NOT NULL DEFAULT 60,
    "accumulatedDebtSeconds" INTEGER NOT NULL DEFAULT 0,
    "isFrozenByDebt" BOOLEAN NOT NULL DEFAULT false,
    "streakDays" INTEGER NOT NULL DEFAULT 0,
    "actualConsistencyDays" INTEGER NOT NULL DEFAULT 0,
    "earnBackRunDays" INTEGER NOT NULL DEFAULT 0,
    "lastClosedStudyDate" DATE,
    "version" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Enrollment_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "Track" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "title" TEXT NOT NULL DEFAULT 'How to Learn Effectively (Practiced on High-Yield +1 & +2 Concepts)',
    "pathRevision" INTEGER NOT NULL DEFAULT 1,
    "archivedAt" TIMESTAMPTZ(3),

    CONSTRAINT "Track_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "Chapter" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMPTZ(3),
    "archivedAt" TIMESTAMPTZ(3),

    CONSTRAINT "Chapter_pkey" PRIMARY KEY ("tenantId","trackId","id")
);

-- CreateTable
CREATE TABLE "LessonNode" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "id" TEXT NOT NULL,
    "chapterId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "archetype" "NodeArchetype" NOT NULL,
    "title" TEXT NOT NULL,
    "isSideQuest" BOOLEAN NOT NULL DEFAULT false,
    "anchorNodeId" TEXT,
    "status" "PublicationStatus" NOT NULL DEFAULT 'draft',
    "publishedVersion" INTEGER,
    "archivedAt" TIMESTAMPTZ(3),

    CONSTRAINT "LessonNode_pkey" PRIMARY KEY ("tenantId","trackId","id")
);

-- CreateTable
CREATE TABLE "LessonVersion" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "nodeId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "assetId" TEXT NOT NULL,
    "authoredByUserId" TEXT NOT NULL,
    "source" "LessonSource" NOT NULL,
    "contractVersion" INTEGER NOT NULL DEFAULT 1,
    "compilerVersion" TEXT NOT NULL,
    "manifest" JSONB NOT NULL,
    "contentHash" CHAR(64) NOT NULL,
    "blockCount" INTEGER NOT NULL,
    "baseXp" INTEGER NOT NULL DEFAULT 25,
    "awardsChest" BOOLEAN NOT NULL DEFAULT false,
    "askVipCareerQuestions" BOOLEAN NOT NULL DEFAULT false,
    "careerProbes" JSONB,
    "mindMapMode" "MindMapMode" NOT NULL DEFAULT 'standard_2d',
    "deterministicHints" JSONB NOT NULL,
    "completionRules" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonVersion_pkey" PRIMARY KEY ("tenantId","trackId","nodeId","version")
);

-- CreateTable
CREATE TABLE "BlobAsset" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "ownerStudentId" TEXT,
    "pathname" TEXT NOT NULL,
    "visibility" "AssetVisibility" NOT NULL,
    "contentType" TEXT NOT NULL,
    "sha256" CHAR(64) NOT NULL,
    "byteLength" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMPTZ(3),

    CONSTRAINT "BlobAsset_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "SubjectConcept" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "wikiKey" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "schoolLevel" "SchoolLevel" NOT NULL,

    CONSTRAINT "SubjectConcept_pkey" PRIMARY KEY ("tenantId","trackId","id")
);

-- CreateTable
CREATE TABLE "LearningSkill" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "rubric" JSONB NOT NULL,

    CONSTRAINT "LearningSkill_pkey" PRIMARY KEY ("tenantId","trackId","id")
);

-- CreateTable
CREATE TABLE "LessonConcept" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "nodeId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "conceptId" TEXT NOT NULL,

    CONSTRAINT "LessonConcept_pkey" PRIMARY KEY ("tenantId","trackId","nodeId","version","conceptId")
);

-- CreateTable
CREATE TABLE "LessonSkill" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "nodeId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "skillId" TEXT NOT NULL,

    CONSTRAINT "LessonSkill_pkey" PRIMARY KEY ("tenantId","trackId","nodeId","version","skillId")
);

-- CreateTable
CREATE TABLE "KnowledgeLink" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "fromConceptId" TEXT NOT NULL,
    "toConceptId" TEXT NOT NULL,
    "relationLabel" TEXT NOT NULL,

    CONSTRAINT "KnowledgeLink_pkey" PRIMARY KEY ("tenantId","trackId","fromConceptId","toConceptId","relationLabel")
);

-- CreateTable
CREATE TABLE "SubjectQuestion" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "id" TEXT NOT NULL,
    "kind" "QuestionKind" NOT NULL,
    "cognitiveLevel" INTEGER NOT NULL,
    "prompt" JSONB NOT NULL,
    "answerKey" JSONB NOT NULL,
    "explanation" JSONB NOT NULL,
    "deterministicHints" JSONB NOT NULL,
    "irtDifficulty" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "irtDiscrimination" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "contentVersion" INTEGER NOT NULL DEFAULT 1,
    "archivedAt" TIMESTAMPTZ(3),

    CONSTRAINT "SubjectQuestion_pkey" PRIMARY KEY ("tenantId","trackId","id")
);

-- CreateTable
CREATE TABLE "QuestionConcept" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "questionId" TEXT NOT NULL,
    "conceptId" TEXT NOT NULL,

    CONSTRAINT "QuestionConcept_pkey" PRIMARY KEY ("tenantId","trackId","questionId","conceptId")
);

-- CreateTable
CREATE TABLE "LessonQuestion" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "nodeId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "questionId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "LessonQuestion_pkey" PRIMARY KEY ("tenantId","trackId","nodeId","version","questionId")
);

-- CreateTable
CREATE TABLE "LessonSession" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "nodeId" TEXT NOT NULL,
    "lessonVersion" INTEGER NOT NULL,
    "status" "AttemptStatus" NOT NULL DEFAULT 'active',
    "currentBlockIndex" INTEGER NOT NULL DEFAULT 0,
    "channelHash" CHAR(64) NOT NULL,
    "lastSequence" INTEGER NOT NULL DEFAULT -1,
    "startedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMPTZ(3),
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "LessonSession_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "LessonEvent" (
    "tenantId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "schemaVersion" INTEGER NOT NULL DEFAULT 1,
    "payload" JSONB NOT NULL,
    "occurredAt" TIMESTAMPTZ(3) NOT NULL,
    "receivedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonEvent_pkey" PRIMARY KEY ("tenantId","sessionId","eventId")
);

-- CreateTable
CREATE TABLE "QuestionAttempt" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "questionId" TEXT NOT NULL,
    "lessonSessionId" TEXT,
    "openingVivaId" TEXT,
    "repairSessionId" TEXT,
    "eventKey" TEXT NOT NULL,
    "answer" JSONB NOT NULL,
    "correct" BOOLEAN NOT NULL,
    "hintCount" INTEGER NOT NULL DEFAULT 0,
    "latencyMs" INTEGER NOT NULL,
    "instantRecall" BOOLEAN NOT NULL DEFAULT false,
    "evaluatorVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuestionAttempt_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "MindMapSubmission" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "eventKey" TEXT NOT NULL,
    "graph" JSONB NOT NULL,
    "causalChips" JSONB NOT NULL,
    "simulationTrace" JSONB,
    "hintCount" INTEGER NOT NULL DEFAULT 0,
    "rubricResult" JSONB,
    "modelId" TEXT,
    "promptVersion" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MindMapSubmission_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "NodeCompletion" (
    "tenantId" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "nodeId" TEXT NOT NULL,
    "completedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NodeCompletion_pkey" PRIMARY KEY ("tenantId","enrollmentId","trackId","nodeId")
);

-- CreateTable
CREATE TABLE "CompletionReceipt" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "nodeId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "requestKey" TEXT NOT NULL,
    "isReplay" BOOLEAN NOT NULL,
    "xpAwarded" INTEGER NOT NULL,
    "xpMultiplier" INTEGER NOT NULL DEFAULT 1,
    "outcomeVersion" INTEGER NOT NULL DEFAULT 1,
    "outcome" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompletionReceipt_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "ReviewCard" (
    "tenantId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "id" TEXT NOT NULL,
    "conceptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,

    CONSTRAINT "ReviewCard_pkey" PRIMARY KEY ("tenantId","trackId","id")
);

-- CreateTable
CREATE TABLE "FsrsCard" (
    "tenantId" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "cardId" TEXT NOT NULL,
    "state" "FsrsState" NOT NULL DEFAULT 'new_card',
    "stabilityDays" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "difficulty" DOUBLE PRECISION NOT NULL DEFAULT 5,
    "scheduledDays" INTEGER NOT NULL DEFAULT 0,
    "reps" INTEGER NOT NULL DEFAULT 0,
    "lapses" INTEGER NOT NULL DEFAULT 0,
    "consecutiveUnassistedCorrect" INTEGER NOT NULL DEFAULT 0,
    "inWeakReviewQueue" BOOLEAN NOT NULL DEFAULT false,
    "lastReviewAt" TIMESTAMPTZ(3),
    "dueAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "schedulerVersion" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "FsrsCard_pkey" PRIMARY KEY ("tenantId","enrollmentId","trackId","cardId")
);

-- CreateTable
CREATE TABLE "FsrsReview" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "cardId" TEXT NOT NULL,
    "evidenceKey" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "hintCount" INTEGER NOT NULL DEFAULT 0,
    "stabilityBefore" DOUBLE PRECISION NOT NULL,
    "stabilityAfter" DOUBLE PRECISION NOT NULL,
    "difficultyAfter" DOUBLE PRECISION NOT NULL,
    "dueAtAfter" TIMESTAMPTZ(3) NOT NULL,
    "schedulerVersion" TEXT NOT NULL,
    "reviewedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FsrsReview_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "ConceptMastery" (
    "tenantId" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "conceptId" TEXT NOT NULL,
    "status" "MasteryStatus" NOT NULL DEFAULT 'not_assessed',
    "evidenceCount" INTEGER NOT NULL DEFAULT 0,
    "unassistedCount" INTEGER NOT NULL DEFAULT 0,
    "score" DOUBLE PRECISION,
    "lastAssessedAt" TIMESTAMPTZ(3),
    "retainedAt" TIMESTAMPTZ(3),
    "engineVersion" TEXT NOT NULL,

    CONSTRAINT "ConceptMastery_pkey" PRIMARY KEY ("tenantId","enrollmentId","trackId","conceptId")
);

-- CreateTable
CREATE TABLE "SkillEvidence" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "skillId" TEXT NOT NULL,
    "conceptId" TEXT NOT NULL,
    "evidenceKey" TEXT NOT NULL,
    "rubricResult" JSONB NOT NULL,
    "unassisted" BOOLEAN NOT NULL,
    "observedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SkillEvidence_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "SkillReinforcement" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "skillId" TEXT NOT NULL,
    "cycleKey" TEXT NOT NULL,
    "stepKey" TEXT NOT NULL,
    "ruleVersion" TEXT NOT NULL,
    "assignment" JSONB NOT NULL,
    "dueAt" TIMESTAMPTZ(3),
    "completedAt" TIMESTAMPTZ(3),

    CONSTRAINT "SkillReinforcement_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "StudyDay" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "localDate" DATE NOT NULL,
    "targetSeconds" INTEGER NOT NULL,
    "openingDebtSeconds" INTEGER NOT NULL,
    "catchUpSeconds" INTEGER NOT NULL,
    "inAppSeconds" INTEGER NOT NULL DEFAULT 0,
    "effectiveSeconds" INTEGER NOT NULL DEFAULT 0,
    "qualifiesForStreak" BOOLEAN NOT NULL DEFAULT false,
    "streakShieldUsed" BOOLEAN NOT NULL DEFAULT false,
    "eligibleForDebt" BOOLEAN NOT NULL DEFAULT true,
    "closingDebtSeconds" INTEGER,
    "policyVersion" TEXT NOT NULL,
    "closedAt" TIMESTAMPTZ(3),

    CONSTRAINT "StudyDay_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "FocusInterval" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "studyDayId" TEXT NOT NULL,
    "eventKey" TEXT NOT NULL,
    "deviceSessionId" TEXT NOT NULL,
    "startedAt" TIMESTAMPTZ(3) NOT NULL,
    "endedAt" TIMESTAMPTZ(3) NOT NULL,
    "inAppSeconds" INTEGER NOT NULL,
    "effectiveSeconds" INTEGER NOT NULL,
    "evidence" JSONB NOT NULL,

    CONSTRAINT "FocusInterval_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "OpeningViva" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "studyDayId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "tierSnapshot" "StudentTier" NOT NULL,
    "dayOneSkipped" BOOLEAN NOT NULL DEFAULT false,
    "status" "AttemptStatus" NOT NULL DEFAULT 'active',
    "questionQueue" JSONB NOT NULL,
    "rolloverCards" JSONB,
    "vapiCallId" TEXT,
    "startedAt" TIMESTAMPTZ(3),
    "expiresAt" TIMESTAMPTZ(3),
    "completedAt" TIMESTAMPTZ(3),

    CONSTRAINT "OpeningViva_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "TargetChangeRequest" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "requestedMinutes" INTEGER NOT NULL,
    "status" "RequestStatus" NOT NULL DEFAULT 'pending',
    "requestedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedByUserId" TEXT,
    "reviewedAt" TIMESTAMPTZ(3),
    "effectiveDate" DATE,
    "appliedAt" TIMESTAMPTZ(3),
    "eligibilitySnapshot" JSONB NOT NULL,

    CONSTRAINT "TargetChangeRequest_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "DebtLot" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "studyDayId" TEXT,
    "kind" "DebtKind" NOT NULL,
    "originalSeconds" INTEGER NOT NULL,
    "remainingSeconds" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DebtLot_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "DebtEntry" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "lotId" TEXT NOT NULL,
    "operationKey" TEXT NOT NULL,
    "deltaSeconds" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "policyVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DebtEntry_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "DebtUnlockGrant" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "issuedByUserId" TEXT NOT NULL,
    "kind" "DebtUnlockKind" NOT NULL,
    "status" "GrantStatus" NOT NULL DEFAULT 'active',
    "reason" TEXT NOT NULL,
    "debtBeforeSeconds" INTEGER NOT NULL,
    "debtAfterSeconds" INTEGER NOT NULL,
    "proofPolicyVersion" TEXT,
    "proofEvidence" JSONB,
    "issuedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3),
    "resolvedAt" TIMESTAMPTZ(3),

    CONSTRAINT "DebtUnlockGrant_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "RepairSession" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL DEFAULT 'how_to_learn_v1',
    "status" "AttemptStatus" NOT NULL DEFAULT 'active',
    "queueSnapshot" JSONB NOT NULL,
    "startedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMPTZ(3),

    CONSTRAINT "RepairSession_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "RewardPolicy" (
    "tenantId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "effectiveAt" TIMESTAMPTZ(3) NOT NULL,
    "focusWeightBps" INTEGER NOT NULL DEFAULT 4000,
    "streakWeightBps" INTEGER NOT NULL DEFAULT 3500,
    "masteryWeightBps" INTEGER NOT NULL DEFAULT 2500,
    "effortRule" JSONB NOT NULL,

    CONSTRAINT "RewardPolicy_pkey" PRIMARY KEY ("tenantId","version")
);

-- CreateTable
CREATE TABLE "ChestOdds" (
    "tenantId" TEXT NOT NULL,
    "policyVersion" INTEGER NOT NULL,
    "tier" "ChestTier" NOT NULL,
    "rarity" "CardRarity" NOT NULL,
    "probabilityBps" INTEGER NOT NULL,

    CONSTRAINT "ChestOdds_pkey" PRIMARY KEY ("tenantId","policyVersion","tier","rarity")
);

-- CreateTable
CREATE TABLE "RewardCardDefinition" (
    "tenantId" TEXT NOT NULL,
    "policyVersion" INTEGER NOT NULL,
    "rarity" "CardRarity" NOT NULL,
    "title" TEXT NOT NULL,
    "cardPoints" INTEGER NOT NULL,
    "studySparks" INTEGER NOT NULL,
    "xpSurgeUses" INTEGER NOT NULL DEFAULT 0,
    "streakShields" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "RewardCardDefinition_pkey" PRIMARY KEY ("tenantId","policyVersion","rarity")
);

-- CreateTable
CREATE TABLE "WeeklyEffortSnapshot" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "policyVersion" INTEGER NOT NULL,
    "windowStart" DATE NOT NULL,
    "windowEnd" DATE NOT NULL,
    "effectiveFocusPct" DECIMAL(5,2) NOT NULL,
    "streakConsistencyPct" DECIMAL(5,2) NOT NULL,
    "unassistedMasteryPct" DECIMAL(5,2) NOT NULL,
    "effortScore" DECIMAL(5,2) NOT NULL,
    "tier" "ChestTier" NOT NULL,
    "evidenceCounts" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeeklyEffortSnapshot_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "ChestEntitlement" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "receiptId" TEXT NOT NULL,
    "effortSnapshotId" TEXT NOT NULL,
    "policyVersion" INTEGER NOT NULL,
    "grantedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChestEntitlement_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "ChestOpening" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "entitlementId" TEXT NOT NULL,
    "requestKey" TEXT NOT NULL,
    "policyVersion" INTEGER NOT NULL,
    "rarity" "CardRarity" NOT NULL,
    "randomDrawBps" INTEGER NOT NULL,
    "outcome" JSONB NOT NULL,
    "openedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChestOpening_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "CurrencyEntry" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "currency" "Currency" NOT NULL,
    "delta" INTEGER NOT NULL,
    "operationKey" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CurrencyEntry_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "PerkGrant" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "chestOpeningId" TEXT NOT NULL,
    "kind" "PerkKind" NOT NULL,
    "totalUses" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PerkGrant_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "PerkUse" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "grantId" TEXT NOT NULL,
    "operationKey" TEXT NOT NULL,
    "usedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PerkUse_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "Prize" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "sparksCost" INTEGER NOT NULL,
    "stockAvailable" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Prize_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "PrizeVoucher" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "prizeId" TEXT NOT NULL,
    "requestKey" TEXT NOT NULL,
    "titleSnapshot" TEXT NOT NULL,
    "sparksCharged" INTEGER NOT NULL,
    "status" "VoucherStatus" NOT NULL DEFAULT 'pending',
    "fulfilledByUserId" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fulfilledAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),

    CONSTRAINT "PrizeVoucher_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "BioCheckIn" (
    "tenantId" TEXT NOT NULL,
    "studyDayId" TEXT NOT NULL,
    "reportedSleep" "SleepReport" NOT NULL,
    "reportedActivity" "ActivityReport" NOT NULL,
    "sensorAvailability" "SensorAvailability" NOT NULL DEFAULT 'not_requested',
    "measuredSteps" INTEGER,
    "measurementWindowStart" TIMESTAMPTZ(3),
    "measurementWindowEnd" TIMESTAMPTZ(3),
    "reactionBaselineMs" DOUBLE PRECISION,
    "reactionLatencyZScore" DOUBLE PRECISION,
    "reactionSampleCount" INTEGER NOT NULL DEFAULT 0,
    "fatigueMismatch" BOOLEAN,
    "confidence" DOUBLE PRECISION,
    "analysisVersion" TEXT,
    "checkedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BioCheckIn_pkey" PRIMARY KEY ("tenantId","studyDayId")
);

-- CreateTable
CREATE TABLE "CognitiveSnapshot" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "asOfDate" DATE NOT NULL,
    "methodVersion" TEXT NOT NULL,
    "tierSnapshot" "StudentTier" NOT NULL,
    "recallScore" DOUBLE PRECISION,
    "conceptualLinksScore" DOUBLE PRECISION,
    "transferScore" DOUBLE PRECISION,
    "voiceSynthesisScore" DOUBLE PRECISION,
    "habitQuadrantCounts" JSONB NOT NULL,
    "sleepActivityImpact" JSONB NOT NULL,
    "evidenceCounts" JSONB NOT NULL,
    "confidence" DOUBLE PRECISION,

    CONSTRAINT "CognitiveSnapshot_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "MentorAudit" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "periodKey" TEXT NOT NULL,
    "effectiveSecondsAnalyzed" INTEGER NOT NULL,
    "evidenceCutoffAt" TIMESTAMPTZ(3) NOT NULL,
    "ruleVersion" TEXT NOT NULL,
    "findings" JSONB NOT NULL,
    "reviewedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MentorAudit_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "CareerEvidence" (
    "tenantId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "epoch" INTEGER NOT NULL,
    "kind" "CareerEvidenceKind" NOT NULL,
    "sourceEventKey" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "schemaVersion" INTEGER NOT NULL DEFAULT 1,
    "capturedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CareerEvidence_pkey" PRIMARY KEY ("tenantId","studentId","id")
);

-- CreateTable
CREATE TABLE "CareerSynthesis" (
    "tenantId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "epoch" INTEGER NOT NULL,
    "periodKey" TEXT NOT NULL,
    "modelId" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "fiveYearPath" JSONB NOT NULL,
    "fitScores" JSONB NOT NULL,
    "evidenceCount" INTEGER NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "generatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CareerSynthesis_pkey" PRIMARY KEY ("tenantId","studentId","id")
);

-- CreateTable
CREATE TABLE "CareerSynthesisEvidence" (
    "tenantId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "epoch" INTEGER NOT NULL,
    "synthesisId" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,

    CONSTRAINT "CareerSynthesisEvidence_pkey" PRIMARY KEY ("tenantId","studentId","synthesisId","evidenceId")
);

-- CreateTable
CREATE TABLE "CareerDossier" (
    "tenantId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "synthesisId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "pdfAssetId" TEXT NOT NULL,
    "mentorEditedSummary" JSONB NOT NULL,
    "publishedByUserId" TEXT,
    "generatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publishedAt" TIMESTAMPTZ(3),
    "revokedAt" TIMESTAMPTZ(3),

    CONSTRAINT "CareerDossier_pkey" PRIMARY KEY ("tenantId","studentId","id")
);

-- CreateTable
CREATE TABLE "ParentReportGrant" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "tokenHash" CHAR(64) NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "rotatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMPTZ(3),
    "lastUsedAt" TIMESTAMPTZ(3),

    CONSTRAINT "ParentReportGrant_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "ParentContextTag" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "grantId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "studyDayId" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ParentContextTag_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "AiCall" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "studentId" TEXT,
    "purpose" "AiPurpose" NOT NULL,
    "operationKey" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "modelId" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'pending',
    "providerCallId" TEXT,
    "inputTokens" INTEGER,
    "outputTokens" INTEGER,
    "durationSeconds" INTEGER,
    "costMicrounits" BIGINT,
    "costCurrency" TEXT NOT NULL DEFAULT 'USD',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiCall_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "JobRun" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "jobKey" TEXT NOT NULL,
    "subjectKey" TEXT NOT NULL,
    "epoch" INTEGER NOT NULL,
    "periodKey" TEXT NOT NULL,
    "policyVersion" TEXT NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "leaseExpiresAt" TIMESTAMPTZ(3),
    "result" JSONB,
    "lastErrorCode" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMPTZ(3),

    CONSTRAINT "JobRun_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "OutboxEvent" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "operationKey" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "availableAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveredAt" TIMESTAMPTZ(3),
    "attempts" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "OutboxEvent_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "WebhookReceipt" (
    "tenantId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "externalEventId" TEXT NOT NULL,
    "bodyHash" CHAR(64) NOT NULL,
    "receivedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMPTZ(3),

    CONSTRAINT "WebhookReceipt_pkey" PRIMARY KEY ("tenantId","provider","externalEventId")
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "actorUserId" TEXT NOT NULL,
    "operationKey" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "subjectType" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "details" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateTable
CREATE TABLE "ResetOperation" (
    "tenantId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "operationKey" TEXT NOT NULL,
    "fromEpoch" INTEGER NOT NULL,
    "toEpoch" INTEGER NOT NULL,
    "scopeSnapshot" JSONB NOT NULL,
    "backupReference" TEXT NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMPTZ(3),

    CONSTRAINT "ResetOperation_pkey" PRIMARY KEY ("tenantId","id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_clerkUserId_key" ON "User"("clerkUserId");

-- CreateIndex
CREATE INDEX "Membership_tenantId_role_revokedAt_idx" ON "Membership"("tenantId", "role", "revokedAt");

-- CreateIndex
CREATE UNIQUE INDEX "TeacherInvitation_clerkInvitationId_key" ON "TeacherInvitation"("clerkInvitationId");

-- CreateIndex
CREATE UNIQUE INDEX "TeacherInvitation_tokenHash_key" ON "TeacherInvitation"("tokenHash");

-- CreateIndex
CREATE INDEX "TeacherInvitation_tenantId_normalizedEmail_idx" ON "TeacherInvitation"("tenantId", "normalizedEmail");

-- CreateIndex
CREATE INDEX "Student_tenantId_status_tier_idx" ON "Student"("tenantId", "status", "tier");

-- CreateIndex
CREATE UNIQUE INDEX "Student_tenantId_userId_key" ON "Student"("tenantId", "userId");

-- CreateIndex
CREATE INDEX "Enrollment_tenantId_epoch_isFrozenByDebt_idx" ON "Enrollment"("tenantId", "epoch", "isFrozenByDebt");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_tenantId_id_trackId_key" ON "Enrollment"("tenantId", "id", "trackId");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_tenantId_id_trackId_studentId_key" ON "Enrollment"("tenantId", "id", "trackId", "studentId");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_tenantId_studentId_trackId_epoch_key" ON "Enrollment"("tenantId", "studentId", "trackId", "epoch");

-- CreateIndex
CREATE UNIQUE INDEX "Chapter_tenantId_trackId_position_key" ON "Chapter"("tenantId", "trackId", "position");

-- CreateIndex
CREATE INDEX "LessonNode_tenantId_trackId_status_isSideQuest_position_idx" ON "LessonNode"("tenantId", "trackId", "status", "isSideQuest", "position");

-- CreateIndex
CREATE UNIQUE INDEX "LessonNode_tenantId_trackId_position_key" ON "LessonNode"("tenantId", "trackId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "BlobAsset_tenantId_ownerStudentId_id_key" ON "BlobAsset"("tenantId", "ownerStudentId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "BlobAsset_tenantId_pathname_key" ON "BlobAsset"("tenantId", "pathname");

-- CreateIndex
CREATE UNIQUE INDEX "SubjectConcept_tenantId_trackId_wikiKey_key" ON "SubjectConcept"("tenantId", "trackId", "wikiKey");

-- CreateIndex
CREATE UNIQUE INDEX "LearningSkill_tenantId_trackId_title_key" ON "LearningSkill"("tenantId", "trackId", "title");

-- CreateIndex
CREATE UNIQUE INDEX "LessonQuestion_tenantId_trackId_nodeId_version_position_key" ON "LessonQuestion"("tenantId", "trackId", "nodeId", "version", "position");

-- CreateIndex
CREATE INDEX "LessonSession_tenantId_enrollmentId_startedAt_idx" ON "LessonSession"("tenantId", "enrollmentId", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "LessonSession_tenantId_enrollmentId_trackId_nodeId_id_key" ON "LessonSession"("tenantId", "enrollmentId", "trackId", "nodeId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "LessonSession_tenantId_trackId_id_key" ON "LessonSession"("tenantId", "trackId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "LessonEvent_tenantId_sessionId_sequence_key" ON "LessonEvent"("tenantId", "sessionId", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionAttempt_tenantId_eventKey_key" ON "QuestionAttempt"("tenantId", "eventKey");

-- CreateIndex
CREATE UNIQUE INDEX "MindMapSubmission_tenantId_eventKey_key" ON "MindMapSubmission"("tenantId", "eventKey");

-- CreateIndex
CREATE UNIQUE INDEX "CompletionReceipt_tenantId_sessionId_key" ON "CompletionReceipt"("tenantId", "sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "CompletionReceipt_tenantId_enrollmentId_requestKey_key" ON "CompletionReceipt"("tenantId", "enrollmentId", "requestKey");

-- CreateIndex
CREATE UNIQUE INDEX "CompletionReceipt_tenantId_enrollmentId_trackId_nodeId_sess_key" ON "CompletionReceipt"("tenantId", "enrollmentId", "trackId", "nodeId", "sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "CompletionReceipt_tenantId_enrollmentId_id_key" ON "CompletionReceipt"("tenantId", "enrollmentId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "ReviewCard_tenantId_trackId_conceptId_questionId_key" ON "ReviewCard"("tenantId", "trackId", "conceptId", "questionId");

-- CreateIndex
CREATE INDEX "FsrsCard_tenantId_enrollmentId_dueAt_idx" ON "FsrsCard"("tenantId", "enrollmentId", "dueAt");

-- CreateIndex
CREATE UNIQUE INDEX "FsrsReview_tenantId_enrollmentId_cardId_evidenceKey_key" ON "FsrsReview"("tenantId", "enrollmentId", "cardId", "evidenceKey");

-- CreateIndex
CREATE UNIQUE INDEX "SkillEvidence_tenantId_enrollmentId_skillId_evidenceKey_key" ON "SkillEvidence"("tenantId", "enrollmentId", "skillId", "evidenceKey");

-- CreateIndex
CREATE UNIQUE INDEX "SkillReinforcement_tenantId_enrollmentId_skillId_cycleKey_s_key" ON "SkillReinforcement"("tenantId", "enrollmentId", "skillId", "cycleKey", "stepKey");

-- CreateIndex
CREATE UNIQUE INDEX "StudyDay_tenantId_enrollmentId_localDate_key" ON "StudyDay"("tenantId", "enrollmentId", "localDate");

-- CreateIndex
CREATE UNIQUE INDEX "StudyDay_tenantId_enrollmentId_id_key" ON "StudyDay"("tenantId", "enrollmentId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "StudyDay_tenantId_trackId_id_key" ON "StudyDay"("tenantId", "trackId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "StudyDay_tenantId_studentId_id_key" ON "StudyDay"("tenantId", "studentId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "FocusInterval_tenantId_eventKey_key" ON "FocusInterval"("tenantId", "eventKey");

-- CreateIndex
CREATE UNIQUE INDEX "OpeningViva_vapiCallId_key" ON "OpeningViva"("vapiCallId");

-- CreateIndex
CREATE UNIQUE INDEX "OpeningViva_tenantId_studyDayId_key" ON "OpeningViva"("tenantId", "studyDayId");

-- CreateIndex
CREATE UNIQUE INDEX "OpeningViva_tenantId_trackId_studyDayId_key" ON "OpeningViva"("tenantId", "trackId", "studyDayId");

-- CreateIndex
CREATE UNIQUE INDEX "OpeningViva_tenantId_trackId_id_key" ON "OpeningViva"("tenantId", "trackId", "id");

-- CreateIndex
CREATE INDEX "TargetChangeRequest_tenantId_status_effectiveDate_idx" ON "TargetChangeRequest"("tenantId", "status", "effectiveDate");

-- CreateIndex
CREATE INDEX "DebtLot_tenantId_enrollmentId_kind_createdAt_idx" ON "DebtLot"("tenantId", "enrollmentId", "kind", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "DebtLot_tenantId_enrollmentId_id_key" ON "DebtLot"("tenantId", "enrollmentId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "DebtEntry_tenantId_enrollmentId_lotId_operationKey_key" ON "DebtEntry"("tenantId", "enrollmentId", "lotId", "operationKey");

-- CreateIndex
CREATE INDEX "DebtUnlockGrant_tenantId_status_expiresAt_idx" ON "DebtUnlockGrant"("tenantId", "status", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "RepairSession_tenantId_trackId_id_key" ON "RepairSession"("tenantId", "trackId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyEffortSnapshot_tenantId_enrollmentId_windowEnd_policy_key" ON "WeeklyEffortSnapshot"("tenantId", "enrollmentId", "windowEnd", "policyVersion");

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyEffortSnapshot_tenantId_enrollmentId_id_key" ON "WeeklyEffortSnapshot"("tenantId", "enrollmentId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyEffortSnapshot_tenantId_enrollmentId_id_policyVersion_key" ON "WeeklyEffortSnapshot"("tenantId", "enrollmentId", "id", "policyVersion");

-- CreateIndex
CREATE UNIQUE INDEX "ChestEntitlement_tenantId_receiptId_key" ON "ChestEntitlement"("tenantId", "receiptId");

-- CreateIndex
CREATE UNIQUE INDEX "ChestEntitlement_tenantId_enrollmentId_id_key" ON "ChestEntitlement"("tenantId", "enrollmentId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "ChestEntitlement_tenantId_enrollmentId_id_policyVersion_key" ON "ChestEntitlement"("tenantId", "enrollmentId", "id", "policyVersion");

-- CreateIndex
CREATE UNIQUE INDEX "ChestOpening_tenantId_entitlementId_key" ON "ChestOpening"("tenantId", "entitlementId");

-- CreateIndex
CREATE UNIQUE INDEX "ChestOpening_tenantId_enrollmentId_entitlementId_key" ON "ChestOpening"("tenantId", "enrollmentId", "entitlementId");

-- CreateIndex
CREATE UNIQUE INDEX "ChestOpening_tenantId_enrollmentId_entitlementId_policyVers_key" ON "ChestOpening"("tenantId", "enrollmentId", "entitlementId", "policyVersion");

-- CreateIndex
CREATE UNIQUE INDEX "ChestOpening_tenantId_enrollmentId_requestKey_key" ON "ChestOpening"("tenantId", "enrollmentId", "requestKey");

-- CreateIndex
CREATE UNIQUE INDEX "ChestOpening_tenantId_enrollmentId_id_key" ON "ChestOpening"("tenantId", "enrollmentId", "id");

-- CreateIndex
CREATE INDEX "CurrencyEntry_tenantId_enrollmentId_currency_createdAt_idx" ON "CurrencyEntry"("tenantId", "enrollmentId", "currency", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "CurrencyEntry_tenantId_enrollmentId_currency_operationKey_key" ON "CurrencyEntry"("tenantId", "enrollmentId", "currency", "operationKey");

-- CreateIndex
CREATE UNIQUE INDEX "PerkGrant_tenantId_chestOpeningId_kind_key" ON "PerkGrant"("tenantId", "chestOpeningId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "PerkGrant_tenantId_enrollmentId_id_key" ON "PerkGrant"("tenantId", "enrollmentId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "PerkUse_tenantId_grantId_operationKey_key" ON "PerkUse"("tenantId", "grantId", "operationKey");

-- CreateIndex
CREATE INDEX "PrizeVoucher_tenantId_status_createdAt_idx" ON "PrizeVoucher"("tenantId", "status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PrizeVoucher_tenantId_enrollmentId_requestKey_key" ON "PrizeVoucher"("tenantId", "enrollmentId", "requestKey");

-- CreateIndex
CREATE UNIQUE INDEX "CognitiveSnapshot_tenantId_enrollmentId_asOfDate_methodVers_key" ON "CognitiveSnapshot"("tenantId", "enrollmentId", "asOfDate", "methodVersion");

-- CreateIndex
CREATE UNIQUE INDEX "MentorAudit_tenantId_enrollmentId_periodKey_ruleVersion_key" ON "MentorAudit"("tenantId", "enrollmentId", "periodKey", "ruleVersion");

-- CreateIndex
CREATE UNIQUE INDEX "CareerEvidence_tenantId_studentId_epoch_id_key" ON "CareerEvidence"("tenantId", "studentId", "epoch", "id");

-- CreateIndex
CREATE UNIQUE INDEX "CareerEvidence_tenantId_sourceEventKey_key" ON "CareerEvidence"("tenantId", "sourceEventKey");

-- CreateIndex
CREATE UNIQUE INDEX "CareerSynthesis_tenantId_studentId_epoch_id_key" ON "CareerSynthesis"("tenantId", "studentId", "epoch", "id");

-- CreateIndex
CREATE UNIQUE INDEX "CareerSynthesis_tenantId_studentId_epoch_periodKey_promptVe_key" ON "CareerSynthesis"("tenantId", "studentId", "epoch", "periodKey", "promptVersion");

-- CreateIndex
CREATE INDEX "CareerDossier_tenantId_studentId_publishedAt_revokedAt_idx" ON "CareerDossier"("tenantId", "studentId", "publishedAt", "revokedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CareerDossier_tenantId_studentId_version_key" ON "CareerDossier"("tenantId", "studentId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "ParentReportGrant_tokenHash_key" ON "ParentReportGrant"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "ParentReportGrant_tenantId_studentId_key" ON "ParentReportGrant"("tenantId", "studentId");

-- CreateIndex
CREATE UNIQUE INDEX "ParentReportGrant_tenantId_studentId_id_key" ON "ParentReportGrant"("tenantId", "studentId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "ParentContextTag_tenantId_grantId_studyDayId_tag_key" ON "ParentContextTag"("tenantId", "grantId", "studyDayId", "tag");

-- CreateIndex
CREATE UNIQUE INDEX "AiCall_tenantId_operationKey_key" ON "AiCall"("tenantId", "operationKey");

-- CreateIndex
CREATE UNIQUE INDEX "JobRun_tenantId_jobKey_subjectKey_epoch_periodKey_policyVer_key" ON "JobRun"("tenantId", "jobKey", "subjectKey", "epoch", "periodKey", "policyVersion");

-- CreateIndex
CREATE INDEX "OutboxEvent_deliveredAt_availableAt_idx" ON "OutboxEvent"("deliveredAt", "availableAt");

-- CreateIndex
CREATE UNIQUE INDEX "OutboxEvent_tenantId_operationKey_key" ON "OutboxEvent"("tenantId", "operationKey");

-- CreateIndex
CREATE UNIQUE INDEX "AuditEvent_tenantId_operationKey_key" ON "AuditEvent"("tenantId", "operationKey");

-- CreateIndex
CREATE UNIQUE INDEX "ResetOperation_tenantId_operationKey_key" ON "ResetOperation"("tenantId", "operationKey");

-- CreateIndex
CREATE UNIQUE INDEX "ResetOperation_tenantId_toEpoch_key" ON "ResetOperation"("tenantId", "toEpoch");

-- AddForeignKey
ALTER TABLE "Tenant" ADD CONSTRAINT "Tenant_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Membership" ADD CONSTRAINT "Membership_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Membership" ADD CONSTRAINT "Membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeacherInvitation" ADD CONSTRAINT "TeacherInvitation_tenantId_issuedByUserId_fkey" FOREIGN KEY ("tenantId", "issuedByUserId") REFERENCES "Membership"("tenantId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Student" ADD CONSTRAINT "Student_tenantId_userId_fkey" FOREIGN KEY ("tenantId", "userId") REFERENCES "Membership"("tenantId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_tenantId_studentId_fkey" FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_tenantId_trackId_fkey" FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Track" ADD CONSTRAINT "Track_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chapter" ADD CONSTRAINT "Chapter_tenantId_trackId_fkey" FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonNode" ADD CONSTRAINT "LessonNode_tenantId_trackId_fkey" FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonNode" ADD CONSTRAINT "LessonNode_tenantId_trackId_chapterId_fkey" FOREIGN KEY ("tenantId", "trackId", "chapterId") REFERENCES "Chapter"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonNode" ADD CONSTRAINT "LessonNode_tenantId_trackId_anchorNodeId_fkey" FOREIGN KEY ("tenantId", "trackId", "anchorNodeId") REFERENCES "LessonNode"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "LessonNode" ADD CONSTRAINT "LessonNode_tenantId_trackId_id_publishedVersion_fkey" FOREIGN KEY ("tenantId", "trackId", "id", "publishedVersion") REFERENCES "LessonVersion"("tenantId", "trackId", "nodeId", "version") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "LessonVersion" ADD CONSTRAINT "LessonVersion_tenantId_trackId_nodeId_fkey" FOREIGN KEY ("tenantId", "trackId", "nodeId") REFERENCES "LessonNode"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonVersion" ADD CONSTRAINT "LessonVersion_tenantId_assetId_fkey" FOREIGN KEY ("tenantId", "assetId") REFERENCES "BlobAsset"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonVersion" ADD CONSTRAINT "LessonVersion_tenantId_authoredByUserId_fkey" FOREIGN KEY ("tenantId", "authoredByUserId") REFERENCES "Membership"("tenantId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BlobAsset" ADD CONSTRAINT "BlobAsset_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BlobAsset" ADD CONSTRAINT "BlobAsset_tenantId_ownerStudentId_fkey" FOREIGN KEY ("tenantId", "ownerStudentId") REFERENCES "Student"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectConcept" ADD CONSTRAINT "SubjectConcept_tenantId_trackId_fkey" FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningSkill" ADD CONSTRAINT "LearningSkill_tenantId_trackId_fkey" FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonConcept" ADD CONSTRAINT "LessonConcept_tenantId_trackId_nodeId_version_fkey" FOREIGN KEY ("tenantId", "trackId", "nodeId", "version") REFERENCES "LessonVersion"("tenantId", "trackId", "nodeId", "version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonConcept" ADD CONSTRAINT "LessonConcept_tenantId_trackId_conceptId_fkey" FOREIGN KEY ("tenantId", "trackId", "conceptId") REFERENCES "SubjectConcept"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonSkill" ADD CONSTRAINT "LessonSkill_tenantId_trackId_nodeId_version_fkey" FOREIGN KEY ("tenantId", "trackId", "nodeId", "version") REFERENCES "LessonVersion"("tenantId", "trackId", "nodeId", "version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonSkill" ADD CONSTRAINT "LessonSkill_tenantId_trackId_skillId_fkey" FOREIGN KEY ("tenantId", "trackId", "skillId") REFERENCES "LearningSkill"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnowledgeLink" ADD CONSTRAINT "KnowledgeLink_tenantId_trackId_fromConceptId_fkey" FOREIGN KEY ("tenantId", "trackId", "fromConceptId") REFERENCES "SubjectConcept"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnowledgeLink" ADD CONSTRAINT "KnowledgeLink_tenantId_trackId_toConceptId_fkey" FOREIGN KEY ("tenantId", "trackId", "toConceptId") REFERENCES "SubjectConcept"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectQuestion" ADD CONSTRAINT "SubjectQuestion_tenantId_trackId_fkey" FOREIGN KEY ("tenantId", "trackId") REFERENCES "Track"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionConcept" ADD CONSTRAINT "QuestionConcept_tenantId_trackId_questionId_fkey" FOREIGN KEY ("tenantId", "trackId", "questionId") REFERENCES "SubjectQuestion"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionConcept" ADD CONSTRAINT "QuestionConcept_tenantId_trackId_conceptId_fkey" FOREIGN KEY ("tenantId", "trackId", "conceptId") REFERENCES "SubjectConcept"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonQuestion" ADD CONSTRAINT "LessonQuestion_tenantId_trackId_nodeId_version_fkey" FOREIGN KEY ("tenantId", "trackId", "nodeId", "version") REFERENCES "LessonVersion"("tenantId", "trackId", "nodeId", "version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonQuestion" ADD CONSTRAINT "LessonQuestion_tenantId_trackId_questionId_fkey" FOREIGN KEY ("tenantId", "trackId", "questionId") REFERENCES "SubjectQuestion"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonSession" ADD CONSTRAINT "LessonSession_tenantId_enrollmentId_trackId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId") REFERENCES "Enrollment"("tenantId", "id", "trackId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonSession" ADD CONSTRAINT "LessonSession_tenantId_trackId_nodeId_lessonVersion_fkey" FOREIGN KEY ("tenantId", "trackId", "nodeId", "lessonVersion") REFERENCES "LessonVersion"("tenantId", "trackId", "nodeId", "version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonEvent" ADD CONSTRAINT "LessonEvent_tenantId_sessionId_fkey" FOREIGN KEY ("tenantId", "sessionId") REFERENCES "LessonSession"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_tenantId_trackId_questionId_fkey" FOREIGN KEY ("tenantId", "trackId", "questionId") REFERENCES "SubjectQuestion"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_tenantId_trackId_lessonSessionId_fkey" FOREIGN KEY ("tenantId", "trackId", "lessonSessionId") REFERENCES "LessonSession"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_tenantId_trackId_openingVivaId_fkey" FOREIGN KEY ("tenantId", "trackId", "openingVivaId") REFERENCES "OpeningViva"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_tenantId_trackId_repairSessionId_fkey" FOREIGN KEY ("tenantId", "trackId", "repairSessionId") REFERENCES "RepairSession"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MindMapSubmission" ADD CONSTRAINT "MindMapSubmission_tenantId_sessionId_fkey" FOREIGN KEY ("tenantId", "sessionId") REFERENCES "LessonSession"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NodeCompletion" ADD CONSTRAINT "NodeCompletion_tenantId_enrollmentId_trackId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId") REFERENCES "Enrollment"("tenantId", "id", "trackId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NodeCompletion" ADD CONSTRAINT "NodeCompletion_tenantId_trackId_nodeId_fkey" FOREIGN KEY ("tenantId", "trackId", "nodeId") REFERENCES "LessonNode"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompletionReceipt" ADD CONSTRAINT "CompletionReceipt_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompletionReceipt" ADD CONSTRAINT "CompletionReceipt_tenantId_enrollmentId_trackId_nodeId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId", "nodeId") REFERENCES "NodeCompletion"("tenantId", "enrollmentId", "trackId", "nodeId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompletionReceipt" ADD CONSTRAINT "CompletionReceipt_tenantId_enrollmentId_trackId_nodeId_ses_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId", "nodeId", "sessionId") REFERENCES "LessonSession"("tenantId", "enrollmentId", "trackId", "nodeId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewCard" ADD CONSTRAINT "ReviewCard_tenantId_trackId_conceptId_fkey" FOREIGN KEY ("tenantId", "trackId", "conceptId") REFERENCES "SubjectConcept"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewCard" ADD CONSTRAINT "ReviewCard_tenantId_trackId_questionId_fkey" FOREIGN KEY ("tenantId", "trackId", "questionId") REFERENCES "SubjectQuestion"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FsrsCard" ADD CONSTRAINT "FsrsCard_tenantId_enrollmentId_trackId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId") REFERENCES "Enrollment"("tenantId", "id", "trackId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FsrsCard" ADD CONSTRAINT "FsrsCard_tenantId_trackId_cardId_fkey" FOREIGN KEY ("tenantId", "trackId", "cardId") REFERENCES "ReviewCard"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FsrsReview" ADD CONSTRAINT "FsrsReview_tenantId_enrollmentId_trackId_cardId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId", "cardId") REFERENCES "FsrsCard"("tenantId", "enrollmentId", "trackId", "cardId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConceptMastery" ADD CONSTRAINT "ConceptMastery_tenantId_enrollmentId_trackId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId") REFERENCES "Enrollment"("tenantId", "id", "trackId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConceptMastery" ADD CONSTRAINT "ConceptMastery_tenantId_trackId_conceptId_fkey" FOREIGN KEY ("tenantId", "trackId", "conceptId") REFERENCES "SubjectConcept"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillEvidence" ADD CONSTRAINT "SkillEvidence_tenantId_enrollmentId_trackId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId") REFERENCES "Enrollment"("tenantId", "id", "trackId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillEvidence" ADD CONSTRAINT "SkillEvidence_tenantId_trackId_skillId_fkey" FOREIGN KEY ("tenantId", "trackId", "skillId") REFERENCES "LearningSkill"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillEvidence" ADD CONSTRAINT "SkillEvidence_tenantId_trackId_conceptId_fkey" FOREIGN KEY ("tenantId", "trackId", "conceptId") REFERENCES "SubjectConcept"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillReinforcement" ADD CONSTRAINT "SkillReinforcement_tenantId_enrollmentId_trackId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId") REFERENCES "Enrollment"("tenantId", "id", "trackId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillReinforcement" ADD CONSTRAINT "SkillReinforcement_tenantId_trackId_skillId_fkey" FOREIGN KEY ("tenantId", "trackId", "skillId") REFERENCES "LearningSkill"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyDay" ADD CONSTRAINT "StudyDay_tenantId_enrollmentId_trackId_studentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId", "studentId") REFERENCES "Enrollment"("tenantId", "id", "trackId", "studentId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FocusInterval" ADD CONSTRAINT "FocusInterval_tenantId_studyDayId_fkey" FOREIGN KEY ("tenantId", "studyDayId") REFERENCES "StudyDay"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OpeningViva" ADD CONSTRAINT "OpeningViva_tenantId_trackId_studyDayId_fkey" FOREIGN KEY ("tenantId", "trackId", "studyDayId") REFERENCES "StudyDay"("tenantId", "trackId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TargetChangeRequest" ADD CONSTRAINT "TargetChangeRequest_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TargetChangeRequest" ADD CONSTRAINT "TargetChangeRequest_tenantId_reviewedByUserId_fkey" FOREIGN KEY ("tenantId", "reviewedByUserId") REFERENCES "Membership"("tenantId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtLot" ADD CONSTRAINT "DebtLot_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtLot" ADD CONSTRAINT "DebtLot_tenantId_enrollmentId_studyDayId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "studyDayId") REFERENCES "StudyDay"("tenantId", "enrollmentId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtEntry" ADD CONSTRAINT "DebtEntry_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtEntry" ADD CONSTRAINT "DebtEntry_tenantId_enrollmentId_lotId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "lotId") REFERENCES "DebtLot"("tenantId", "enrollmentId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtUnlockGrant" ADD CONSTRAINT "DebtUnlockGrant_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtUnlockGrant" ADD CONSTRAINT "DebtUnlockGrant_tenantId_issuedByUserId_fkey" FOREIGN KEY ("tenantId", "issuedByUserId") REFERENCES "Membership"("tenantId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepairSession" ADD CONSTRAINT "RepairSession_tenantId_enrollmentId_trackId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "trackId") REFERENCES "Enrollment"("tenantId", "id", "trackId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardPolicy" ADD CONSTRAINT "RewardPolicy_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChestOdds" ADD CONSTRAINT "ChestOdds_tenantId_policyVersion_fkey" FOREIGN KEY ("tenantId", "policyVersion") REFERENCES "RewardPolicy"("tenantId", "version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardCardDefinition" ADD CONSTRAINT "RewardCardDefinition_tenantId_policyVersion_fkey" FOREIGN KEY ("tenantId", "policyVersion") REFERENCES "RewardPolicy"("tenantId", "version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyEffortSnapshot" ADD CONSTRAINT "WeeklyEffortSnapshot_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyEffortSnapshot" ADD CONSTRAINT "WeeklyEffortSnapshot_tenantId_policyVersion_fkey" FOREIGN KEY ("tenantId", "policyVersion") REFERENCES "RewardPolicy"("tenantId", "version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChestEntitlement" ADD CONSTRAINT "ChestEntitlement_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChestEntitlement" ADD CONSTRAINT "ChestEntitlement_tenantId_enrollmentId_receiptId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "receiptId") REFERENCES "CompletionReceipt"("tenantId", "enrollmentId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChestEntitlement" ADD CONSTRAINT "ChestEntitlement_tenantId_enrollmentId_effortSnapshotId_po_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "effortSnapshotId", "policyVersion") REFERENCES "WeeklyEffortSnapshot"("tenantId", "enrollmentId", "id", "policyVersion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChestOpening" ADD CONSTRAINT "ChestOpening_tenantId_enrollmentId_entitlementId_policyVer_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "entitlementId", "policyVersion") REFERENCES "ChestEntitlement"("tenantId", "enrollmentId", "id", "policyVersion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChestOpening" ADD CONSTRAINT "ChestOpening_tenantId_policyVersion_rarity_fkey" FOREIGN KEY ("tenantId", "policyVersion", "rarity") REFERENCES "RewardCardDefinition"("tenantId", "policyVersion", "rarity") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurrencyEntry" ADD CONSTRAINT "CurrencyEntry_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerkGrant" ADD CONSTRAINT "PerkGrant_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerkGrant" ADD CONSTRAINT "PerkGrant_tenantId_enrollmentId_chestOpeningId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "chestOpeningId") REFERENCES "ChestOpening"("tenantId", "enrollmentId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerkUse" ADD CONSTRAINT "PerkUse_tenantId_enrollmentId_grantId_fkey" FOREIGN KEY ("tenantId", "enrollmentId", "grantId") REFERENCES "PerkGrant"("tenantId", "enrollmentId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Prize" ADD CONSTRAINT "Prize_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrizeVoucher" ADD CONSTRAINT "PrizeVoucher_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrizeVoucher" ADD CONSTRAINT "PrizeVoucher_tenantId_prizeId_fkey" FOREIGN KEY ("tenantId", "prizeId") REFERENCES "Prize"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrizeVoucher" ADD CONSTRAINT "PrizeVoucher_tenantId_fulfilledByUserId_fkey" FOREIGN KEY ("tenantId", "fulfilledByUserId") REFERENCES "Membership"("tenantId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BioCheckIn" ADD CONSTRAINT "BioCheckIn_tenantId_studyDayId_fkey" FOREIGN KEY ("tenantId", "studyDayId") REFERENCES "StudyDay"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CognitiveSnapshot" ADD CONSTRAINT "CognitiveSnapshot_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MentorAudit" ADD CONSTRAINT "MentorAudit_tenantId_enrollmentId_fkey" FOREIGN KEY ("tenantId", "enrollmentId") REFERENCES "Enrollment"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerEvidence" ADD CONSTRAINT "CareerEvidence_tenantId_studentId_fkey" FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerSynthesis" ADD CONSTRAINT "CareerSynthesis_tenantId_studentId_fkey" FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerSynthesisEvidence" ADD CONSTRAINT "CareerSynthesisEvidence_tenantId_studentId_epoch_synthesis_fkey" FOREIGN KEY ("tenantId", "studentId", "epoch", "synthesisId") REFERENCES "CareerSynthesis"("tenantId", "studentId", "epoch", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerSynthesisEvidence" ADD CONSTRAINT "CareerSynthesisEvidence_tenantId_studentId_epoch_evidenceI_fkey" FOREIGN KEY ("tenantId", "studentId", "epoch", "evidenceId") REFERENCES "CareerEvidence"("tenantId", "studentId", "epoch", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerDossier" ADD CONSTRAINT "CareerDossier_tenantId_studentId_fkey" FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerDossier" ADD CONSTRAINT "CareerDossier_tenantId_studentId_synthesisId_fkey" FOREIGN KEY ("tenantId", "studentId", "synthesisId") REFERENCES "CareerSynthesis"("tenantId", "studentId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerDossier" ADD CONSTRAINT "CareerDossier_tenantId_studentId_pdfAssetId_fkey" FOREIGN KEY ("tenantId", "studentId", "pdfAssetId") REFERENCES "BlobAsset"("tenantId", "ownerStudentId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerDossier" ADD CONSTRAINT "CareerDossier_tenantId_publishedByUserId_fkey" FOREIGN KEY ("tenantId", "publishedByUserId") REFERENCES "Membership"("tenantId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParentReportGrant" ADD CONSTRAINT "ParentReportGrant_tenantId_studentId_fkey" FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParentContextTag" ADD CONSTRAINT "ParentContextTag_tenantId_studentId_grantId_fkey" FOREIGN KEY ("tenantId", "studentId", "grantId") REFERENCES "ParentReportGrant"("tenantId", "studentId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParentContextTag" ADD CONSTRAINT "ParentContextTag_tenantId_studentId_studyDayId_fkey" FOREIGN KEY ("tenantId", "studentId", "studyDayId") REFERENCES "StudyDay"("tenantId", "studentId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiCall" ADD CONSTRAINT "AiCall_tenantId_studentId_fkey" FOREIGN KEY ("tenantId", "studentId") REFERENCES "Student"("tenantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiCall" ADD CONSTRAINT "AiCall_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobRun" ADD CONSTRAINT "JobRun_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutboxEvent" ADD CONSTRAINT "OutboxEvent_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebhookReceipt" ADD CONSTRAINT "WebhookReceipt_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_tenantId_actorUserId_fkey" FOREIGN KEY ("tenantId", "actorUserId") REFERENCES "Membership"("tenantId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResetOperation" ADD CONSTRAINT "ResetOperation_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
