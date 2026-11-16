-- PostgreSQL invariants not expressible in Prisma 7 schema syntax.
-- Transaction/domain authorization remains in the later scoped modules.
BEGIN;

ALTER TABLE "Tenant" ADD CONSTRAINT "Tenant_v1_check_1" CHECK ("activeEpoch" > 0);
ALTER TABLE "Tenant" ADD CONSTRAINT "Tenant_v1_check_2" CHECK ("timezone" = 'Asia/Kolkata');
ALTER TABLE "Student" ADD CONSTRAINT "Student_v1_check_1" CHECK ("onboardingAt" IS NULL OR ("schoolLevel" IS NOT NULL AND cardinality("hobbies") = 3 AND "biggestStudyStruggle" IS NOT NULL AND length(btrim("biggestStudyStruggle")) > 0));
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_v1_check_1" CHECK ("epoch" > 0);
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_v1_check_2" CHECK ("dailyTargetMinutes" IN (60, 90, 120, 180));
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_v1_check_3" CHECK ("accumulatedDebtSeconds" BETWEEN 0 AND 21600);
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_v1_check_4" CHECK ("streakDays" >= 0 AND "actualConsistencyDays" >= 0 AND "earnBackRunDays" BETWEEN 0 AND 2 AND "version" >= 0);
ALTER TABLE "Track" ADD CONSTRAINT "Track_v1_check_1" CHECK ("pathRevision" > 0);
ALTER TABLE "Chapter" ADD CONSTRAINT "Chapter_v1_check_1" CHECK ("position" >= 0);
ALTER TABLE "LessonNode" ADD CONSTRAINT "LessonNode_v1_check_1" CHECK ("position" >= 0);
ALTER TABLE "LessonNode" ADD CONSTRAINT "LessonNode_v1_check_2" CHECK ("publishedVersion" IS NULL OR "publishedVersion" > 0);
ALTER TABLE "LessonNode" ADD CONSTRAINT "LessonNode_v1_check_3" CHECK (("isSideQuest" AND "anchorNodeId" IS NOT NULL AND "anchorNodeId" <> "id") OR (NOT "isSideQuest" AND "anchorNodeId" IS NULL));
ALTER TABLE "LessonNode" ADD CONSTRAINT "LessonNode_v1_check_4" CHECK ("archetype" <> 'career_brain_game' OR "isSideQuest");
ALTER TABLE "LessonVersion" ADD CONSTRAINT "LessonVersion_v1_check_1" CHECK ("version" > 0 AND "contractVersion" > 0 AND "blockCount" > 0 AND "baseXp" >= 0);
ALTER TABLE "LessonVersion" ADD CONSTRAINT "LessonVersion_v1_check_2" CHECK (NOT "askVipCareerQuestions" OR ("careerProbes" IS NOT NULL AND jsonb_typeof("careerProbes") = 'array' AND jsonb_array_length("careerProbes") BETWEEN 3 AND 5));
ALTER TABLE "BlobAsset" ADD CONSTRAINT "BlobAsset_v1_check_1" CHECK ("byteLength" >= 0);
ALTER TABLE "BlobAsset" ADD CONSTRAINT "BlobAsset_v1_check_2" CHECK (("visibility" = 'private_student' AND "ownerStudentId" IS NOT NULL) OR ("visibility" <> 'private_student' AND "ownerStudentId" IS NULL));
ALTER TABLE "SubjectQuestion" ADD CONSTRAINT "SubjectQuestion_v1_check_1" CHECK ("cognitiveLevel" BETWEEN 1 AND 5);
ALTER TABLE "SubjectQuestion" ADD CONSTRAINT "SubjectQuestion_v1_check_2" CHECK ("irtDifficulty" > '-Infinity'::float8 AND "irtDifficulty" < 'Infinity'::float8);
ALTER TABLE "SubjectQuestion" ADD CONSTRAINT "SubjectQuestion_v1_check_3" CHECK ("irtDiscrimination" > 0 AND "irtDiscrimination" < 'Infinity'::float8);
ALTER TABLE "LessonQuestion" ADD CONSTRAINT "LessonQuestion_v1_check_1" CHECK ("position" >= 0);
ALTER TABLE "LessonSession" ADD CONSTRAINT "LessonSession_v1_check_1" CHECK ("currentBlockIndex" >= 0 AND "lastSequence" >= -1);
ALTER TABLE "LessonSession" ADD CONSTRAINT "LessonSession_v1_check_2" CHECK ("expiresAt" > "startedAt");
ALTER TABLE "LessonSession" ADD CONSTRAINT "LessonSession_v1_check_3" CHECK ("endedAt" IS NULL OR "endedAt" >= "startedAt");
ALTER TABLE "LessonEvent" ADD CONSTRAINT "LessonEvent_v1_check_1" CHECK ("sequence" >= 0 AND "schemaVersion" > 0);
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_v1_check_1" CHECK (num_nonnulls("lessonSessionId", "openingVivaId", "repairSessionId") = 1);
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_v1_check_2" CHECK ("hintCount" >= 0 AND "latencyMs" BETWEEN 0 AND 86400000);
ALTER TABLE "MindMapSubmission" ADD CONSTRAINT "MindMapSubmission_v1_check_1" CHECK ("hintCount" >= 0);
ALTER TABLE "CompletionReceipt" ADD CONSTRAINT "CompletionReceipt_v1_check_1" CHECK ("xpAwarded" >= 0 AND "xpMultiplier" IN (1, 2) AND "outcomeVersion" > 0);
ALTER TABLE "CompletionReceipt" ADD CONSTRAINT "CompletionReceipt_v1_check_2" CHECK (NOT "isReplay" OR "xpAwarded" = 0);
ALTER TABLE "FsrsCard" ADD CONSTRAINT "FsrsCard_v1_check_1" CHECK ("stabilityDays" >= 0 AND "stabilityDays" < 'Infinity'::float8 AND "difficulty" BETWEEN 1 AND 10);
ALTER TABLE "FsrsCard" ADD CONSTRAINT "FsrsCard_v1_check_2" CHECK ("scheduledDays" >= 0 AND "reps" >= 0 AND "lapses" >= 0 AND "consecutiveUnassistedCorrect" BETWEEN 0 AND 3 AND "version" >= 0);
ALTER TABLE "FsrsReview" ADD CONSTRAINT "FsrsReview_v1_check_1" CHECK ("rating" BETWEEN 1 AND 4 AND "hintCount" >= 0);
ALTER TABLE "FsrsReview" ADD CONSTRAINT "FsrsReview_v1_check_2" CHECK ("stabilityBefore" >= 0 AND "stabilityBefore" < 'Infinity'::float8 AND "stabilityAfter" >= 0 AND "stabilityAfter" < 'Infinity'::float8 AND "difficultyAfter" BETWEEN 1 AND 10);
ALTER TABLE "ConceptMastery" ADD CONSTRAINT "ConceptMastery_v1_check_1" CHECK ("evidenceCount" >= 0 AND "unassistedCount" BETWEEN 0 AND "evidenceCount");
ALTER TABLE "ConceptMastery" ADD CONSTRAINT "ConceptMastery_v1_check_2" CHECK ("score" IS NULL OR "score" BETWEEN 0 AND 100);
ALTER TABLE "StudyDay" ADD CONSTRAINT "StudyDay_v1_check_1" CHECK ("targetSeconds" IN (3600, 5400, 7200, 10800));
ALTER TABLE "StudyDay" ADD CONSTRAINT "StudyDay_v1_check_2" CHECK ("openingDebtSeconds" BETWEEN 0 AND 21600 AND "catchUpSeconds" = LEAST(600, "openingDebtSeconds"));
ALTER TABLE "StudyDay" ADD CONSTRAINT "StudyDay_v1_check_3" CHECK ("inAppSeconds" BETWEEN 0 AND 86400 AND "effectiveSeconds" BETWEEN 0 AND "inAppSeconds");
ALTER TABLE "StudyDay" ADD CONSTRAINT "StudyDay_v1_check_4" CHECK ("closingDebtSeconds" IS NULL OR "closingDebtSeconds" BETWEEN 0 AND 21600);
ALTER TABLE "FocusInterval" ADD CONSTRAINT "FocusInterval_v1_check_1" CHECK ("endedAt" >= "startedAt");
ALTER TABLE "FocusInterval" ADD CONSTRAINT "FocusInterval_v1_check_2" CHECK ("inAppSeconds" >= 0 AND "effectiveSeconds" BETWEEN 0 AND "inAppSeconds" AND "inAppSeconds" <= EXTRACT(EPOCH FROM ("endedAt" - "startedAt")));
ALTER TABLE "TargetChangeRequest" ADD CONSTRAINT "TargetChangeRequest_v1_check_1" CHECK ("requestedMinutes" IN (90, 120, 180));
ALTER TABLE "DebtLot" ADD CONSTRAINT "DebtLot_v1_check_1" CHECK ("originalSeconds" > 0 AND "remainingSeconds" BETWEEN 0 AND "originalSeconds");
ALTER TABLE "DebtEntry" ADD CONSTRAINT "DebtEntry_v1_check_1" CHECK ("deltaSeconds" <> 0);
ALTER TABLE "DebtUnlockGrant" ADD CONSTRAINT "DebtUnlockGrant_v1_check_1" CHECK ("debtBeforeSeconds" BETWEEN 0 AND 21600 AND "debtAfterSeconds" BETWEEN 0 AND 21600);
ALTER TABLE "DebtUnlockGrant" ADD CONSTRAINT "DebtUnlockGrant_v1_check_2" CHECK ("kind" <> 'prove_it_48_hours' OR ("expiresAt" IS NOT NULL AND "expiresAt" = "issuedAt" + interval '48 hours'));
ALTER TABLE "RewardPolicy" ADD CONSTRAINT "RewardPolicy_v1_check_1" CHECK ("version" > 0 AND "focusWeightBps" = 4000 AND "streakWeightBps" = 3500 AND "masteryWeightBps" = 2500);
ALTER TABLE "ChestOdds" ADD CONSTRAINT "ChestOdds_v1_check_1" CHECK ("probabilityBps" BETWEEN 0 AND 10000);
ALTER TABLE "ChestOdds" ADD CONSTRAINT "ChestOdds_v1_check_2" CHECK ("rarity" <> 'legendary' OR "probabilityBps" <= 1200);
ALTER TABLE "RewardCardDefinition" ADD CONSTRAINT "RewardCardDefinition_v1_check_1" CHECK (("rarity" = 'common' AND ("cardPoints", "studySparks", "xpSurgeUses", "streakShields") = (10, 10, 0, 0)) OR ("rarity" = 'rare' AND ("cardPoints", "studySparks", "xpSurgeUses", "streakShields") = (30, 25, 2, 0)) OR ("rarity" = 'epic' AND ("cardPoints", "studySparks", "xpSurgeUses", "streakShields") = (75, 60, 0, 1)) OR ("rarity" = 'legendary' AND ("cardPoints", "studySparks", "xpSurgeUses", "streakShields") = (200, 150, 2, 1)));
ALTER TABLE "WeeklyEffortSnapshot" ADD CONSTRAINT "WeeklyEffortSnapshot_v1_check_1" CHECK ("windowEnd" >= "windowStart");
ALTER TABLE "WeeklyEffortSnapshot" ADD CONSTRAINT "WeeklyEffortSnapshot_v1_check_2" CHECK ("effectiveFocusPct" BETWEEN 0 AND 100 AND "streakConsistencyPct" BETWEEN 0 AND 100 AND "unassistedMasteryPct" BETWEEN 0 AND 100 AND "effortScore" BETWEEN 0 AND 100);
ALTER TABLE "WeeklyEffortSnapshot" ADD CONSTRAINT "WeeklyEffortSnapshot_v1_check_3" CHECK (("tier" = 'bronze' AND "effortScore" < 50) OR ("tier" = 'silver' AND "effortScore" >= 50 AND "effortScore" < 75) OR ("tier" = 'gold' AND "effortScore" >= 75 AND "effortScore" < 90) OR ("tier" = 'diamond' AND "effortScore" >= 90));
ALTER TABLE "ChestOpening" ADD CONSTRAINT "ChestOpening_v1_check_1" CHECK ("randomDrawBps" BETWEEN 0 AND 9999);
ALTER TABLE "CurrencyEntry" ADD CONSTRAINT "CurrencyEntry_v1_check_1" CHECK ("delta" <> 0);
ALTER TABLE "CurrencyEntry" ADD CONSTRAINT "CurrencyEntry_v1_check_2" CHECK ("currency" = 'study_sparks' OR "delta" > 0);
ALTER TABLE "PerkGrant" ADD CONSTRAINT "PerkGrant_v1_check_1" CHECK (("kind" = 'xp_surge' AND "totalUses" = 2) OR ("kind" = 'streak_freeze' AND "totalUses" = 1));
ALTER TABLE "Prize" ADD CONSTRAINT "Prize_v1_check_1" CHECK ("sparksCost" > 0 AND "stockAvailable" >= 0 AND "version" >= 0);
ALTER TABLE "PrizeVoucher" ADD CONSTRAINT "PrizeVoucher_v1_check_1" CHECK ("sparksCharged" > 0);
ALTER TABLE "PrizeVoucher" ADD CONSTRAINT "PrizeVoucher_v1_check_2" CHECK (("status" = 'pending' AND "fulfilledAt" IS NULL AND "cancelledAt" IS NULL AND "fulfilledByUserId" IS NULL) OR ("status" = 'fulfilled' AND "fulfilledAt" IS NOT NULL AND "fulfilledByUserId" IS NOT NULL AND "cancelledAt" IS NULL) OR ("status" = 'cancelled' AND "cancelledAt" IS NOT NULL AND "fulfilledAt" IS NULL AND "fulfilledByUserId" IS NULL));
ALTER TABLE "BioCheckIn" ADD CONSTRAINT "BioCheckIn_v1_check_1" CHECK ("measuredSteps" IS NULL OR "measuredSteps" >= 0);
ALTER TABLE "BioCheckIn" ADD CONSTRAINT "BioCheckIn_v1_check_2" CHECK ("sensorAvailability" = 'available' OR "measuredSteps" IS NULL);
ALTER TABLE "BioCheckIn" ADD CONSTRAINT "BioCheckIn_v1_check_3" CHECK ("reactionSampleCount" >= 0);
ALTER TABLE "BioCheckIn" ADD CONSTRAINT "BioCheckIn_v1_check_4" CHECK ("confidence" IS NULL OR "confidence" BETWEEN 0 AND 1);
ALTER TABLE "CognitiveSnapshot" ADD CONSTRAINT "CognitiveSnapshot_v1_check_1" CHECK ("confidence" IS NULL OR "confidence" BETWEEN 0 AND 1);
ALTER TABLE "CognitiveSnapshot" ADD CONSTRAINT "CognitiveSnapshot_v1_check_2" CHECK ("tierSnapshot" <> 'regular_mcq' OR "voiceSynthesisScore" IS NULL);
ALTER TABLE "MentorAudit" ADD CONSTRAINT "MentorAudit_v1_check_1" CHECK ("effectiveSecondsAnalyzed" >= 0);
ALTER TABLE "CareerEvidence" ADD CONSTRAINT "CareerEvidence_v1_check_1" CHECK ("epoch" > 0 AND "schemaVersion" > 0);
ALTER TABLE "CareerSynthesis" ADD CONSTRAINT "CareerSynthesis_v1_check_1" CHECK ("epoch" > 0 AND "evidenceCount" > 0 AND "confidence" BETWEEN 0 AND 1);
ALTER TABLE "CareerDossier" ADD CONSTRAINT "CareerDossier_v1_check_1" CHECK ("version" > 0);
ALTER TABLE "CareerDossier" ADD CONSTRAINT "CareerDossier_v1_check_2" CHECK (("publishedAt" IS NULL) = ("publishedByUserId" IS NULL));
ALTER TABLE "CareerDossier" ADD CONSTRAINT "CareerDossier_v1_check_3" CHECK ("revokedAt" IS NULL OR "publishedAt" IS NOT NULL);
ALTER TABLE "ParentReportGrant" ADD CONSTRAINT "ParentReportGrant_v1_check_1" CHECK ("expiresAt" > "rotatedAt");
ALTER TABLE "AiCall" ADD CONSTRAINT "AiCall_v1_check_1" CHECK (("inputTokens" IS NULL OR "inputTokens" >= 0) AND ("outputTokens" IS NULL OR "outputTokens" >= 0) AND ("durationSeconds" IS NULL OR "durationSeconds" >= 0) AND ("costMicrounits" IS NULL OR "costMicrounits" >= 0));
ALTER TABLE "JobRun" ADD CONSTRAINT "JobRun_v1_check_1" CHECK ("epoch" > 0 AND "attempts" >= 0);
ALTER TABLE "OutboxEvent" ADD CONSTRAINT "OutboxEvent_v1_check_1" CHECK ("attempts" >= 0);
ALTER TABLE "ResetOperation" ADD CONSTRAINT "ResetOperation_v1_check_1" CHECK ("fromEpoch" > 0 AND "toEpoch" = "fromEpoch" + 1);

CREATE UNIQUE INDEX "CompletionReceipt_one_first_award" ON "CompletionReceipt" ("tenantId", "enrollmentId", "trackId", "nodeId") WHERE NOT "isReplay";
CREATE UNIQUE INDEX "TargetChangeRequest_one_open" ON "TargetChangeRequest" ("tenantId", "enrollmentId") WHERE "status" IN ('pending', 'approved');
-- Expired invitations must be revoked before replacing them (no volatile clock predicate).
CREATE UNIQUE INDEX "TeacherInvitation_one_open" ON "TeacherInvitation" ("tenantId", "normalizedEmail") WHERE "acceptedAt" IS NULL AND "revokedAt" IS NULL;
CREATE UNIQUE INDEX "DebtUnlockGrant_one_active_pass" ON "DebtUnlockGrant" ("tenantId", "enrollmentId") WHERE "kind" = 'prove_it_48_hours' AND "status" = 'active';

-- Reordering can defer uniqueness for the duration of one transaction.
DROP INDEX "Chapter_tenantId_trackId_position_key";
ALTER TABLE "Chapter" ADD CONSTRAINT "Chapter_tenantId_trackId_position_key" UNIQUE ("tenantId", "trackId", "position") DEFERRABLE INITIALLY IMMEDIATE;
DROP INDEX "LessonNode_tenantId_trackId_position_key";
ALTER TABLE "LessonNode" ADD CONSTRAINT "LessonNode_tenantId_trackId_position_key" UNIQUE ("tenantId", "trackId", "position") DEFERRABLE INITIALLY IMMEDIATE;

CREATE FUNCTION v1_reject_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only; create a new version or compensating record', TG_TABLE_NAME USING ERRCODE = '23514';
END $$;

DO $$ DECLARE relation_name text; BEGIN
  FOREACH relation_name IN ARRAY ARRAY['CompletionReceipt', 'NodeCompletion', 'DebtEntry', 'CurrencyEntry',
    'FsrsReview', 'LessonEvent', 'QuestionAttempt', 'SkillEvidence', 'CareerEvidence', 'CareerSynthesis',
    'CareerSynthesisEvidence', 'AuditEvent', 'WeeklyEffortSnapshot', 'ChestOpening', 'ChestEntitlement',
    'PerkGrant', 'PerkUse', 'LessonVersion', 'SubjectQuestion'] LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION v1_reject_mutation()', relation_name || '_append_only', relation_name);
  END LOOP;
END $$;

-- Deferred checks permit atomic tenant + founder-membership creation, but never
-- a committed tenant without its active owner or a Student with a teacher role.
CREATE FUNCTION v1_check_memberships() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE scope_id text; BEGIN
  scope_id := CASE WHEN TG_TABLE_NAME = 'Tenant' THEN COALESCE(to_jsonb(NEW)->>'id', to_jsonb(OLD)->>'id')
                   ELSE COALESCE(to_jsonb(NEW)->>'tenantId', to_jsonb(OLD)->>'tenantId') END;
  IF EXISTS (SELECT 1 FROM "Tenant" t WHERE t.id = scope_id AND NOT EXISTS (
    SELECT 1 FROM "Membership" m WHERE m."tenantId" = t.id AND m."userId" = t."ownerUserId"
      AND m.role = 'admin_teacher' AND m."revokedAt" IS NULL)) THEN
    RAISE EXCEPTION 'Tenant must retain an active admin_teacher owner' USING ERRCODE = '23514';
  END IF;
  IF EXISTS (SELECT 1 FROM "Student" s JOIN "Membership" m ON (m."tenantId", m."userId") = (s."tenantId", s."userId")
    WHERE s."tenantId" = scope_id AND m.role <> 'student') THEN
    RAISE EXCEPTION 'Student must reference a student membership' USING ERRCODE = '23514';
  END IF;
  RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER "Tenant_owner_membership" AFTER INSERT OR UPDATE ON "Tenant" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION v1_check_memberships();
CREATE CONSTRAINT TRIGGER "Membership_role_integrity" AFTER INSERT OR UPDATE OR DELETE ON "Membership" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION v1_check_memberships();
CREATE CONSTRAINT TRIGGER "Student_role_integrity" AFTER INSERT OR UPDATE ON "Student" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION v1_check_memberships();

CREATE FUNCTION v1_check_node() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."isSideQuest" AND NOT EXISTS (SELECT 1 FROM "LessonNode" n WHERE
    (n."tenantId", n."trackId", n.id) = (NEW."tenantId", NEW."trackId", NEW."anchorNodeId") AND NOT n."isSideQuest") THEN
    RAISE EXCEPTION 'Side quest requires a main-path anchor' USING ERRCODE = '23514';
  END IF;
  IF NEW."isSideQuest" AND EXISTS (SELECT 1 FROM "LessonNode" n WHERE
    (n."tenantId", n."trackId", n."anchorNodeId") = (NEW."tenantId", NEW."trackId", NEW.id)) THEN
    RAISE EXCEPTION 'A side-quest anchor cannot itself become a side quest' USING ERRCODE = '23514';
  END IF;
  IF NEW.status = 'published' AND (NEW."publishedVersion" IS NULL OR NOT EXISTS (
    SELECT 1 FROM "LessonVersion" v JOIN "BlobAsset" a ON (a."tenantId", a.id) = (v."tenantId", v."assetId")
    WHERE (v."tenantId", v."trackId", v."nodeId", v.version) = (NEW."tenantId", NEW."trackId", NEW.id, NEW."publishedVersion")
      AND a.visibility = 'public_lesson' AND a."contentType" = 'text/html' AND a."deletedAt" IS NULL)) THEN
    RAISE EXCEPTION 'Published node requires a public lesson HTML version' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER "LessonNode_publication_guard" BEFORE INSERT OR UPDATE ON "LessonNode" FOR EACH ROW EXECUTE FUNCTION v1_check_node();

CREATE FUNCTION v1_check_asset_reference() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM "BlobAsset" a WHERE a."tenantId" = NEW."tenantId"
    AND a.id = COALESCE(to_jsonb(NEW)->>'assetId', to_jsonb(NEW)->>'pdfAssetId') FOR SHARE;
  IF TG_TABLE_NAME = 'LessonVersion' THEN
    IF NOT EXISTS (SELECT 1 FROM "BlobAsset" a WHERE (a."tenantId", a.id) = (NEW."tenantId", NEW."assetId")
      AND a.visibility IN ('public_lesson', 'private_authoring') AND a."contentType" = 'text/html' AND a."deletedAt" IS NULL) THEN
      RAISE EXCEPTION 'Lesson version must reference a lesson HTML asset' USING ERRCODE = '23514';
    END IF;
  ELSE
    IF NOT EXISTS (SELECT 1 FROM "BlobAsset" a WHERE (a."tenantId", a.id, a."ownerStudentId") = (NEW."tenantId", NEW."pdfAssetId", NEW."studentId")
      AND a.visibility = 'private_student' AND a."contentType" = 'application/pdf' AND a."deletedAt" IS NULL) THEN
      RAISE EXCEPTION 'Career dossier must reference a private PDF owned by that child' USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER "LessonVersion_asset_guard" BEFORE INSERT ON "LessonVersion" FOR EACH ROW EXECUTE FUNCTION v1_check_asset_reference();
CREATE TRIGGER "CareerDossier_asset_guard" BEFORE INSERT OR UPDATE ON "CareerDossier" FOR EACH ROW EXECUTE FUNCTION v1_check_asset_reference();

CREATE FUNCTION v1_protect_referenced_asset() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM "LessonVersion" WHERE ("tenantId", "assetId") = (OLD."tenantId", OLD.id))
     OR EXISTS (SELECT 1 FROM "CareerDossier" WHERE ("tenantId", "pdfAssetId") = (OLD."tenantId", OLD.id)) THEN
    RAISE EXCEPTION 'Referenced assets are immutable; create a new asset' USING ERRCODE = '23514';
  END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END $$;
CREATE TRIGGER "BlobAsset_reference_guard" BEFORE UPDATE OR DELETE ON "BlobAsset" FOR EACH ROW EXECUTE FUNCTION v1_protect_referenced_asset();

-- Valid odds are required at first use; a version becomes immutable at that point.
-- Locking the policy serializes first use against concurrent edits of its children.
CREATE FUNCTION v1_guard_reward_policy() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE scope_id text; policy_id integer; tiers_valid integer; BEGIN
  scope_id := COALESCE(NEW."tenantId", OLD."tenantId");
  IF TG_TABLE_NAME = 'RewardPolicy' THEN policy_id := OLD.version;
  ELSE policy_id := COALESCE(NEW."policyVersion", OLD."policyVersion"); END IF;
  PERFORM 1 FROM "RewardPolicy" WHERE ("tenantId", version) = (scope_id, policy_id) FOR UPDATE;
  IF TG_TABLE_NAME = 'WeeklyEffortSnapshot' THEN
    SELECT count(*) INTO tiers_valid FROM (SELECT tier FROM "ChestOdds" WHERE ("tenantId", "policyVersion") = (scope_id, policy_id)
      GROUP BY tier HAVING count(*) = 4 AND sum("probabilityBps") = 10000) valid;
    IF tiers_valid <> 4 OR (SELECT count(*) FROM "RewardCardDefinition" WHERE ("tenantId", "policyVersion") = (scope_id, policy_id)) <> 4 THEN
      RAISE EXCEPTION 'Reward policy requires four complete probability tiers and four card definitions' USING ERRCODE = '23514';
    END IF;
  ELSIF EXISTS (SELECT 1 FROM "WeeklyEffortSnapshot" WHERE ("tenantId", "policyVersion") = (scope_id, policy_id)) THEN
    RAISE EXCEPTION 'Used reward policies are immutable; create a new version' USING ERRCODE = '23514';
  END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END $$;
CREATE TRIGGER "RewardPolicy_frozen" BEFORE UPDATE OR DELETE ON "RewardPolicy" FOR EACH ROW EXECUTE FUNCTION v1_guard_reward_policy();
CREATE TRIGGER "ChestOdds_frozen" BEFORE INSERT OR UPDATE OR DELETE ON "ChestOdds" FOR EACH ROW EXECUTE FUNCTION v1_guard_reward_policy();
CREATE TRIGGER "RewardCardDefinition_frozen" BEFORE INSERT OR UPDATE OR DELETE ON "RewardCardDefinition" FOR EACH ROW EXECUTE FUNCTION v1_guard_reward_policy();
CREATE TRIGGER "WeeklyEffortSnapshot_policy_guard" BEFORE INSERT ON "WeeklyEffortSnapshot" FOR EACH ROW EXECUTE FUNCTION v1_guard_reward_policy();

CREATE FUNCTION v1_check_chest_receipt() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "CompletionReceipt" WHERE ("tenantId", "enrollmentId", id) = (NEW."tenantId", NEW."enrollmentId", NEW."receiptId") AND NOT "isReplay") THEN
    RAISE EXCEPTION 'Replay cannot grant a chest' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER "ChestEntitlement_first_completion" BEFORE INSERT ON "ChestEntitlement" FOR EACH ROW EXECUTE FUNCTION v1_check_chest_receipt();

CREATE FUNCTION v1_check_epoch() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE row_data jsonb := to_jsonb(NEW); actual_epoch integer; current_epoch integer; BEGIN
  SELECT "activeEpoch" INTO current_epoch FROM "Tenant" WHERE id = NEW."tenantId" FOR SHARE;
  IF row_data ? 'epoch' THEN actual_epoch := (row_data ->> 'epoch')::integer;
  ELSE SELECT epoch INTO actual_epoch FROM "Enrollment" WHERE ("tenantId", id) = (NEW."tenantId", row_data ->> 'enrollmentId'); END IF;
  IF actual_epoch IS DISTINCT FROM current_epoch THEN
    RAISE EXCEPTION 'Write belongs to an obsolete learning epoch' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
DO $$ DECLARE relation_name text; BEGIN
  FOREACH relation_name IN ARRAY ARRAY['Enrollment', 'LessonSession', 'NodeCompletion', 'CompletionReceipt', 'StudyDay',
    'RepairSession', 'FsrsCard', 'FsrsReview', 'ConceptMastery', 'SkillEvidence', 'SkillReinforcement',
    'TargetChangeRequest', 'DebtLot', 'DebtEntry', 'DebtUnlockGrant', 'WeeklyEffortSnapshot', 'ChestEntitlement',
    'ChestOpening', 'CurrencyEntry', 'PerkGrant', 'PerkUse', 'PrizeVoucher', 'CognitiveSnapshot', 'MentorAudit',
    'CareerEvidence', 'CareerSynthesis', 'JobRun'] LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE INSERT OR UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION v1_check_epoch()', relation_name || '_current_epoch', relation_name);
  END LOOP;
END $$;

CREATE FUNCTION v1_session_block_bounds() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE block_count integer; BEGIN
  SELECT "blockCount" INTO block_count FROM "LessonVersion" WHERE ("tenantId", "trackId", "nodeId", version) =
    (NEW."tenantId", NEW."trackId", NEW."nodeId", NEW."lessonVersion");
  IF NEW."currentBlockIndex" >= block_count THEN
    RAISE EXCEPTION 'Block index exceeds the pinned lesson version' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER "LessonSession_block_bounds" BEFORE INSERT OR UPDATE ON "LessonSession" FOR EACH ROW EXECUTE FUNCTION v1_session_block_bounds();

-- Scope/version identifiers cannot be moved after creation. Changing a role or
-- publishing a new version is a separate operation, never a reparenting write.
CREATE FUNCTION v1_immutable_scope() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE field_name text; before_row jsonb := to_jsonb(OLD); after_row jsonb := to_jsonb(NEW); BEGIN
  FOREACH field_name IN ARRAY ARRAY['id', 'tenantId', 'trackId', 'studentId', 'enrollmentId',
    'nodeId', 'sessionId', 'policyVersion', 'synthesisId', 'pdfAssetId', 'epoch'] LOOP
    IF before_row ? field_name AND before_row->field_name IS DISTINCT FROM after_row->field_name THEN
      RAISE EXCEPTION 'Immutable scope field: %.%', TG_TABLE_NAME, field_name USING ERRCODE = '23514';
    END IF;
  END LOOP;
  IF TG_TABLE_NAME = 'RewardPolicy' AND before_row->'version' IS DISTINCT FROM after_row->'version' THEN
    RAISE EXCEPTION 'Policy version is immutable' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
DO $$ DECLARE relation_name text; BEGIN
  FOR relation_name IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations' LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION v1_immutable_scope()', relation_name || '_scope_immutable', relation_name);
  END LOOP;
END $$;

COMMIT;

