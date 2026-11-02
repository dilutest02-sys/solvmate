// File: app/(teacher)/students/index.tsx
import React, { useMemo, useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  AdminDebtUnlockResolution,
  HARD_DEBT_LOCK_THRESHOLD_MINUTES,
  StudentDebtLockReason,
} from '@/lib/habit/daily-mission-and-debt-engine';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';
import { StickyNoteVisualType } from '@/lib/habit/duolingo-path-compiler';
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
  lockReason?: StudentDebtLockReason;
  lockNote?: string;
  isWindowCurrentlyFocused?: boolean;
  tabSwitchDistractionCount?: number;
}

interface ResolvedActionLog {
  id: string;
  studentName: string;
  message: string;
  timestamp: string;
}

const INITIAL_ADMIN_COHORT_ROSTER: readonly AdminRosterStudent[] = [
  {
    id: 'demo-student-aarav',
    fullName: 'Aarav Menon',
    gradeLevel: 'class_9',
    planTier: 'premium',
    parentName: 'Rajesh Menon',
    parentPhoneWhatsapp: '919876543210',
    streakDays: 12,
    inAppMinutesToday: 52,
    effectiveMinutesToday: 49,
    effectivenessGrade: 'S',
    sGradesCount: 8,
    accumulatedDebtMinutes: 20,
    consecutiveAbsentDays: 0,
    topWeakestConcept: 'Newton’s Second Law with Opposing Friction (48%)',
    recommendedStreamAfter10th: 'Computer Science & Maths (PCM + CS • 91% Fit)',
    isLockedBy360mDebt: false,
    isWindowCurrentlyFocused: true,
    tabSwitchDistractionCount: 0,
  },
  {
    id: 'student-ananya-8',
    fullName: 'Ananya Nair',
    gradeLevel: 'class_8',
    planTier: 'normal',
    parentName: 'Suresh Nair',
    parentPhoneWhatsapp: '919876500002',
    streakDays: 0,
    inAppMinutesToday: 0,
    effectiveMinutesToday: 0,
    effectivenessGrade: 'F',
    sGradesCount: 2,
    accumulatedDebtMinutes: HARD_DEBT_LOCK_THRESHOLD_MINUTES, // 360m Reached — Account Frozen!
    consecutiveAbsentDays: 3,
    topWeakestConcept: 'SI Unit Conversions & Cellular Transport (42%)',
    recommendedStreamAfter10th: 'Biology Science (PCMB / Medical • 88% Fit)',
    isLockedBy360mDebt: true,
    lockReason: 'health_medical',
    lockNote:
      'Doctor prescribed 3 days of complete bed rest due to high fever and eye strain. Requesting medical waiver and permission to resume study.',
    isWindowCurrentlyFocused: true,
    tabSwitchDistractionCount: 0,
  },
  {
    id: 'student-arjun-9',
    fullName: 'Arjun V.',
    gradeLevel: 'class_9',
    planTier: 'premium',
    parentName: 'Venugopal V.',
    parentPhoneWhatsapp: '919876500004',
    streakDays: 0,
    inAppMinutesToday: 40,
    effectiveMinutesToday: 10,
    effectivenessGrade: 'D',
    sGradesCount: 0,
    accumulatedDebtMinutes: HARD_DEBT_LOCK_THRESHOLD_MINUTES, // 360m Reached — Account Frozen!
    consecutiveAbsentDays: 2,
    topWeakestConcept: 'Pulley Tension Constraints & Free Body Diagrams (29%)',
    recommendedStreamAfter10th: 'Pure Science & Research (PCMB • 85% Fit)',
    isLockedBy360mDebt: true,
    lockReason: 'school_exams',
    lockNote:
      'Term terminal school exams took place this whole week. Requesting an unlock pass so I can resume Solvmate preparation without account freeze.',
    isWindowCurrentlyFocused: false,
    tabSwitchDistractionCount: 2,
  },
  {
    id: 'student-nihal-9',
    fullName: 'Nihal K.',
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
    isWindowCurrentlyFocused: true,
    tabSwitchDistractionCount: 6,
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
    isWindowCurrentlyFocused: true,
    tabSwitchDistractionCount: 0,
  },
];

export default function TeacherAdminStudentRosterScreen() {
  const router = useRouter();
  const { enableDemoRole } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const [filter, setFilter] = useState<RosterFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [resolvedAlertIds, setResolvedAlertIds] = useState<string[]>([]);
  const [resolvedLogs, setResolvedLogs] = useState<ResolvedActionLog[]>([]);

  // 1-on-1 Personal Sticky Note Modal State
  const [personalNoteStudent, setPersonalNoteStudent] =
    useState<AdminRosterStudent | null>(null);
  const [personalTargetNodeId, setPersonalTargetNodeId] = useState<string>(
    liveStore.masterPathNodes[0]?.id ?? 'node-b1-skill-loop'
  );
  const [personalNoteType, setPersonalNoteType] =
    useState<StickyNoteVisualType>('yellow_tip');
  const [personalNoteTitle, setPersonalNoteTitle] = useState<string>('');
  const [personalNoteBody, setPersonalNoteBody] = useState<string>('');
  const [personalNoteFormula, setPersonalNoteFormula] = useState<string>('');
  const [personalNoteFeedback, setPersonalNoteFeedback] = useState<
    string | null
  >(null);

  // Derive reactive student roster merging liveStore.studentsById
  const roster = useMemo<AdminRosterStudent[]>(() => {
    const liveKeys = Object.keys(liveStore.studentsById);
    const result: AdminRosterStudent[] = [];

    // Add all students currently active in liveStore
    liveKeys.forEach((key) => {
      const s = liveStore.studentsById[key];
      if (!s) return;
      result.push({
        id: s.studentId,
        fullName: s.fullName,
        gradeLevel: s.gradeLevel,
        planTier: s.planTier,
        parentName: s.parentName,
        parentPhoneWhatsapp: s.parentPhoneWhatsapp,
        streakDays: s.streakDays,
        inAppMinutesToday: Math.round(s.inAppSecondsToday / 60),
        effectiveMinutesToday: Math.round(s.effectiveSecondsToday / 60),
        effectivenessGrade: s.effectivenessGrade,
        sGradesCount: s.sGradesCount,
        accumulatedDebtMinutes: s.accumulatedDebtMinutes,
        consecutiveAbsentDays: s.consecutiveAbsentDays,
        topWeakestConcept: s.topWeakestConcept,
        recommendedStreamAfter10th: s.recommendedStreamAfter10th,
        isLockedBy360mDebt: s.isFrozenBySixHourDebt,
        lockReason:
          s.debtLockReason ??
          (s.isFrozenBySixHourDebt ? 'health_medical' : undefined),
        lockNote:
          s.debtLockReason === 'health_medical'
            ? 'Doctor prescribed complete rest. Requesting medical waiver and permission to resume.'
            : s.debtLockReason === 'school_exams'
            ? 'Terminal school practical exams this week. Requesting an unlock pass.'
            : s.isFrozenBySixHourDebt
            ? '6-Hour Debt ceiling reached (360m). Requesting admin permission to resume study.'
            : undefined,
        isWindowCurrentlyFocused: s.isWindowCurrentlyFocused,
        tabSwitchDistractionCount: s.tabSwitchDistractionCount,
      });
    });

    // Merge any static students not present in live keys (e.g. Arjun)
    INITIAL_ADMIN_COHORT_ROSTER.forEach((st) => {
      if (!liveKeys.includes(st.id) && !result.some((r) => r.id === st.id)) {
        result.push(st);
      }
    });

    return result;
  }, [liveStore.studentsById]);

  // Students requiring admin attention in the top Escalation Queue:
  // (3-Day Absent, >120m Warning, or 360m Hard Debt Lock)
  const escalationStudents = useMemo(() => {
    return roster.filter(
      (s) =>
        !resolvedAlertIds.includes(s.id) &&
        (s.isLockedBy360mDebt ||
          s.accumulatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES ||
          s.accumulatedDebtMinutes > 120 ||
          s.consecutiveAbsentDays >= 3)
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
        return (
          Boolean(student.isLockedBy360mDebt) ||
          student.accumulatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES
        );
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
    studentId: string,
    resolution: AdminDebtUnlockResolution
  ) => {
    const targetStudent = roster.find((s) => s.id === studentId);
    if (!targetStudent) return;

    // Reactively unlock student in live store
    liveStore.actions.resolveAdminSixHourDebtUnlock(studentId, resolution);

    let actionSummary = '';
    if (resolution === 'medical_exam_reset_0m') {
      actionSummary =
        'Full Medical/Exam Waiver: Debt reset from 360m to 0m (0h). Account fully unlocked.';
    } else if (resolution === 'reduced_carryover_60m') {
      actionSummary =
        'Soft Restructure: Debt reduced from 360m to 60m (1h at +10m/day). Account unlocked.';
    } else {
      actionSummary =
        '48-Hour "Prove It" Pass: Account unlocked for 48h! Debt forgiven on completing 2 days.';
    }

    setResolvedLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        studentName: targetStudent.fullName.split(' (')[0],
        message: actionSummary,
        timestamp: 'Just now',
      },
      ...prev.slice(0, 4),
    ]);
  };

  const handleSimulateNewLockRequest = () => {
    liveStore.actions.triggerSixHourDebtFreezeForTesting(
      'student-ananya-8',
      true
    );
  };

  const handleOpenPersonalNoteModal = (student: AdminRosterStudent) => {
    setPersonalNoteStudent(student);
    setPersonalTargetNodeId(
      liveStore.masterPathNodes[0]?.id ?? 'node-b1-skill-loop'
    );
    setPersonalNoteType('yellow_tip');
    setPersonalNoteTitle(`Mentor Note for ${student.fullName.split(' ')[0]}`);
    setPersonalNoteBody('');
    setPersonalNoteFormula('');
    setPersonalNoteFeedback(null);
  };

  const handleSavePersonalStickyNote = () => {
    if (!personalNoteStudent) return;
    if (!personalNoteTitle.trim() || !personalNoteBody.trim()) {
      setPersonalNoteFeedback('Please enter both a title and guidance text.');
      return;
    }

    liveStore.actions.addTeacherStickyNote({
      id: `sticky-p-${Date.now()}`,
      attachedToMasterNodeId: personalTargetNodeId,
      targetGrade: personalNoteStudent.gradeLevel,
      targetStudentId: personalNoteStudent.id,
      noteType: personalNoteType,
      authorLabel: 'Adil Sir (Mentor)',
      title: personalNoteTitle.trim(),
      bodyText: personalNoteBody.trim(),
      diagramFormulaOrSvgText: personalNoteFormula.trim() || null,
      audioDurationSeconds:
        personalNoteType === 'audio_15s_voice' ? 15 : null,
      audioTranscriptPreview: null,
      createdAt: new Date().toISOString(),
    });

    setPersonalNoteFeedback(
      `Personal note pinned to ${
        personalNoteStudent.fullName.split(' ')[0]
      }'s stepping stone!`
    );
    setTimeout(() => {
      setPersonalNoteFeedback(null);
      setPersonalNoteStudent(null);
    }, 1500);
  };

  const getReasonBadgeLabel = (reason?: StudentDebtLockReason) => {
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
        return '📋 Admin Permission Waiver';
    }
  };

  const handleOpenWhatsAppToParent = (student: AdminRosterStudent) => {
    const isHardLocked =
      student.isLockedBy360mDebt ||
      student.accumulatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES;

    const ratio =
      student.inAppMinutesToday > 0
        ? Math.round(
            (student.effectiveMinutesToday / student.inAppMinutesToday) * 100
          )
        : 0;

    const message = isHardLocked
      ? `Hello ${student.parentName}, this is Adil from Solvmate Coaching regarding ${
          student.fullName.split(' (')[0]
        } (${student.gradeLevel.replace('_', ' ').toUpperCase()}).\n\n` +
        `🔒 6-Hour Debt Lock Notice:\n` +
        `• Accumulated Study Debt has reached the 360-minute (6-hour) maximum limit.\n` +
        `• Reason Submitted: ${getReasonBadgeLabel(student.lockReason)}\n` +
        `• Study progression is currently paused until we grant unlock permission.\n\n` +
        `Let's connect right now to arrange a Medical/Exam waiver or a 48-hour Prove-It Pass!`
      : `Hello ${student.parentName}, this is Adil from Solvmate Coaching regarding ${student.fullName} (${student.gradeLevel.replace('_', ' ').toUpperCase()}).\n\n` +
        `📊 Today's Study Truth:\n` +
        `• App Open Time: ${student.inAppMinutesToday} mins\n` +
        `• Genuine Effective Study: ${student.effectiveMinutesToday} mins (${ratio}% Focus • Grade ${student.effectivenessGrade})\n` +
        `• Unfinished Study Debt: ${student.accumulatedDebtMinutes} mins\n` +
        `• Absent Days: ${student.consecutiveAbsentDays} day(s)\n\n` +
        `Let's connect briefly today to help ${
          student.fullName.split(' ')[0]
        } get back on track!`;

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
            Student Roster & Parent Escalation Hub
          </ThemedText>
        </View>

        <View style={styles.headerActionsRow}>
          <Button
            onPress={handleSimulateNewLockRequest}
            title="🧪 + Test 360m Lock"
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
        {/* 1. 🚨 AUTOMATED PARENT & ADMIN ESCALATION QUEUE (360M DEBT + 120M/ABSENCE) */}
        {/* ========================================================================= */}
        {escalationStudents.length > 0 ? (
          <Card style={styles.escalationQueueCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons
                  color={Colors.light.error}
                  name="alert-circle"
                  size={24}
                />
                <View>
                  <ThemedText style={styles.errorText} variant="sectionHeader">
                    🚨 Automated Parent & Admin Escalation Queue (
                    {escalationStudents.length} Action Required)
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Triggers on 6-Hour (360m) Hard Lock, Absent ≥ 3 Days, or
                    Debt &gt; 120 Mins
                  </ThemedText>
                </View>
              </View>
            </View>

            {escalationStudents.map((st) => {
              const isHardLocked =
                st.isLockedBy360mDebt ||
                st.accumulatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES;

              if (isHardLocked) {
                return (
                  <View key={st.id} style={styles.hardLockTicketBox}>
                    {/* 6-HOUR (360M) DEBT FREEZE BADGE */}
                    <View style={styles.rowBetween}>
                      <View style={styles.hardLockBadgeContainer}>
                        <Ionicons
                          color={Colors.light.card}
                          name="lock-closed"
                          size={14}
                        />
                        <ThemedText
                          style={styles.hardLockBadgeText}
                          variant="caption"
                        >
                          🔒 6-HOUR (360M) DEBT FREEZE — STUDENT REQUESTING
                          ADMIN PERMISSION TO RESUME
                        </ThemedText>
                      </View>

                      <View style={styles.reasonBadgeBox}>
                        <ThemedText
                          style={styles.primaryText}
                          variant="caption"
                        >
                          {getReasonBadgeLabel(st.lockReason)}
                        </ThemedText>
                      </View>
                    </View>

                    <View style={styles.studentInfoRow}>
                      <View style={styles.flexOne}>
                        <View style={styles.rowCenter}>
                          <ThemedText variant="bodySemiBold">
                            {st.fullName}
                          </ThemedText>
                          <View style={styles.gradeTagPill}>
                            <ThemedText
                              style={styles.primaryText}
                              variant="caption"
                            >
                              {st.gradeLevel.replace('_', ' ').toUpperCase()}
                            </ThemedText>
                          </View>
                          <View style={styles.planTagPill}>
                            <ThemedText
                              style={styles.secondaryAccent}
                              variant="caption"
                            >
                              {st.planTier === 'premium'
                                ? '🌟 Premium AI'
                                : '⚡ Normal'}
                            </ThemedText>
                          </View>
                        </View>
                        <ThemedText
                          style={styles.secondaryText}
                          variant="caption"
                        >
                          Parent: {st.parentName} (+{st.parentPhoneWhatsapp}) •
                          Accumulated Debt: {st.accumulatedDebtMinutes} mins (Max
                          Ceiling)
                        </ThemedText>
                      </View>
                    </View>

                    {/* Student Reason Explanation */}
                    {st.lockNote ? (
                      <View style={styles.studentNoteBox}>
                        <ThemedText
                          style={styles.secondaryText}
                          variant="caption"
                        >
                          📝 Student Reason Note: &ldquo;{st.lockNote}&rdquo;
                        </ThemedText>
                      </View>
                    ) : null}

                    {/* The 3 Admin Permission Unlock Buttons */}
                    <ThemedText
                      style={styles.resolutionHeaderLabel}
                      variant="caption"
                    >
                      ⚡ ADMIN PERMISSION ACTIONS:
                    </ThemedText>
                    <View style={styles.ticketButtonsRow}>
                      <Button
                        onPress={() =>
                          handleResolveHardDebtLock(
                            st.id,
                            'medical_exam_reset_0m'
                          )
                        }
                        title="🏥 Medical/Exam Waiver (Reset to 0h & Unlock)"
                        variant="primary"
                      />
                      <Button
                        onPress={() =>
                          handleResolveHardDebtLock(
                            st.id,
                            'reduced_carryover_60m'
                          )
                        }
                        title="⚡ Cut to 1h (+10m/day) & Unlock"
                        variant="secondary"
                      />
                      <Button
                        onPress={() =>
                          handleResolveHardDebtLock(
                            st.id,
                            'two_day_prove_it_pass'
                          )
                        }
                        title="🔓 2-Day &ldquo;Prove It&rdquo; Pass"
                        variant="outline"
                      />
                      <Button
                        onPress={() => handleOpenWhatsAppToParent(st)}
                        title="💬 WhatsApp Parent Now"
                        variant="outline"
                      />
                    </View>
                  </View>
                );
              }

              // Standard Red-Flag Ticket (Absent >= 3 Days or Debt > 120m)
              return (
                <View key={st.id} style={styles.standardEscalationTicketBox}>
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
              );
            })}
          </Card>
        ) : null}

        {/* Resolved Action Logs */}
        {resolvedLogs.map((log) => (
          <Card key={log.id} style={styles.resolvedCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons
                  color={Colors.light.success}
                  name="checkmark-circle"
                  size={20}
                />
                <ThemedText style={styles.successText} variant="bodySemiBold">
                  {log.studentName}: {log.message}
                </ThemedText>
              </View>
              <ThemedText style={styles.secondaryText} variant="caption">
                {log.timestamp}
              </ThemedText>
            </View>
          </Card>
        ))}

        {/* ========================================================================= */}
        {/* 2. SEARCH & CLASS 8 / 9 / 10 FILTER BAR                                    */}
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
        {/* 3. STUDENT COHORT DIAGNOSTIC CARDS                                         */}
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
            const isHardLocked =
              student.isLockedBy360mDebt ||
              student.accumulatedDebtMinutes >=
                HARD_DEBT_LOCK_THRESHOLD_MINUTES;
            const isWarning =
              student.consecutiveAbsentDays >= 3 ||
              student.accumulatedDebtMinutes > 120;

            const personalNotesForStudent = liveStore.stickyNotes.filter(
              (n) => n.targetStudentId === student.id
            );

            return (
              <Card
                key={student.id}
                style={[
                  styles.studentCard,
                  isHardLocked
                    ? styles.studentCardHardLocked
                    : isWarning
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
                        <ThemedText
                          style={styles.primaryText}
                          variant="caption"
                        >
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
                      {isHardLocked ? (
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
                    <ThemedText
                      style={styles.primaryText}
                      variant="sectionHeader"
                    >
                      {student.effectivenessGrade}
                    </ThemedText>
                  </View>
                </View>

                {/* Real-Time Focus Telemetry Strip */}
                <View style={styles.telemetryStatusRow}>
                  <View
                    style={[
                      styles.focusStatusPill,
                      student.isWindowCurrentlyFocused === false &&
                        styles.focusStatusPillBlurred,
                    ]}
                  >
                    <Ionicons
                      color={
                        student.isWindowCurrentlyFocused === false
                          ? Colors.light.warning
                          : Colors.light.success
                      }
                      name={
                        student.isWindowCurrentlyFocused === false
                          ? 'eye-off-outline'
                          : 'shield-checkmark-outline'
                      }
                      size={13}
                    />
                    <ThemedText
                      style={
                        student.isWindowCurrentlyFocused === false
                          ? styles.warningText
                          : styles.successText
                      }
                      variant="caption"
                    >
                      {student.isWindowCurrentlyFocused === false
                        ? 'Window Blurred'
                        : 'Focused Now'}
                    </ThemedText>
                  </View>

                  {(student.tabSwitchDistractionCount ?? 0) > 0 ? (
                    <View style={styles.distractionPill}>
                      <Ionicons
                        color={Colors.light.error}
                        name="alert-outline"
                        size={13}
                      />
                      <ThemedText style={styles.errorText} variant="caption">
                        {student.tabSwitchDistractionCount} Tab Switches
                      </ThemedText>
                    </View>
                  ) : null}

                  {personalNotesForStudent.length > 0 ? (
                    <View style={styles.personalNoteCountPill}>
                      <Ionicons
                        color={Colors.light.secondary}
                        name="chatbox-outline"
                        size={13}
                      />
                      <ThemedText
                        style={styles.secondaryAccent}
                        variant="caption"
                      >
                        {personalNotesForStudent.length} Pinned Note(s)
                      </ThemedText>
                    </View>
                  ) : null}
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
                        isHardLocked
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

                {/* Pinned Personal Sticky Notes for this student */}
                {personalNotesForStudent.length > 0 ? (
                  <View style={styles.studentNotesList}>
                    {personalNotesForStudent.map((pn) => (
                      <View key={pn.id} style={styles.studentNotePreviewRow}>
                        <View style={styles.flexOne}>
                          <ThemedText
                            style={styles.secondaryAccent}
                            variant="caption"
                          >
                            📝 {pn.title}: &ldquo;{pn.bodyText}&rdquo;
                          </ThemedText>
                        </View>
                        <Pressable
                          onPress={() =>
                            liveStore.actions.removeTeacherStickyNote(pn.id)
                          }
                          style={styles.deleteNoteBtn}
                        >
                          <Ionicons
                            color={Colors.light.error}
                            name="trash-outline"
                            size={14}
                          />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : null}

                <View style={styles.cardActionsRow}>
                  <Button
                    onPress={() => handleOpenPersonalNoteModal(student)}
                    title="📝 Pin 1-on-1 Note"
                    variant="secondary"
                  />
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
                    variant="outline"
                  />
                </View>
              </Card>
            );
          })}
        </View>
      </ScrollView>

      {/* ========================================================================= */}
      {/* 4. MODAL: 1-ON-1 PERSONAL STUDENT STICKY NOTE COMPOSER                     */}
      {/* ========================================================================= */}
      <Modal
        animationType="fade"
        onRequestClose={() => setPersonalNoteStudent(null)}
        transparent
        visible={Boolean(personalNoteStudent)}
      >
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons
                  color={Colors.light.secondary}
                  name="chatbox-ellipses-outline"
                  size={22}
                />
                <View>
                  <ThemedText variant="sectionHeader">
                    Pin 1-on-1 Note for{' '}
                    {personalNoteStudent?.fullName.split(' ')[0]}
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Attached directly to their personalized 2-hour daily path
                  </ThemedText>
                </View>
              </View>
              <Pressable
                onPress={() => setPersonalNoteStudent(null)}
                style={styles.closeModalBtn}
              >
                <Ionicons
                  color={Colors.light.textSubdued}
                  name="close"
                  size={20}
                />
              </Pressable>
            </View>

            {/* Stepping stone target selector */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.formLabel} variant="caption">
                TARGET STEPPING STONE ON THEIR PATH
              </ThemedText>
              <ScrollView
                contentContainerStyle={styles.horizontalPillsScroll}
                horizontal
                showsHorizontalScrollIndicator={false}
              >
                {liveStore.masterPathNodes.map((node, idx) => {
                  const isSelected = personalTargetNodeId === node.id;
                  return (
                    <Pressable
                      key={node.id}
                      onPress={() => setPersonalTargetNodeId(node.id)}
                      style={[
                        styles.targetNodePill,
                        isSelected && styles.targetNodePillActive,
                      ]}
                    >
                      <ThemedText
                        style={
                          isSelected
                            ? styles.primaryText
                            : styles.secondaryText
                        }
                        variant="caption"
                      >
                        #{idx + 1} {node.title}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Visual Type selector */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.formLabel} variant="caption">
                VISUAL THEME & TYPE
              </ThemedText>
              <View style={styles.visualTypePillsRow}>
                {(
                  [
                    { id: 'yellow_tip', label: '💡 Tip' },
                    { id: 'teal_shortcut', label: '⚡ Shortcut' },
                    { id: 'red_trap_warning', label: '⚠️ Trap' },
                    { id: 'diagram_card', label: '📐 Formula' },
                    { id: 'audio_15s_voice', label: '🎙️ 15s Audio' },
                  ] as const
                ).map((t) => {
                  const isSelected = personalNoteType === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => setPersonalNoteType(t.id)}
                      style={[
                        styles.visualTypePill,
                        isSelected && styles.visualTypePillActive,
                      ]}
                    >
                      <ThemedText
                        style={
                          isSelected
                            ? styles.secondaryAccent
                            : styles.secondaryText
                        }
                        variant="caption"
                      >
                        {t.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Title */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.formLabel} variant="caption">
                NOTE TITLE
              </ThemedText>
              <TextInput
                onChangeText={setPersonalNoteTitle}
                placeholder="e.g., Focus on Friction Opposing Motion"
                placeholderTextColor={Colors.light.textSubdued}
                style={styles.modalInput}
                value={personalNoteTitle}
              />
            </View>

            {/* Guidance Text */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.formLabel} variant="caption">
                PERSONALIZED MENTOR GUIDANCE
              </ThemedText>
              <TextInput
                multiline
                numberOfLines={3}
                onChangeText={setPersonalNoteBody}
                placeholder="Enter personal feedback, encouragement, or specific hints..."
                placeholderTextColor={Colors.light.textSubdued}
                style={styles.modalMultilineInput}
                value={personalNoteBody}
              />
            </View>

            {/* Optional Formula */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.formLabel} variant="caption">
                FORMULA / DIAGRAM (OPTIONAL)
              </ThemedText>
              <TextInput
                onChangeText={setPersonalNoteFormula}
                placeholder="e.g., f_k = mu_k * N"
                placeholderTextColor={Colors.light.textSubdued}
                style={styles.modalInput}
                value={personalNoteFormula}
              />
            </View>

            {personalNoteFeedback ? (
              <View style={styles.feedbackBox}>
                <ThemedText style={styles.successText} variant="caption">
                  {personalNoteFeedback}
                </ThemedText>
              </View>
            ) : null}

            <View style={styles.modalActionsRow}>
              <Button
                onPress={() => setPersonalNoteStudent(null)}
                title="Cancel"
                variant="outline"
              />
              <Button
                onPress={handleSavePersonalStickyNote}
                title="📌 Pin Note to Student Path"
                variant="secondary"
              />
            </View>
          </Card>
        </View>
      </Modal>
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
  escalationQueueCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderColor: Colors.light.error,
    ...Shadows.md,
  },
  hardLockBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.light.error,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    alignSelf: 'flex-start',
  },
  hardLockBadgeText: {
    color: Colors.light.card,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  reasonBadgeBox: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  studentInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  gradeTagPill: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  planTagPill: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
  },
  hardLockCeilingBadge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.errorBg,
  },
  studentNoteBox: {
    padding: Spacing.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  resolutionHeaderLabel: {
    color: Colors.light.primary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  ticketButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  hardLockTicketBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.errorBg,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.error,
  },
  standardEscalationTicketBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.warningBg,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.warning,
  },
  resolvedCard: {
    padding: Spacing.md,
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  filterCard: {
    padding: Spacing.md,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    minWidth: 240,
    flex: 1,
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
  },
  studentCardHardLocked: {
    borderColor: Colors.light.error,
    borderWidth: 2,
    backgroundColor: Colors.light.errorBg,
  },
  studentCardRedFlag: {
    borderColor: Colors.light.warning,
    borderWidth: 1.5,
  },
  gradeCircle: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  telemetryStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  focusStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.successBg,
  },
  focusStatusPillBlurred: {
    backgroundColor: Colors.light.warningBg,
  },
  distractionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.errorBg,
  },
  personalNoteCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
  },
  metricsStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.light.border,
  },
  metricCell: {
    flex: 1,
    minWidth: 120,
    gap: 2,
  },
  diagnosticFootBox: {
    gap: 4,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
  },
  studentNotesList: {
    gap: 4,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.secondaryLight,
  },
  studentNotePreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  deleteNoteBtn: {
    padding: 4,
  },
  cardActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 540,
    padding: Spacing.xl,
    gap: Spacing.md,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    ...Shadows.md,
  },
  closeModalBtn: {
    padding: 4,
  },
  formGroup: {
    gap: 6,
  },
  formLabel: {
    color: Colors.light.textSecondary,
    fontWeight: '700',
  },
  horizontalPillsScroll: {
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingVertical: 4,
  },
  targetNodePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  targetNodePillActive: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
  },
  visualTypePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  visualTypePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  visualTypePillActive: {
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.secondary,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
  },
  modalMultilineInput: {
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    padding: Spacing.md,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    minHeight: 70,
  },
  feedbackBox: {
    padding: Spacing.sm,
    backgroundColor: Colors.light.successBg,
    borderRadius: Radii.sm,
  },
  modalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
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
