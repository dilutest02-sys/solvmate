// File: app/(student)/study/index.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  CompiledStudentSteppingStone,
  compilePersonalizedStudentDailyPath,
  TeacherStickyNoteAttachment,
} from '@/lib/habit/duolingo-path-compiler';
import { StudentDebtLockReason } from '@/lib/habit/daily-mission-and-debt-engine';
import {
  solveTarget85ZoneDifficultyB,
} from '@/lib/deeptutor/student-case-file-engine';
import {
  SOLVMATE_COURSE_DOMAINS,
  useAntiCheatFocusTelemetry,
  useSolvmateLiveStore,
} from '@/lib/store/solvmate-live-store';
import { selectNextCareerMicroQuestion } from '@/lib/career/career-discovery-engine';
import { MindCoolingBreakModal } from '@/components/habit/MindCoolingBreakModal';
import { EarlyExitAndGradeModal } from '@/components/habit/EarlyExitAndGradeModal';
import {
  CareerDiscoveryOption,
  CareerDiscoveryQuestionRow,
} from '@/types/database';
import {
  buildDailyOpeningVivaQueue,
  buildPostVideoConceptVivaQueue,
  CuriousGuyVivaQuestionItem,
  VivaSessionOutcomeSummary,
} from '@/lib/viva/curious-guy-viva-queue-engine';
import { CuriousGuyVivaModal } from '@/components/viva/CuriousGuyVivaModal';

const CAREER_RESPONSES_STORAGE_KEY = '@solvmate:v2_career_responses';

const LOCK_REASON_OPTIONS: ReadonlyArray<{
  id: StudentDebtLockReason;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    id: 'health_medical',
    label: 'Health or Medical Issue',
    icon: 'medkit-outline',
  },
  {
    id: 'school_exams',
    label: 'School Term Exams or Practicals',
    icon: 'school-outline',
  },
  {
    id: 'concept_difficulty',
    label: 'Concept Felt Too Difficult',
    icon: 'help-buoy-outline',
  },
  {
    id: 'time_management',
    label: 'Fell Behind on Daily Schedule',
    icon: 'time-outline',
  },
];

// Smooth 6-Step Duolingo S-Curve Horizontal Offset Cycle (in pixels from center)
const DUOLINGO_S_CURVE_MARGINS: readonly number[] = [0, 56, 88, 56, 0, -56, -88, -56];

function resolveVectorIconName(
  rawName: CompiledStudentSteppingStone['vectorIconName']
): keyof typeof Ionicons.glyphMap {
  if (rawName === 'sparkles-outline') {
    return 'sparkles-outline';
  }
  return rawName;
}

export default function StudentTrueDuolingoPathScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const activeStudentId =
    profile?.id && liveStore.studentsById[profile.id]
      ? profile.id
      : 'demo-student-aarav';

  // Activate Anti-Cheat Window-Blur & Tab-Switch Telemetry
  useAntiCheatFocusTelemetry(activeStudentId);

  const studentTelemetry =
    liveStore.studentsById[activeStudentId] ??
    liveStore.studentsById['demo-student-aarav'];

  const studentCaseFile =
    liveStore.deepTutorCaseFilesById[activeStudentId] ??
    liveStore.deepTutorCaseFilesById['demo-student-aarav'];

  // 60-Second Context-Aware Idle Detection
  const lastTouchTimestampRef = useRef<number>(Date.now());
  const [isIdleModalVisible, setIsIdleModalVisible] = useState<boolean>(false);

  // Selected Stepping Stone ID for the Duolingo Floating Speech-Bubble Popover
  const [selectedPopoverNodeId, setSelectedPopoverNodeId] = useState<
    string | null
  >(null);

  // Obsidian Unit Guidebook Modal State
  const [guidebookModalVisible, setGuidebookModalVisible] =
    useState<boolean>(false);

  // Break, Exit & Voice Note States
  const [breakModalVisible, setBreakModalVisible] = useState<boolean>(false);
  const [exitGradeModalVisible, setExitGradeModalVisible] =
    useState<boolean>(false);
  const [claimedChestCelebration, setClaimedChestCelebration] = useState<{
    title: string;
    message: string;
    icon: keyof typeof Ionicons.glyphMap;
  } | null>(null);
  const [playingAudioStickyId, setPlayingAudioStickyId] = useState<
    string | null
  >(null);
  const [selectedLockReason, setSelectedLockReason] =
    useState<StudentDebtLockReason>('health_medical');
  const [answeredCareerIds, setAnsweredCareerIds] = useState<string[]>([]);
  const [activeCareerQuestion, setActiveCareerQuestion] =
    useState<CareerDiscoveryQuestionRow | null>(null);

  // Mandatory 10-Minute Opening Viva & Post-Video Concept Viva State
  const [vivaModalVisible, setVivaModalVisible] = useState<boolean>(false);
  const [activeVivaIsOpeningGate, setActiveVivaIsOpeningGate] =
    useState<boolean>(true);
  const [customVivaQueue, setCustomVivaQueue] = useState<
    CuriousGuyVivaQuestionItem[]
  >([]);

  const registerUserTouch = useCallback(() => {
    lastTouchTimestampRef.current = Date.now();
    if (isIdleModalVisible) {
      setIsIdleModalVisible(false);
    }
  }, [isIdleModalVisible]);

  useEffect(() => {
    AsyncStorage.getItem(CAREER_RESPONSES_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Array<{ questionId: string }>;
        setAnsweredCareerIds(parsed.map((item) => item.questionId));
      })
      .catch(() => {});
  }, []);

  // Merge Class Master Path with any Personal DeepTutor Audit Remediation Nodes for this student
  const effectiveMasterNodes = useMemo(() => {
    const customNodes = studentCaseFile?.customInjectedPathNodes ?? [];
    if (customNodes.length === 0) {
      return liveStore.masterPathNodes;
    }
    const merged = [...customNodes, ...liveStore.masterPathNodes];
    return merged.map((node, idx) => ({
      ...node,
      sequenceOrder: idx + 1,
    }));
  }, [liveStore.masterPathNodes, studentCaseFile?.customInjectedPathNodes]);

  // Compile the Student's Personalized Duolingo Winding Path
  const compiledPath = useMemo(() => {
    return compilePersonalizedStudentDailyPath({
      studentId: activeStudentId,
      studentGrade: studentTelemetry.gradeLevel,
      planTier: studentTelemetry.planTier,
      masterNodes: effectiveMasterNodes,
      stickyNotes: liveStore.stickyNotes,
      completedMasterNodeIds: studentTelemetry.completedMasterNodeIds,
      resumeMasterNodeId: studentTelemetry.resumeMasterNodeId,
      topWeakestConceptTitle: studentTelemetry.topWeakestConcept,
      secondWeakConceptTitle: studentTelemetry.secondWeakConcept,
      fsrsDueCardsCount: studentTelemetry.fsrsDueCardsCount,
      accumulatedDebtMinutes: studentTelemetry.accumulatedDebtMinutes,
      repaymentMode: studentTelemetry.debtRepaymentMode,
    });
  }, [
    activeStudentId,
    effectiveMasterNodes,
    liveStore.stickyNotes,
    studentTelemetry.accumulatedDebtMinutes,
    studentTelemetry.completedMasterNodeIds,
    studentTelemetry.debtRepaymentMode,
    studentTelemetry.fsrsDueCardsCount,
    studentTelemetry.gradeLevel,
    studentTelemetry.planTier,
    studentTelemetry.resumeMasterNodeId,
    studentTelemetry.secondWeakConcept,
    studentTelemetry.topWeakestConcept,
  ]);

  const dailyOpeningVivaQueue = useMemo(() => {
    return buildDailyOpeningVivaQueue({
      yesterdayCompletedNodeTitles:
        studentTelemetry.yesterdayCompletedNodeTitles ?? [],
      carryoverUnaskedQuestions:
        studentTelemetry.vivaCarryoverUnaskedQueue ?? [],
      weaknessInventory: studentCaseFile?.weaknessInventory ?? {},
      fsrsMemoryMap: studentCaseFile?.fsrsMemoryMap ?? {},
    });
  }, [
    studentTelemetry.yesterdayCompletedNodeTitles,
    studentTelemetry.vivaCarryoverUnaskedQueue,
    studentCaseFile?.weaknessInventory,
    studentCaseFile?.fsrsMemoryMap,
  ]);

  const handleCompleteVivaSession = (summary: VivaSessionOutcomeSummary) => {
    if (activeVivaIsOpeningGate) {
      liveStore.actions.recordOpeningVivaSessionOutcome(
        activeStudentId,
        summary
      );
    }
    setVivaModalVisible(false);
  };

  // Automatically open the Floating Popover on the Active Current Node on load
  useEffect(() => {
    if (!selectedPopoverNodeId && compiledPath.activeResumeNodeId) {
      setSelectedPopoverNodeId(compiledPath.activeResumeNodeId);
    }
  }, [compiledPath.activeResumeNodeId, selectedPopoverNodeId]);

  // 1-Second Live Study Heartbeat connected to Unified Store
  useEffect(() => {
    const interval = setInterval(() => {
      const idleSeconds = Math.floor(
        (Date.now() - lastTouchTimestampRef.current) / 1000
      );

      if (
        idleSeconds >= 60 &&
        !breakModalVisible &&
        !exitGradeModalVisible &&
        !guidebookModalVisible &&
        !studentTelemetry.isFrozenBySixHourDebt
      ) {
        setIsIdleModalVisible(true);
      }

      const isActivelyStudying =
        !isIdleModalVisible &&
        !breakModalVisible &&
        !exitGradeModalVisible &&
        !studentTelemetry.isFrozenBySixHourDebt;

      const { completedTwentyFiveMinBlockNow } =
        liveStore.actions.tickStudentStudySecond(
          activeStudentId,
          isActivelyStudying
        );

      if (completedTwentyFiveMinBlockNow) {
        const nextQ = selectNextCareerMicroQuestion({
          studentGrade: studentTelemetry.gradeLevel,
          answeredQuestionIds: answeredCareerIds,
        });
        setActiveCareerQuestion(nextQ);
        setBreakModalVisible(true);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [
    activeStudentId,
    answeredCareerIds,
    breakModalVisible,
    exitGradeModalVisible,
    guidebookModalVisible,
    isIdleModalVisible,
    liveStore.actions,
    studentTelemetry.gradeLevel,
    studentTelemetry.isFrozenBySixHourDebt,
  ]);

  const target85DifficultyB = useMemo(() => {
    return solveTarget85ZoneDifficultyB({
      learnerTheta: studentCaseFile?.abilityTheta ?? 0.0,
      sigmaTheta: studentCaseFile?.sigmaTheta ?? 0.35,
      targetSuccessProbability: 0.85,
    });
  }, [studentCaseFile?.abilityTheta, studentCaseFile?.sigmaTheta]);

  const totalTargetSeconds = compiledPath.totalTargetMinutesToday * 60;
  const completionPct = Math.min(
    100,
    Math.round(
      (studentTelemetry.effectiveSecondsToday /
        Math.max(1, totalTargetSeconds)) *
        100
    )
  );
  const blockRemainingSeconds = Math.max(
    0,
    1500 - studentTelemetry.elapsedSecondsInCurrentBlock
  );

  const formatMmSs = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleTapSteppingStoneCircle = (stone: CompiledStudentSteppingStone) => {
    registerUserTouch();
    setSelectedPopoverNodeId((prev) => (prev === stone.id ? null : stone.id));
  };

  const handleStartLessonFromPopover = (stone: CompiledStudentSteppingStone) => {
    registerUserTouch();

    // 1. Mandatory 10-Minute Opening Viva Gate
    if (!studentTelemetry.openingVivaCompletedToday) {
      setActiveVivaIsOpeningGate(true);
      setVivaModalVisible(true);
      setSelectedPopoverNodeId(null);
      return;
    }

    // 2. Optional Post-Video Concept Viva check
    const isOptionalViva =
      stone.nodeType === 'socratic_viva_boss' ||
      liveStore.nodePackagesById?.[stone.id]?.modularNodeType ===
        'optional_concept_viva';

    if (isOptionalViva) {
      const q = buildPostVideoConceptVivaQueue({
        nodeId: stone.id,
        nodeTitle: stone.title,
        coachTip:
          stone.attachedStickyNotes[0]?.bodyText ||
          stone.subtitle ||
          'Master the core concept and eliminate calculation traps!',
      });
      setCustomVivaQueue(q);
      setActiveVivaIsOpeningGate(false);
      setVivaModalVisible(true);
      setSelectedPopoverNodeId(null);
      return;
    }

    // Log micro-event into the student's 14-Hour Weekly Flight Recorder
    liveStore.actions.recordStudentMicroTelemetryEvent({
      studentId: activeStudentId,
      dayOfWeekLabel: 'Wed',
      eventType: 'step_fading_checkpoint',
      conceptId: stone.title,
      questionId: stone.id,
      selectedOptionKey: null,
      succeeded: true,
      responseLatencySec: 12,
      assistedInCycle: false,
      triggeredWeaknessId: null,
      modalityUsed: studentCaseFile?.preferredModality ?? 'VISUAL_GEOMETRIC',
      notesSummary: `Started stepping stone "${stone.title}" (${stone.nodeType}) in ${studentCaseFile?.preferredModality ?? 'VISUAL_GEOMETRIC'} mode.`,
    });

    const hasNodePackage = Boolean(liveStore.nodePackagesById?.[stone.id]);
    const isSpecialArena =
      stone.nodeType === 'socratic_viva_boss' ||
      stone.nodeType === 'reference_vault_60s' ||
      stone.nodeType === 'how_to_learn_skill';

    if (hasNodePackage && !isSpecialArena) {
      router.push(
        `/(student)/curriculum/lesson-unit?nodeId=${encodeURIComponent(
          stone.id
        )}` as Parameters<typeof router.push>[0]
      );
    } else {
      liveStore.actions.markSteppingStoneCompleted(activeStudentId, stone.id);
      router.push(stone.targetRoute as Parameters<typeof router.push>[0]);
    }
  };

  const handleTriggerMindCoolingOasis = () => {
    registerUserTouch();
    const nextQ = selectNextCareerMicroQuestion({
      studentGrade: studentTelemetry.gradeLevel,
      answeredQuestionIds: answeredCareerIds,
    });
    setActiveCareerQuestion(nextQ);
    setBreakModalVisible(true);
  };

  const handleRecordCareerAnswer = async (
    question: CareerDiscoveryQuestionRow,
    selectedOption: CareerDiscoveryOption
  ) => {
    const nextIds = Array.from(new Set([...answeredCareerIds, question.id]));
    setAnsweredCareerIds(nextIds);
    try {
      const existingRaw = await AsyncStorage.getItem(
        CAREER_RESPONSES_STORAGE_KEY
      );
      const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      existing.push({
        questionId: question.id,
        optionId: selectedOption.id,
        passionTag: selectedOption.passionTag,
        domainWeights: selectedOption.domainWeights,
        recordedAt: new Date().toISOString(),
      });
      await AsyncStorage.setItem(
        CAREER_RESPONSES_STORAGE_KEY,
        JSON.stringify(existing)
      );
    } catch {
      // Ignore storage error in demo
    }
  };

  const renderCoachPopoverNote = (note: TeacherStickyNoteAttachment) => {
    const isPlayingAudio = playingAudioStickyId === note.id;
    const isRedWarning = note.noteType === 'red_trap_warning';

    return (
      <View
        key={note.id}
        style={[
          styles.popoverCoachNoteBox,
          isRedWarning
            ? styles.popoverCoachNoteWarning
            : styles.popoverCoachNoteTeal,
        ]}
      >
        <View style={styles.rowCenter}>
          <Ionicons
            color={isRedWarning ? Colors.light.error : Colors.light.secondary}
            name={isRedWarning ? 'warning-outline' : 'bulb-outline'}
            size={15}
          />
          <ThemedText
            style={isRedWarning ? styles.errorText : styles.secondaryAccentText}
            variant="caption"
          >
            {note.authorLabel.toUpperCase()}
          </ThemedText>
        </View>

        <ThemedText variant="bodySemiBold">{note.title}</ThemedText>
        <ThemedText style={styles.defaultText} variant="caption">
          {note.bodyText}
        </ThemedText>

        {note.diagramFormulaOrSvgText ? (
          <View style={styles.popoverFormulaPill}>
            <Ionicons
              color={Colors.light.primary}
              name="code-working-outline"
              size={14}
            />
            <ThemedText style={styles.primaryText} variant="caption">
              {note.diagramFormulaOrSvgText}
            </ThemedText>
          </View>
        ) : null}

        {note.audioDurationSeconds ? (
          <Pressable
            onPress={() =>
              setPlayingAudioStickyId((prev) =>
                prev === note.id ? null : note.id
              )
            }
            style={[
              styles.voiceNotePill,
              isPlayingAudio && styles.voiceNotePillActive,
            ]}
          >
            <Ionicons
              color={isPlayingAudio ? Colors.light.card : Colors.light.primary}
              name={isPlayingAudio ? 'volume-high' : 'play-circle'}
              size={16}
            />
            <ThemedText
              style={isPlayingAudio ? styles.cardText : styles.primaryText}
              variant="caption"
            >
              {isPlayingAudio
                ? `Playing Voice Tip (${note.audioDurationSeconds}s)...`
                : `Listen to Coach Voice Note (${note.audioDurationSeconds}s)`}
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      onTouchStart={registerUserTouch}
      style={styles.safeArea}
    >
      {/* 1. DUOLINGO-STYLE TOP TELEMETRY HUD BAR */}
      <View style={styles.compactTopBar}>
        <View style={styles.topBarLeft}>
          <View
            style={[
              styles.livePulseDot,
              studentTelemetry.isWindowCurrentlyFocused
                ? styles.pulseDotActive
                : styles.pulseDotPaused,
            ]}
          />
          <View style={styles.flexOne}>
            <View style={styles.targetRow}>
              <ThemedText style={styles.topTargetText} variant="bodySemiBold">
                2h Daily Path
                {compiledPath.todayCarryOverDebtMinutes > 0
                  ? ` (+${compiledPath.todayCarryOverDebtMinutes}m)`
                  : ''}
              </ThemedText>
              <View style={styles.onTrackBadge}>
                <ThemedText style={styles.onTrackBadgeText} variant="caption">
                  {compiledPath.completedNodesCount}/{compiledPath.totalNodesCount} Done
                </ThemedText>
              </View>
            </View>
            <View style={styles.miniProgressTrack}>
              <View
                style={[
                  styles.miniProgressFill,
                  { width: `${Math.max(6, completionPct)}%` },
                ]}
              />
            </View>
          </View>
        </View>

        <View style={styles.topBarRight}>
          <View style={styles.xpHeaderPill}>
            <Ionicons color={Colors.light.secondary} name="flash" size={14} />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              +{studentTelemetry.earnedXpToday ?? 120} XP
            </ThemedText>
          </View>

          <Pressable
            onPress={handleTriggerMindCoolingOasis}
            style={styles.blockTimerPill}
          >
            <Ionicons
              color={Colors.light.primary}
              name="timer-outline"
              size={14}
            />
            <ThemedText style={styles.blockTimerText} variant="caption">
              {formatMmSs(blockRemainingSeconds)}
            </ThemedText>
          </Pressable>

          <View style={styles.streakPill}>
            <Ionicons color={Colors.light.warning} name="flame" size={14} />
            <ThemedText style={styles.streakPillText} variant="caption">
              {studentTelemetry.streakDays}
            </ThemedText>
          </View>

          <Pressable
            onPress={() => setExitGradeModalVisible(true)}
            style={styles.gradeExitBtn}
          >
            <Ionicons
              color={Colors.light.primary}
              name="ribbon-outline"
              size={18}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        onScrollBeginDrag={registerUserTouch}
        scrollEventThrottle={400}
      >
        {/* 2. COMPACT DEEPTUTOR PERSONAL BRAIN & OBSIDIAN MODULE PILL */}
        <View style={styles.deepTutorStatusStrip}>
          <View style={styles.rowCenter}>
            <Ionicons
              color={Colors.light.secondary}
              name="sparkles-outline"
              size={15}
            />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              DeepTutor Brain: {studentCaseFile?.preferredModality.replace('_', ' ')} •
              85% Zone b* = {target85DifficultyB}
            </ThemedText>
          </View>

          <View style={styles.rowCenter}>
            <Pressable
              onPress={() =>
                liveStore.actions.triggerSixHourDebtFreezeForTesting(
                  activeStudentId,
                  !studentTelemetry.isFrozenBySixHourDebt
                )
              }
              style={styles.microActionChip}
            >
              <Ionicons
                color={Colors.light.primary}
                name="lock-closed-outline"
                size={12}
              />
              <ThemedText style={styles.primaryText} variant="caption">
                {studentTelemetry.isFrozenBySixHourDebt ? 'Unlock 6h' : 'Test 6h Lock'}
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() =>
                liveStore.actions.resetStudentDailyPathProgress(activeStudentId)
              }
              style={styles.microActionChip}
            >
              <Ionicons
                color={Colors.light.secondary}
                name="refresh-outline"
                size={12}
              />
              <ThemedText style={styles.secondaryAccentText} variant="caption">
                Reset
              </ThemedText>
            </Pressable>
          </View>
        </View>

        {/* ================================================================= */}
        {/* 2.5. SINGLE AUTHORIZED COURSE BADGE & FLEXIBLE STUDY TARGET BAR   */}
        {/* ================================================================= */}
        <View style={styles.authorizedCourseHeaderBar}>
          <View style={styles.rowBetween}>
            <View style={styles.rowCenter}>
              <Ionicons color={Colors.light.primary} name="school" size={16} />
              <ThemedText style={styles.primaryText} variant="bodySemiBold">
                {
                  SOLVMATE_COURSE_DOMAINS.find(
                    (d) => d.domainId === studentTelemetry.authorizedDomainId
                  )?.title ?? 'IGCSE Extended Curriculum'
                }
              </ThemedText>
            </View>
            <View style={styles.tierStatusBadge}>
              <Ionicons
                color={
                  studentTelemetry.membershipTier === 'vip_voice'
                    ? Colors.light.primary
                    : Colors.light.secondary
                }
                name={
                  studentTelemetry.membershipTier === 'vip_voice'
                    ? 'mic'
                    : 'list'
                }
                size={13}
              />
              <ThemedText
                style={
                  studentTelemetry.membershipTier === 'vip_voice'
                    ? styles.primaryText
                    : styles.secondaryAccentText
                }
                variant="caption"
              >
                {studentTelemetry.membershipTier === 'vip_voice'
                  ? 'VIP Voice Member'
                  : 'Regular MCQ Member'}
              </ThemedText>
            </View>
          </View>

          {/* Flexible Daily Study Target Bar (60m - 180m with Next-Day Reduction Lock) */}
          <View style={styles.targetPickerContainer}>
            <View style={styles.rowBetween}>
              <ThemedText style={styles.secondaryText} variant="caption">
                Daily Target: {studentTelemetry.dailyTargetMinutes ?? 120} mins/day
              </ThemedText>
              {studentTelemetry.nextDayPendingTargetMinutes ? (
                <View style={styles.pendingTargetPill}>
                  <Ionicons
                    color={Colors.light.warning}
                    name="lock-closed-outline"
                    size={12}
                  />
                  <ThemedText style={styles.warningText} variant="caption">
                    Locked for tomorrow: {studentTelemetry.nextDayPendingTargetMinutes}m (Focus Lock)
                  </ThemedText>
                </View>
              ) : null}
            </View>

            <View style={styles.targetStepsRow}>
              {[60, 90, 120, 150, 180].map((mins) => {
                const isCurrent =
                  (studentTelemetry.dailyTargetMinutes ?? 120) === mins;
                return (
                  <Pressable
                    key={mins}
                    onPress={() =>
                      liveStore.actions.updateStudentDailyTargetMinutes(
                        activeStudentId,
                        mins
                      )
                    }
                    style={[
                      styles.targetStepPill,
                      isCurrent && styles.targetStepPillActive,
                    ]}
                  >
                    <ThemedText
                      style={isCurrent ? styles.cardText : styles.secondaryText}
                      variant="caption"
                    >
                      {mins}m
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* ================================================================= */}
        {/* 3. STEALTH WAITING SCREEN (IF NOT AUTHORIZED) OR 6H LOCKOUT       */}
        {/* ================================================================= */}
        {studentTelemetry.isCourseAuthorizedByTeacher === false ? (
          <Card style={styles.stealthWaitingCard}>
            <View style={styles.stealthWaitingIconCircle}>
              <Ionicons
                color={Colors.light.secondary}
                name="school-outline"
                size={40}
              />
            </View>
            <ThemedText style={styles.centeredText} variant="screenTitle">
              Your Teacher is Configuring Your Curriculum
            </ThemedText>
            <ThemedText style={styles.centeredSub} variant="body">
              Your course domain is being calibrated by your mentor. Check back shortly or contact your teacher.
            </ThemedText>

            <View style={styles.stealthDomainBadge}>
              <Ionicons
                color={Colors.light.primary}
                name="shield-checkmark"
                size={16}
              />
              <ThemedText style={styles.primaryText} variant="caption">
                Assigned Domain:{' '}
                {
                  SOLVMATE_COURSE_DOMAINS.find(
                    (d) => d.domainId === studentTelemetry.authorizedDomainId
                  )?.title ?? 'IGCSE Extended Curriculum'
                }
              </ThemedText>
            </View>

            <Button
              onPress={() =>
                liveStore.actions.authorizeStudentCourseAndTier(
                  activeStudentId,
                  studentTelemetry.authorizedDomainId ?? 'igcse_curriculum',
                  studentTelemetry.membershipTier ?? 'vip_voice',
                  true
                )
              }
              title="Demo Bypass: Activate My Assigned Course Now"
              variant="primary"
            />
          </Card>
        ) : compiledPath.isFrozenBySixHourDebt ? (
          <Card style={styles.lockoutCard}>
            <View style={styles.lockIconCircle}>
              <Ionicons
                color={Colors.light.error}
                name="lock-closed"
                size={36}
              />
            </View>

            <ThemedText style={styles.centeredText} variant="screenTitle">
              Study Path Paused (6-Hour Debt Ceiling)
            </ThemedText>
            <ThemedText style={styles.centeredSub} variant="body">
              Your unfinished study time has reached the maximum 6-hour
              (360-minute) limit. Only your Teacher/Admin
              (adhilkp3778@gmail.com) can unlock your path.
            </ThemedText>

            <View style={styles.reasonList}>
              <ThemedText variant="bodySemiBold">
                Select why you fell behind to request Admin permission:
              </ThemedText>
              {LOCK_REASON_OPTIONS.map((item) => {
                const selected = selectedLockReason === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSelectedLockReason(item.id)}
                    style={[
                      styles.reasonOptionCard,
                      selected && styles.reasonOptionSelected,
                    ]}
                  >
                    <Ionicons
                      color={
                        selected
                          ? Colors.light.primary
                          : Colors.light.textSecondary
                      }
                      name={item.icon}
                      size={20}
                    />
                    <ThemedText
                      style={selected ? styles.primaryText : styles.defaultText}
                      variant="bodySemiBold"
                    >
                      {item.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            {studentTelemetry.unlockRequestedByStudent ? (
              <View style={styles.requestSentBanner}>
                <Ionicons
                  color={Colors.light.success}
                  name="checkmark-circle"
                  size={20}
                />
                <ThemedText style={styles.successText} variant="bodySemiBold">
                  Permission Request Sent! Switch to the Teacher Studio tab to
                  test the 3 Admin Unlock buttons.
                </ThemedText>
              </View>
            ) : (
              <Button
                onPress={() =>
                  liveStore.actions.requestAdminSixHourDebtUnlock(
                    activeStudentId,
                    selectedLockReason
                  )
                }
                title="Send Unlock Permission Request to Admin"
                variant="primary"
              />
            )}
          </Card>
        ) : (
          /* =============================================================== */
          /* 4. TRUE DUOLINGO PURE 3D CIRCULAR S-CURVE WINDING PATH          */
          /* =============================================================== */
          <View style={styles.duolingoMapCanvas}>
            {/* =============================================================== */}
            {/* 3.5. MANDATORY 10-MINUTE OPENING "CURIOUS GUY" VIVA GATE (NODE 0)*/}
            {/* =============================================================== */}
            <Card style={styles.openingVivaGateCard}>
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <View
                    style={[
                      styles.vivaGateIconCircle,
                      studentTelemetry.openingVivaCompletedToday
                        ? styles.vivaGateIconCircleCompleted
                        : styles.vivaGateIconCirclePending,
                    ]}
                  >
                    <Ionicons
                      color={Colors.light.card}
                      name={
                        studentTelemetry.openingVivaCompletedToday
                          ? 'checkmark-done'
                          : 'mic'
                      }
                      size={20}
                    />
                  </View>
                  <View>
                    <ThemedText style={styles.primaryText} variant="caption">
                      NODE 0 • {studentTelemetry.membershipTier === 'regular_mcq' ? 'REGULAR MCQ VIVA GATE (10m CUTOFF)' : 'VIP VOICE AI VIVA GATE (VAPI)'}
                    </ThemedText>
                    <ThemedText variant="sectionHeader">
                      {studentTelemetry.openingVivaCompletedToday
                        ? 'Opening Viva Complete (+35 XP)'
                        : studentTelemetry.membershipTier === 'regular_mcq'
                        ? '10-Minute Rapid Diagnostic MCQ Retrieval'
                        : 'Curious Guy Oral Retrieval Check'}
                    </ThemedText>
                  </View>
                </View>

                {studentTelemetry.openingVivaCompletedToday ? (
                  <Pressable
                    onPress={() =>
                      liveStore.actions.simulateNextDayVivaGateRollover(
                        activeStudentId
                      )
                    }
                    style={styles.microActionChip}
                  >
                    <Ionicons
                      color={Colors.light.secondary}
                      name="refresh-outline"
                      size={12}
                    />
                    <ThemedText
                      style={styles.secondaryAccentText}
                      variant="caption"
                    >
                      Simulate Next Day App Open
                    </ThemedText>
                  </Pressable>
                ) : null}
              </View>

              <ThemedText style={styles.secondaryText} variant="body">
                {studentTelemetry.openingVivaCompletedToday
                  ? 'Your 10-minute ground-truth retrieval gate was cleared! Mistakes logged to FSRS and unasked items saved for tomorrow.'
                  : 'Before unlocking today’s Duolingo path, answer 3 quick questions from yesterday’s session, unasked carryovers, and due FSRS concepts.'}
              </ThemedText>

              {/* 3-Tier Priority Queue Breakdown */}
              <View style={styles.vivaTierQueueRow}>
                <View style={styles.vivaTierPillPrimary}>
                  <Ionicons
                    color={Colors.light.primary}
                    name="calendar-outline"
                    size={12}
                  />
                  <ThemedText style={styles.primaryText} variant="caption">
                    1. Yesterday ({dailyOpeningVivaQueue.filter((q) => q.priorityTier === 'tier_1_yesterday_new').length})
                  </ThemedText>
                </View>

                <Ionicons
                  color={Colors.light.textSecondary}
                  name="arrow-forward"
                  size={12}
                />

                <View style={styles.vivaTierPillWarning}>
                  <Ionicons
                    color={Colors.light.warning}
                    name="time-outline"
                    size={12}
                  />
                  <ThemedText style={styles.warningText} variant="caption">
                    2. Time-Out Rollover ({dailyOpeningVivaQueue.filter((q) => q.priorityTier === 'tier_2_carryover_unasked').length})
                  </ThemedText>
                </View>

                <Ionicons
                  color={Colors.light.textSecondary}
                  name="arrow-forward"
                  size={12}
                />

                <View style={styles.vivaTierPillSecondary}>
                  <Ionicons
                    color={Colors.light.secondary}
                    name="fitness-outline"
                    size={12}
                  />
                  <ThemedText
                    style={styles.secondaryAccentText}
                    variant="caption"
                  >
                    3. FSRS Due ({dailyOpeningVivaQueue.filter((q) => q.priorityTier === 'tier_3_fsrs_weak_due').length})
                  </ThemedText>
                </View>
              </View>

              {!studentTelemetry.openingVivaCompletedToday ? (
                <Button
                  onPress={() => {
                    setActiveVivaIsOpeningGate(true);
                    setVivaModalVisible(true);
                  }}
                  title="Start Mandatory 10-Min Opening Viva ➔"
                  variant="primary"
                />
              ) : (
                <View style={styles.vivaCompletedBanner}>
                  <Ionicons
                    color={Colors.light.success}
                    name="checkmark-circle"
                    size={18}
                  />
                  <ThemedText
                    style={styles.successText}
                    variant="caption"
                  >
                    Duolingo Path Unlocked! Tapping any circle below is active.
                  </ThemedText>
                </View>
              )}
            </Card>

            {compiledPath.steppingStones.map((stone, index) => {
              const isCompleted = stone.visualStatus === 'completed';
              const isCurrent = stone.visualStatus === 'active_current';
              const isBoss = stone.nodeType === 'socratic_viva_boss';
              const isPopoverOpen = selectedPopoverNodeId === stone.id;
              const iconName = resolveVectorIconName(stone.vectorIconName);

              const nodePkg = liveStore.nodePackagesById?.[stone.id];
              const xpReward = nodePkg?.xpReward ?? 25;
              const xpMult = nodePkg?.xpMultiplierLabel ?? '1x';

              const curveOffsetPx =
                DUOLINGO_S_CURVE_MARGINS[
                  index % DUOLINGO_S_CURVE_MARGINS.length
                ] ?? 0;

              const hasCoachTips = stone.attachedStickyNotes.length > 0;
              const hasAudioTip = stone.attachedStickyNotes.some(
                (n) => Boolean(n.audioDurationSeconds)
              );

              return (
                <View key={stone.id} style={styles.stoneUnitSection}>
                  {/* DUOLINGO COLORED UNIT HEADER BANNER + GUIDEBOOK BUTTON */}
                  {stone.blockGatewayBanner ? (
                    <View
                      style={[
                        styles.duolingoUnitHeaderBanner,
                        stone.blockNumber % 2 === 0
                          ? styles.unitBannerTeal
                          : styles.unitBannerBlue,
                      ]}
                    >
                      <View style={styles.flexOne}>
                        <ThemedText
                          style={styles.unitBannerEyebrow}
                          variant="caption"
                        >
                          {stone.blockGatewayBanner.gatewayTitle} •{' '}
                          {stone.blockGatewayBanner.durationBadgeText}
                        </ThemedText>
                        <ThemedText
                          style={styles.unitBannerTitle}
                          variant="sectionHeader"
                        >
                          {stone.blockNumber === 1
                            ? liveStore.compiledObsidianModule.title
                            : stone.blockGatewayBanner.gatewaySubtitle}
                        </ThemedText>
                      </View>

                      <Pressable
                        onPress={() => setGuidebookModalVisible(true)}
                        style={styles.guidebookButton}
                      >
                        <Ionicons
                          color={Colors.light.primary}
                          name="book-outline"
                          size={16}
                        />
                        <ThemedText
                          style={styles.primaryText}
                          variant="caption"
                        >
                          Guidebook
                        </ThemedText>
                      </Pressable>
                    </View>
                  ) : null}

                  {/* PURE 3D CIRCULAR STEPPING STONE ON THE S-CURVE */}
                  <View
                    style={[
                      styles.centeredNodeStage,
                      { transform: [{ translateX: curveOffsetPx }] },
                    ]}
                  >
                    {/* Per-Node Floating XP Reward Badge */}
                    <View style={styles.nodeXpFloatingBadge}>
                      <ThemedText
                        style={styles.secondaryAccentText}
                        variant="caption"
                      >
                        +{xpReward} XP ({xpMult})
                      </ThemedText>
                    </View>

                    {/* Floating Bouncing "START" Pill above Current Active Circle */}
                    {isCurrent && !isPopoverOpen ? (
                      <Pressable
                        onPress={() => handleTapSteppingStoneCircle(stone)}
                        style={styles.floatingStartCallout}
                      >
                        <ThemedText
                          style={styles.floatingStartCalloutText}
                          variant="caption"
                        >
                          {stone.isResumePointFromYesterday
                            ? 'RESUME'
                            : 'START'}
                        </ThemedText>
                        <View style={styles.floatingStartPointer} />
                      </Pressable>
                    ) : null}

                    <View style={styles.circleAndBadgeRow}>
                      {/* Outer Glow Ring around Active Circle */}
                      <View
                        style={[
                          styles.circleRingWrapper,
                          isCurrent && styles.circleRingWrapperActive,
                        ]}
                      >
                        <Pressable
                          onPress={() => handleTapSteppingStoneCircle(stone)}
                          style={({ pressed }) => [
                            styles.duolingo3DCircle,
                            isCompleted && styles.duolingoCircleCompleted,
                            isCurrent && styles.duolingoCircleCurrent,
                            isBoss && !isCompleted && styles.duolingoCircleBoss,
                            pressed && styles.duolingoCirclePressed,
                          ]}
                        >
                          <Ionicons
                            color={
                              isCompleted || isCurrent || isBoss
                                ? Colors.light.card
                                : Colors.light.textSecondary
                            }
                            name={isCompleted ? 'checkmark' : iconName}
                            size={32}
                          />
                        </Pressable>
                      </View>

                      {/* Compact Floating Coach Pin Badge (Replaces Boxy Sticky Notes) */}
                      {hasCoachTips ? (
                        <Pressable
                          onPress={() => handleTapSteppingStoneCircle(stone)}
                          style={styles.compactCoachPinPill}
                        >
                          <Ionicons
                            color={Colors.light.primary}
                            name={hasAudioTip ? 'volume-high-outline' : 'bulb-outline'}
                            size={14}
                          />
                          <ThemedText
                            style={styles.primaryText}
                            variant="caption"
                          >
                            {hasAudioTip ? 'Voice Tip' : 'Coach Tip'}
                          </ThemedText>
                        </Pressable>
                      ) : null}
                    </View>

                    {/* Compact 1-Line Node Title Label Under the Circle */}
                    <ThemedText
                      numberOfLines={1}
                      style={[
                        styles.underCircleLabel,
                        isCurrent && styles.underCircleLabelActive,
                      ]}
                      variant="caption"
                    >
                      {stone.title}
                    </ThemedText>

                    {/* Interactive Mystery Reward Chest on the S-Curve Trail */}
                    {nodePkg && nodePkg.rewardChestAfterNode !== 'none' ? (
                      <View style={styles.chestNodeContainer}>
                        {(() => {
                          const isClaimed = (
                            studentTelemetry.claimedRewardChestNodeIds ?? []
                          ).includes(stone.id);
                          const chestType = nodePkg.rewardChestAfterNode;
                          const chestLabel =
                            chestType === 'streak_freeze_shield'
                              ? 'Streak Freeze Shield'
                              : chestType === 'debt_waiver_15m'
                              ? '-15m Debt Waiver'
                              : 'Shortcut Card Chest';

                          return (
                            <Pressable
                              disabled={isClaimed}
                              onPress={() => {
                                registerUserTouch();
                                liveStore.actions.claimStudentRewardChest(
                                  activeStudentId,
                                  stone.id,
                                  chestType
                                );
                                setClaimedChestCelebration({
                                  title: 'Mystery Chest Unlocked!',
                                  message:
                                    chestType === 'debt_waiver_15m'
                                      ? 'Applied -15m Debt Waiver to your study clock!'
                                      : chestType === 'streak_freeze_shield'
                                      ? '+1 Streak Freeze Shield added to your profile!'
                                      : 'Adil Sir’s Shortcut Card Unlocked for this unit!',
                                  icon:
                                    chestType === 'streak_freeze_shield'
                                      ? 'shield-checkmark'
                                      : chestType === 'debt_waiver_15m'
                                      ? 'gift'
                                      : 'flash',
                                });
                              }}
                              style={({ pressed }) => [
                                styles.chestInteractiveButton,
                                isClaimed && styles.chestButtonClaimed,
                                pressed && !isClaimed && styles.chestButtonPressed,
                              ]}
                            >
                              <Ionicons
                                color={
                                  isClaimed
                                    ? Colors.light.textSecondary
                                    : Colors.light.warning
                                }
                                name={isClaimed ? 'checkmark-circle' : 'gift'}
                                size={20}
                              />
                              <ThemedText
                                style={
                                  isClaimed
                                    ? styles.secondaryText
                                    : styles.warningText
                                }
                                variant="caption"
                              >
                                {isClaimed
                                  ? `Claimed: ${chestLabel}`
                                  : `Open: ${chestLabel}`}
                              </ThemedText>
                            </Pressable>
                          );
                        })()}
                      </View>
                    ) : null}

                    {/* Winding S-Curve Trail Dots Connecting to Next Stone */}
                    {index < compiledPath.steppingStones.length - 1 &&
                    !isPopoverOpen ? (
                      <View style={styles.trailDotsColumn}>
                        <View
                          style={[
                            styles.trailDot,
                            isCompleted && styles.trailDotCompleted,
                          ]}
                        />
                        <View
                          style={[
                            styles.trailDot,
                            isCompleted && styles.trailDotCompleted,
                          ]}
                        />
                      </View>
                    ) : null}
                  </View>

                  {/* ======================================================= */}
                  {/* TAP-TO-OPEN FLOATING DUOLINGO SPEECH-BUBBLE POPOVER      */}
                  {/* ======================================================= */}
                  {isPopoverOpen ? (
                    <View style={styles.popoverCardContainer}>
                      <View style={styles.popoverUpTriangle} />
                      <View
                        style={[
                          styles.duolingoPopoverCard,
                          isCompleted && styles.duolingoPopoverCardCompleted,
                        ]}
                      >
                        <View style={styles.rowBetween}>
                          <View style={styles.popoverTagPill}>
                            <Ionicons
                              color={Colors.light.primary}
                              name="layers-outline"
                              size={12}
                            />
                            <ThemedText
                              style={styles.primaryText}
                              variant="caption"
                            >
                              STEP {index + 1} OF {compiledPath.totalNodesCount} •{' '}
                              {stone.estimatedMinutes} MINS
                            </ThemedText>
                          </View>

                          <Pressable
                            onPress={() => setSelectedPopoverNodeId(null)}
                            style={styles.closePopoverIconBtn}
                          >
                            <Ionicons
                              color={Colors.light.textSecondary}
                              name="close"
                              size={18}
                            />
                          </Pressable>
                        </View>

                        <ThemedText variant="sectionHeader">
                          {stone.title}
                        </ThemedText>
                        <ThemedText
                          style={styles.secondaryText}
                          variant="caption"
                        >
                          {stone.dynamicChameleonSummary}
                        </ThemedText>

                        {/* DeepTutor Personalization Pill inside Popover */}
                        <View style={styles.deepTutorPopoverBadge}>
                          <Ionicons
                            color={Colors.light.secondary}
                            name="analytics-outline"
                            size={14}
                          />
                          <ThemedText
                            style={styles.secondaryAccentText}
                            variant="caption"
                          >
                            Mode:{' '}
                            {studentCaseFile?.recommendedStepFadingMode.replace(
                              /_/g,
                              ' '
                            )}{' '}
                            • Style:{' '}
                            {studentCaseFile?.preferredModality.replace(
                              /_/g,
                              ' '
                            )}
                          </ThemedText>
                        </View>

                        {/* Attached Obsidian Callouts / Teacher Voice Tips inside Popover */}
                        {stone.attachedStickyNotes.length > 0 ? (
                          <View style={styles.popoverNotesStack}>
                            {stone.attachedStickyNotes.map((note) =>
                              renderCoachPopoverNote(note)
                            )}
                          </View>
                        ) : null}

                        {/* Tactile 3D Duolingo "START" Button */}
                        <Pressable
                          onPress={() => handleStartLessonFromPopover(stone)}
                          style={({ pressed }) => [
                            styles.duolingoStartCtaButton,
                            isCompleted && styles.duolingoStartCtaCompleted,
                            pressed && styles.duolingoStartCtaPressed,
                          ]}
                        >
                          <Ionicons
                            color={Colors.light.card}
                            name={isCompleted ? 'refresh' : 'play'}
                            size={18}
                          />
                          <ThemedText
                            style={styles.duolingoStartCtaText}
                            variant="bodySemiBold"
                          >
                            {isCompleted
                              ? `PRACTICE AGAIN (+10 XP)`
                              : `START LESSON (+${xpReward} XP • ${stone.estimatedMinutes}M)`}
                          </ThemedText>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}

                  {/* 5-MINUTE MIND-COOLING OASIS CHECKPOINT BETWEEN BLOCKS */}
                  {stone.triggersMindCoolingBreakAfter ? (
                    <Pressable
                      onPress={handleTriggerMindCoolingOasis}
                      style={styles.oasisCheckpointPill}
                    >
                      <Ionicons
                        color={Colors.light.secondary}
                        name="leaf-outline"
                        size={18}
                      />
                      <ThemedText
                        style={styles.secondaryAccentText}
                        variant="bodySemiBold"
                      >
                        5m Mind-Cooling Oasis + Passion Pulse
                      </ThemedText>
                      <Ionicons
                        color={Colors.light.secondary}
                        name="chevron-forward-circle"
                        size={18}
                      />
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* =================================================================== */}
      {/* INTERACTIVE OBSIDIAN UNIT GUIDEBOOK MODAL                           */}
      {/* =================================================================== */}
      <Modal
        animationType="slide"
        onRequestClose={() => setGuidebookModalVisible(false)}
        transparent
        visible={guidebookModalVisible}
      >
        <View style={styles.modalBackdrop}>
          <Card style={styles.guidebookModalCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons
                  color={Colors.light.primary}
                  name="book-outline"
                  size={20}
                />
                <ThemedText style={styles.primaryText} variant="caption">
                  OBSIDIAN UNIT GUIDEBOOK & DEEPTUTOR PROPOSITIONS
                </ThemedText>
              </View>
              <Pressable onPress={() => setGuidebookModalVisible(false)}>
                <Ionicons
                  color={Colors.light.textPrimary}
                  name="close-circle"
                  size={24}
                />
              </Pressable>
            </View>

            <ThemedText variant="sectionHeader">
              {liveStore.compiledObsidianModule.title}
            </ThemedText>
            <ThemedText style={styles.secondaryText} variant="caption">
              {liveStore.compiledObsidianModule.masteryTimeLabel} •{' '}
              {liveStore.compiledObsidianModule.timeSavedLabel}
            </ThemedText>

            <ScrollView style={styles.guidebookScrollArea}>
              <View style={styles.guidebookContentStack}>
                {/* Connected Wiki-Links */}
                <View style={styles.guidebookSectionBox}>
                  <ThemedText variant="bodySemiBold">
                    Connected Vault Concepts ([[Wiki-Links]])
                  </ThemedText>
                  <View style={styles.wikiPillsWrap}>
                    {liveStore.compiledObsidianModule.canonicalConcepts.map(
                      (c) => (
                        <View key={c} style={styles.wikiPill}>
                          <ThemedText
                            style={styles.primaryText}
                            variant="caption"
                          >
                            [[{c}]]
                          </ThemedText>
                        </View>
                      )
                    )}
                  </View>
                </View>

                {/* DeepTutor Ground-Truth Propositions */}
                <View style={styles.guidebookSectionBox}>
                  <ThemedText variant="bodySemiBold">
                    Key Propositions Required for Unassisted Mastery
                  </ThemedText>
                  {liveStore.compiledObsidianModule.propositions.map((prop) => (
                    <View key={prop.propositionId} style={styles.propRow}>
                      <Ionicons
                        color={Colors.light.secondary}
                        name="checkmark-done-circle-outline"
                        size={16}
                      />
                      <View style={styles.flexOne}>
                        <ThemedText variant="bodySemiBold">
                          {prop.targetConcept}
                        </ThemedText>
                        <ThemedText
                          style={styles.secondaryText}
                          variant="caption"
                        >
                          {prop.statement}
                        </ThemedText>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Part 4.1 Top Illusion of Learning Traps */}
                {liveStore.compiledObsidianModule.illusionTraps.length > 0 ? (
                  <View style={styles.guidebookSectionBox}>
                    <ThemedText variant="bodySemiBold">
                      Top Exam & Study Traps to Avoid
                    </ThemedText>
                    {liveStore.compiledObsidianModule.illusionTraps.map(
                      (trap) => (
                        <View key={trap.weaknessId} style={styles.trapRow}>
                          <ThemedText
                            style={styles.errorText}
                            variant="bodySemiBold"
                          >
                            Trap: {trap.badHabit}
                          </ThemedText>
                          <ThemedText
                            style={styles.secondaryAccentText}
                            variant="caption"
                          >
                            Fix: {trap.exactCognitiveReplacement}
                          </ThemedText>
                        </View>
                      )
                    )}
                  </View>
                ) : null}
              </View>
            </ScrollView>

            <Button
              onPress={() => setGuidebookModalVisible(false)}
              title="Got It — Back to Path"
              variant="primary"
            />
          </Card>
        </View>
      </Modal>

      {/* 60-Second Context-Aware Inactivity Pop-up */}
      <Modal
        animationType="fade"
        onRequestClose={registerUserTouch}
        transparent
        visible={isIdleModalVisible}
      >
        <View style={styles.modalBackdrop}>
          <Card style={styles.idleCard}>
            <Ionicons
              color={Colors.light.warning}
              name="pause-circle"
              size={44}
            />
            <ThemedText style={styles.centeredText} variant="sectionHeader">
              Are you still on your path?
            </ThemedText>
            <ThemedText style={styles.centeredSub} variant="body">
              Effective Learning Time paused after 60 seconds of inactivity to
              keep your S-to-F focus grade accurate.
            </ThemedText>
            <Button
              onPress={registerUserTouch}
              title="Yes — Resume Effective Timer"
              variant="primary"
            />
          </Card>
        </View>
      </Modal>

      {/* =================================================================== */}
      {/* REWARD CHEST CELEBRATION MODAL                                     */}
      {/* =================================================================== */}
      <Modal
        animationType="fade"
        onRequestClose={() => setClaimedChestCelebration(null)}
        transparent
        visible={Boolean(claimedChestCelebration)}
      >
        <View style={styles.modalBackdrop}>
          <Card style={styles.chestModalCard}>
            <View style={styles.chestCelebrationIconCircle}>
              <Ionicons
                color={Colors.light.warning}
                name={claimedChestCelebration?.icon ?? 'gift'}
                size={36}
              />
            </View>

            <ThemedText style={styles.centeredText} variant="sectionHeader">
              {claimedChestCelebration?.title}
            </ThemedText>

            <ThemedText style={styles.centeredSub} variant="body">
              {claimedChestCelebration?.message}
            </ThemedText>

            <View style={styles.chestXpBonusPill}>
              <Ionicons color={Colors.light.secondary} name="flash" size={16} />
              <ThemedText style={styles.secondaryAccentText} variant="bodySemiBold">
                +50 BONUS XP CLAIMED!
              </ThemedText>
            </View>

            <Button
              onPress={() => setClaimedChestCelebration(null)}
              title="Awesome! Keep Going"
              variant="primary"
            />
          </Card>
        </View>
      </Modal>

      {/* 5-Minute Mind-Cooling Break + Peak-Thinking Career Pulse Modal */}
      <MindCoolingBreakModal
        careerQuestion={activeCareerQuestion}
        completedBlockNumber={Math.max(
          1,
          studentTelemetry.completedBlocksToday
        )}
        onFinishBreak={() => setBreakModalVisible(false)}
        onRecordCareerAnswer={handleRecordCareerAnswer}
        visible={breakModalVisible}
      />

      {/* <25m Early Exit Guard + S-to-F Grade & Leaderboard Modal */}
      <EarlyExitAndGradeModal
        accuracyScorePctToday={88}
        completedPomodoroBlocksToday={studentTelemetry.completedBlocksToday}
        dailyTargetMinutes={compiledPath.totalTargetMinutesToday}
        effectiveLearningSecondsToday={studentTelemetry.effectiveSecondsToday}
        elapsedSecondsInCurrentBlock={
          studentTelemetry.elapsedSecondsInCurrentBlock
        }
        inAppSecondsToday={studentTelemetry.inAppSecondsToday}
        onConfirmExit={() => {
          setExitGradeModalVisible(false);
          router.push('/(student)/profile');
        }}
        onContinueStudying={() => setExitGradeModalVisible(false)}
        studentName={studentTelemetry.fullName}
        totalSGradesCount={studentTelemetry.sGradesCount}
        visible={exitGradeModalVisible}
      />

      {/* Mandatory 10-Minute Opening Viva Gate & Optional Concept Viva Modal */}
      <CuriousGuyVivaModal
        isMandatoryDailyOpeningGate={activeVivaIsOpeningGate}
        membershipTier={studentTelemetry.membershipTier ?? 'vip_voice'}
        onCloseOptionalViva={() => setVivaModalVisible(false)}
        onCompleteSession={handleCompleteVivaSession}
        priorFsrsMap={studentCaseFile?.fsrsMemoryMap ?? {}}
        queue={
          activeVivaIsOpeningGate
            ? dailyOpeningVivaQueue
            : customVivaQueue
        }
        studentName={profile?.full_name ?? 'Aarav'}
        visible={vivaModalVisible}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  flexOne: {
    flex: 1,
  },
  compactTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  authorizedCourseHeaderBar: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    ...Shadows.sm,
  },
  tierStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
  },
  targetPickerContainer: {
    gap: 6,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  pendingTargetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    gap: 4,
  },
  targetStepsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  targetStepPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
  },
  targetStepPillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  stealthWaitingCard: {
    padding: Spacing.xl,
    gap: Spacing.md,
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.lg,
    ...Shadows.md,
  },
  stealthWaitingIconCircle: {
    width: 80,
    height: 80,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stealthDomainBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    gap: 6,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  livePulseDot: {
    width: 10,
    height: 10,
    borderRadius: Radii.pill,
  },
  pulseDotActive: {
    backgroundColor: Colors.light.success,
  },
  pulseDotPaused: {
    backgroundColor: Colors.light.warning,
  },
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  topTargetText: {
    color: Colors.light.textPrimary,
    fontSize: 13,
  },
  onTrackBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  onTrackBadgeText: {
    color: Colors.light.secondary,
    fontSize: 11,
    fontWeight: '700',
  },
  miniProgressTrack: {
    height: 6,
    width: 135,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.pill,
    overflow: 'hidden',
    marginTop: 3,
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  blockTimerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  blockTimerText: {
    color: Colors.light.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 3,
  },
  streakPillText: {
    color: Colors.light.warning,
    fontWeight: '700',
    fontSize: 12,
  },
  gradeExitBtn: {
    padding: 6,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.primaryLight,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  deepTutorStatusStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.xs,
  },
  microActionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 3,
  },
  duolingoMapCanvas: {
    alignItems: 'center',
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  stoneUnitSection: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  duolingoUnitHeaderBanner: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
    borderBottomWidth: 5,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  unitBannerBlue: {
    backgroundColor: Colors.light.primary,
    borderBottomColor: Colors.light.secondary,
  },
  unitBannerTeal: {
    backgroundColor: Colors.light.secondary,
    borderBottomColor: Colors.light.primary,
  },
  unitBannerEyebrow: {
    color: Colors.light.primaryLight,
    fontWeight: '700',
    fontSize: 11,
  },
  unitBannerTitle: {
    color: Colors.light.card,
  },
  guidebookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    borderBottomWidth: 3,
    borderBottomColor: Colors.light.borderStrong,
    gap: 4,
  },
  centeredNodeStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  floatingStartCallout: {
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 2,
    borderColor: Colors.light.secondary,
    marginBottom: 6,
    ...Shadows.sm,
  },
  floatingStartCalloutText: {
    color: Colors.light.secondary,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  floatingStartPointer: {
    width: 8,
    height: 8,
    backgroundColor: Colors.light.secondary,
    transform: [{ rotate: '45deg' }],
    marginTop: 2,
  },
  circleAndBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  circleRingWrapper: {
    padding: 5,
    borderRadius: Radii.pill,
  },
  circleRingWrapperActive: {
    borderWidth: 4,
    borderColor: Colors.light.secondary,
    backgroundColor: Colors.light.secondaryLight,
  },
  duolingo3DCircle: {
    width: 78,
    height: 78,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 2,
    borderBottomWidth: 7,
    borderColor: Colors.light.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },
  duolingoCircleCompleted: {
    backgroundColor: Colors.light.success,
    borderColor: Colors.light.secondary,
  },
  duolingoCircleCurrent: {
    width: 84,
    height: 84,
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
    ...Shadows.md,
  },
  duolingoCircleBoss: {
    backgroundColor: Colors.light.warning,
    borderColor: Colors.light.error,
  },
  duolingoCirclePressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 4 }],
  },
  compactCoachPinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: Colors.light.primary,
    gap: 4,
    ...Shadows.sm,
  },
  underCircleLabel: {
    color: Colors.light.textSecondary,
    marginTop: 4,
    maxWidth: 190,
    textAlign: 'center',
  },
  underCircleLabelActive: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  trailDotsColumn: {
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  trailDot: {
    width: 8,
    height: 8,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.borderStrong,
  },
  trailDotCompleted: {
    backgroundColor: Colors.light.success,
  },
  popoverCardContainer: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  popoverUpTriangle: {
    width: 14,
    height: 14,
    backgroundColor: Colors.light.card,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: Colors.light.primary,
    transform: [{ rotate: '45deg' }],
    marginBottom: -7,
    zIndex: 2,
  },
  duolingoPopoverCard: {
    width: '100%',
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: Colors.light.primary,
    gap: Spacing.sm,
    ...Shadows.md,
  },
  duolingoPopoverCardCompleted: {
    borderColor: Colors.light.success,
  },
  popoverTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  closePopoverIconBtn: {
    padding: 4,
  },
  deepTutorPopoverBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.sm,
    gap: 6,
  },
  popoverNotesStack: {
    gap: Spacing.xs,
  },
  popoverCoachNoteBox: {
    padding: Spacing.sm,
    borderRadius: Radii.md,
    borderLeftWidth: 4,
    gap: 3,
  },
  popoverCoachNoteTeal: {
    backgroundColor: Colors.light.primaryLight,
    borderLeftColor: Colors.light.secondary,
  },
  popoverCoachNoteWarning: {
    backgroundColor: Colors.light.errorBg,
    borderLeftColor: Colors.light.error,
  },
  popoverFormulaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.sm,
    gap: 6,
    marginTop: 2,
  },
  voiceNotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    gap: 6,
    marginTop: 4,
  },
  voiceNotePillActive: {
    backgroundColor: Colors.light.primary,
  },
  duolingoStartCtaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.secondary,
    paddingVertical: 12,
    borderRadius: Radii.md,
    borderBottomWidth: 5,
    borderBottomColor: Colors.light.primary,
    gap: Spacing.xs,
    marginTop: 4,
  },
  duolingoStartCtaCompleted: {
    backgroundColor: Colors.light.success,
  },
  duolingoStartCtaPressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 3 }],
  },
  duolingoStartCtaText: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  oasisCheckpointPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: Colors.light.secondary,
    gap: Spacing.sm,
    marginVertical: Spacing.sm,
  },
  lockoutCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    borderColor: Colors.light.error,
    borderWidth: 2,
    gap: Spacing.md,
  },
  lockIconCircle: {
    width: 72,
    height: 72,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reasonList: {
    width: '100%',
    gap: Spacing.sm,
  },
  reasonOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
    gap: Spacing.sm,
  },
  reasonOptionSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  requestSentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: Spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  guidebookModalCard: {
    maxWidth: 580,
    width: '100%',
    maxHeight: '85%',
    alignSelf: 'center',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  guidebookScrollArea: {
    maxHeight: 380,
  },
  guidebookContentStack: {
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  guidebookSectionBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.xs,
  },
  wikiPillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  wikiPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  propRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
    paddingVertical: 4,
  },
  trapRow: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
    gap: 2,
  },
  idleCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccentText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  defaultText: {
    color: Colors.light.textPrimary,
  },
  cardText: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  successText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
  centeredText: {
    textAlign: 'center',
    color: Colors.light.textPrimary,
  },
  centeredSub: {
    textAlign: 'center',
    color: Colors.light.textSecondary,
  },
  xpHeaderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
  },
  nodeXpFloatingBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
    marginBottom: 4,
  },
  chestNodeContainer: {
    alignItems: 'center',
    marginVertical: Spacing.xs,
  },
  chestInteractiveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: Colors.light.warning,
    gap: 6,
    ...Shadows.sm,
  },
  chestButtonClaimed: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.border,
    borderBottomWidth: 2,
  },
  chestButtonPressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 3 }],
  },
  warningText: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
  chestModalCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    maxWidth: 380,
    width: '100%',
    borderColor: Colors.light.warning,
    borderWidth: 2,
  },
  chestCelebrationIconCircle: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.light.warning,
  },
  chestXpBonusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 6,
  },
  openingVivaGateCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    borderColor: Colors.light.primary,
    borderWidth: 2,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  vivaGateIconCircle: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vivaGateIconCirclePending: {
    backgroundColor: Colors.light.primary,
  },
  vivaGateIconCircleCompleted: {
    backgroundColor: Colors.light.success,
  },
  vivaTierQueueRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  vivaTierPillPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  vivaTierPillWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  vivaTierPillSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  vivaCompletedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.md,
    gap: 6,
  },
});
