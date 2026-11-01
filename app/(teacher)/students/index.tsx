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
  EffectivenessGrade,
  PlanTier,
  StudentGradeLevel,
} from '@/types/database';

type RosterFilter =
  | 'all'
  | 'red_flags'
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
}

const ADMIN_COHORT_ROSTER: readonly AdminRosterStudent[] = [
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
  },
];

export default function TeacherAdminStudentRosterScreen() {
  const router = useRouter();
  const { enableDemoRole } = useAuth();

  const [filter, setFilter] = useState<RosterFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [resolvedAlertIds, setResolvedAlertIds] = useState<string[]>([]);

  const redFlagStudents = useMemo(() => {
    return ADMIN_COHORT_ROSTER.filter(
      (s) =>
        !resolvedAlertIds.includes(s.id) &&
        (s.consecutiveAbsentDays >= 3 || s.accumulatedDebtMinutes > 120)
    );
  }, [resolvedAlertIds]);

  const filteredStudents = useMemo(() => {
    return ADMIN_COHORT_ROSTER.filter((student) => {
      if (
        searchQuery.trim() &&
        !student.fullName
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      if (filter === 'red_flags') {
        return (
          student.consecutiveAbsentDays >= 3 ||
          student.accumulatedDebtMinutes > 120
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
  }, [filter, searchQuery]);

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
            Student Roster & Parent Escalation Hub
          </ThemedText>
        </View>

        <View style={styles.headerActionsRow}>
          <Button
            onPress={() => router.push('/(teacher)/curriculum')}
            title="💻 Open Curriculum & Opus Studio"
            variant="primary"
          />
          <Button
            onPress={() => enableDemoRole('parent')}
            title="👨👩👧 Preview Parent App"
            variant="outline"
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 1. AUTOMATED RED-FLAG PARENT ESCALATION QUEUE (3-Day Absent OR >120m Debt) */}
        {redFlagStudents.length > 0 ? (
          <Card style={styles.redQueueCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons color={Colors.light.error} name="alert-circle" size={24} />
                <ThemedText style={styles.errorText} variant="sectionHeader">
                  🚨 Automated Parent Escalation Queue ({redFlagStudents.length}{' '}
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
                    {st.fullName} ({st.gradeLevel.replace('_', ' ').toUpperCase()}) •
                    Parent: {st.parentName}
                  </ThemedText>
                  <ThemedText style={styles.errorText} variant="caption">
                    • Reason:{' '}
                    {st.consecutiveAbsentDays >= 3
                      ? `Missed ${st.consecutiveAbsentDays} consecutive days`
                      : `Accumulated ${st.accumulatedDebtMinutes}m of unpaid study debt (exceeds 2h cap)`}{' '}
                    | Today: {st.effectiveMinutesToday}m Effective of{' '}
                    {st.inAppMinutesToday}m In-App (Grade {st.effectivenessGrade})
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

        {/* 2. SEARCH & CLASS 8 / 9 / 10 FILTER BAR */}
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
                      style={active ? styles.filterPillTextActive : styles.secondaryText}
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

        {/* 3. SOPHISTICATED STUDENT COHORT DIAGNOSTIC CARDS */}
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
              student.accumulatedDebtMinutes > 120;

            return (
              <Card
                key={student.id}
                style={[
                  styles.studentCard,
                  isRedFlag && styles.studentCardRedFlag,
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
                        <ThemedText style={styles.secondaryAccent} variant="caption">
                          {student.planTier === 'premium'
                            ? '🌟 Premium AI'
                            : '⚡ Normal'}
                        </ThemedText>
                      </View>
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
                      {student.effectiveMinutesToday}m / {student.inAppMinutesToday}m ({focusRatioPct}%)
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
                        student.accumulatedDebtMinutes > 120
                          ? styles.errorText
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

                <View style={styles.rowBetween}>
                  <Button
                    onPress={() =>
                      router.push(
                        `/(teacher)/students/${student.id}/analytics` as Parameters<
                          typeof router.push
                        >[0]
                      )
                    }
                    title="📊 Deep Mastery Analytics"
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
  headerActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  badgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  redQueueCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    borderWidth: 2,
    gap: Spacing.md,
  },
  escalationTicketBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    gap: Spacing.sm,
  },
  ticketButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  filterCard: {
    padding: Spacing.md,
  },
  searchInput: {
    flex: 1,
    minWidth: 220,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.md,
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
    borderColor: Colors.light.error,
    borderWidth: 2,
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
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  gradeTagPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  planTagPill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  gradeCircle: {
    width: 48,
    height: 48,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  metricCell: {
    gap: 2,
  },
  diagnosticFootBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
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
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
