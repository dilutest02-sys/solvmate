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
import {
  generateLongitudinalCareerAndStreamReport,
} from '@/lib/career/career-discovery-engine';
import {
  buildDeterministicVivaFeedback,
  formatVivaSectionForParentWhatsappReport,
} from '@/lib/mastery/viva-mastery-bridge';
import { VivaCategoryScore } from '@/types/viva';

type ParentTabSection = 'daily_truth' | 'mastery_weakness' | 'stream_career';

const DAILY_COVERED_TOPICS = [
  {
    id: 'cov-1',
    timeSlot: 'Today • Block 1 (25m)',
    stageLabel: 'Stage 1 Prerequisite 5/5 Gate',
    topicTitle: 'Trigonometric Ratios (sin 30°, cos 60°) & SI Force Units',
    outcomeBadge: '✓ 5/5 Passed (100%)',
    isPositive: true,
  },
  {
    id: 'cov-2',
    timeSlot: 'Today • Block 2 (25m)',
    stageLabel: 'Stage 2 Sub-Notes + Model Q + Clones',
    topicTitle: 'Newton’s Second Law & Net Unbalanced Force (F_net = ma)',
    outcomeBadge: '✓ 88% Clone Accuracy',
    isPositive: true,
  },
  {
    id: 'cov-3',
    timeSlot: 'Today • Block 3 (25m)',
    stageLabel: 'Weakness Priority Workout (10 Shuffled Qs)',
    topicTitle: 'Opposing Friction & Inclined Plane Component Resolution',
    outcomeBadge: '⚠️ Needs Reinforcement (62%)',
    isPositive: false,
  },
  {
    id: 'cov-4',
    timeSlot: 'Today • Block 4 (25m)',
    stageLabel: 'Premium AI Voice Interviewer Gate',
    topicTitle: 'Spoken Retrieval Lecture & Higher-Order Verification',
    outcomeBadge: '🎓 Graduated to Studied',
    isPositive: true,
  },
];

const REDEFINED_FIVE_STAGE_MASTERY = [
  {
    stageName: '1. Retained Long-Term Mastery (FSRS ≥ 7d)',
    count: 6,
    desc: 'Verified across multiple days via Implicit Zero-Button FSRS & AI Voice Interviewer.',
    tone: 'success' as const,
  },
  {
    stageName: '2. Graduated to "Studied" (Provisional)',
    count: 5,
    desc: 'Passed Model Question Clones (≥70%) + End-of-Day AI Retrieval Lecture.',
    tone: 'primary' as const,
  },
  {
    stageName: '3. Active Sub-Note & Canvas Encoding',
    count: 3,
    desc: 'Currently building 2D-to-3D Mind Maps and solving initial Clone Variations.',
    tone: 'secondary' as const,
  },
  {
    stageName: '4. Weakness Priority Ladder (Weak / Weakest)',
    count: 2,
    desc: 'Auto-scheduled for 10 to 5 shuffled clone questions daily until repaired.',
    tone: 'warning' as const,
  },
  {
    stageName: '5. Unstudied / Upcoming Syllabus Scope',
    count: 8,
    desc: 'Dark nodes in the Obsidian Second Brain awaiting prerequisite unlock.',
    tone: 'muted' as const,
  },
];

export default function ParentPortalDashboardScreen() {
  const { profile, enableDemoRole, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState<ParentTabSection>('daily_truth');
  // Simulator toggle so founder can demo both Healthy and Red-Flag Escalation states
  const [simulateRedFlagState, setSimulateRedFlagState] =
    useState<boolean>(false);
  const [alertAcknowledged, setAlertAcknowledged] = useState<boolean>(false);

  const studentChildName = 'Aarav Menon (Class 9 Foundation)';

  const vivaEvaluation = useMemo(() => {
    return buildDeterministicVivaFeedback({
      vivaSessionId: 'parent-viva-session-today',
      studentId: profile?.id ?? 'student-aarav-id',
      studentName: 'Aarav Menon',
      grade: 9,
      examAmbition: 'NEET',
      transcript: [],
      concepts: [
        {
          conceptId: 'concept-lom-2',
          conceptTitle: "Newton's Second Law & Net Force",
          chapterId: 'chapter-laws-of-motion',
          coreFormulaOrLaw: 'F_net = m * a',
          requiredKeywords: ['net force', 'acceleration', 'mass'],
          diagnosedAmberCrack:
            'Confusing applied force with net force by forgetting to subtract opposing friction.',
          crossChapterAnalogy: 'Bank account deposits minus deductions',
          socraticLayer1Prompt: "State Newton's Second Law.",
          socraticLayer2Prompt:
            'What happens when mass decreases under constant thrust?',
          socraticLayer3Prompt: 'What is net force at constant velocity?',
        },
        {
          conceptId: 'concept-lom-inclined',
          conceptTitle: 'Inclined Plane Component Resolution',
          chapterId: 'chapter-laws-of-motion',
          coreFormulaOrLaw:
            'F_parallel = m * g * sin(theta); N = m * g * cos(theta)',
          requiredKeywords: ['component', 'normal force', 'sine'],
          diagnosedAmberCrack: null,
          crossChapterAnalogy: 'Splitting walking vector into north and east',
          socraticLayer1Prompt: 'Which component pulls down the ramp?',
          socraticLayer2Prompt:
            'What happens to normal force as angle increases?',
          socraticLayer3Prompt: 'Why is normal force not always m*g?',
        },
      ],
      verifiedConceptIds: simulateRedFlagState
        ? ['concept-lom-2']
        : ['concept-lom-2', 'concept-lom-inclined'],
    });
  }, [profile?.id, simulateRedFlagState]);

  const parentWhatsappText = useMemo(() => {
    return formatVivaSectionForParentWhatsappReport({
      studentName: 'Aarav Menon',
      evaluation: vivaEvaluation,
      sessionGrade: simulateRedFlagState ? 'D' : 'S',
    });
  }, [vivaEvaluation, simulateRedFlagState]);

  const simulatedMetrics = useMemo(() => {
    if (simulateRedFlagState) {
      return {
        inAppSeconds: 5400, // 90 mins open
        effectiveSeconds: 1920, // Only 32 mins effective (58 mins idle/wasted!)
        completedBlocks: 1,
        accuracyPct: 54,
        previousDebtMinutes: 110,
        previousAbsentDays: 3,
      };
    }
    return {
      inAppSeconds: 6600, // 110 mins open
      effectiveSeconds: 6120, // 102 mins genuine effective study (93% focus!)
      completedBlocks: 4,
      accuracyPct: 86,
      previousDebtMinutes: 20,
      previousAbsentDays: 0,
    };
  }, [simulateRedFlagState]);

  const effectivenessReport = useMemo(() => {
    return calculateSessionEffectivenessAndGrade({
      inAppSeconds: simulatedMetrics.inAppSeconds,
      effectiveLearningSeconds: simulatedMetrics.effectiveSeconds,
      completedPomodoroBlocks: simulatedMetrics.completedBlocks,
      accuracyScorePct: simulatedMetrics.accuracyPct,
      dailyTargetMinutes: 120,
    });
  }, [simulatedMetrics]);

  const escalationCheck = useMemo(() => {
    return evaluateEndOfDayDebtAndEscalation({
      studentName: studentChildName,
      targetMinutesToday: 120,
      effectiveMinutesStudiedToday: Math.round(
        simulatedMetrics.effectiveSeconds / 60
      ),
      previousDebtMinutes: simulatedMetrics.previousDebtMinutes,
      previousConsecutiveAbsentDays: simulatedMetrics.previousAbsentDays,
      streakFreezeAvailable: true,
    });
  }, [simulatedMetrics]);

  const careerReport = useMemo(() => {
    return generateLongitudinalCareerAndStreamReport({
      studentName: 'Aarav Menon',
      studentGrade: 'class_9',
      recordedDomainWeights: [
        { computational_ai: 3, engineering_systems: 2 },
        { engineering_systems: 3, creative_design: 2 },
        { computational_ai: 3, pure_research: 1 },
        { engineering_systems: 3, biomedical_life: 1 },
        { leadership_management: 2, computational_ai: 2 },
      ],
      detectedPassions: [
        'Robotics & Drones',
        'Coding & Autonomous AI',
        'Spatial & Physics Intuition',
      ],
      hobbies: ['⚽ Football', '🤖 Robotics & Drones', '♟️ Chess'],
      aptitude: {
        physicsAccuracyPct: 88,
        mathsAccuracyPct: 91,
        chemistryAccuracyPct: 79,
        biologyAccuracyPct: 74,
      },
    });
  }, []);

  const inAppMinutes = Math.round(simulatedMetrics.inAppSeconds / 60);
  const effectiveMinutes = Math.round(simulatedMetrics.effectiveSeconds / 60);
  const idleWastedMinutes = Math.max(0, inAppMinutes - effectiveMinutes);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Parent Header */}
      <View style={styles.topHeader}>
        <View style={styles.flexOne}>
          <View style={styles.roleBadge}>
            <Ionicons color={Colors.light.secondary} name="shield-checkmark" size={14} />
            <ThemedText style={styles.roleBadgeText} variant="caption">
              PARENT LIVE MONITOR & 5-YEAR CAREER PORTAL
            </ThemedText>
          </View>
          <ThemedText variant="sectionHeader">{studentChildName}</ThemedText>
          <ThemedText style={styles.secondaryText} variant="caption">
            Parent Account: {profile?.full_name ?? 'Rajesh Menon'}
          </ThemedText>
        </View>

        <Pressable
          onPress={() => {
            setSimulateRedFlagState((prev) => !prev);
            setAlertAcknowledged(false);
          }}
          style={[
            styles.simTogglePill,
            simulateRedFlagState && styles.simTogglePillAlert,
          ]}
        >
          <Ionicons
            color={simulateRedFlagState ? Colors.light.error : Colors.light.primary}
            name={simulateRedFlagState ? 'warning' : 'pulse'}
            size={15}
          />
          <ThemedText
            style={simulateRedFlagState ? styles.errorText : styles.primaryText}
            variant="caption"
          >
            {simulateRedFlagState
              ? 'Viewing: Red-Flag Alert Demo'
              : 'Simulate Lazy/Absent Alert'}
          </ThemedText>
        </Pressable>
      </View>

      {/* 3-Tab Navigation Bar */}
      <View style={styles.tabsRow}>
        <Pressable
          onPress={() => setActiveTab('daily_truth')}
          style={[
            styles.tabBtn,
            activeTab === 'daily_truth' && styles.tabBtnActive,
          ]}
        >
          <ThemedText
            style={
              activeTab === 'daily_truth'
                ? styles.tabTextActive
                : styles.tabText
            }
            variant="caption"
          >
            📊 Daily Focus & Debt
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('mastery_weakness')}
          style={[
            styles.tabBtn,
            activeTab === 'mastery_weakness' && styles.tabBtnActive,
          ]}
        >
          <ThemedText
            style={
              activeTab === 'mastery_weakness'
                ? styles.tabTextActive
                : styles.tabText
            }
            variant="caption"
          >
            🎯 Topics & Weak Areas
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('stream_career')}
          style={[
            styles.tabBtn,
            activeTab === 'stream_career' && styles.tabBtnActive,
          ]}
        >
          <ThemedText
            style={
              activeTab === 'stream_career'
                ? styles.tabTextActive
                : styles.tabText
            }
            variant="caption"
          >
            🧭 Post-10th Stream & Career
          </ThemedText>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* AUTOMATED RED-FLAG ESCALATION ALERT BANNER (3-Day Absent OR >120m Debt) */}
        {escalationCheck.shouldTriggerParentAndAdminAlert ? (
          <Card style={styles.redAlertCard}>
            <View style={styles.alertHeaderRow}>
              <Ionicons color={Colors.light.error} name="notifications-circle" size={28} />
              <View style={styles.flexOne}>
                <ThemedText style={styles.errorText} variant="caption">
                  🚨 AUTOMATED PARENT & ADMIN ESCALATION TRIGGERED
                </ThemedText>
                <ThemedText variant="sectionHeader">
                  {escalationCheck.alertTitle}
                </ThemedText>
              </View>
            </View>

            <ThemedText variant="body">
              {escalationCheck.alertMessage}
            </ThemedText>

            <View style={styles.alertStatsRow}>
              <ThemedText style={styles.errorText} variant="bodySemiBold">
                • Consecutive Absent Days:{' '}
                {escalationCheck.updatedConsecutiveAbsentDays} days
              </ThemedText>
              <ThemedText style={styles.errorText} variant="bodySemiBold">
                • Accumulated Unfinished Debt:{' '}
                {escalationCheck.updatedDebtMinutes} mins (Exceeds 120m Cap)
              </ThemedText>
            </View>

            {alertAcknowledged ? (
              <View style={styles.ackSuccessBanner}>
                <ThemedText style={styles.successText} variant="bodySemiBold">
                  ✓ Acknowledged! Founder/Admin has been notified to follow up
                  with you on WhatsApp.
                </ThemedText>
              </View>
            ) : (
              <Button
                onPress={() => setAlertAcknowledged(true)}
                title="✓ Acknowledge Alert & Request Admin Coaching Check-In"
                variant="primary"
              />
            )}
          </Card>
        ) : null}

        {/* ================================================================= */}
        {/* TAB 1: DAILY TIME TRUTH, S-TO-F GRADE & CARRY-OVER DEBT           */}
        {/* ================================================================= */}
        {activeTab === 'daily_truth' ? (
          <>
            <Card style={styles.mainCard}>
              <View style={styles.rowBetween}>
                <View style={styles.flexOne}>
                  <ThemedText style={styles.secondaryAccent} variant="caption">
                    TODAY’S FOCUS EFFECTIVENESS GRADE
                  </ThemedText>
                  <ThemedText variant="screenTitle">
                    Grade: {effectivenessReport.grade} (
                    {effectivenessReport.compositeScorePct}%)
                  </ThemedText>
                  <ThemedText style={styles.primaryText} variant="bodySemiBold">
                    {effectivenessReport.percentileRankLabel}
                  </ThemedText>
                </View>

                <View
                  style={[
                    styles.gradeBadgeCircle,
                    effectivenessReport.grade === 'S' || effectivenessReport.grade === 'A'
                      ? styles.gradeCircleHigh
                      : styles.gradeCircleLow,
                  ]}
                >
                  <ThemedText variant="screenTitle">
                    {effectivenessReport.grade}
                  </ThemedText>
                </View>
              </View>

              {/* In-App Time vs. Effective Learning Time vs. Idle Time */}
              <View style={styles.timeGrid}>
                <View style={styles.timeStatBox}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    App Open Time
                  </ThemedText>
                  <ThemedText variant="sectionHeader">
                    {inAppMinutes} mins
                  </ThemedText>
                </View>

                <View style={styles.timeStatBox}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Effective Study
                  </ThemedText>
                  <ThemedText style={styles.successText} variant="sectionHeader">
                    {effectiveMinutes} mins ({effectivenessReport.effectiveRatioPct}%)
                  </ThemedText>
                </View>

                <View style={styles.timeStatBox}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Idle / Distracted
                  </ThemedText>
                  <ThemedText
                    style={
                      idleWastedMinutes > 15
                        ? styles.errorText
                        : styles.secondaryAccent
                    }
                    variant="sectionHeader"
                  >
                    {idleWastedMinutes} mins
                  </ThemedText>
                </View>
              </View>

              {/* Streak & Study Debt Status */}
              <View style={styles.habitRowBox}>
                <View style={styles.habitCol}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Active Study Streak
                  </ThemedText>
                  <ThemedText variant="bodySemiBold">
                    🔥 {simulateRedFlagState ? 0 : 12} Days (❄️ Freeze Ready)
                  </ThemedText>
                </View>
                <View style={styles.habitCol}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    25m Focus Blocks Today
                  </ThemedText>
                  <ThemedText variant="bodySemiBold">
                    {simulatedMetrics.completedBlocks} / 4 Blocks Completed
                  </ThemedText>
                </View>
                <View style={styles.habitCol}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Unfinished Time Debt
                  </ThemedText>
                  <ThemedText
                    style={
                      escalationCheck.updatedDebtMinutes > 120
                        ? styles.errorText
                        : styles.primaryText
                    }
                    variant="bodySemiBold"
                  >
                    {escalationCheck.updatedDebtMinutes}m (+10m/day mode)
                  </ThemedText>
                </View>
              </View>
            </Card>

            {/* Daily Topics Covered Log */}
            <Card style={styles.mainCard}>
              <ThemedText variant="sectionHeader">
                📚 Topics Covered Today (2-Hour Guided Flow)
              </ThemedText>
              <View style={styles.topicsList}>
                {DAILY_COVERED_TOPICS.map((item) => (
                  <View key={item.id} style={styles.topicItemCard}>
                    <View style={styles.rowBetween}>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        {item.timeSlot} • {item.stageLabel}
                      </ThemedText>
                      <ThemedText
                        style={item.isPositive ? styles.successText : styles.warningText}
                        variant="caption"
                      >
                        {item.outcomeBadge}
                      </ThemedText>
                    </View>
                    <ThemedText variant="bodySemiBold">
                      {item.topicTitle}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </Card>

            {/* 🎙️ END-OF-DAY SOCRATIC AI ORAL VIVA REPORT */}
            <Card style={styles.mainCard}>
              <View style={styles.rowBetween}>
                <ThemedText variant="sectionHeader">
                  🎙️ End-of-Day Socratic AI Oral Viva Report
                </ThemedText>
                <View
                  style={[
                    styles.vivaBadgePill,
                    vivaEvaluation.graduatedToday
                      ? styles.badgePillSuccess
                      : styles.badgePillWarning,
                  ]}
                >
                  <ThemedText
                    style={
                      vivaEvaluation.graduatedToday
                        ? styles.successText
                        : styles.warningText
                    }
                    variant="caption"
                  >
                    {vivaEvaluation.graduatedToday
                      ? '🎓 GRADUATED (Studied)'
                      : '⚠️ REINFORCEMENT QUEUED'}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.vivaScoreRow}>
                <View style={styles.vivaScoreCol}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Oral Viva Score
                  </ThemedText>
                  <ThemedText style={styles.primaryText} variant="screenTitle">
                    {vivaEvaluation.overallVivaScore}%
                  </ThemedText>
                </View>
                <View style={styles.vivaSummaryCol}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    AI Socratic Teacher Verdict
                  </ThemedText>
                  <ThemedText variant="body">{vivaEvaluation.parentSummaryNote}</ThemedText>
                </View>
              </View>

              {/* 5-Pillar Cognitive Rubric Breakdown */}
              <View style={styles.rubricPreviewList}>
                {vivaEvaluation.categoryScores.map(
                  (cat: VivaCategoryScore, idx: number) => (
                    <View key={cat.name} style={styles.rubricPreviewRow}>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        {idx + 1}. {cat.name}
                      </ThemedText>
                      <ThemedText style={styles.primaryText} variant="caption">
                        {cat.score}/100
                      </ThemedText>
                    </View>
                  )
                )}
              </View>

              {/* WhatsApp Report Snippet Preview */}
              <View style={styles.whatsappPreviewBox}>
                <View style={styles.rowBetween}>
                  <ThemedText style={styles.whatsappPreviewHeader} variant="caption">
                    💬 WhatsApp Parent Progress Snippet
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    1-Tap Auto-Shared
                  </ThemedText>
                </View>
                <ThemedText style={styles.whatsappCodeText} variant="caption">
                  {parentWhatsappText}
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
                🔬 Redefined 5-Stage Scientific Mastery Breakdown
              </ThemedText>
              <ThemedText style={styles.secondaryText} variant="caption">
                Unlike normal apps that count watched videos, Solvmate only
                counts a topic as mastered after Model Clones, AI Voice
                Retrieval, and multi-day Implicit FSRS retention:
              </ThemedText>

              <View style={styles.topicsList}>
                {REDEFINED_FIVE_STAGE_MASTERY.map((row) => (
                  <View key={row.stageName} style={styles.masteryRowCard}>
                    <View style={styles.rowBetween}>
                      <ThemedText variant="bodySemiBold">
                        {row.stageName}
                      </ThemedText>
                      <View style={styles.countPill}>
                        <ThemedText style={styles.primaryText} variant="bodySemiBold">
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
                🚨 Current Weakest Areas (Auto-Prioritized in Daily Flow)
              </ThemedText>
              <View style={styles.weakAlertBox}>
                <ThemedText style={styles.errorText} variant="bodySemiBold">
                  #1 Weakest: Newton’s Second Law with Opposing Friction (48%
                  Accuracy)
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="caption">
                  • Diagnosis: Frequently forgets to subtract opposing friction
                  before dividing by mass.{'\n'}• Automated Action: App has
                  scheduled 10 shuffled Clone Questions/day on this concept
                  until accuracy crosses 80%.
                </ThemedText>
              </View>

              <View style={styles.weakAlertBox}>
                <ThemedText style={styles.warningText} variant="bodySemiBold">
                  #2 Weak: Resolving Inclined Plane Components mg sin θ (62%
                  Accuracy)
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="caption">
                  • Automated Action: App has scheduled 5 shuffled Clone
                  Questions/day + Sub-Note 2 remediation.
                </ThemedText>
              </View>
            </Card>
          </>
        ) : null}

        {/* ================================================================= */}
        {/* TAB 3: 1-TO-5 YEAR POST-10TH STREAM & CAREER DISCOVERY REPORT     */}
        {/* ================================================================= */}
        {activeTab === 'stream_career' ? (
          <>
            <Card style={styles.mainCard}>
              <View style={styles.roleBadge}>
                <Ionicons color={Colors.light.secondary} name="compass" size={15} />
                <ThemedText style={styles.roleBadgeText} variant="caption">
                  PILLAR 3 • LONGITUDINAL PASSION + APTITUDE ENGINE
                </ThemedText>
              </View>

              <ThemedText variant="screenTitle">
                🧭 Post-10th Stream & Career Guidance Report
              </ThemedText>
              <ThemedText variant="body">
                {careerReport.parentGuidanceSummary}
              </ThemedText>

              {/* Post-10th Stream Recommendations (Crucial for Class 8, 9 & 10 Parents) */}
              <ThemedText style={styles.sectionSubTitle} variant="sectionHeader">
                1. Recommended Plus-One Stream After 10th Standard
              </ThemedText>
              <View style={styles.topicsList}>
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
                        style={idx === 0 ? styles.primaryText : styles.defaultText}
                        variant="bodySemiBold"
                      >
                        {idx === 0 ? '🏆 Best Fit: ' : ''}
                        {stream.streamTitle}
                      </ThemedText>
                      <ThemedText style={styles.secondaryAccent} variant="sectionHeader">
                        {stream.fitPercentage}% Fit
                      </ThemedText>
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

              {/* Top Long-Term Career Pathways */}
              <ThemedText style={styles.sectionSubTitle} variant="sectionHeader">
                2. Top Career Pathways Where {studentChildName.split(' ')[0]} Can
                Reach the Top 1%
              </ThemedText>
              <View style={styles.topicsList}>
                {careerReport.topCareerPathways.slice(0, 3).map((career) => (
                  <View key={career.careerTitle} style={styles.masteryRowCard}>
                    <View style={styles.rowBetween}>
                      <ThemedText variant="bodySemiBold">
                        {career.careerTitle}
                      </ThemedText>
                      <ThemedText style={styles.primaryText} variant="bodySemiBold">
                        {career.matchPercentage}% Match
                      </ThemedText>
                    </View>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      • Passion Signal: {career.passionAlignmentSummary}
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      • Aptitude Evidence: {career.aptitudeEvidenceSummary}
                    </ThemedText>
                    <ThemedText style={styles.secondaryAccent} variant="caption">
                      • Required Plus-One Stream: {career.postTenthStreamRequired}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </Card>
          </>
        ) : null}

        {/* Quick Demo Role Switcher & Sign Out Footer */}
        <Card style={styles.footerSwitchCard}>
          <ThemedText variant="bodySemiBold">
            ⚡ Quick Portal Switcher (Demo & Testing)
          </ThemedText>
          <View style={styles.rowBetween}>
            <Button
              onPress={() => enableDemoRole('student')}
              title="👨‍🎓 Switch to Student App"
              variant="outline"
            />
            <Button
              onPress={() => enableDemoRole('teacher')}
              title="💻 Switch to Teacher Laptop Studio"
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
  simTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
    gap: 4,
  },
  simTogglePillAlert: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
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
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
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
    maxWidth: 760,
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
  alertStatsRow: {
    backgroundColor: Colors.light.card,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    gap: 4,
  },
  ackSuccessBanner: {
    backgroundColor: Colors.light.successBg,
    padding: Spacing.md,
    borderRadius: Radii.sm,
  },
  mainCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  gradeBadgeCircle: {
    width: 64,
    height: 64,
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
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  timeStatBox: {
    flex: 1,
    minWidth: 140,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    alignItems: 'center',
    gap: 2,
  },
  habitRowBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    gap: Spacing.sm,
  },
  habitCol: {
    gap: 2,
  },
  topicsList: {
    gap: Spacing.sm,
  },
  topicItemCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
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
  sectionSubTitle: {
    marginTop: Spacing.xs,
  },
  streamCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 4,
  },
  streamCardTopMatch: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
    borderWidth: 2,
  },
  footerSwitchCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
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
  successText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  warningText: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
  vivaBadgePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  badgePillSuccess: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  badgePillWarning: {
    backgroundColor: Colors.light.warningBg,
    borderColor: Colors.light.warning,
  },
  vivaScoreRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
  },
  vivaScoreCol: {
    alignItems: 'center',
    paddingRight: Spacing.md,
    borderRightWidth: 1,
    borderRightColor: Colors.light.border,
    minWidth: 85,
  },
  vivaSummaryCol: {
    flex: 1,
    gap: 2,
  },
  rubricPreviewList: {
    gap: 4,
  },
  rubricPreviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  whatsappPreviewBox: {
    marginTop: Spacing.xs,
    padding: Spacing.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.success,
    gap: 4,
  },
  whatsappPreviewHeader: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  whatsappCodeText: {
    color: Colors.light.textPrimary,
  },
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
