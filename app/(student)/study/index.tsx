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

// ─── Constants ───────────────────────────────────────────────────────────────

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

// Duolingo S-Curve Horizontal Offsets (pixels from center)
const DUO_S_CURVE_OFFSETS: readonly number[] = [0, 56, 88, 56, 0, -56, -88, -56];

// Per-Unit Accent Color Lookup
const UNIT_ACCENT_COLORS: Readonly<
  Record<1 | 2 | 3 | 4, { bg: string; shadow: string; light: string }>
> = {
  1: {
    bg: Colors.light.duoPath.unitGreen,
    shadow: Colors.light.duoPath.unitGreenShadow,
    light: Colors.light.duoPath.unitGreenLight,
  },
  2: {
    bg: Colors.light.duoPath.unitBlue,
    shadow: Colors.light.duoPath.unitBlueShadow,
    light: Colors.light.duoPath.unitBlueLight,
  },
  3: {
    bg: Colors.light.duoPath.unitPurple,
    shadow: Colors.light.duoPath.unitPurpleShadow,
    light: Colors.light.duoPath.unitPurpleLight,
  },
  4: {
    bg: Colors.light.duoPath.unitOrange,
    shadow: Colors.light.duoPath.unitOrangeShadow,
    light: Colors.light.duoPath.unitOrangeLight,
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const NODE_TYPE_FILLED_ICONS: Readonly<
  Record<string, keyof typeof Ionicons.glyphMap>
> = {
  how_to_learn_skill: 'bulb',
  prereq_5_of_5_gate: 'shield-checkmark',
  video_sub_note: 'play-circle',
  interactive_html_note: 'play-circle',
  model_question_reveal: 'eye',
  clone_arena_30x: 'flash',
  weakness_chameleon: 'fitness',
  mind_map_3d_canvas: 'git-network',
  reference_vault_60s: 'hourglass',
  socratic_viva_boss: 'mic',
  side_quest_bonus: 'sparkles',
};

function resolveFilledNodeIcon(
  nodeType: string
): keyof typeof Ionicons.glyphMap {
  return NODE_TYPE_FILLED_ICONS[nodeType] ?? 'star';
}

/** Returns fill + shadow colors for a stepping stone based on its visual state & block */
function resolveNodeColors(
  stone: CompiledStudentSteppingStone
): { fill: string; shadow: string; iconColor: string; iconName: keyof typeof Ionicons.glyphMap } {
  const unitAccent = UNIT_ACCENT_COLORS[stone.blockNumber] ?? UNIT_ACCENT_COLORS[1];

  if (stone.visualStatus === 'completed') {
    return {
      fill: unitAccent.bg,
      shadow: unitAccent.shadow,
      iconColor: Colors.light.duoPath.completedCheck,
      iconName: 'checkmark',
    };
  }
  if (stone.visualStatus === 'active_current') {
    return {
      fill: Colors.light.duoPath.activeGreen,
      shadow: Colors.light.duoPath.activeGreenShadow,
      iconColor: Colors.light.duoPath.completedCheck,
      iconName: resolveFilledNodeIcon(stone.nodeType),
    };
  }
  if (stone.nodeType === 'socratic_viva_boss') {
    return {
      fill: Colors.light.duoPath.bossGold,
      shadow: Colors.light.duoPath.bossGoldShadow,
      iconColor: Colors.light.duoPath.completedCheck,
      iconName: 'trophy',
    };
  }
  // upcoming_locked
  return {
    fill: Colors.light.duoPath.lockedGrey,
    shadow: Colors.light.duoPath.lockedGreyShadow,
    iconColor: Colors.light.duoPath.lockedIcon,
    iconName: 'lock-closed',
  };
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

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

  // Selected Stepping Stone for Popover
  const [selectedPopoverNodeId, setSelectedPopoverNodeId] = useState<
    string | null
  >(null);

  // Obsidian Unit Guidebook Modal
  const [guidebookModalVisible, setGuidebookModalVisible] =
    useState<boolean>(false);

  // Break, Exit & Voice States
  const [breakModalVisible, setBreakModalVisible] = useState<boolean>(false);
  const [exitGradeModalVisible, setExitGradeModalVisible] =
    useState<boolean>(false);
  const [selectedLockReason, setSelectedLockReason] =
    useState<StudentDebtLockReason>('health_medical');
  const [answeredCareerIds, setAnsweredCareerIds] = useState<string[]>([]);
  const [activeCareerQuestion, setActiveCareerQuestion] =
    useState<CareerDiscoveryQuestionRow | null>(null);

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

  // Merge Class Master Path with DeepTutor Audit Remediation Nodes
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

  // Compile the Personalized Duolingo Path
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

  // Auto-open popover on active current node
  useEffect(() => {
    if (!selectedPopoverNodeId && compiledPath.activeResumeNodeId) {
      setSelectedPopoverNodeId(compiledPath.activeResumeNodeId);
    }
  }, [compiledPath.activeResumeNodeId, selectedPopoverNodeId]);

  // 1-Second Live Study Heartbeat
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

  // ─── Interaction Handlers ──────────────────────────────────────────────────

  const handleTapSteppingStoneCircle = (stone: CompiledStudentSteppingStone) => {
    registerUserTouch();
    setSelectedPopoverNodeId((prev) => (prev === stone.id ? null : stone.id));
  };

  const handleStartLessonFromPopover = (stone: CompiledStudentSteppingStone) => {
    registerUserTouch();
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

    liveStore.actions.markSteppingStoneCompleted(activeStudentId, stone.id);
    router.push(stone.targetRoute as Parameters<typeof router.push>[0]);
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

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      onTouchStart={registerUserTouch}
      style={styles.safeArea}
    >
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 1. DUOLINGO MINIMAL TOP STATS BAR                                 */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <View style={styles.duoTopBar}>
        {/* Streak Flame */}
        <Pressable
          onPress={() => setExitGradeModalVisible(true)}
          style={styles.streakPill}
        >
          <Ionicons
            color={Colors.light.duoPath.bossGold}
            name="flame"
            size={22}
          />
          <ThemedText style={styles.streakCount} variant="bodySemiBold">
            {studentTelemetry.streakDays}
          </ThemedText>
        </Pressable>

        {/* Center Progress Bar */}
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.max(4, completionPct)}%` },
              ]}
            />
          </View>
          <ThemedText style={styles.progressLabel} variant="caption">
            {compiledPath.completedNodesCount}/{compiledPath.totalNodesCount}
            {compiledPath.todayCarryOverDebtMinutes > 0
              ? ` (+${compiledPath.todayCarryOverDebtMinutes}m)`
              : ''}
          </ThemedText>
        </View>

        {/* Timer Pill */}
        <Pressable
          onPress={handleTriggerMindCoolingOasis}
          style={styles.timerPill}
        >
          <Ionicons
            color={Colors.light.secondary}
            name="timer-outline"
            size={18}
          />
          <ThemedText style={styles.timerText} variant="bodySemiBold">
            {formatMmSs(blockRemainingSeconds)}
          </ThemedText>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        onScrollBeginDrag={registerUserTouch}
        scrollEventThrottle={400}
      >
        {/* ═════════════════════════════════════════════════════════════════ */}
        {/* 2. 6-HOUR DEBT CEILING LOCK SCREEN                              */}
        {/* ═════════════════════════════════════════════════════════════════ */}
        {compiledPath.isFrozenBySixHourDebt ? (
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
                      style={selected ? styles.primaryAccent : styles.defaultText}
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
                <ThemedText style={styles.successAccent} variant="bodySemiBold">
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
          /* ═══════════════════════════════════════════════════════════════ */
          /* 3. TRUE DUOLINGO WINDING S-CURVE PATH                         */
          /* ═══════════════════════════════════════════════════════════════ */
          <View style={styles.duoPathCanvas}>
            {compiledPath.steppingStones.map((stone, index) => {
              const isCompleted = stone.visualStatus === 'completed';
              const isCurrent = stone.visualStatus === 'active_current';
              const isBoss = stone.nodeType === 'socratic_viva_boss';
              const isPopoverOpen = selectedPopoverNodeId === stone.id;
              const nodeColors = resolveNodeColors(stone);
              const unitAccent =
                UNIT_ACCENT_COLORS[stone.blockNumber] ?? UNIT_ACCENT_COLORS[1];

              const curveOffsetPx =
                DUO_S_CURVE_OFFSETS[index % DUO_S_CURVE_OFFSETS.length] ?? 0;

              return (
                <View key={stone.id} style={styles.stoneSection}>
                  {/* ── Unit Header Banner ────────────────────────────── */}
                  {stone.blockGatewayBanner ? (
                    <View
                      style={[
                        styles.unitBanner,
                        {
                          backgroundColor: unitAccent.bg,
                          borderBottomColor: unitAccent.shadow,
                        },
                      ]}
                    >
                      <View style={styles.flexOne}>
                        <ThemedText
                          style={styles.unitBannerEyebrow}
                          variant="caption"
                        >
                          {stone.blockGatewayBanner.gatewayTitle}
                        </ThemedText>
                        <ThemedText
                          style={styles.unitBannerTitle}
                          variant="sectionHeader"
                        >
                          {stone.blockNumber === 1
                            ? liveStore.compiledObsidianModule.title
                            : stone.blockGatewayBanner.gatewaySubtitle}
                        </ThemedText>
                        <View style={styles.lessonCountPill}>
                          <ThemedText style={styles.lessonCountText} variant="caption">
                            {stone.blockGatewayBanner.durationBadgeText}
                          </ThemedText>
                        </View>
                      </View>

                      <Pressable
                        onPress={() => setGuidebookModalVisible(true)}
                        style={styles.guidebookBtn}
                      >
                        <Ionicons
                          color={unitAccent.bg}
                          name="book-outline"
                          size={16}
                        />
                        <ThemedText
                          style={{ color: unitAccent.bg, fontWeight: '700' }}
                          variant="caption"
                        >
                          GUIDE
                        </ThemedText>
                      </Pressable>
                    </View>
                  ) : null}

                  {/* ── Node Stage (Circle + Labels) ──────────────────── */}
                  <View
                    style={[
                      styles.nodeStage,
                      { transform: [{ translateX: curveOffsetPx }] },
                    ]}
                  >
                    {/* Floating "START" / "RESUME" Pill Above Active Node */}
                    {isCurrent && !isPopoverOpen ? (
                      <Pressable
                        onPress={() => handleTapSteppingStoneCircle(stone)}
                        style={styles.floatingStartPill}
                      >
                        <ThemedText
                          style={styles.floatingStartText}
                          variant="caption"
                        >
                          {stone.isResumePointFromYesterday
                            ? 'RESUME'
                            : 'START'}
                        </ThemedText>
                        <View style={styles.floatingStartPointer} />
                      </Pressable>
                    ) : null}

                    {/* Outer Glow Ring (Active Only) */}
                    <View
                      style={[
                        styles.circleOuter,
                        isCurrent && {
                          borderWidth: 4,
                          borderColor: Colors.light.duoPath.activeGreenLight,
                          backgroundColor: Colors.light.duoPath.activeGreenLight,
                        },
                      ]}
                    >
                      {/* Crown Badge — Boss Node Only */}
                      {isBoss ? (
                        <View style={styles.crownBadge}>
                          <ThemedText style={styles.crownEmoji}>👑</ThemedText>
                        </View>
                      ) : null}

                      {/* Chunky 3D Circle Button */}
                      <Pressable
                        onPress={() => handleTapSteppingStoneCircle(stone)}
                        style={({ pressed }) => [
                          styles.duoCircle,
                          {
                            backgroundColor: nodeColors.fill,
                            borderColor: nodeColors.shadow,
                          },
                          isCurrent && styles.duoCircleActive,
                          pressed && styles.duoCirclePressed,
                        ]}
                      >
                        <Ionicons
                          color={nodeColors.iconColor}
                          name={nodeColors.iconName}
                          size={isCurrent ? 32 : 28}
                        />
                      </Pressable>

                      {/* Gold Star Badge — Completed Nodes Only */}
                      {isCompleted ? (
                        <View style={styles.starBadge}>
                          <Ionicons
                            color={Colors.light.duoPath.bossGold}
                            name="star"
                            size={14}
                          />
                        </View>
                      ) : null}
                    </View>

                    {/* 1-Line Title Label Under Circle */}
                    <ThemedText
                      numberOfLines={1}
                      style={[
                        styles.nodeLabel,
                        isCurrent && styles.nodeLabelActive,
                        isCompleted && { color: unitAccent.bg },
                      ]}
                      variant="caption"
                    >
                      {stone.title}
                    </ThemedText>

                    {/* Trail Dots Connector to Next Node */}
                    {index < compiledPath.steppingStones.length - 1 &&
                    !isPopoverOpen ? (
                      <View style={styles.trailDotsCol}>
                        <View
                          style={[
                            styles.trailDot,
                            isCompleted && styles.trailDotDone,
                          ]}
                        />
                        <View
                          style={[
                            styles.trailDot,
                            isCompleted && styles.trailDotDone,
                          ]}
                        />
                        <View
                          style={[
                            styles.trailDot,
                            isCompleted && styles.trailDotDone,
                          ]}
                        />
                      </View>
                    ) : null}
                  </View>

                  {/* ── Tap-to-Open Speech-Bubble Popover ─────────────── */}
                  {isPopoverOpen ? (
                    <View style={styles.popoverContainer}>
                      <View style={styles.popoverTriangle} />
                      <View
                        style={[
                          styles.popoverCard,
                          isCompleted && {
                            borderColor: unitAccent.bg,
                          },
                        ]}
                      >
                        {/* Step Badge + Close */}
                        <View style={styles.popoverHeader}>
                          <View
                            style={[
                              styles.stepBadge,
                              {
                                backgroundColor: isCompleted
                                  ? unitAccent.light
                                  : Colors.light.duoPath.activeGreenLight,
                              },
                            ]}
                          >
                            <ThemedText
                              style={{
                                color: isCompleted
                                  ? unitAccent.bg
                                  : Colors.light.duoPath.activeGreen,
                                fontWeight: '700',
                              }}
                              variant="caption"
                            >
                              STEP {index + 1} OF {compiledPath.totalNodesCount} •{' '}
                              {stone.estimatedMinutes} MINS
                            </ThemedText>
                          </View>

                          <Pressable
                            onPress={() => setSelectedPopoverNodeId(null)}
                            style={styles.closeBtn}
                          >
                            <Ionicons
                              color={Colors.light.textSecondary}
                              name="close"
                              size={20}
                            />
                          </Pressable>
                        </View>

                        {/* Title & Subtitle */}
                        <ThemedText variant="sectionHeader">
                          {stone.title}
                        </ThemedText>
                        <ThemedText style={styles.popoverSub} variant="body">
                          {stone.dynamicChameleonSummary}
                        </ThemedText>

                        {/* XP Reward Pill */}
                        <View style={styles.xpRewardPill}>
                          <Ionicons
                            color={Colors.light.duoPath.bossGold}
                            name="flash"
                            size={16}
                          />
                          <ThemedText style={styles.xpRewardText} variant="caption">
                            {isCompleted
                              ? '+10 XP • PRACTICE'
                              : `+25 XP • ${stone.estimatedMinutes}M LESSON`}
                          </ThemedText>
                        </View>

                        {/* Tactile 3D "START LESSON" CTA Button */}
                        <Pressable
                          onPress={() => handleStartLessonFromPopover(stone)}
                          style={({ pressed }) => [
                            styles.startCtaBtn,
                            isCompleted && styles.startCtaBtnCompleted,
                            pressed && styles.startCtaBtnPressed,
                          ]}
                        >
                          <Ionicons
                            color={Colors.light.duoPath.completedCheck}
                            name={isCompleted ? 'refresh' : 'play'}
                            size={20}
                          />
                          <ThemedText
                            style={styles.startCtaText}
                            variant="bodySemiBold"
                          >
                            {isCompleted
                              ? 'PRACTICE AGAIN (+10 XP)'
                              : `START (+25 XP • ${stone.estimatedMinutes}M)`}
                          </ThemedText>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}

                  {/* ── Treasure Chest Reward Node Between Blocks ───────── */}
                  {stone.triggersMindCoolingBreakAfter ? (
                    <Pressable
                      onPress={handleTriggerMindCoolingOasis}
                      style={styles.chestNode}
                    >
                      <View style={styles.chestCircle}>
                        <ThemedText style={styles.chestEmoji}>🎁</ThemedText>
                      </View>
                      <View style={styles.chestXpPill}>
                        <Ionicons
                          color={Colors.light.duoPath.bossGold}
                          name="flash"
                          size={14}
                        />
                        <ThemedText style={styles.chestXpText} variant="caption">
                          +50 XP REWARD • 5M BREAK
                        </ThemedText>
                      </View>
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* OBSIDIAN UNIT GUIDEBOOK MODAL                                     */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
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
                <ThemedText style={styles.primaryAccent} variant="caption">
                  UNIT GUIDEBOOK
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
              <View style={styles.guidebookContent}>
                {/* Wiki-Links */}
                <View style={styles.guidebookSection}>
                  <ThemedText variant="bodySemiBold">
                    Connected Vault Concepts ([[Wiki-Links]])
                  </ThemedText>
                  <View style={styles.wikiPillsWrap}>
                    {liveStore.compiledObsidianModule.canonicalConcepts.map(
                      (c) => (
                        <View key={c} style={styles.wikiPill}>
                          <ThemedText
                            style={styles.primaryAccent}
                            variant="caption"
                          >
                            [[{c}]]
                          </ThemedText>
                        </View>
                      )
                    )}
                  </View>
                </View>

                {/* Propositions */}
                <View style={styles.guidebookSection}>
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

                {/* Illusion Traps */}
                {liveStore.compiledObsidianModule.illusionTraps.length > 0 ? (
                  <View style={styles.guidebookSection}>
                    <ThemedText variant="bodySemiBold">
                      Top Exam & Study Traps to Avoid
                    </ThemedText>
                    {liveStore.compiledObsidianModule.illusionTraps.map(
                      (trap) => (
                        <View key={trap.weaknessId} style={styles.trapRow}>
                          <ThemedText
                            style={styles.errorAccent}
                            variant="bodySemiBold"
                          >
                            Trap: {trap.badHabit}
                          </ThemedText>
                          <ThemedText
                            style={styles.tealAccent}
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

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 60-SECOND IDLE MODAL                                              */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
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

      {/* Mind-Cooling Break + Career Pulse Modal */}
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

      {/* Early Exit Guard + S-to-F Grade & Leaderboard Modal */}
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
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // ── Layout ──
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.duoPath.canvasWhite,
  },
  flexOne: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },

  // ── Duolingo Top Bar ──
  duoTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.duoPath.canvasWhite,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.md,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakCount: {
    color: Colors.light.textPrimary,
    fontWeight: '800',
    fontSize: 16,
  },
  progressBarContainer: {
    flex: 1,
    gap: 2,
  },
  progressBarTrack: {
    height: 10,
    backgroundColor: Colors.light.duoPath.lockedGrey,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.light.duoPath.activeGreen,
    borderRadius: Radii.pill,
  },
  progressLabel: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    textAlign: 'center',
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
  },
  timerText: {
    color: Colors.light.secondary,
    fontWeight: '700',
    fontSize: 13,
  },

  // ── Duolingo Path Canvas ──
  duoPathCanvas: {
    alignItems: 'center',
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
  },
  stoneSection: {
    width: '100%',
    alignItems: 'center',
  },

  // ── Unit Header Banner ──
  unitBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
    borderBottomWidth: 5,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    ...Shadows.md,
  },
  unitBannerEyebrow: {
    color: Colors.light.duoPath.canvasWhite,
    fontWeight: '700',
    fontSize: 11,
    opacity: 0.85,
  },
  unitBannerTitle: {
    color: Colors.light.duoPath.canvasWhite,
    fontWeight: '800',
  },
  guidebookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.duoPath.canvasWhite,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    borderBottomWidth: 3,
    borderBottomColor: Colors.light.borderStrong,
    gap: 4,
  },

  // ── Node Stage ──
  nodeStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },

  // ── Floating START pill ──
  floatingStartPill: {
    alignItems: 'center',
    backgroundColor: Colors.light.duoPath.canvasWhite,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 2,
    borderColor: Colors.light.duoPath.activeGreen,
    marginBottom: 6,
    ...Shadows.sm,
  },
  floatingStartText: {
    color: Colors.light.duoPath.activeGreen,
    fontWeight: '800',
    letterSpacing: 1,
    fontSize: 13,
  },
  floatingStartPointer: {
    width: 10,
    height: 10,
    backgroundColor: Colors.light.duoPath.activeGreen,
    transform: [{ rotate: '45deg' }],
    marginTop: -2,
  },

  // ── Circle Outer Ring ──
  circleOuter: {
    padding: 4,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Crown & Star Badges ──
  crownBadge: {
    position: 'absolute',
    top: -16,
    zIndex: 10,
    alignSelf: 'center',
  },
  crownEmoji: {
    fontSize: 20,
    lineHeight: 24,
  },
  starBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.duoPath.canvasWhite,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.light.duoPath.bossGold,
    zIndex: 10,
    ...Shadows.sm,
  },

  // ── Chunky 3D Circle Button ──
  duoCircle: {
    width: 72,
    height: 72,
    borderRadius: Radii.pill,
    borderWidth: 2,
    borderBottomWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  duoCircleActive: {
    width: 82,
    height: 82,
    borderBottomWidth: 8,
    ...Shadows.md,
  },
  duoCirclePressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 4 }],
  },

  // ── Node Label ──
  nodeLabel: {
    color: Colors.light.textSecondary,
    marginTop: 6,
    maxWidth: 180,
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 12,
  },
  nodeLabelActive: {
    color: Colors.light.duoPath.activeGreen,
    fontWeight: '800',
    fontSize: 13,
  },

  // ── Trail Dots ──
  trailDotsCol: {
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  trailDot: {
    width: 8,
    height: 8,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.duoPath.trailDot,
  },
  trailDotDone: {
    backgroundColor: Colors.light.duoPath.trailDotCompleted,
  },

  // ── Popover ──
  popoverContainer: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: Spacing.sm,
  },
  popoverTriangle: {
    width: 16,
    height: 16,
    backgroundColor: Colors.light.duoPath.canvasWhite,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: Colors.light.duoPath.popoverBorder,
    transform: [{ rotate: '45deg' }],
    marginBottom: -8,
    zIndex: 2,
  },
  popoverCard: {
    width: '100%',
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.duoPath.canvasWhite,
    borderWidth: 2,
    borderColor: Colors.light.duoPath.popoverBorder,
    gap: Spacing.sm,
    ...Shadows.lg,
  },
  popoverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  closeBtn: {
    padding: 4,
  },
  popoverSub: {
    color: Colors.light.textSecondary,
    lineHeight: 20,
  },
  xpRewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.duoPath.unitOrangeLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.duoPath.bossGold,
    gap: 4,
    marginTop: 2,
  },
  xpRewardText: {
    color: Colors.light.duoPath.bossGoldShadow,
    fontWeight: '800',
  },

  // ── Banner Lesson Count Pill ──
  lessonCountPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    marginTop: 4,
  },
  lessonCountText: {
    color: Colors.light.duoPath.canvasWhite,
    fontWeight: '800',
    fontSize: 11,
  },

  // ── START CTA ──
  startCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.duoPath.startCtaGreen,
    paddingVertical: 14,
    borderRadius: Radii.md,
    borderBottomWidth: 5,
    borderBottomColor: Colors.light.duoPath.startCtaShadow,
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  startCtaBtnCompleted: {
    backgroundColor: Colors.light.secondary,
    borderBottomColor: Colors.light.primary,
  },
  startCtaBtnPressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 3 }],
  },
  startCtaText: {
    color: Colors.light.duoPath.completedCheck,
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.5,
  },

  // ── Treasure Chest Node ──
  chestNode: {
    alignItems: 'center',
    marginVertical: Spacing.md,
    gap: Spacing.xs,
  },
  chestCircle: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.duoPath.bossGold,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: Colors.light.duoPath.bossGoldShadow,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.md,
  },
  chestEmoji: {
    fontSize: 28,
  },
  chestXpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.duoPath.unitOrangeLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.duoPath.bossGold,
    gap: 4,
  },
  chestXpText: {
    color: Colors.light.duoPath.bossGoldShadow,
    fontWeight: '800',
    fontSize: 11,
  },

  // ── Lock Screen ──
  lockoutCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    borderColor: Colors.light.error,
    borderWidth: 2,
    gap: Spacing.md,
    margin: Spacing.md,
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

  // ── Modals ──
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
  guidebookContent: {
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  guidebookSection: {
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

  // ── Shared Utility ──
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
  primaryAccent: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  tealAccent: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  defaultText: {
    color: Colors.light.textPrimary,
  },
  successAccent: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  errorAccent: {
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
});
