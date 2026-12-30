import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import type { StudentDailyReviewResponse } from '@/lib/review/contracts';
import { getMasteryBadgeMeta, sortConceptMasteries } from './review-display';

export interface DailyReviewBannerCardProps {
  data: StudentDailyReviewResponse | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenReview: () => void;
}

export function DailyReviewBannerCard({
  data,
  loading,
  error,
  onRetry,
  onOpenReview,
}: DailyReviewBannerCardProps) {
  const totalDueCount = data?.totalDueCount ?? 0;
  const totalEnrolledCards = data?.totalEnrolledCards ?? 0;
  const previewMasteries = sortConceptMasteries(data?.mastery ?? [])
    .filter(
      (item) =>
        item.status === 'needs_reinforcement' ||
        item.status === 'learning_in_progress' ||
        item.status === 'retained_mastery' ||
        item.status === 'provisional_mastery'
    )
    .slice(0, 3);

  const hasDue = totalDueCount > 0;
  const accentColor = hasDue ? Colors.light.secondary : Colors.light.success;
  const accentBg = hasDue ? Colors.light.secondaryLight : Colors.light.successBg;

  return (
    <Card
      style={[
        styles.card,
        {
          borderLeftColor: error
            ? Colors.light.borderStrong
            : totalEnrolledCards === 0
              ? Colors.light.primary
              : accentColor,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <View style={[styles.iconBadge, { backgroundColor: Colors.light.secondaryLight }]}>
            <Ionicons name="layers-outline" size={20} color={Colors.light.secondary} />
          </View>
          <View style={styles.titleTextWrap}>
            <ThemedText variant="sectionHeader">Daily Review</ThemedText>
            <ThemedText variant="caption" style={styles.subdued}>
              {loading && !data
                ? 'Checking due cards…'
                : error && !data
                  ? 'Spaced-repetition queue unavailable'
                  : `${totalEnrolledCards} ${totalEnrolledCards === 1 ? 'card' : 'cards'} enrolled`}
            </ThemedText>
          </View>
        </View>

        {data ? (
          <View style={[styles.statusPill, { backgroundColor: accentBg }]}>
            <Ionicons
              name={hasDue ? 'time-outline' : 'checkmark-circle-outline'}
              size={14}
              color={accentColor}
            />
            <ThemedText
              variant="caption"
              style={{ color: accentColor, fontWeight: '700' }}
            >
              {hasDue ? `${totalDueCount} due` : 'All caught up'}
            </ThemedText>
          </View>
        ) : null}
      </View>

      {loading && !data ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={Colors.light.secondary} />
          <ThemedText variant="caption" style={styles.subdued}>
            Loading your review schedule…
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
        <>
          {previewMasteries.length > 0 ? (
            <View style={styles.chipRow}>
              {previewMasteries.map((item) => {
                const meta = getMasteryBadgeMeta(item.status);
                return (
                  <View
                    key={item.conceptTagId}
                    style={[styles.masteryChip, { backgroundColor: meta.bg }]}
                  >
                    <Ionicons name={meta.icon} size={13} color={meta.fg} />
                    <ThemedText
                      variant="caption"
                      style={{ color: meta.fg, fontWeight: '600' }}
                      numberOfLines={1}
                    >
                      {item.label} · {Math.round(item.recentAccuracyPct)}%
                    </ThemedText>
                  </View>
                );
              })}
            </View>
          ) : null}

          {totalEnrolledCards === 0 ? (
            <ThemedText variant="caption" style={styles.helperText}>
              Complete any lesson check to unlock spaced-repetition review cards.
            </ThemedText>
          ) : hasDue ? (
            <Button
              title={`Start Daily Review (${totalDueCount} due) →`}
              variant="primary"
              onPress={onOpenReview}
            />
          ) : (
            <View style={styles.caughtUpWrap}>
              <ThemedText variant="caption" style={styles.caughtUpText}>
                All caught up! Review your concept mastery progress anytime.
              </ThemedText>
              <Button
                title="View Concept Mastery →"
                variant="outline"
                onPress={onOpenReview}
              />
            </View>
          )}
        </>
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
  titleRow: {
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
  titleTextWrap: { flexShrink: 1, gap: 1 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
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
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  masteryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    maxWidth: '100%',
  },
  helperText: { color: Colors.light.textSecondary },
  caughtUpWrap: { gap: Spacing.sm },
  caughtUpText: { color: Colors.light.textSecondary },
});
