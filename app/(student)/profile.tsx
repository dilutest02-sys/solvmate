// File: app/(student)/profile.tsx
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import { soundEngine } from '@/lib/audio/sound-engine';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';

const DAILY_DURATION_STEP_PILLS: ReadonlyArray<{
  minutes: number;
  label: string;
}> = [
  { minutes: 60, label: '1 Hour (60m Min)' },
  { minutes: 75, label: '1.25 Hours (75m)' },
  { minutes: 90, label: '1.5 Hours (90m)' },
  { minutes: 120, label: '2 Hours (120m Default)' },
  { minutes: 150, label: '2.5 Hours (150m)' },
  { minutes: 180, label: '3 Hours (180m)' },
];

export default function StudentProfileAndSilentPacingSettingsScreen() {
  const { signOut } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const activeStudentId = 'demo-student-aarav';
  const student = liveStore.studentsById[activeStudentId];
  const [statusBanner, setStatusBanner] = useState<string>('');

  const careerScores = student?.careerFitScores ?? {
    engineering: 48,
    medical: 32,
    software: 20,
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Student Identity Card */}
        <Card style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <View style={styles.rowCenter}>
              <View style={styles.avatarCircle}>
                <Ionicons name="person" size={24} color={Colors.light.card} />
              </View>
              <View>
                <ThemedText variant="sectionHeader">
                  {student?.fullName ?? 'Aarav Menon'}
                </ThemedText>
                <ThemedText variant="caption" style={styles.mutedText}>
                  Tier:{' '}
                  {student?.membershipTier === 'vip_voice'
                    ? 'VIP Member (Vapi Voice Viva)'
                    : 'Regular Member (Shuffled MCQ Gate)'}
                </ThemedText>
              </View>
            </View>

            <View style={styles.gradeBadge}>
              <ThemedText variant="sectionHeader" style={styles.secondaryBold}>
                Grade {student?.latestEffectivenessGrade ?? 'A'}
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* SILENT BACKGROUND DAILY DURATION SETTING (60M TO 180M WITH NEXT-DAY EFFECTIVE RULE) */}
        <Card style={styles.sectionCard}>
          <View style={styles.rowCenter}>
            <Ionicons
              name="options-outline"
              size={20}
              color={Colors.light.primary}
            />
            <ThemedText variant="sectionHeader">
              Daily Study Duration Setting (Next-Day Lock on Reductions)
            </ThemedText>
          </View>

          <ThemedText variant="caption" style={styles.mutedText}>
            Your daily path automatically scales to this duration behind the
            scenes. If you have school exams or extra tasks and lower your hours,
            the reduction takes effect starting tomorrow so today's consistency
            stays protected.
          </ThemedText>

          <View style={styles.pillsGrid}>
            {DAILY_DURATION_STEP_PILLS.map((opt) => {
              const isTodayActive = student?.dailyTargetMinutes === opt.minutes;
              const isPendingTomorrow =
                student?.nextDayPendingTargetMinutes === opt.minutes;
              return (
                <Pressable
                  key={opt.minutes}
                  onPress={() => {
                    soundEngine.playSwitch();
                    const res =
                      liveStore.actions.updateStudentDailyTargetMinutes(
                        activeStudentId,
                        opt.minutes
                      );
                    setStatusBanner(res.message);
                  }}
                  style={[
                    styles.durationPill,
                    isTodayActive && styles.durationPillActive,
                    isPendingTomorrow && styles.durationPillPending,
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    style={
                      isTodayActive
                        ? styles.cardBold
                        : isPendingTomorrow
                        ? styles.warningBold
                        : styles.darkBold
                    }
                  >
                    {opt.label}
                    {isPendingTomorrow ? ' (Starts Tomorrow)' : ''}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          {student?.nextDayPendingTargetMinutes ? (
            <View style={styles.pendingLockNotice}>
              <Ionicons
                name="lock-closed"
                size={15}
                color={Colors.light.warning}
              />
              <ThemedText variant="caption" style={styles.darkBold}>
                Today's Active Target: {student.dailyTargetMinutes}m •
                Tomorrow's Scheduled Target:{' '}
                {student.nextDayPendingTargetMinutes}m
              </ThemedText>
            </View>
          ) : null}

          {statusBanner ? (
            <ThemedText variant="caption" style={styles.primaryBold}>
              {statusBanner}
            </ThemedText>
          ) : null}
        </Card>

        {/* Longitudinal Career Discovery Radar */}
        <Card style={styles.sectionCard}>
          <View style={styles.rowCenter}>
            <Ionicons
              name="rocket-outline"
              size={20}
              color={Colors.light.secondary}
            />
            <ThemedText variant="sectionHeader">
              Career & Stream Discovery Fit (Updated Every 3rd Node)
            </ThemedText>
          </View>

          <View style={styles.rowBetween}>
            <ThemedText variant="caption">
              Aerospace / Robotics / Engineering
            </ThemedText>
            <ThemedText variant="caption" style={styles.primaryBold}>
              {careerScores.engineering} pts
            </ThemedText>
          </View>
          <View style={styles.rowBetween}>
            <ThemedText variant="caption">
              Biomedical / Clinical Science
            </ThemedText>
            <ThemedText variant="caption" style={styles.secondaryBold}>
              {careerScores.medical} pts
            </ThemedText>
          </View>
          <View style={styles.rowBetween}>
            <ThemedText variant="caption">
              AI Simulation & Software Engineering
            </ThemedText>
            <ThemedText variant="caption" style={styles.darkBold}>
              {careerScores.software} pts
            </ThemedText>
          </View>
        </Card>

        <Button variant="secondary" title="Sign Out" onPress={signOut} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 620,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  sectionCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.secondaryLight,
  },
  pillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 4,
  },
  durationPill: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 2,
    borderColor: Colors.light.border,
  },
  durationPillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primaryBevel,
  },
  durationPillPending: {
    backgroundColor: Colors.light.warningBg,
    borderColor: Colors.light.warning,
  },
  pendingLockNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.warningBg,
    gap: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryBold: {
    color: Colors.light.primary,
    fontWeight: '800',
  },
  secondaryBold: {
    color: Colors.light.secondary,
    fontWeight: '800',
  },
  warningBold: {
    color: Colors.light.warningBevel,
    fontWeight: '800',
  },
  darkBold: {
    color: Colors.light.textPrimary,
    fontWeight: '800',
  },
  cardBold: {
    color: Colors.light.card,
    fontWeight: '800',
  },
  mutedText: {
    color: Colors.light.textSecondary,
  },
});
