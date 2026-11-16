// File: app/(parent)/index.tsx
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  calculateSessionEffectivenessAndGrade,
  evaluateEndOfDayDebtAndEscalation,
} from '@/lib/habit/daily-mission-and-debt-engine';
import { compilePersonalizedStudentDailyPath } from '@/lib/habit/duolingo-path-compiler';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';
import { generateLongitudinalCareerAndStreamReport } from '@/lib/career/career-discovery-engine';
import {
  buildDeterministicVivaFeedback,
  formatVivaSectionForParentWhatsappReport,
} from '@/lib/mastery/viva-mastery-bridge';

type ParentTabSection = 'bento_daily_truth' | 'mastery_weakness' | 'stream_career';

const REDEFINED_FIVE_STAGE_MASTERY = [
  {
    stageName: '1. Retained Long-Term Mastery (FSRS >= 7d)',
    count: 6,
    desc: 'Verified across multiple days via Implicit Zero-Button FSRS & AI Oral Viva.',
    icon: 'trophy-outline' as const,
  },
  {
    stageName: '2. Graduated to Studied (Provisional)',
    count: 5,
    desc: 'Passed Model Question Clones (>=70%) + End-of-Day Socratic Oral Viva.',
    icon: 'ribbon-outline' as const,
  },
  {
    stageName: '3. Active Sub-Note & 3D Canvas Encoding',
    count: 3,
    desc: 'Building 2D-to-3D Mind Maps and solving initial Clone Variations.',
    icon: 'layers-outline' as const,
  },
  {
    stageName: '4. Weakness Priority Ladder (Weak / Weakest)',
    count: 2,
    desc: 'Auto-scheduled for 10 to 5 shuffled clone questions daily until repaired.',
    icon: 'alert-circle-outline' as const,
  },
  {
    stageName: '5. Unstudied / Upcoming Syllabus Scope',
    count: 8,
    desc: 'Dark nodes in the Obsidian Second Brain awaiting prerequisite unlock.',
    icon: 'lock-closed-outline' as const,
  },
];

export default function ParentBentoPortalScreen() {
  const { profile, signInWithDemoRole: enableDemoRole, signOut } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const [activeTab, setActiveTab] =
    useState<ParentTabSection>('bento_daily_truth');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    'demo-student-aarav'
  );
  const [alertAcknowledged, setAlertAcknowledged] = useState<boolean>(false);

  const studentTelemetry =
    liveStore.studentsById[selectedStudentId] ??
    liveStore.studentsById['demo-student-aarav'];

  const compiledPath = useMemo(() => {
    return compilePersonalizedStudentDailyPath({
      studentId: studentTelemetry.studentId,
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
    liveStore.masterPathNodes,
    liveStore.stickyNotes,
    studentTelemetry,
  ]);

  const effectivenessReport = useMemo(() => {
    return calculateSessionEffectivenessAndGrade({
      inAppSeconds: studentTelemetry.inAppSecondsToday,
      effectiveLearningSeconds: studentTelemetry.effectiveSecondsToday,
      completedPomodoroBlocks: studentTelemetry.completedBlocksToday,
      accuracyScorePct: 86,
      dailyTargetMinutes: compiledPath.totalTargetMinutesToday,
    });
  }, [
    compiledPath.totalTargetMinutesToday,
    studentTelemetry.completedBlocksToday,
    studentTelemetry.effectiveSecondsToday,
    studentTelemetry.inAppSecondsToday,
  ]);

  const escalationCheck = useMemo(() => {
    return evaluateEndOfDayDebtAndEscalation({
      studentName: studentTelemetry.fullName,
      targetMinutesToday: 120,
      effectiveMinutesStudiedToday: Math.round(
        studentTelemetry.effectiveSecondsToday / 60
      ),
      previousDebtMinutes: studentTelemetry.accumulatedDebtMinutes,
      previousConsecutiveAbsentDays: studentTelemetry.consecutiveAbsentDays,
      streakFreezeAvailable: true,
    });
  }, [studentTelemetry]);

  const careerReport = useMemo(() => {
    return generateLongitudinalCareerAndStreamReport({
      studentName: studentTelemetry.fullName,
      studentGrade: studentTelemetry.gradeLevel,
      recordedDomainWeights: [
        { computational_ai: 3, engineering_systems: 2 },
        { engineering_systems: 3, creative_design: 2 },
        { computational_ai: 3, pure_research: 1 },
        { engineering_systems: 3, biomedical_life: 1 },
        { leadership_management: 2, computational_ai: 2 },
      ],
      detectedPassions: [
        'Robotics & Autonomous Systems',
        'Algorithmic Problem Solving',
        'Spatial Physics Intuition',
      ],
      hobbies: ['Football', 'Robotics & Drones', 'Chess'],
      aptitude: {
        physicsAccuracyPct: 88,
        mathsAccuracyPct: 91,
        chemistryAccuracyPct: 79,
        biologyAccuracyPct: 74,
      },
    });
  }, [studentTelemetry.fullName, studentTelemetry.gradeLevel]);

  const vivaEvaluation = useMemo(() => {
    if (studentTelemetry.latestVivaEvaluation) {
      return studentTelemetry.latestVivaEvaluation;
    }
    return buildDeterministicVivaFeedback({
      vivaSessionId: 'demo-viva-parent-preview',
      studentId: studentTelemetry.studentId,
      studentName: studentTelemetry.fullName,
      grade: 9,
      examAmbition: 'JEE',
      transcript: [],
      concepts: [
        {
          conceptId: 'phys-newton-2',
          conceptTitle: 'Newton’s Second Law & Net Force',
          chapterId: 'chap-1',
          coreFormulaOrLaw: 'a = (F_pull - f_k) / m',
          requiredKeywords: ['force', 'friction', 'acceleration'],
          diagnosedAmberCrack: 'Forgot opposing friction subtraction',
          crossChapterAnalogy: 'Voltage pushing current through resistance',
          socraticLayer1Prompt: 'Explain Newton’s Second Law.',
          socraticLayer2Prompt: 'What happens if both mass and force double?',
          socraticLayer3Prompt: 'Why subtract friction first?',
        },
      ],
      verifiedConceptIds: ['phys-newton-2'],
    });
  }, [studentTelemetry]);

  const whatsappVivaSummary = useMemo(() => {
    return formatVivaSectionForParentWhatsappReport({
      studentName: studentTelemetry.fullName,
      evaluation: vivaEvaluation,
      sessionGrade: effectivenessReport.grade,
    });
  }, [effectivenessReport.grade, studentTelemetry.fullName, vivaEvaluation]);

  const inAppMinutes = Math.round(studentTelemetry.inAppSecondsToday / 60);
  const effectiveMinutes = Math.round(
    studentTelemetry.effectiveSecondsToday / 60
  );
  const idleWastedMinutes = Math.max(0, inAppMinutes - effectiveMinutes);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Executive Parent Header */}
      <View style={styles.topHeader}>
        <View style={styles.flexOne}>
          <View style={styles.roleBadge}>
            <Ionicons
              color={Colors.light.secondary}
              name="shield-checkmark-outline"
              size={14}
            />
            <ThemedText style={styles.roleBadgeText} variant="caption">
              PARENT EXECUTIVE BENTO MONITOR • LIVE SYNC
            </ThemedText>
          </View>
          <ThemedText variant="sectionHeader">
            {studentTelemetry.fullName} (
            {studentTelemetry.gradeLevel.replace('_', ' ').toUpperCase()})
          </ThemedText>
          <ThemedText style={styles.secondaryText} variant="caption">
            Parent: {profile?.full_name ?? studentTelemetry.parentName}
          </ThemedText>
        </View>

        {/* Student Profile Switcher to test Healthy vs. 2h Debt vs. 6h Frozen */}
        <View style={styles.switcherRow}>
          {(
            [
              { id: 'demo-student-aarav', label: 'Aarav (On-Track)' },
              { id: 'student-nihal-9', label: 'Nihal (>2h Debt)' },
              { id: 'student-ananya-8', label: 'Ananya (6h Locked)' },
            ] as const
          ).map((item) => {
            const active = selectedStudentId === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  setSelectedStudentId(item.id);
                  setAlertAcknowledged(false);
                }}
                style={[
                  styles.studentSwitchPill,
                  active && styles.studentSwitchPillActive,
                ]}
              >
                <ThemedText
                  variant="caption"
                  style={active ? styles.cardText : styles.primaryText}
                >
                  {item.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 3-Tab Vector Navigation Bar */}
      <View style={styles.tabsRow}>
        <Pressable
          onPress={() => setActiveTab('bento_daily_truth')}
          style={[
            styles.tabBtn,
            activeTab === 'bento_daily_truth' && styles.tabBtnActive,
          ]}
        >
          <Ionicons
            color={
              activeTab === 'bento_daily_truth'
                ? Colors.light.primary
                : Colors.light.textSubdued
            }
            name="stats-chart-outline"
            size={15}
          />
          <ThemedText
            variant="caption"
            style={
              activeTab === 'bento_daily_truth'
                ? styles.tabTextActive
                : styles.tabText
            }
          >
            Focus & Path Replay
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('mastery_weakness')}
          style={[
            styles.tabBtn,
            activeTab === 'mastery_weakness' && styles.tabBtnActive,
          ]}
        >
          <Ionicons
            color={
              activeTab === 'mastery_weakness'
                ? Colors.light.primary
                : Colors.light.textSubdued
            }
            name="analytics-outline"
            size={15}
          />
          <ThemedText
            variant="caption"
            style={
              activeTab === 'mastery_weakness'
                ? styles.tabTextActive
                : styles.tabText
            }
          >
            5-Stage Mastery
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('stream_career')}
          style={[
            styles.tabBtn,
            activeTab === 'stream_career' && styles.tabBtnActive,
          ]}
        >
          <Ionicons
            color={
              activeTab === 'stream_career'
                ? Colors.light.primary
                : Colors.light.textSubdued
            }
            name="compass-outline"
            size={15}
          />
          <ThemedText
            variant="caption"
            style={
              activeTab === 'stream_career'
                ? styles.tabTextActive
                : styles.tabText
            }
          >
            Post-10th Stream Fit
          </ThemedText>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* AUTOMATED RED-FLAG ESCALATION ALERT BANNER (3-Day Absent, >2h Debt, or 6h Lock) */}
        {studentTelemetry.isFrozenBySixHourDebt ||
        escalationCheck.shouldTriggerParentAndAdminAlert ? (
          <Card style={styles.redAlertCard}>
            <View style={styles.alertHeaderRow}>
              <Ionicons
                color={Colors.light.error}
                name="alert-circle"
                size={28}
              />
              <View style={styles.flexOne}>
                <ThemedText style={styles.errorText} variant="caption">
                  {studentTelemetry.isFrozenBySixHourDebt
                    ? '6-HOUR (360M) DEBT CEILING REACHED • ACCOUNT PAUSED'
                    : 'AUTOMATED PARENT & ADMIN ESCALATION ALERT'}
                </ThemedText>
                <ThemedText variant="sectionHeader">
                  {studentTelemetry.isFrozenBySixHourDebt
                    ? `${studentTelemetry.fullName}’s Account Requires Admin Permission`
                    : escalationCheck.alertTitle}
                </ThemedText>
              </View>
            </View>

            <ThemedText variant="body">
              {studentTelemetry.isFrozenBySixHourDebt
                ? `${studentTelemetry.fullName} has reached the maximum 6-hour (360-minute) unfinished study debt limit. Progression is paused until Admin (adhilkp3778@gmail.com) reviews the reason and unlocks the path.`
                : escalationCheck.alertMessage}
            </ThemedText>

            {alertAcknowledged ? (
              <View style={styles.ackSuccessBanner}>
                <Ionicons
                  color={Colors.light.success}
                  name="checkmark-circle"
                  size={18}
                />
                <ThemedText style={styles.successText} variant="bodySemiBold">
                  Acknowledged! Admin Studio has been notified for your WhatsApp
                  coaching check-in.
                </ThemedText>
              </View>
            ) : (
              <Button
                onPress={() => setAlertAcknowledged(true)}
                title="Acknowledge Alert & Request Admin Coaching Call"
                variant="primary"
              />
            )}
          </Card>
        ) : null}

        {/* ================================================================= */}
        {/* TAB 1: BENTO GRID FOCUS TRUTH & VISUAL STEPPING-STONE REPLAY      */}
        {/* ================================================================= */}
        {activeTab === 'bento_daily_truth' ? (
          <>
            {/* BENTO ROW 1: DUAL FOCUS RING HERO + S-GRADE SHIELD */}
            <View style={styles.bentoGridRow}>
              <Card style={styles.bentoHeroLeft}>
                <View style={styles.rowBetween}>
                  <ThemedText style={styles.secondaryAccent} variant="caption">
                    APPLE-HEALTH FOCUS RING
                  </ThemedText>
                  <Ionicons
                    color={Colors.light.secondary}
                    name="pulse-outline"
                    size={18}
                  />
                </View>

                <View style={styles.focusRingVisualWrap}>
                  <View style={styles.outerAppTimeRing}>
                    <View style={styles.innerEffectiveRing}>
                      <ThemedText
                        style={styles.primaryText}
                        variant="screenTitle"
                      >
                        {effectivenessReport.effectiveRatioPct}%
                      </ThemedText>
                      <ThemedText
                        style={styles.secondaryText}
                        variant="caption"
                      >
                        Focus Ratio
                      </ThemedText>
                    </View>
                  </View>

                  <View style={styles.flexOne}>
                    <ThemedText variant="bodySemiBold">
                      Effective: {effectiveMinutes}m / {inAppMinutes}m Open
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Idle / Distracted: {idleWastedMinutes} mins
                    </ThemedText>
                    <ThemedText style={styles.warningText} variant="caption">
                      Tab Switches Today:{' '}
                      {studentTelemetry.tabSwitchDistractionCount}
                    </ThemedText>
                  </View>
                </View>
              </Card>

              <Card style={styles.bentoHeroRight}>
                <ThemedText style={styles.primaryText} variant="caption">
                  SESSION GRADE
                </ThemedText>
                <View
                  style={[
                    styles.gradeBadgeCircle,
                    effectivenessReport.grade === 'S' ||
                    effectivenessReport.grade === 'A'
                      ? styles.gradeCircleHigh
                      : styles.gradeCircleLow,
                  ]}
                >
                  <ThemedText variant="screenTitle">
                    {effectivenessReport.grade}
                  </ThemedText>
                </View>
                <ThemedText style={styles.centeredText} variant="bodySemiBold">
                  {effectivenessReport.percentileRankLabel}
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="caption">
                  {studentTelemetry.sGradesCount} Total S-Grades
                </ThemedText>
              </Card>
            </View>

            {/* BENTO ROW 2: 3 COMPACT HABIT TILES (STREAK, BLOCKS, DEBT CEILING) */}
            <View style={styles.bentoGridRow}>
              <Card style={styles.bentoSmallTile}>
                <Ionicons
                  color={Colors.light.warning}
                  name="flame"
                  size={20}
                />
                <ThemedText style={styles.secondaryText} variant="caption">
                  Active Streak
                </ThemedText>
                <ThemedText variant="sectionHeader">
                  {studentTelemetry.streakDays} Days
                </ThemedText>
              </Card>

              <Card style={styles.bentoSmallTile}>
                <Ionicons
                  color={Colors.light.primary}
                  name="timer-outline"
                  size={20}
                />
                <ThemedText style={styles.secondaryText} variant="caption">
                  25m Blocks Done
                </ThemedText>
                <ThemedText variant="sectionHeader">
                  {studentTelemetry.completedBlocksToday} / 4 Blocks
                </ThemedText>
              </Card>

              <Card style={styles.bentoSmallTile}>
                <Ionicons
                  color={
                    studentTelemetry.accumulatedDebtMinutes > 120
                      ? Colors.light.error
                      : Colors.light.secondary
                  }
                  name="hourglass-outline"
                  size={20}
                />
                <ThemedText style={styles.secondaryText} variant="caption">
                  Study Debt (6h Cap)
                </ThemedText>
                <ThemedText
                  style={
                    studentTelemetry.accumulatedDebtMinutes > 120
                      ? styles.errorText
                      : styles.primaryText
                  }
                  variant="sectionHeader"
                >
                  {studentTelemetry.accumulatedDebtMinutes}m / 360m
                </ThemedText>
              </Card>
            </View>

            {/* VISUAL DUOLINGO STEPPING-STONE REPLAY OF TODAY */}
            <Card style={styles.mainCard}>
              <View style={styles.rowBetween}>
                <View>
                  <ThemedText style={styles.secondaryAccent} variant="caption">
                    LIVE DUOLINGO PATH REPLAY • {compiledPath.completedNodesCount} OF{' '}
                    {compiledPath.totalNodesCount} NODES COMPLETED
                  </ThemedText>
                  <ThemedText variant="sectionHeader">
                    Today’s Stepping-Stone Trail Progress
                  </ThemedText>
                </View>
              </View>

              <View style={styles.replayTrailList}>
                {compiledPath.steppingStones.map((stone, idx) => {
                  const isDone = stone.visualStatus === 'completed';
                  const isCurrent = stone.visualStatus === 'active_current';
                  return (
                    <View
                      key={stone.id}
                      style={[
                        styles.replayStoneRow,
                        isDone && styles.replayStoneRowDone,
                        isCurrent && styles.replayStoneRowActive,
                      ]}
                    >
                      <View
                        style={[
                          styles.replayStoneCircle,
                          isDone && styles.replayCircleDone,
                          isCurrent && styles.replayCircleActive,
                        ]}
                      >
                        <Ionicons
                          color={
                            isDone || isCurrent
                              ? Colors.light.card
                              : Colors.light.textSecondary
                          }
                          name={
                            isDone
                              ? 'checkmark'
                              : isCurrent
                              ? 'play'
                              : 'time-outline'
                          }
                          size={16}
                        />
                      </View>
                      <View style={styles.flexOne}>
                        <ThemedText variant="bodySemiBold">
                          #{idx + 1}. {stone.title} (Block {stone.blockNumber})
                        </ThemedText>
                        <ThemedText
                          style={styles.secondaryText}
                          variant="caption"
                        >
                          {stone.dynamicChameleonSummary}
                        </ThemedText>
                      </View>
                      <ThemedText
                        variant="caption"
                        style={
                          isDone
                            ? styles.successText
                            : isCurrent
                            ? styles.primaryText
                            : styles.secondaryText
                        }
                      >
                        {isDone
                          ? 'Completed'
                          : isCurrent
                          ? 'In Progress'
                          : `${stone.estimatedMinutes}m`}
                      </ThemedText>
                    </View>
                  );
                })}
              </View>
            </Card>

            {/* END-OF-DAY SOCRATIC AI ORAL VIVA REPORT CARD */}
            <Card style={styles.mainCard}>
              <View style={styles.rowBetween}>
                <View style={styles.roleBadge}>
                  <Ionicons
                    color={Colors.light.primary}
                    name="mic-outline"
                    size={14}
                  />
                  <ThemedText style={styles.primaryText} variant="caption">
                    END-OF-DAY SOCRATIC AI ORAL VIVA VERIFICATION
                  </ThemedText>
                </View>
                <ThemedText style={styles.successText} variant="bodySemiBold">
                  Score: {vivaEvaluation.overallVivaScore}%
                </ThemedText>
              </View>

              <ThemedText variant="body">
                {vivaEvaluation.parentSummaryNote}
              </ThemedText>

              <View style={styles.whatsappPreviewBox}>
                <ThemedText style={styles.secondaryText} variant="caption">
                  {whatsappVivaSummary}
                </ThemedText>
              </View>
            </Card>
          </>
        ) : null}

        {/* ================================================================= */}
        {/* TAB 2: REDEFINED 5-STAGE SCIENTIFIC MASTERY & WEAK AREAS          */}
        {/* ================================================================= */}
        {activeTab === 'mastery_weakness' ? (
          <>
            <Card style={styles.mainCard}>
              <ThemedText variant="sectionHeader">
                Redefined 5-Stage Scientific Mastery Breakdown
              </ThemedText>
              <ThemedText style={styles.secondaryText} variant="caption">
                Solvmate only counts a concept as mastered after Model Question
                Clones, Socratic Oral Viva, and multi-day Implicit FSRS retention:
              </ThemedText>

              <View style={styles.replayTrailList}>
                {REDEFINED_FIVE_STAGE_MASTERY.map((row) => (
                  <View key={row.stageName} style={styles.masteryRowCard}>
                    <View style={styles.rowBetween}>
                      <View style={styles.rowCenter}>
                        <Ionicons
                          color={Colors.light.primary}
                          name={row.icon}
                          size={18}
                        />
                        <ThemedText variant="bodySemiBold">
                          {row.stageName}
                        </ThemedText>
                      </View>
                      <View style={styles.countPill}>
                        <ThemedText
                          style={styles.primaryText}
                          variant="bodySemiBold"
                        >
                          {row.count} Concepts
                        </ThemedText>
                      </View>
                    </View>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      {row.desc}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </Card>

            <Card style={styles.mainCard}>
              <ThemedText variant="sectionHeader">
                Personal Weak Areas (Auto-Injected into Block 3 Today)
              </ThemedText>
              <View style={styles.weakAlertBox}>
                <ThemedText style={styles.errorText} variant="bodySemiBold">
                  #1 Weakest: {studentTelemetry.topWeakestConcept}
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Automated Action: 10 shuffled Clone Questions/day scheduled in
                  Block 3 until accuracy crosses 80%.
                </ThemedText>
              </View>

              <View style={styles.weakAlertBox}>
                <ThemedText style={styles.warningText} variant="bodySemiBold">
                  #2 Weak: {studentTelemetry.secondWeakConcept}
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Automated Action: 5 shuffled Clone Questions/day + Teacher
                  Sticky-Note reminder on the path.
                </ThemedText>
              </View>
            </Card>
          </>
        ) : null}

        {/* ================================================================= */}
        {/* TAB 3: VISUAL POST-10TH STREAM PODIUM & 5-YEAR CAREER RADAR       */}
        {/* ================================================================= */}
        {activeTab === 'stream_career' ? (
          <Card style={styles.mainCard}>
            <View style={styles.roleBadge}>
              <Ionicons
                color={Colors.light.secondary}
                name="compass-outline"
                size={14}
              />
              <ThemedText style={styles.roleBadgeText} variant="caption">
                1-TO-5 YEAR LONGITUDINAL PASSION + APTITUDE ENGINE
              </ThemedText>
            </View>

            <ThemedText variant="screenTitle">
              Post-10th Stream & Career Guidance Report
            </ThemedText>
            <ThemedText variant="body">
              {careerReport.parentGuidanceSummary}
            </ThemedText>

            <ThemedText variant="sectionHeader">
              1. Visual Plus-One Stream Fit Comparison
            </ThemedText>
            <View style={styles.replayTrailList}>
              {careerReport.recommendedPostTenthStreams.map((stream, idx) => (
                <View
                  key={stream.streamId}
                  style={[
                    styles.streamCard,
                    idx === 0 && styles.streamCardTopMatch,
                  ]}
                >
                  <View style={styles.rowBetween}>
                    <ThemedText
                      variant="bodySemiBold"
                      style={idx === 0 ? styles.primaryText : styles.defaultText}
                    >
                      {idx === 0 ? 'Best Fit Stream: ' : ''}
                      {stream.streamTitle}
                    </ThemedText>
                    <ThemedText
                      style={styles.secondaryAccent}
                      variant="sectionHeader"
                    >
                      {stream.fitPercentage}% Fit
                    </ThemedText>
                  </View>

                  {/* Visual Stream Fit Bar */}
                  <View style={styles.streamBarTrack}>
                    <View
                      style={[
                        styles.streamBarFill,
                        { width: `${stream.fitPercentage}%` },
                      ]}
                    />
                  </View>

                  <ThemedText style={styles.secondaryText} variant="caption">
                    {stream.whyThisFitsStudent}
                  </ThemedText>
                  <ThemedText style={styles.primaryText} variant="caption">
                    Subjects: {stream.subjectsIncluded.join(' • ')}
                  </ThemedText>
                </View>
              ))}
            </View>

            <ThemedText variant="sectionHeader">
              2. Top Long-Term Career Pathways
            </ThemedText>
            <View style={styles.replayTrailList}>
              {careerReport.topCareerPathways.slice(0, 3).map((career) => (
                <View key={career.careerTitle} style={styles.masteryRowCard}>
                  <View style={styles.rowBetween}>
                    <ThemedText variant="bodySemiBold">
                      {career.careerTitle}
                    </ThemedText>
                    <ThemedText
                      style={styles.primaryText}
                      variant="bodySemiBold"
                    >
                      {career.matchPercentage}% Match
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Passion Signal: {career.passionAlignmentSummary}
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Aptitude Evidence: {career.aptitudeEvidenceSummary}
                  </ThemedText>
                  <ThemedText
                    style={styles.secondaryAccent}
                    variant="caption"
                  >
                    Required Stream: {career.postTenthStreamRequired}
                  </ThemedText>
                </View>
              ))}
            </View>
          </Card>
        ) : null}

        {/* Quick Portal Switcher Footer for Development Testing */}
        <Card style={styles.footerSwitchCard}>
          <ThemedText variant="bodySemiBold">
            Quick Portal Switcher (Testing Mode)
          </ThemedText>
          <View style={styles.rowBetween}>
            <Button
              onPress={() => enableDemoRole('student')}
              title="Switch to Student Path"
              variant="outline"
            />
            <Button
              onPress={() => enableDemoRole('teacher')}
              title="Switch to Teacher Studio"
              variant="secondary"
            />
            <Button onPress={signOut} title="Sign Out" variant="ghost" />
          </View>
        </Card>
      </ScrollView>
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
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
    marginBottom: 2,
  },
  roleBadgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  switcherRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  studentSwitchPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  studentSwitchPillActive: {
    backgroundColor: Colors.light.primary,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.xs,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 4,
  },
  tabBtnActive: {
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  tabText: {
    color: Colors.light.textSubdued,
  },
  tabTextActive: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 780,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  redAlertCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    borderWidth: 2,
    gap: Spacing.sm,
  },
  alertHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  ackSuccessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    gap: Spacing.xs,
  },
  bentoGridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  bentoHeroLeft: {
    flex: 2,
    minWidth: 260,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  bentoHeroRight: {
    flex: 1,
    minWidth: 150,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    ...Shadows.sm,
  },
  focusRingVisualWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  outerAppTimeRing: {
    width: 96,
    height: 96,
    borderRadius: Radii.pill,
    borderWidth: 8,
    borderColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerEffectiveRing: {
    width: 76,
    height: 76,
    borderRadius: Radii.pill,
    borderWidth: 6,
    borderColor: Colors.light.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.card,
  },
  bentoSmallTile: {
    flex: 1,
    minWidth: 130,
    padding: Spacing.md,
    gap: 4,
    ...Shadows.sm,
  },
  gradeBadgeCircle: {
    width: 60,
    height: 60,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  gradeCircleHigh: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  gradeCircleLow: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
  },
  mainCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  replayTrailList: {
    gap: Spacing.sm,
  },
  replayStoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
  },
  replayStoneRowDone: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  replayStoneRowActive: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
    borderWidth: 2,
  },
  replayStoneCircle: {
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  replayCircleDone: {
    backgroundColor: Colors.light.success,
  },
  replayCircleActive: {
    backgroundColor: Colors.light.primary,
  },
  whatsappPreviewBox: {
    padding: Spacing.md,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  masteryRowCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
  },
  countPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  weakAlertBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.errorBg,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.error,
    gap: 4,
  },
  streamCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 6,
  },
  streamCardTopMatch: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
    borderWidth: 2,
  },
  streamBarTrack: {
    height: 8,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  streamBarFill: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
  },
  footerSwitchCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccent: {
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
  centeredText: {
    textAlign: 'center',
    color: Colors.light.textPrimary,
  },
  successText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  warningText: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
