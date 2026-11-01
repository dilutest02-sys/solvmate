// File: app/(teacher)/students/index.tsx
import React, { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  AdminDebtUnlockResolution,
  HARD_DEBT_LOCK_THRESHOLD_MINUTES,
  StudentDebtLockReason,
} from '@/lib/habit/daily-mission-and-debt-engine';
import {
  EffectivenessGrade,
  PlanTier,
  StudentGradeLevel,
} from '@/types/database';

type RosterFilter =
  | 'all'
  | 'red_flags'
  | 'hard_debt_locked'
  | 'class_8'
  | 'class_9'
  | 'class_10';

interface AdminRosterStudent {
  id: string;
  fullName: string;
  gradeLevel: StudentGradeLevel;
  planTier: PlanTier;
  parentName: string;
  parentPhoneWhatsapp: string;
  streakDays: number;
  inAppMinutesToday: number;
  effectiveMinutesToday: number;
  effectivenessGrade: EffectivenessGrade;
  sGradesCount: number;
  accumulatedDebtMinutes: number;
  consecutiveAbsentDays: number;
  topWeakestConcept: string;
  recommendedStreamAfter10th: string;
  isLockedBy360mDebt?: boolean;
}

interface HardDebtUnlockRequest {
  id: string;
  studentId: string;
  studentName: string;
  gradeLevel: StudentGradeLevel;
  parentName: string;
  parentPhoneWhatsapp: string;
  reason: StudentDebtLockReason;
  debtMinutes: number;
  studentNote: string;
  submittedTimeAgo: string;
  resolutionStatus: 'pending' | 'resolved';
  resolvedAction?: AdminDebtUnlockResolution;
  resolvedMessage?: string;
}

const INITIAL_HARD_DEBT_REQUESTS: readonly HardDebtUnlockRequest[] = [
  {
    id: 'req-arjun-360',
    studentId: 'student-arjun-9',
    studentName: 'Arjun V. (360m Ceiling Reached)',
    gradeLevel: 'class_9',
    parentName: 'Venugopal V.',
    parentPhoneWhatsapp: '919876500004',
    reason: 'school_exams',
    debtMinutes: HARD_DEBT_LOCK_THRESHOLD_MINUTES,
    studentNote:
      'Term terminal school exams took place this whole week. Requesting an unlock pass so I can resume Solvmate preparation without account freeze.',
    submittedTimeAgo: '15 mins ago',
    resolutionStatus: 'pending',
  },
];

const INITIAL_ADMIN_COHORT_ROSTER: readonly AdminRosterStudent[] = [
  {
    id: 'demo-student-aarav',
    fullName: 'Aarav Menon',
    gradeLevel: 'class_9',
    planTier: 'premium',
    parentName: 'Rajesh Menon',
    parentPhoneWhatsapp: '919876543210',
    streakDays: 12,
    inAppMinutesToday: 110,
    effectiveMinutesToday: 102,
    effectivenessGrade: 'S',
    sGradesCount: 8,
    accumulatedDebtMinutes: 20,
    consecutiveAbsentDays: 0,
    topWeakestConcept: 'Newton’s Second Law with Opposing Friction (48%)',
    recommendedStreamAfter10th: 'Computer Science & Maths (PCM + CS • 91% Fit)',
    isLockedBy360mDebt: false,
  },
  {
    id: 'student-arjun-9',
    fullName: 'Arjun V. (🔒 360m Max Debt Freeze)',
    gradeLevel: 'class_9',
    planTier: 'premium',
    parentName: 'Venugopal V.',
    parentPhoneWhatsapp: '919876500004',
    streakDays: 0,
    inAppMinutesToday: 40,
    effectiveMinutesToday: 10,
    effectivenessGrade: 'D',
    sGradesCount: 0,
    accumulatedDebtMinutes: HARD_DEBT_LOCK_THRESHOLD_MINUTES,
    consecutiveAbsentDays: 2,
    topWeakestConcept: 'Pulley Tension Constraints & Free Body Diagrams (29%)',
    recommendedStreamAfter10th: 'Pure Science & Research (PCMB • 85% Fit)',
    isLockedBy360mDebt: true,
  },
  {
    id: 'student-nihal-9',
    fullName: 'Nihal K. (Red-Flag: >2h Debt)',
    gradeLevel: 'class_9',
    planTier: 'premium',
    parentName: 'Abdul Kareem',
    parentPhoneWhatsapp: '919876500001',
    streakDays: 0,
    inAppMinutesToday: 75,
    effectiveMinutesToday: 24,
    effectivenessGrade: 'D',
    sGradesCount: 1,
    accumulatedDebtMinutes: 145, // Exceeds 120m cap -> Red Flag!
    consecutiveAbsentDays: 1,
    topWeakestConcept: 'Splitting Vector Components F cos θ (38%)',
    recommendedStreamAfter10th: 'Core Engineering & Design (PCM • 82% Fit)',
    isLockedBy360mDebt: false,
  },
  {
    id: 'student-ananya-8',
    fullName: 'Ananya Nair (Red-Flag: 3 Days Absent)',
    gradeLevel: 'class_8',
    planTier: 'normal',
    parentName: 'Suresh Nair',
    parentPhoneWhatsapp: '919876500002',
    streakDays: 0,
    inAppMinutesToday: 0,
    effectiveMinutesToday: 0,
    effectivenessGrade: 'F',
    sGradesCount: 2,
    accumulatedDebtMinutes: 180,
    consecutiveAbsentDays: 3, // 3 Consecutive Days Absent -> Red Flag!
    topWeakestConcept: 'SI Unit Conversions & Cellular Transport (42%)',
    recommendedStreamAfter10th: 'Biology Science (PCMB / Medical • 88% Fit)',
    isLockedBy360mDebt: false,
  },
  {
    id: 'student-devika-10',
    fullName: 'Devika Krishnan',
    gradeLevel: 'class_10',
    planTier: 'premium',
    parentName: 'Dr. Murali Krishnan',
    parentPhoneWhatsapp: '919876500003',
    streakDays: 24,
    inAppMinutesToday: 125,
    effectiveMinutesToday: 120,
    effectivenessGrade: 'S',
    sGradesCount: 14,
    accumulatedDebtMinutes: 0,
    consecutiveAbsentDays: 0,
    topWeakestConcept: 'Inclined Pulley Constraint Equations (72%)',
    recommendedStreamAfter10th: 'Biology Science (PCMB • 94% Fit)',
    isLockedBy360mDebt: false,
  },
];

export default function TeacherAdminStudentRosterScreen() {
  const router = useRouter();
  const { enableDemoRole } = useAuth();

  const [roster, setRoster] = useState<readonly AdminRosterStudent[]>(
    INITIAL_ADMIN_COHORT_ROSTER
  );
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [resolvedAlertIds, setResolvedAlertIds] = useState<string[]>([]);

  // 6-Hour (360m) Hard Debt Admin Queue State
  const [hardDebtRequests, setHardDebtRequests] = useState<
    HardDebtUnlockRequest[]
  >([...INITIAL_HARD_DEBT_REQUESTS]);

  const pendingHardDebtRequests = useMemo(() => {
    return hardDebtRequests.filter((r) => r.resolutionStatus === 'pending');
  }, [hardDebtRequests]);

  const redFlagStudents = useMemo(() => {
    return roster.filter(
      (s) =>
        !resolvedAlertIds.includes(s.id) &&
        (s.consecutiveAbsentDays >= 3 || s.accumulatedDebtMinutes > 120) &&
        !s.isLockedBy360mDebt
    );
  }, [roster, resolvedAlertIds]);

  const filteredStudents = useMemo(() => {
    return roster.filter((student) => {
      if (
        searchQuery.trim() &&
        !student.fullName
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      if (filter === 'hard_debt_locked') {
        return Boolean(student.isLockedBy360mDebt);
      }
      if (filter === 'red_flags') {
        return (
          student.consecutiveAbsentDays >= 3 ||
          student.accumulatedDebtMinutes > 120 ||
          student.isLockedBy360mDebt
        );
      }
      if (
        filter === 'class_8' ||
        filter === 'class_9' ||
        filter === 'class_10'
      ) {
        return student.gradeLevel === filter;
      }
      return true;
    });
  }, [roster, filter, searchQuery]);

  // Execute 1 of the 3 Admin Unlock Resolutions
  const handleResolveHardDebtLock = (
    requestId: string,
    resolution: AdminDebtUnlockResolution
  ) => {
    let actionMessage = '';
    let newDebt = 0;

    if (resolution === 'medical_exam_reset_0m') {
      actionMessage =
        '✓ Full Waiver Granted: Debt reset to 0m (Health / School Exam pass). Account fully unlocked!';
      newDebt = 0;
    } else if (resolution === 'reduced_carryover_60m') {
      actionMessage =
        '✓ Soft Restructure Granted: Debt reduced from 360m to 60m (+10m/day carryover). Account unlocked!';
      newDebt = 60;
    } else {
      actionMessage =
        '✓ 48-Hour Prove-It Pass Granted: Account unlocked for 48h! If student completes 2 consecutive days, all remaining debt is forgiven.';
      newDebt = 60;
    }

    setHardDebtRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              resolutionStatus: 'resolved',
              resolvedAction: resolution,
              resolvedMessage: actionMessage,
            }
          : r
      )
    );

    // Also unfreeze and update the student in the local cohort roster
    const targetReq = hardDebtRequests.find((r) => r.id === requestId);
    if (targetReq) {
      setRoster((prev) =>
        prev.map((s) =>
          s.id === targetReq.studentId
            ? {
                ...s,
                accumulatedDebtMinutes: newDebt,
                isLockedBy360mDebt: false,
                fullName: s.fullName.replace(' (🔒 360m Max Debt Freeze)', ''),
              }
            : s
        )
      );
    }
  };

  const handleSimulateNewLockRequest = () => {
    const newReqId = `req-sim-${Date.now()}`;
    const newRequest: HardDebtUnlockRequest = {
      id: newReqId,
      studentId: 'student-sim-locked',
      studentName: 'Nihal K. (Ceiling Limit Reached)',
      gradeLevel: 'class_9',
      parentName: 'Abdul Kareem',
      parentPhoneWhatsapp: '919876500001',
      reason: 'health_medical',
      debtMinutes: HARD_DEBT_LOCK_THRESHOLD_MINUTES,
      studentNote:
        'Doctor prescribed 3 days complete rest due to high fever and eye strain. Requesting medical waiver.',
      submittedTimeAgo: 'Just now',
      resolutionStatus: 'pending',
    };

    setHardDebtRequests((prev) => [newRequest, ...prev]);
  };

  const getReasonBadgeLabel = (reason: StudentDebtLockReason) => {
    switch (reason) {
      case 'health_medical':
        return '🏥 Health / Medical Issue';
      case 'school_exams':
        return '🏫 School Exams';
      case 'concept_difficulty':
        return '📘 Concept Was Too Hard';
      case 'time_management':
        return '⏳ Time Management / Scheduling';
      default:
        return '📋 General Waiver';
    }
  };

  const handleOpenWhatsAppToParent = (student: AdminRosterStudent) => {
    const ratio =
      student.inAppMinutesToday > 0
        ? Math.round(
            (student.effectiveMinutesToday / student.inAppMinutesToday) * 100
          )
        : 0;

    const message =
      `Hello ${student.parentName}, this is Adil from Solvmate Coaching regarding ${student.fullName} (${student.gradeLevel.replace('_', ' ').toUpperCase()}).\n\n` +
      `📊 Today's Study Truth:\n` +
      `• App Open Time: ${student.inAppMinutesToday} mins\n` +
      `• Genuine Effective Study: ${student.effectiveMinutesToday} mins (${ratio}% Focus • Grade ${student.effectivenessGrade})\n` +
      `• Unfinished Study Debt: ${student.accumulatedDebtMinutes} mins\n` +
      `• Absent Days: ${student.consecutiveAbsentDays} day(s)\n\n` +
      `Let's connect briefly today to help ${student.fullName.split(' ')[0]} get back on track!`;

    const url = `https://wa.me/${student.parentPhoneWhatsapp}?text=${encodeURIComponent(
      message
    )}`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Command Bar */}
      <View style={styles.topHeader}>
        <View style={styles.flexOne}>
          <ThemedText style={styles.badgeText} variant="caption">
            FOUNDER & ADMIN COMMAND CENTER • CLASS 8, 9 & 10 COHORT
          </ThemedText>
          <ThemedText variant="screenTitle">
            Student Roster & Admin Debt Permission Hub
          </ThemedText>
        </View>

        <View style={styles.headerActionsRow}>
          <Button
            onPress={handleSimulateNewLockRequest}
            title="🧪 + Test Lock Request"
            variant="secondary"
          />
          <Button
            onPress={() => router.push('/(teacher)/curriculum')}
            title="💻 Open Laptop Studio"
            variant="primary"
          />
          <Button
            onPress={() => enableDemoRole('parent')}
            title="👨‍👩‍👧 Parent App"
            variant="outline"
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ========================================================================= */}
        {/* 1. 6-HOUR (360M) HARD DEBT FREEZE ADMIN PERMISSION QUEUE                   */}
        {/* ========================================================================= */}
        {pendingHardDebtRequests.length > 0 ? (
          <Card style={styles.hardLockQueueCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <View style={styles.hardLockIconBadge}>
                  <Ionicons
                    color={Colors.light.error}
                    name="lock-closed"
                    size={22}
                  />
                </View>
                <View>
                  <ThemedText style={styles.errorText} variant="sectionHeader">
                    🔒 6-Hour (360m) Hard Debt Freeze Admin Queue (
                    {pendingHardDebtRequests.length} Pending Review)
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Study progression is frozen for these students until Admin (
                    adhilkp3778@gmail.com) reviews their reason and unlocks
                    their account.
                  </ThemedText>
                </View>
              </View>
            </View>

            {pendingHardDebtRequests.map((req) => (
              <View key={req.id} style={styles.hardLockTicketBox}>
                <View style={styles.rowBetween}>
                  <View style={styles.flexOne}>
                    <View style={styles.rowCenter}>
                      <ThemedText variant="bodySemiBold">
                        {req.studentName}
                      </ThemedText>
                      <View style={styles.gradeTagPill}>
                        <ThemedText
                          style={styles.primaryText}
                          variant="caption"
                        >
                          {req.gradeLevel.replace('_', ' ').toUpperCase()}
                        </ThemedText>
                      </View>
                      <View style={styles.hardLockCeilingBadge}>
                        <ThemedText
                          style={styles.errorText}
                          variant="caption"
                        >
                          ⛔ 360m Max Cap Reached
                        </ThemedText>
                      </View>
                    </View>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Parent: {req.parentName} (+{req.parentPhoneWhatsapp}) •
                      Requested: {req.submittedTimeAgo}
                    </ThemedText>
                  </View>

                  <View style={styles.reasonBadgeBox}>
                    <ThemedText
                      style={styles.primaryText}
                      variant="caption"
                    >
                      {getReasonBadgeLabel(req.reason)}
                    </ThemedText>
                  </View>
                </View>

                {/* Student's Reason Explanation Box */}
                <View style={styles.studentNoteBox}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    📝 Student Statement: &ldquo;{req.studentNote}&rdquo;
                  </ThemedText>
                </View>

                {/* 3 Admin Unlock Resolution Action Buttons */}
                <ThemedText style={styles.resolutionHeaderLabel} variant="caption">
                  ⚡ SELECT ADMIN UNLOCK RESOLUTION:
                </ThemedText>
                <View style={styles.resolutionButtonsRow}>
                  <Button
                    onPress={() =>
                      handleResolveHardDebtLock(
                        req.id,
                        'medical_exam_reset_0m'
                      )
                    }
                    title="🏥 Full Waiver (0m Debt)"
                    variant="primary"
                  />
                  <Button
                    onPress={() =>
                      handleResolveHardDebtLock(
                        req.id,
                        'reduced_carryover_60m'
                      )
                    }
                    title="📉 Soft Restructure (60m Debt)"
                    variant="secondary"
                  />
                  <Button
                    onPress={() =>
                      handleResolveHardDebtLock(
                        req.id,
                        'two_day_prove_it_pass'
                      )
                    }
                    title="⏳ 48h Prove-It Pass"
                    variant="outline"
                  />
                  <Button
                    onPress={() => {
                      const msg = `Hello ${req.parentName}, this is Adil from Solvmate regarding ${req.studentName}'s 6-hour study freeze. Let's discuss an unlock resolution.`;
                      Linking.openURL(
                        `https://wa.me/${req.parentPhoneWhatsapp}?text=${encodeURIComponent(
                          msg
                        )}`
                      ).catch(() => {});
                    }}
                    title="💬 WhatsApp Parent"
                    variant="outline"
                  />
                </View>
              </View>
            ))}
          </Card>
        ) : null}

        {/* Resolved Action Feedback Cards */}
        {hardDebtRequests
          .filter((r) => r.resolutionStatus === 'resolved')
          .slice(0, 2)
          .map((r) => (
            <Card key={`resolved-${r.id}`} style={styles.resolvedCard}>
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <Ionicons
                    color={Colors.light.success}
                    name="checkmark-circle"
                    size={20}
                  />
                  <ThemedText style={styles.successText} variant="bodySemiBold">
                    {r.studentName} Unlocked: {r.resolvedMessage}
                  </ThemedText>
                </View>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Admin Action Recorded
                </ThemedText>
              </View>
            </Card>
          ))}

        {/* ========================================================================= */}
        {/* 2. AUTOMATED 2-HOUR WARNING / 3-DAY ABSENT RED-FLAG ESCALATION QUEUE      */}
        {/* ========================================================================= */}
        {redFlagStudents.length > 0 ? (
          <Card style={styles.redQueueCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons
                  color={Colors.light.warning}
                  name="alert-circle"
                  size={24}
                />
                <ThemedText style={styles.warningText} variant="sectionHeader">
                  ⚠️ 2-Hour Warning & Absence Queue ({redFlagStudents.length}{' '}
                  Action Required)
                </ThemedText>
              </View>
              <ThemedText style={styles.secondaryText} variant="caption">
                Triggers when Absent ≥ 3 Days OR Study Debt &gt; 120 Mins
              </ThemedText>
            </View>

            {redFlagStudents.map((st) => (
              <View key={st.id} style={styles.escalationTicketBox}>
                <View style={styles.flexOne}>
                  <ThemedText variant="bodySemiBold">
                    {st.fullName} (
                    {st.gradeLevel.replace('_', ' ').toUpperCase()}) • Parent:{' '}
                    {st.parentName}
                  </ThemedText>
                  <ThemedText style={styles.warningText} variant="caption">
                    • Reason:{' '}
                    {st.consecutiveAbsentDays >= 3
                      ? `Missed ${st.consecutiveAbsentDays} consecutive days`
                      : `Accumulated ${st.accumulatedDebtMinutes}m of unpaid study debt (exceeds 2h cap)`}{' '}
                    | Today: {st.effectiveMinutesToday}m Effective of{' '}
                    {st.inAppMinutesToday}m In-App (Grade{' '}
                    {st.effectivenessGrade})
                  </ThemedText>
                </View>

                <View style={styles.ticketButtonsRow}>
                  <Button
                    onPress={() => handleOpenWhatsAppToParent(st)}
                    title="💬 WhatsApp Parent Now"
                    variant="primary"
                  />
                  <Button
                    onPress={() =>
                      setResolvedAlertIds((prev) => [...prev, st.id])
                    }
                    title="✓ Mark Resolved"
                    variant="outline"
                  />
                </View>
              </View>
            ))}
          </Card>
        ) : null}

        {/* ========================================================================= */}
        {/* 3. SEARCH & CLASS 8 / 9 / 10 FILTER BAR                                    */}
        {/* ========================================================================= */}
        <Card style={styles.filterCard}>
          <View style={styles.rowBetween}>
            <TextInput
              onChangeText={setSearchQuery}
              placeholder="Search student by name..."
              placeholderTextColor={Colors.light.textSubdued}
              style={styles.searchInput}
              value={searchQuery}
            />

            <View style={styles.filterPillsRow}>
              {(
                [
                  { id: 'all', label: 'All Students' },
                  { id: 'hard_debt_locked', label: '🔒 360m Locked' },
                  { id: 'red_flags', label: '🚨 Red Flags' },
                  { id: 'class_8', label: 'Class 8' },
                  { id: 'class_9', label: 'Class 9' },
                  { id: 'class_10', label: 'Class 10' },
                ] as const
              ).map((f) => {
                const active = filter === f.id;
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => setFilter(f.id)}
                    style={[
                      styles.filterPill,
                      active && styles.filterPillActive,
                    ]}
                  >
                    <ThemedText
                      style={
                        active
                          ? styles.filterPillTextActive
                          : styles.secondaryText
                      }
                      variant="caption"
                    >
                      {f.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Card>

        {/* ========================================================================= */}
        {/* 4. STUDENT COHORT DIAGNOSTIC CARDS                                         */}
        {/* ========================================================================= */}
        <View style={styles.rosterGrid}>
          {filteredStudents.map((student) => {
            const focusRatioPct =
              student.inAppMinutesToday > 0
                ? Math.round(
                    (student.effectiveMinutesToday /
                      student.inAppMinutesToday) *
                      100
                  )
                : 0;
            const isRedFlag =
              student.consecutiveAbsentDays >= 3 ||
              student.accumulatedDebtMinutes > 120 ||
              student.isLockedBy360mDebt;

            return (
              <Card
                key={student.id}
                style={[
                  styles.studentCard,
                  student.isLockedBy360mDebt
                    ? styles.studentCardHardLocked
                    : isRedFlag
                    ? styles.studentCardRedFlag
                    : undefined,
                ]}
              >
                <View style={styles.rowBetween}>
                  <View>
                    <View style={styles.rowCenter}>
                      <ThemedText variant="sectionHeader">
                        {student.fullName}
                      </ThemedText>
                      <View style={styles.gradeTagPill}>
                        <ThemedText style={styles.primaryText} variant="caption">
                          {student.gradeLevel.replace('_', ' ').toUpperCase()}
                        </ThemedText>
                      </View>
                      <View style={styles.planTagPill}>
                        <ThemedText
                          style={styles.secondaryAccent}
                          variant="caption"
                        >
                          {student.planTier === 'premium'
                            ? '🌟 Premium AI'
                            : '⚡ Normal'}
                        </ThemedText>
                      </View>
                      {student.isLockedBy360mDebt ? (
                        <View style={styles.hardLockCeilingBadge}>
                          <ThemedText
                            style={styles.errorText}
                            variant="caption"
                          >
                            🔒 360m Locked
                          </ThemedText>
                        </View>
                      ) : null}
                    </View>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Parent: {student.parentName} (+{student.parentPhoneWhatsapp})
                    </ThemedText>
                  </View>

                  <View style={styles.gradeCircle}>
                    <ThemedText style={styles.primaryText} variant="sectionHeader">
                      {student.effectivenessGrade}
                    </ThemedText>
                  </View>
                </View>

                {/* Key Telemetry Metrics Strip */}
                <View style={styles.metricsStrip}>
                  <View style={styles.metricCell}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Effective / In-App
                    </ThemedText>
                    <ThemedText variant="bodySemiBold">
                      {student.effectiveMinutesToday}m /{' '}
                      {student.inAppMinutesToday}m ({focusRatioPct}%)
                    </ThemedText>
                  </View>

                  <View style={styles.metricCell}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Streak & S-Grades
                    </ThemedText>
                    <ThemedText variant="bodySemiBold">
                      🔥 {student.streakDays}d • 🏆 {student.sGradesCount} S
                    </ThemedText>
                  </View>

                  <View style={styles.metricCell}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Unpaid Study Debt
                    </ThemedText>
                    <ThemedText
                      style={
                        student.accumulatedDebtMinutes >=
                        HARD_DEBT_LOCK_THRESHOLD_MINUTES
                          ? styles.errorText
                          : student.accumulatedDebtMinutes > 120
                          ? styles.warningText
                          : styles.primaryText
                      }
                      variant="bodySemiBold"
                    >
                      {student.accumulatedDebtMinutes} mins
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.diagnosticFootBox}>
                  <ThemedText style={styles.errorText} variant="caption">
                    🎯 #1 Weakest Concept: {student.topWeakestConcept}
                  </ThemedText>
                  <ThemedText style={styles.secondaryAccent} variant="caption">
                    🧭 Post-10th Stream Radar: {student.recommendedStreamAfter10th}
                  </ThemedText>
                </View>

                <View style={styles.cardActionsRow}>
                  <Button
                    onPress={() =>
                      router.push(
                        `/(teacher)/students/${student.id}/analytics` as Parameters<
                          typeof router.push
                        >[0]
                      )
                    }
                    title="📊 Mastery Analytics"
                    variant="primary"
                  />
                  <Button
                    onPress={() =>
                      router.push(
                        `/(teacher)/students/${student.id}/mind-map` as Parameters<
                          typeof router.push
                        >[0]
                      )
                    }
                    title="🧠 3D Mind Map"
                    variant="outline"
                  />
                  <Button
                    onPress={() => handleOpenWhatsAppToParent(student)}
                    title="💬 WhatsApp Parent"
                    variant="secondary"
                  />
                </View>
              </Card>
            );
          })}
        </View>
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
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  badgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  hardLockQueueCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderColor: Colors.light.error,
    ...Shadows.md,
  },
  hardLockIconBadge: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  hardLockTicketBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
  },
  hardLockCeilingBadge: {
    backgroundColor: Colors.light.errorBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.error,
  },
  reasonBadgeBox: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  studentNoteBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  resolutionHeaderLabel: {
    color: Colors.light.textSecondary,
    fontWeight: '700',
    marginTop: 4,
  },
  resolutionButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  resolvedCard: {
    padding: Spacing.md,
    backgroundColor: Colors.light.successBg,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  redQueueCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    backgroundColor: Colors.light.warningBg,
    borderWidth: 1,
    borderColor: Colors.light.warning,
  },
  escalationTicketBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  ticketButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  filterCard: {
    padding: Spacing.md,
  },
  searchInput: {
    minWidth: 260,
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    ...Typography.body,
  },
  filterPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  filterPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  filterPillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  filterPillTextActive: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  rosterGrid: {
    gap: Spacing.md,
  },
  studentCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  studentCardRedFlag: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.warning,
  },
  studentCardHardLocked: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.error,
    backgroundColor: Colors.light.surfaceMuted,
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
    flexWrap: 'wrap',
  },
  gradeTagPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  planTagPill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  gradeCircle: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.light.primary,
  },
  metricsStrip: {
    flexDirection: 'row',
    backgroundColor: Colors.light.background,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  metricCell: {
    alignItems: 'center',
    gap: 2,
  },
  diagnosticFootBox: {
    backgroundColor: Colors.light.background,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    gap: 2,
  },
  cardActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
