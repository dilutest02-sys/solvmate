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
import {
  StudentDebtLockReason,
} from '@/lib/habit/daily-mission-and-debt-engine';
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

function resolveVectorIconName(
  rawName: CompiledStudentSteppingStone['vectorIconName']
): keyof typeof Ionicons.glyphMap {
  if (rawName === 'Sparkles-outline') {
    return 'sparkles-outline';
  }
  return rawName;
}

export default function StudentDuolingoWindingPathScreen() {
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

  // 60-Second Context-Aware Idle Detection
  const lastTouchTimestampRef = useRef<number>(Date.now());
  const [isIdleModalVisible, setIsIdleModalVisible] = useState<boolean>(false);

  // Break, Exit & Audio Sticky Note States
  const [breakModalVisible, setBreakModalVisible] = useState<boolean>(false);
  const [exitGradeModalVisible, setExitGradeModalVisible] =
    useState<boolean>(false);
  const [playingAudioStickyId, setPlayingAudioStickyId] = useState<
    string | null
  >(null);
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
    isIdleModalVisible,
    liveStore.actions,
    studentTelemetry.gradeLevel,
    studentTelemetry.isFrozenBySixHourDebt,
  ]);

  // Compile the Student's Personalized Duolingo Winding Path
  const compiledPath = useMemo(() => {
    return compilePersonalizedStudentDailyPath({
      studentId: activeStudentId,
      studentGrade: studentTelemetry.gradeLevel,
      planTier: studentTelemetry.planTier,
      masterNodes: liveStore.masterPathNodes,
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
    liveStore.masterPathNodes,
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

  const handleLaunchSteppingStone = (stone: CompiledStudentSteppingStone) => {
    registerUserTouch();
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

  const renderTeacherStickyNote = (note: TeacherStickyNoteAttachment) => {
    const isPlayingAudio = playingAudioStickyId === note.id;
    const isRedWarning = note.noteType === 'red_trap_warning';
    const isTealShortcut = note.noteType === 'teal_shortcut';

    return (
      <View
        key={note.id}
        style={[
          styles.stickyNoteCard,
          isRedWarning
            ? styles.stickyNoteRed
            : isTealShortcut
            ? styles.stickyNoteTeal
            : styles.stickyNoteYellow,
        ]}
      >
        <View style={styles.stickyHeaderRow}>
          <View style={styles.stickyAuthorRow}>
            <Ionicons
              name={
                isRedWarning
                  ? 'warning-outline'
                  : isTealShortcut
                  ? 'flash-outline'
                  : 'bulb-outline'
              }
              size={16}
              color={
                isRedWarning
                  ? Colors.light.error
                  : isTealShortcut
                  ? Colors.light.secondary
                  : Colors.light.primary
              }
            />
            <ThemedText
              variant="caption"
              style={
                isRedWarning
                  ? styles.errorText
                  : isTealShortcut
                  ? styles.secondaryAccentText
                  : styles.primaryText
              }
            >
              {note.authorLabel.toUpperCase()}
              {note.targetStudentId ? ' • PERSONAL 1-ON-1 NOTE' : ''}
            </ThemedText>
          </View>
        </View>

        <ThemedText variant="bodySemiBold">{note.title}</ThemedText>
        <ThemedText style={styles.stickyBodyText} variant="caption">
          {note.bodyText}
        </ThemedText>

        {note.diagramFormulaOrSvgText ? (
          <View style={styles.stickyDiagramBox}>
            <Ionicons
              color={Colors.light.primary}
              name="analytics-outline"
              size={16}
            />
            <ThemedText style={styles.primaryText} variant="bodySemiBold">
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
              name={isPlayingAudio ? 'volume-high' : 'play-circle'}
              size={18}
              color={isPlayingAudio ? Colors.light.card : Colors.light.primary}
            />
            <View style={styles.flexOne}>
              <ThemedText
                variant="caption"
                style={isPlayingAudio ? styles.cardText : styles.primaryText}
              >
                {isPlayingAudio
                  ? `Playing Adil Sir's Voice Tip (${note.audioDurationSeconds}s)...`
                  : `Listen to Teacher Voice Tip (${note.audioDurationSeconds}s)`}
              </ThemedText>
              {isPlayingAudio && note.audioTranscriptPreview ? (
                <ThemedText style={styles.cardText} variant="caption">
                  {note.audioTranscriptPreview}
                </ThemedText>
              ) : null}
            </View>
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
      {/* 1. COMPACT TOP AUTO-TRACKING TELEMETRY BAR (UI UX Pro Max Vector Badges) */}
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
                2hPath
                {compiledPath.todayCarryOverDebtMinutes > 0
                  ? ` +${compiledPath.todayCarryOverDebtMinutes}m Debt`
                  : ''}
              </ThemedText>
              <View style={styles.onTrackBadge}>
                <ThemedText style={styles.onTrackBadgeText} variant="caption">
                  {completionPct}% • {compiledPath.completedNodesCount}/
                  {compiledPath.totalNodesCount} Nodes
                </ThemedText>
              </View>
            </View>
            <View style={styles.miniProgressTrack}>
              <View
                style={[
                  styles.miniProgressFill,
                  { width: `${Math.max(5, completionPct)}%` },
                ]}
              />
            </View>
          </View>
        </View>

        <View style={styles.topBarRight}>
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
              {studentTelemetry.streakDays}d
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
        {/* 2. TEACHER / FOUNDER GLOBAL PINNED BANNER + TESTING CONTROLS */}
        <Card style={styles.founderBannerCard}>
          <View style={styles.rowBetween}>
            <View style={styles.rowCenter}>
              <View style={styles.pinIconWrap}>
                <Ionicons
                  color={Colors.light.primary}
                  name="megaphone-outline"
                  size={18}
                />
              </View>
              <View style={styles.flexOne}>
                <ThemedText style={styles.primaryText} variant="caption">
                  PINNED BY TEACHER STUDIO • DAILY MISSION FOCUS
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  {liveStore.globalFounderAnnouncement}
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Anti-Cheat Telemetry Status + Quick 6h Lock Test Toggle */}
          <View style={styles.telemetryFooterRow}>
            <View style={styles.rowCenter}>
              <Ionicons
                color={
                  studentTelemetry.tabSwitchDistractionCount > 0
                    ? Colors.light.warning
                    : Colors.light.success
                }
                name="eye-outline"
                size={15}
              />
              <ThemedText style={styles.secondaryText} variant="caption">
                Anti-Cheat Focus Guard: {studentTelemetry.tabSwitchDistractionCount}{' '}
                tab switch(es) • Debt: {studentTelemetry.accumulatedDebtMinutes}m /
                360m max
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
                style={styles.simPillBtn}
              >
                <Ionicons
                  color={Colors.light.primary}
                  name="lock-closed-outline"
                  size={13}
                />
                <ThemedText style={styles.primaryText} variant="caption">
                  {studentTelemetry.isFrozenBySixHourDebt
                    ? 'Unlock 6h Freeze'
                    : 'Test 6h Debt Lock'}
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() =>
                  liveStore.actions.resetStudentDailyPathProgress(activeStudentId)
                }
                style={styles.simPillBtn}
              >
                <Ionicons
                  color={Colors.light.secondary}
                  name="refresh-outline"
                  size={13}
                />
                <ThemedText style={styles.secondaryAccentText} variant="caption">
                  Reset Path
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </Card>

        {/* ================================================================= */}
        {/* 3. 6-HOUR (360-MIN) HARD DEBT CEILING ADMIN LOCK SCREEN           */}
        {/* ================================================================= */}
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
              Your unfinished study time has reached the maximum 6-hour (360-minute)
              limit. Only your Teacher/Admin (adhilkp3778@gmail.com) can grant
              permission to unlock your path.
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
                  Permission Request Sent to Admin Studio! Switch to Teacher
                  Studio to test the 3 Admin Unlock buttons.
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
          /* 4. THE DUOLINGO 3D CLAYMORPHIC S-CURVE WINDING PATH             */
          /* =============================================================== */
          <View style={styles.windingPathContainer}>
            {compiledPath.steppingStones.map((stone, index) => {
              const isCompleted = stone.visualStatus === 'completed';
              const isCurrent = stone.visualStatus === 'active_current';
              const isBoss = stone.nodeType === 'socratic_viva_boss';
              const iconName = resolveVectorIconName(stone.vectorIconName);

              const alignmentStyle =
                stone.horizontalOffset === 'left'
                  ? styles.rowOffsetLeft
                  : stone.horizontalOffset === 'right'
                  ? styles.rowOffsetRight
                  : styles.rowOffsetCenter;

              return (
                <View key={stone.id} style={styles.stoneSectionWrapper}>
                  {/* 25-MINUTE BLOCK GATEWAY BANNER */}
                  {stone.blockGatewayBanner ? (
                    <View style={styles.blockGatewayBanner}>
                      <View style={styles.flexOne}>
                        <ThemedText
                          style={styles.gatewayTitleText}
                          variant="caption"
                        >
                          {stone.blockGatewayBanner.gatewayTitle}
                        </ThemedText>
                        <ThemedText
                          style={styles.gatewaySubText}
                          variant="caption"
                        >
                          {stone.blockGatewayBanner.gatewaySubtitle}
                        </ThemedText>
                      </View>
                      <View style={styles.gatewayDurationPill}>
                        <ThemedText
                          style={styles.primaryText}
                          variant="caption"
                        >
                          {stone.blockGatewayBanner.durationBadgeText}
                        </ThemedText>
                      </View>
                    </View>
                  ) : null}

                  {/* S-CURVE STEPPING STONE NODE + INFO CARD */}
                  <View style={[styles.steppingStoneStageRow, alignmentStyle]}>
                    <View style={styles.stoneColumnCenter}>
                      {/* Floating "START" Speech Callout above Active Node */}
                      {isCurrent ? (
                        <View style={styles.floatingStartBubble}>
                          <Ionicons
                            color={Colors.light.card}
                            name="play"
                            size={12}
                          />
                          <ThemedText
                            style={styles.floatingStartText}
                            variant="caption"
                          >
                            {stone.isResumePointFromYesterday
                              ? 'RESUME HERE'
                              : `START • ${stone.estimatedMinutes}M`}
                          </ThemedText>
                        </View>
                      ) : null}

                      {/* 3D Claymorphic Tactile Stepping Stone Circle */}
                      <Pressable
                        onPress={() => handleLaunchSteppingStone(stone)}
                        style={({ pressed }) => [
                          styles.clayStoneOuter,
                          isCompleted && styles.clayStoneCompleted,
                          isCurrent && styles.clayStoneActiveCurrent,
                          isBoss && !isCompleted && styles.clayStoneBoss,
                          pressed && styles.clayStonePressed,
                        ]}
                      >
                        <Ionicons
                          color={
                            isCompleted || isCurrent || isBoss
                              ? Colors.light.card
                              : Colors.light.textSecondary
                          }
                          name={iconName}
                          size={30}
                        />
                      </Pressable>

                      {/* Vertical Dotted Trail Wire to Next Node */}
                      {index < compiledPath.steppingStones.length - 1 ? (
                        <View
                          style={[
                            styles.trailConnectorWire,
                            isCompleted && styles.trailConnectorWireDone,
                          ]}
                        />
                      ) : null}
                    </View>

                    {/* Compact Resilient Companion Card Beside the 3D Stone */}
                    <Pressable
                      onPress={() => handleLaunchSteppingStone(stone)}
                      style={[
                        styles.stoneCompanionCard,
                        isCurrent && styles.stoneCompanionCardActive,
                        isCompleted && styles.stoneCompanionCardDone,
                      ]}
                    >
                      <View style={styles.rowBetween}>
                        <ThemedText
                          style={
                            isCurrent
                              ? styles.primaryText
                              : styles.secondaryAccentText
                          }
                          variant="caption"
                        >
                          STEP #{index + 1} • {stone.entranceHighYieldTag}
                        </ThemedText>
                        <ThemedText
                          style={styles.secondaryText}
                          variant="caption"
                        >
                          {stone.estimatedMinutes}m
                        </ThemedText>
                      </View>

                      <ThemedText variant="bodySemiBold">
                        {stone.title}
                      </ThemedText>
                      <ThemedText
                        style={styles.secondaryText}
                        variant="caption"
                      >
                        {stone.dynamicChameleonSummary}
                      </ThemedText>
                    </Pressable>
                  </View>

                  {/* PINNED TEACHER STICKY NOTES (TEXT, DIAGRAM & 15S AUDIO) */}
                  {stone.attachedStickyNotes.length > 0 ? (
                    <View style={styles.stickyNotesStack}>
                      {stone.attachedStickyNotes.map((note) =>
                        renderTeacherStickyNote(note)
                      )}
                    </View>
                  ) : null}

                  {/* 5-MINUTE MIND-COOLING OASIS NODE BETWEEN 25-MIN BLOCKS */}
                  {stone.triggersMindCoolingBreakAfter ? (
                    <Pressable
                      onPress={handleTriggerMindCoolingOasis}
                      style={styles.mindCoolingOasisPill}
                    >
                      <Ionicons
                        color={Colors.light.secondary}
                        name="leaf-outline"
                        size={18}
                      />
                      <View style={styles.flexOne}>
                        <ThemedText
                          style={styles.secondaryAccentText}
                          variant="bodySemiBold"
                        >
                          5-Minute Mind-Cooling Oasis + 20s Passion Pulse
                        </ThemedText>
                        <ThemedText
                          style={styles.secondaryText}
                          variant="caption"
                        >
                          Mandatory neural consolidation break after Block #
                          {stone.blockNumber} (Zero Instagram Reels)
                        </ThemedText>
                      </View>
                      <Ionicons
                        color={Colors.light.secondary}
                        name="chevron-forward-circle"
                        size={20}
                      />
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* 60-Second Context-Aware Inactivity Pop-up */}
      <Modal
        animationType="fade"
        onRequestClose={registerUserTouch}
        transparent
        visible={isIdleModalVisible}
      >
        <View style={styles.idleBackdrop}>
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
    padding: Spacing.lg,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  founderBannerCard: {
    padding: Spacing.md,
    backgroundColor: Colors.light.card,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  pinIconWrap: {
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  telemetryFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    gap: Spacing.xs,
  },
  simPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 4,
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
  windingPathContainer: {
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  stoneSectionWrapper: {
    gap: Spacing.sm,
  },
  blockGatewayBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    marginTop: Spacing.xs,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  gatewayTitleText: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  gatewaySubText: {
    color: Colors.light.primaryLight,
    fontSize: 11,
  },
  gatewayDurationPill: {
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  steppingStoneStageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.sm,
  },
  rowOffsetLeft: {
    paddingLeft: 0,
  },
  rowOffsetCenter: {
    paddingLeft: Spacing.lg,
  },
  rowOffsetRight: {
    paddingLeft: Spacing.xl,
  },
  stoneColumnCenter: {
    alignItems: 'center',
    width: 88,
  },
  floatingStartBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    marginBottom: 6,
    gap: 4,
    ...Shadows.sm,
  },
  floatingStartText: {
    color: Colors.light.card,
    fontWeight: '700',
    fontSize: 10,
  },
  clayStoneOuter: {
    width: 76,
    height: 76,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: Colors.light.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },
  clayStoneCompleted: {
    backgroundColor: Colors.light.success,
    borderColor: Colors.light.secondary,
  },
  clayStoneActiveCurrent: {
    width: 84,
    height: 84,
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
    ...Shadows.md,
  },
  clayStoneBoss: {
    backgroundColor: Colors.light.warning,
    borderColor: Colors.light.error,
  },
  clayStonePressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 3 }],
  },
  trailConnectorWire: {
    width: 4,
    height: 36,
    backgroundColor: Colors.light.borderStrong,
    marginTop: 4,
    borderRadius: Radii.pill,
  },
  trailConnectorWireDone: {
    backgroundColor: Colors.light.success,
  },
  stoneCompanionCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: Colors.light.border,
    gap: 4,
    ...Shadows.sm,
  },
  stoneCompanionCardActive: {
    borderColor: Colors.light.primary,
    borderWidth: 2,
    borderBottomWidth: 5,
    backgroundColor: Colors.light.primaryLight,
  },
  stoneCompanionCardDone: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  stickyNotesStack: {
    paddingLeft: Spacing.xl,
    gap: Spacing.xs,
  },
  stickyNoteCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderLeftWidth: 4,
    gap: 4,
    ...Shadows.sm,
  },
  stickyNoteYellow: {
    backgroundColor: Colors.light.warningBg,
    borderLeftColor: Colors.light.warning,
  },
  stickyNoteTeal: {
    backgroundColor: Colors.light.secondaryLight,
    borderLeftColor: Colors.light.secondary,
  },
  stickyNoteRed: {
    backgroundColor: Colors.light.errorBg,
    borderLeftColor: Colors.light.error,
  },
  stickyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stickyAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stickyBodyText: {
    color: Colors.light.textPrimary,
  },
  stickyDiagramBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    gap: Spacing.xs,
    marginTop: 2,
  },
  voiceNotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    gap: Spacing.xs,
    marginTop: 4,
  },
  voiceNotePillActive: {
    backgroundColor: Colors.light.primary,
  },
  mindCoolingOasisPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
    gap: Spacing.sm,
    marginVertical: Spacing.xs,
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
  idleBackdrop: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  idleCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
});
