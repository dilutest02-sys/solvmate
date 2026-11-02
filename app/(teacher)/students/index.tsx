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
import {
  LiveStudentTelemetryRecord,
  useSolvmateLiveStore,
} from '@/lib/store/solvmate-live-store';
import { StickyNoteVisualType } from '@/lib/habit/duolingo-path-compiler';

type RosterFilter =
  | 'all'
  | 'red_flags'
  | 'hard_debt_locked'
  | 'class_8'
  | 'class_9'
  | 'class_10';

interface ResolvedActionLog {
  id: string;
  studentName: string;
  message: string;
  timestamp: string;
}

export default function TeacherAdminStudentRosterScreen() {
  const router = useRouter();
  const { enableDemoRole } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const [filter, setFilter] = useState<RosterFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [resolvedAlertIds, setResolvedAlertIds] = useState<string[]>([]);
  const [resolvedLogs, setResolvedLogs] = useState<ResolvedActionLog[]>([]);

  // Quick 1-on-1 Note Input State by Student ID
  const [quickNoteTextByStudentId, setQuickNoteTextByStudentId] = useState<
    Record<string, string>
  >({});
  const [quickNoteTypeByStudentId, setQuickNoteTypeByStudentId] = useState<
    Record<string, StickyNoteVisualType>
  >({});
  const [quickNoteFeedbackByStudentId, setQuickNoteFeedbackByStudentId] =
    useState<Record<string, string>>({});

  // 1. Read student cohort directly from liveStore.studentsById
  const cohort = useMemo<LiveStudentTelemetryRecord[]>(() => {
    return Object.values(liveStore.studentsById);
  }, [liveStore.studentsById]);

  // Students requiring admin attention in the top Escalation Queue
  const escalationStudents = useMemo(() => {
    return cohort.filter(
      (s) =>
        !resolvedAlertIds.includes(s.studentId) &&
        (s.isFrozenBySixHourDebt ||
          s.accumulatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES ||
          s.accumulatedDebtMinutes > 120 ||
          s.consecutiveAbsentDays >= 3)
    );
  }, [cohort, resolvedAlertIds]);

  const filteredStudents = useMemo(() => {
    return cohort.filter((student) => {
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
          student.isFrozenBySixHourDebt ||
          student.accumulatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES
        );
      }
      if (filter === 'red_flags') {
        return (
          student.consecutiveAbsentDays >= 3 ||
          student.accumulatedDebtMinutes > 120 ||
          student.isFrozenBySixHourDebt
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
  }, [cohort, filter, searchQuery]);

  // 2. Wire the 3 Admin 6-Hour Debt Unlock Buttons directly to liveStore.actions.resolveAdminSixHourDebtUnlock
  const handleResolveHardDebtLock = (
    studentId: string,
    resolution: AdminDebtUnlockResolution
  ) => {
    const targetStudent = cohort.find((s) => s.studentId === studentId);
    if (!targetStudent) return;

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

  // 3. Pin 1-on-1 Personal Sticky Note to Student's Path
  const handlePinQuickPersonalStickyNote = (
    student: LiveStudentTelemetryRecord
  ) => {
    const text = (quickNoteTextByStudentId[student.studentId] ?? '').trim();
    if (!text) return;

    const noteType =
      quickNoteTypeByStudentId[student.studentId] ?? 'yellow_tip';
    const targetNodeId =
      student.resumeMasterNodeId ?? 'node-b2-prereq-gate';

    liveStore.actions.addTeacherStickyNote({
      id: `sticky-p-${Date.now()}`,
      attachedToMasterNodeId: targetNodeId,
      targetGrade: student.gradeLevel,
      targetStudentId: student.studentId,
      noteType: noteType,
      authorLabel: 'Teacher (1-on-1 Mentor)',
      title: `Personal Tip for ${student.fullName.split(' ')[0]}`,
      bodyText: text,
      diagramFormulaOrSvgText: null,
      audioDurationSeconds:
        noteType === 'audio_15s_voice' ? 15 : null,
      audioTranscriptPreview: null,
      createdAt: new Date().toISOString(),
    });

    setQuickNoteTextByStudentId((prev) => ({
      ...prev,
      [student.studentId]: '',
    }));
    setQuickNoteFeedbackByStudentId((prev) => ({
      ...prev,
      [student.studentId]: `✓ Pinned to next stepping stone (${targetNodeId})!`,
    }));
    setTimeout(() => {
      setQuickNoteFeedbackByStudentId((prev) => {
        const next = { ...prev };
        delete next[student.studentId];
        return next;
      });
    }, 3500);
  };

  const handleSimulateNewLockRequest = () => {
    liveStore.actions.triggerSixHourDebtFreezeForTesting(
      'student-ananya-8',
      true
    );
  };

  const getReasonBadgeLabel = (reason?: StudentDebtLockReason | null) => {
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

  const getLockNote = (student: LiveStudentTelemetryRecord) => {
    if (student.debtLockReason === 'health_medical') {
      return 'Doctor prescribed 3 days of complete bed rest due to high fever. Requesting medical waiver and permission to resume study.';
    }
    if (student.debtLockReason === 'school_exams') {
      return 'Terminal school exams took place this week. Requesting an unlock pass so I can resume Solvmate preparation without account freeze.';
    }
    if (student.isFrozenBySixHourDebt) {
      return 'Accumulated Study Debt reached 360m (6 hours) ceiling. Requesting admin permission to resume study.';
    }
    return null;
  };

  const handleOpenWhatsAppToParent = (
    student: LiveStudentTelemetryRecord
  ) => {
    const isHardLocked =
      student.isFrozenBySixHourDebt ||
      student.accumulatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES;

    const inAppMinutes = Math.round(student.inAppSecondsToday / 60);
    const effectiveMinutes = Math.round(student.effectiveSecondsToday / 60);
    const ratio =
      student.inAppSecondsToday > 0
        ? Math.round(
            (student.effectiveSecondsToday / student.inAppSecondsToday) * 100
          )
        : 0;

    const message = isHardLocked
      ? `Hello ${student.parentName}, this is Adil from Solvmate Coaching regarding ${
          student.fullName.split(' (')[0]
        } (${student.gradeLevel.replace('_', ' ').toUpperCase()}).\n\n` +
        `🔒 6-Hour Debt Lock Notice:\n` +
        `• Accumulated Study Debt has reached the 360-minute (6-hour) maximum limit.\n` +
        `• Reason Submitted: ${getReasonBadgeLabel(student.debtLockReason)}\n` +
        `• Study progression is currently paused until we grant unlock permission.\n\n` +
        `Let's connect right now to arrange a Medical/Exam waiver or a 48-hour Prove-It Pass!`
      : `Hello ${student.parentName}, this is Adil from Solvmate Coaching regarding ${student.fullName} (${student.gradeLevel.replace('_', ' ').toUpperCase()}).\n\n` +
        `📊 Today's Study Truth:\n` +
        `• App Open Time: ${inAppMinutes} mins\n` +
        `• Genuine Effective Study: ${effectiveMinutes} mins (${ratio}% Focus • Grade ${student.effectivenessGrade})\n` +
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
                st.isFrozenBySixHourDebt ||
                st.accumulatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES;

              if (isHardLocked) {
                const lockNote = getLockNote(st);
                return (
                  <View key={st.studentId} style={styles.hardLockTicketBox}>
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
                          {getReasonBadgeLabel(st.debtLockReason)}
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
                    {lockNote ? (
                      <View style={styles.studentNoteBox}>
                        <ThemedText
                          style={styles.secondaryText}
                          variant="caption"
                        >
                          📝 Student Reason Note: &ldquo;{lockNote}&rdquo;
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
                            st.studentId,
                            'medical_exam_reset_0m'
                          )
                        }
                        title="🏥 Medical/Exam Waiver (Reset to 0h & Unlock)"
                        variant="primary"
                      />
                      <Button
                        onPress={() =>
                          handleResolveHardDebtLock(
                            st.studentId,
                            'reduced_carryover_60m'
                          )
                        }
                        title="⚡ Cut to 1h (+10m/day) & Unlock"
                        variant="secondary"
                      />
                      <Button
                        onPress={() =>
                          handleResolveHardDebtLock(
                            st.studentId,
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
              const inAppMinutes = Math.round(st.inAppSecondsToday / 60);
              const effectiveMinutes = Math.round(
                st.effectiveSecondsToday / 60
              );

              return (
                <View
                  key={st.studentId}
                  style={styles.standardEscalationTicketBox}
                >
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
                      | Today: {effectiveMinutes}m Effective of {inAppMinutes}m
                      In-App (Grade {st.effectivenessGrade})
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
                        setResolvedAlertIds((prev) => [...prev, st.studentId])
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
            const inAppMinutes = Math.round(
              student.inAppSecondsToday / 60
            );
            const effectiveMinutes = Math.round(
              student.effectiveSecondsToday / 60
            );
            const focusRatioPct =
              student.inAppSecondsToday > 0
                ? Math.round(
                    (student.effectiveSecondsToday /
                      student.inAppSecondsToday) *
                      100
                  )
                : 0;
            const isHardLocked =
              student.isFrozenBySixHourDebt ||
              student.accumulatedDebtMinutes >=
                HARD_DEBT_LOCK_THRESHOLD_MINUTES;
            const isWarning =
              student.consecutiveAbsentDays >= 3 ||
              student.accumulatedDebtMinutes > 120;

            const personalNotesForStudent = liveStore.stickyNotes.filter(
              (n) => n.targetStudentId === student.studentId
            );

            const quickText =
              quickNoteTextByStudentId[student.studentId] ?? '';
            const quickType =
              quickNoteTypeByStudentId[student.studentId] ?? 'yellow_tip';
            const quickFeedback =
              quickNoteFeedbackByStudentId[student.studentId];

            return (
              <Card
                key={student.studentId}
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

                  {student.tabSwitchDistractionCount > 0 ? (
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
                      {effectiveMinutes}m / {inAppMinutes}m ({focusRatioPct}%)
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

                {/* ===================================================================== */}
                {/* 4. PIN 1-ON-1 PERSONAL STICKY NOTE TO STUDENT'S PATH (QUICK ROW)       */}
                {/* ===================================================================== */}
                <View style={styles.quickNoteSection}>
                  <ThemedText style={styles.quickNoteLabel} variant="caption">
                    📌 PIN 1-ON-1 PERSONAL STICKY NOTE TO STUDENT&apos;S PATH (NEXT STONE:{' '}
                    {student.resumeMasterNodeId ?? 'node-b2-prereq-gate'})
                  </ThemedText>

                  {/* Visual Type Mini Pills */}
                  <View style={styles.quickTypePillsRow}>
                    {(
                      [
                        { id: 'yellow_tip', label: '💡 Tip' },
                        { id: 'teal_shortcut', label: '⚡ Shortcut' },
                        { id: 'red_trap_warning', label: '⚠️ Trap' },
                        { id: 'diagram_card', label: '📐 Formula' },
                        { id: 'audio_15s_voice', label: '🎙️ 15s Audio' },
                      ] as const
                    ).map((t) => {
                      const isSelected = quickType === t.id;
                      return (
                        <Pressable
                          key={t.id}
                          onPress={() =>
                            setQuickNoteTypeByStudentId((prev) => ({
                              ...prev,
                              [student.studentId]: t.id,
                            }))
                          }
                          style={[
                            styles.quickTypePill,
                            isSelected && styles.quickTypePillActive,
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

                  <View style={styles.quickNoteInputRow}>
                    <TextInput
                      onChangeText={(txt) =>
                        setQuickNoteTextByStudentId((prev) => ({
                          ...prev,
                          [student.studentId]: txt,
                        }))
                      }
                      placeholder={`Write personal tip/hint for ${student.fullName.split(' ')[0]}...`}
                      placeholderTextColor={Colors.light.textSubdued}
                      style={styles.quickNoteInput}
                      value={quickText}
                    />
                    <Button
                      onPress={() => handlePinQuickPersonalStickyNote(student)}
                      title="📌 Pin Note"
                      variant="secondary"
                    />
                  </View>

                  {quickFeedback ? (
                    <View style={styles.quickFeedbackBox}>
                      <Ionicons
                        color={Colors.light.success}
                        name="checkmark-circle-outline"
                        size={14}
                      />
                      <ThemedText style={styles.successText} variant="caption">
                        {quickFeedback}
                      </ThemedText>
                    </View>
                  ) : null}
                </View>

                {/* Bottom Action Buttons */}
                <View style={styles.cardActionsRow}>
                  <Button
                    onPress={() =>
                      router.push(
                        `/(teacher)/students/${student.studentId}/analytics` as Parameters<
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
                        `/(teacher)/students/${student.studentId}/mind-map` as Parameters<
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
  quickNoteSection: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.xs,
  },
  quickNoteLabel: {
    color: Colors.light.primary,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  quickTypePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginVertical: 2,
  },
  quickTypePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  quickTypePillActive: {
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.secondary,
  },
  quickNoteInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  quickNoteInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.card,
  },
  quickFeedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  cardActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
