import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import { useAuth } from '@/lib/auth-context';
import { useStudySessionContext } from '@/contexts/StudySessionContext';
import {
  fetchStudentGoal,
  getDefaultStudyGoal,
  upsertStudentGoal,
} from '@/lib/api/study-goals';

interface TimeSlotPreset {
  id: string;
  label: string;
  startTime: string | null;
  endTime: string | null;
  badge?: string;
}

const TIME_SLOT_PRESETS: TimeSlotPreset[] = [
  {
    id: 'morning',
    label: 'Early Morning (6:00 AM – 8:00 AM)',
    startTime: '06:00:00',
    endTime: '08:00:00',
    badge: 'High Focus',
  },
  {
    id: 'afternoon',
    label: 'Afternoon (2:00 PM – 4:00 PM)',
    startTime: '14:00:00',
    endTime: '16:00:00',
  },
  {
    id: 'evening',
    label: 'Evening (5:00 PM – 7:00 PM)',
    startTime: '17:00:00',
    endTime: '19:00:00',
  },
  {
    id: 'night',
    label: 'Night (7:00 PM – 9:00 PM)',
    startTime: '19:00:00',
    endTime: '21:00:00',
    badge: 'Popular for NEET/JEE',
  },
  {
    id: 'late_night',
    label: 'Late Night (9:00 PM – 11:00 PM)',
    startTime: '21:00:00',
    endTime: '23:00:00',
  },
  {
    id: 'anytime',
    label: 'Flexible / Anytime during the day',
    startTime: null,
    endTime: null,
  },
];

const DAYS_OF_WEEK = [
  { key: 'mon', label: 'Mon' },
  { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' },
  { key: 'thu', label: 'Thu' },
  { key: 'fri', label: 'Fri' },
  { key: 'sat', label: 'Sat' },
  { key: 'sun', label: 'Sun' },
];

export default function SetStudyGoalScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { reloadGoalTarget } = useStudySessionContext();
  const studentId = user?.id || 'demo-student-uuid';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [targetMinutes, setTargetMinutes] = useState<number>(120);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('night');
  const [activeDays, setActiveDays] = useState<string[]>([
    'mon',
    'tue',
    'wed',
    'thu',
    'fri',
    'sat',
    'sun',
  ]);

  useEffect(() => {
    async function load() {
      try {
        const goal = await fetchStudentGoal(studentId);
        if (goal) {
          setTargetMinutes(goal.daily_target_minutes || 120);
          if (Array.isArray(goal.active_days)) {
            setActiveDays(goal.active_days as string[]);
          }
          // Match time slot preset
          const matched = TIME_SLOT_PRESETS.find(
            (p) =>
              p.startTime === goal.scheduled_start_time &&
              p.endTime === goal.scheduled_end_time
          );
          if (matched) {
            setSelectedSlotId(matched.id);
          } else if (!goal.scheduled_start_time) {
            setSelectedSlotId('anytime');
          }
        } else {
          // Pre-fill default
          const def = getDefaultStudyGoal(studentId);
          setTargetMinutes(def.daily_target_minutes);
          setSelectedSlotId('night');
        }
      } catch (err) {
        console.warn('[SetStudyGoal] Load error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [studentId]);

  const handleAdjustMinutes = (delta: number) => {
    setTargetMinutes((prev) => {
      const next = prev + delta;
      return Math.min(Math.max(next, 30), 360); // 30 min to 6 hours
    });
  };

  const handleToggleDay = (dayKey: string) => {
    setActiveDays((prev) => {
      if (prev.includes(dayKey)) {
        if (prev.length <= 1) {
          Alert.alert('Active Days', 'Please select at least 1 study day per week.');
          return prev;
        }
        return prev.filter((d) => d !== dayKey);
      }
      return [...prev, dayKey];
    });
  };

  const handleSaveGoal = async () => {
    setSaving(true);
    try {
      const slot = TIME_SLOT_PRESETS.find((p) => p.id === selectedSlotId);
      await upsertStudentGoal(studentId, {
        daily_target_minutes: targetMinutes,
        scheduled_start_time: slot?.startTime ?? null,
        scheduled_end_time: slot?.endTime ?? null,
        active_days: activeDays,
        goal_type: 'daily',
      });

      try {
        await reloadGoalTarget();
      } catch (reloadErr) {
        console.warn('[SetStudyGoal] reloadGoalTarget warning:', reloadErr);
      }

      // Smooth navigation back to Study Hub
      router.back();
    } catch (err) {
      console.warn('[SetStudyGoal] Save error:', err);
      Alert.alert('Error', 'Could not save study goal. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const hours = Math.floor(targetMinutes / 60);
  const mins = targetMinutes % 60;
  const formattedDuration = `${hours}h ${mins > 0 ? `${mins}m` : '00m'}`;

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.light.textPrimary} />
        </Pressable>
        <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
          <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
            STUDY HABITS & ACCOUNTABILITY
          </ThemedText>
          <ThemedText variant="screenTitle" style={{ fontSize: 20 }}>
            Set Daily Study Goal
          </ThemedText>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Intro Banner */}
        <Card style={styles.introCard}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="compass-outline" size={22} color={Colors.light.primary} style={{ marginRight: 8 }} />
            <ThemedText variant="sectionHeader" style={{ flex: 1 }}>
              Consistent Daily Focus
            </ThemedText>
          </View>
          <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4 }}>
            NEET & JEE candidates who lock in a fixed daily time window build durable recall habits 3x faster than irregular crammers.
          </ThemedText>
        </Card>

        {/* ========================================================================= */}
        {/* SECTION 1: DAILY TARGET DURATION */}
        {/* ========================================================================= */}
        <ThemedText variant="sectionHeader" style={styles.sectionTitle}>
          1. Daily Active Study Target
        </ThemedText>
        <Card style={styles.targetCard}>
          <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ textAlign: 'center', fontWeight: '700' }}>
            TARGET DURATION
          </ThemedText>

          {/* Stepper display */}
          <View style={styles.stepperRow}>
            <Pressable
              onPress={() => handleAdjustMinutes(-15)}
              style={({ pressed }) => [
                styles.stepperBtn,
                targetMinutes <= 30 && styles.stepperBtnDisabled,
                pressed && { opacity: 0.7 },
              ]}
              disabled={targetMinutes <= 30}
            >
              <Ionicons name="remove" size={24} color={Colors.light.primary} />
            </Pressable>

            <View style={styles.durationDisplay}>
              <ThemedText variant="screenTitle" style={styles.durationText}>
                {formattedDuration}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                ({targetMinutes} minutes / day)
              </ThemedText>
            </View>

            <Pressable
              onPress={() => handleAdjustMinutes(15)}
              style={({ pressed }) => [
                styles.stepperBtn,
                targetMinutes >= 360 && styles.stepperBtnDisabled,
                pressed && { opacity: 0.7 },
              ]}
              disabled={targetMinutes >= 360}
            >
              <Ionicons name="add" size={24} color={Colors.light.primary} />
            </Pressable>
          </View>

          {/* Quick preset buttons */}
          <View style={styles.presetsRow}>
            {[60, 90, 120, 150, 180].map((minsVal) => {
              const isSelected = targetMinutes === minsVal;
              const h = minsVal / 60;
              return (
                <Pressable
                  key={minsVal}
                  onPress={() => setTargetMinutes(minsVal)}
                  style={[
                    styles.presetPill,
                    isSelected && styles.presetPillSelected,
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    color={isSelected ? Colors.light.card : Colors.light.textPrimary}
                    style={{ fontWeight: isSelected ? '700' : '500' }}
                  >
                    {h}h{minsVal === 120 ? ' ⭐' : ''}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* ========================================================================= */}
        {/* SECTION 2: SCHEDULED TIME SLOT */}
        {/* ========================================================================= */}
        <ThemedText variant="sectionHeader" style={styles.sectionTitle}>
          2. Preferred Daily Study Slot
        </ThemedText>
        <View style={styles.slotsList}>
          {TIME_SLOT_PRESETS.map((slot) => {
            const isSelected = selectedSlotId === slot.id;
            return (
              <Pressable
                key={slot.id}
                onPress={() => setSelectedSlotId(slot.id)}
                style={[
                  styles.slotCard,
                  isSelected && styles.slotCardSelected,
                ]}
              >
                <View style={styles.slotRadioOuter}>
                  {isSelected && <View style={styles.slotRadioInner} />}
                </View>

                <View style={{ flex: 1, marginLeft: Spacing.sm }}>
                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                    {slot.label}
                  </ThemedText>
                  {slot.badge && (
                    <View style={styles.slotBadge}>
                      <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700', fontSize: 11 }}>
                        {slot.badge}
                      </ThemedText>
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* ========================================================================= */}
        {/* SECTION 3: ACTIVE DAYS OF THE WEEK */}
        {/* ========================================================================= */}
        <ThemedText variant="sectionHeader" style={styles.sectionTitle}>
          3. Active Study Days
        </ThemedText>
        <Card style={styles.daysCard}>
          <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginBottom: Spacing.sm }}>
            Select which days this study goal applies:
          </ThemedText>
          <View style={styles.daysRow}>
            {DAYS_OF_WEEK.map((day) => {
              const isSelected = activeDays.includes(day.key);
              return (
                <Pressable
                  key={day.key}
                  onPress={() => handleToggleDay(day.key)}
                  style={[
                    styles.dayPill,
                    isSelected && styles.dayPillSelected,
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    color={isSelected ? Colors.light.card : Colors.light.textPrimary}
                    style={{ fontWeight: isSelected ? '700' : '600' }}
                  >
                    {day.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
          <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: Spacing.sm }}>
            Active {activeDays.length} of 7 days per week
          </ThemedText>
        </Card>

        {/* Save CTA */}
        <View style={{ marginTop: Spacing.xl }}>
          <Button
            title={saving ? 'Saving Goal...' : 'Save Study Goal 🎯'}
            variant="primary"
            size="lg"
            disabled={saving}
            onPress={handleSaveGoal}
          />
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  backButton: {
    padding: Spacing.xs,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  introCard: {
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  targetCard: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.md,
    gap: Spacing.lg,
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  stepperBtnDisabled: {
    opacity: 0.3,
  },
  durationDisplay: {
    alignItems: 'center',
    minWidth: 140,
  },
  durationText: {
    color: Colors.light.primary,
    fontSize: 32,
    lineHeight: 38,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.lg,
  },
  presetPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  presetPillSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  slotsList: {
    gap: Spacing.sm,
  },
  slotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    ...Shadows.sm,
  },
  slotCardSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  slotRadioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.light.primary,
  },
  slotBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 1,
    borderRadius: Radii.sm,
    marginTop: 2,
  },
  daysCard: {
    padding: Spacing.md,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  dayPill: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  dayPillSelected: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondary,
  },
});
