import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import type { StudentHabitSummary } from '@/lib/habits/contracts';
import {
  chunkCalendarWeeks,
  DAILY_TARGET_PRESETS,
  formatShortIstDate,
  formatStudyMinutes,
} from './habit-display';

export interface StudyHabitCardProps {
  data: StudentHabitSummary | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onUpdateTarget: (minutes: number) => Promise<void>;
}

export function StudyHabitCard({
  data,
  loading,
  error,
  onRetry,
  onUpdateTarget,
}: StudyHabitCardProps) {
  const [editingTarget, setEditingTarget] = useState(false);
  const [savingTarget, setSavingTarget] = useState(false);
  const [targetError, setTargetError] = useState<string | null>(null);

  const handleSelectTarget = async (minutes: number) => {
    if (!data || savingTarget || data.dailyTargetMinutes === minutes) {
      setEditingTarget(false);
      return;
    }
    setSavingTarget(true);
    setTargetError(null);
    try {
      await onUpdateTarget(minutes);
      setEditingTarget(false);
    } catch (caught) {
      setTargetError(
        caught instanceof Error ? caught.message : 'Could not update your daily target.'
      );
    } finally {
      setSavingTarget(false);
    }
  };

  const streakDays = data?.currentStreakDays ?? 0;
  const bestStreak = data?.longestStreakDays ?? 0;
  const studiedToday = Boolean(data?.studiedToday);
  const weeks = data ? chunkCalendarWeeks(data.calendarDays) : [];
  const todayLabel = data
    ? studiedToday
      ? 'Goal met today'
      : `Today: ${formatStudyMinutes(data.todayActivity.activeSeconds, data.dailyTargetMinutes)}`
    : '';

  return (
    <Card
      style={[
        styles.card,
        {
          borderLeftColor: error
            ? Colors.light.borderStrong
            : studiedToday
              ? Colors.light.success
              : Colors.light.warning,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.streakRow}>
          <View
            style={[
              styles.iconBadge,
              {
                backgroundColor: studiedToday
                  ? Colors.light.successBg
                  : Colors.light.warningBg,
              },
            ]}
          >
            <Ionicons
              name={studiedToday ? 'flame' : 'flame-outline'}
              size={20}
              color={studiedToday ? Colors.light.success : Colors.light.warning}
            />
          </View>
          <View style={styles.titleWrap}>
            <ThemedText variant="sectionHeader">
              {loading && !data
                ? 'Study Streak'
                : `${streakDays}-day streak`}
            </ThemedText>
            <ThemedText variant="caption" style={styles.subdued}>
              {loading && !data
                ? 'Checking daily activity…'
                : error && !data
                  ? 'Habit summary unavailable'
                  : `Best: ${bestStreak}d · ${data?.totalActiveDays ?? 0} active days`}
            </ThemedText>
          </View>
        </View>

        {data ? (
          <View style={styles.rightControls}>
            <View
              style={[
                styles.todayBadge,
                {
                  backgroundColor: studiedToday
                    ? Colors.light.successBg
                    : Colors.light.surfaceMuted,
                },
              ]}
            >
              <Ionicons
                name={studiedToday ? 'checkmark-circle' : 'time-outline'}
                size={14}
                color={studiedToday ? Colors.light.success : Colors.light.textSecondary}
              />
              <ThemedText
                variant="caption"
                style={{
                  color: studiedToday ? Colors.light.success : Colors.light.textSecondary,
                  fontWeight: '700',
                }}
              >
                {todayLabel}
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setTargetError(null);
                setEditingTarget((open) => !open);
              }}
              style={styles.editTargetBtn}
            >
              <ThemedText variant="caption" style={styles.editTargetText}>
                {editingTarget ? 'Done' : 'Edit target'}
              </ThemedText>
            </Pressable>
          </View>
        ) : null}
      </View>

      {editingTarget && data ? (
        <View style={styles.targetPanel}>
          <ThemedText variant="caption" style={styles.subdued}>
            Daily study target (minutes):
          </ThemedText>
          <View style={styles.presetRow}>
            {DAILY_TARGET_PRESETS.map((minutes) => {
              const selected = data.dailyTargetMinutes === minutes;
              return (
                <Pressable
                  key={minutes}
                  accessibilityRole="radio"
                  accessibilityState={{ selected, disabled: savingTarget }}
                  disabled={savingTarget}
                  onPress={() => void handleSelectTarget(minutes)}
                  style={[
                    styles.presetChip,
                    selected && styles.presetChipSelected,
                    savingTarget && styles.presetChipDisabled,
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    style={selected ? styles.presetTextSelected : styles.presetText}
                  >
                    {minutes}m
                  </ThemedText>
                </Pressable>
              );
            })}
            {savingTarget ? (
              <ActivityIndicator size="small" color={Colors.light.primary} />
            ) : null}
          </View>
          {targetError ? (
            <ThemedText variant="caption" style={styles.errorText}>
              {targetError}
            </ThemedText>
          ) : null}
        </View>
      ) : null}

      {loading && !data ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={Colors.light.primary} />
          <ThemedText variant="caption" style={styles.subdued}>
            Loading 28-day habit calendar…
          </ThemedText>
        </View>
      ) : error && !data ? (
        <View style={styles.errorRow}>
          <ThemedText variant="caption" style={styles.errorText}>
            {error}
          </ThemedText>
          <Button title="Retry" variant="outline" size="sm" onPress={onRetry} />
        </View>
      ) : data ? (
        <View style={styles.calendarWrap}>
          <View style={styles.grid}>
            {weeks.map((week, wIdx) => (
              <View key={wIdx} style={styles.weekRow}>
                {week.map((day) => {
                  const dateLabel = day.isToday ? 'Today' : formatShortIstDate(day.localDate);
                  const stateLabel = day.targetMet ? 'Goal met' : 'Not studied';
                  return (
                    <View
                      key={day.localDate}
                      accessible
                      accessibilityLabel={`${dateLabel}: ${stateLabel}`}
                      style={[
                        styles.dayCell,
                        day.targetMet ? styles.dayCellMet : styles.dayCellMissed,
                        day.isToday && styles.dayCellToday,
                      ]}
                    />
                  );
                })}
              </View>
            ))}
          </View>
          <View style={styles.legendRow}>
            <ThemedText variant="caption" style={styles.legendText}>
              Last 28 days (IST) · Studied / Missed
            </ThemedText>
            <View style={styles.legendSwatches}>
              <View style={styles.swatchItem}>
                <View style={[styles.swatchBox, styles.dayCellMet]} />
                <ThemedText variant="caption" style={styles.legendText}>
                  Studied
                </ThemedText>
              </View>
              <View style={styles.swatchItem}>
                <View style={[styles.swatchBox, styles.dayCellMissed]} />
                <ThemedText variant="caption" style={styles.legendText}>
                  Missed
                </ThemedText>
              </View>
            </View>
          </View>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.md, borderLeftWidth: 4 },
  topRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexShrink: 1,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: { flexShrink: 1, gap: 1 },
  rightControls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  todayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  editTargetBtn: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  editTargetText: {
    color: Colors.light.primary,
    fontWeight: '600',
  },
  targetPanel: {
    gap: Spacing.xs,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  presetChip: {
    minHeight: 36,
    minWidth: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  presetChipSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  presetChipDisabled: { opacity: 0.6 },
  presetText: { color: Colors.light.textSecondary, fontWeight: '600' },
  presetTextSelected: { color: Colors.light.primary, fontWeight: '700' },
  subdued: { color: Colors.light.textSecondary },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  errorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  errorText: { color: Colors.light.error, flexShrink: 1 },
  calendarWrap: { gap: Spacing.xs },
  grid: { gap: Spacing.xs },
  weekRow: { flexDirection: 'row', gap: Spacing.xs },
  dayCell: {
    flex: 1,
    height: 22,
    borderRadius: Radii.sm,
    borderWidth: 1,
  },
  dayCellMet: {
    backgroundColor: Colors.light.success,
    borderColor: Colors.light.success,
  },
  dayCellMissed: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.border,
  },
  dayCellToday: {
    borderWidth: 2,
    borderColor: Colors.light.primary,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    marginTop: 2,
  },
  legendText: { color: Colors.light.textSubdued },
  legendSwatches: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  swatchItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swatchBox: { width: 10, height: 10, borderRadius: 3, borderWidth: 1 },
});
