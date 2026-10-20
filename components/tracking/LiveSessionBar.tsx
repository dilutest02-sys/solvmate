import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { useStudySessionContext } from '@/contexts/StudySessionContext';

function formatElapsedTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatGoalMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

interface LiveSessionBarProps {
  onSessionEnded?: () => void;
}

export function LiveSessionBar({ onSessionEnded }: LiveSessionBarProps) {
  const {
    session,
    isSessionActive,
    isIdle,
    idleThresholdSeconds,
    dailyGoalTargetMinutes,
    dismissIdleNudge,
    endSession,
  } = useStudySessionContext();

  if (!isSessionActive || !session) {
    return null;
  }

  const activeElapsedMs = session.activeElapsedMs;
  const activeMinutes = Math.floor(activeElapsedMs / 60000);
  const goalMinutes = dailyGoalTargetMinutes > 0 ? dailyGoalTargetMinutes : 120;
  const goalPercent = Math.min(100, Math.round((activeMinutes / goalMinutes) * 100));

  const handleEnd = async () => {
    await endSession();
    if (onSessionEnded) {
      onSessionEnded();
    }
  };

  return (
    <>
      {/* Sticky Bottom Bar */}
      <View style={styles.barContainer}>
        <View style={styles.topRow}>
          <View style={styles.titleGroup}>
            <View style={styles.liveIndicator} />
            <ThemedText style={styles.titleText}>Active Study Session</ThemedText>
          </View>
          <View style={styles.timerGroup}>
            <Ionicons name="timer-outline" size={16} color={Colors.light.secondary} />
            <ThemedText style={styles.timerText}>
              {formatElapsedTime(activeElapsedMs)}
            </ThemedText>
          </View>
        </View>

        {/* Progress bar towards daily goal */}
        <View style={styles.bottomRow}>
          <View style={styles.progressSection}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${goalPercent}%` }]} />
            </View>
            <ThemedText style={styles.progressLabel}>
              {activeMinutes}m / {formatGoalMinutes(goalMinutes)} ({goalPercent}%)
            </ThemedText>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="End study session"
            onPress={handleEnd}
            style={({ pressed }) => [
              styles.endButton,
              pressed && styles.endButtonPressed,
            ]}
          >
            <Ionicons name="stop-circle" size={16} color={Colors.light.error} />
            <ThemedText style={styles.endButtonText}>End</ThemedText>
          </Pressable>
        </View>
      </View>

      {/* Context-Aware Idle Nudge Modal */}
      <Modal
        visible={isIdle}
        transparent
        animationType="fade"
        onRequestClose={dismissIdleNudge}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.nudgeCard}>
            <View style={styles.nudgeIconContainer}>
              <ThemedText style={styles.nudgeEmoji}>👋</ThemedText>
            </View>

            <ThemedText style={styles.nudgeTitle}>
              Are you still studying?
            </ThemedText>

            <ThemedText style={styles.nudgeSubtitle}>
              {`Your timer has been paused because we haven't seen any activity for ${
                idleThresholdSeconds > 0 ? idleThresholdSeconds : 30
              } seconds.`}
            </ThemedText>

            <View style={styles.nudgeActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="I am still studying"
                onPress={dismissIdleNudge}
                style={({ pressed }) => [
                  styles.resumeButton,
                  pressed && styles.resumeButtonPressed,
                ]}
              >
                <ThemedText style={styles.resumeButtonText}>
                  {"Yes, I'm here! 🚀"}
                </ThemedText>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="End session now"
                onPress={handleEnd}
                style={({ pressed }) => [
                  styles.modalEndButton,
                  pressed && styles.modalEndButtonPressed,
                ]}
              >
                <ThemedText style={styles.modalEndButtonText}>
                  End Session
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  barContainer: {
    backgroundColor: Colors.light.card,
    borderTopWidth: 1.5,
    borderTopColor: Colors.light.secondary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    ...Shadows.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondary,
  },
  titleText: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.light.textPrimary,
  },
  timerGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  timerText: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.light.secondary,
    fontVariant: ['tabular-nums'],
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  progressSection: {
    flex: 1,
    gap: Spacing.xs,
  },
  track: {
    height: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondary,
  },
  progressLabel: {
    ...Typography.caption,
    fontSize: 11,
    color: Colors.light.textSubdued,
  },
  endButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.errorBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  endButtonPressed: {
    opacity: 0.7,
  },
  endButtonText: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.light.error,
  },
  // Idle Nudge Modal Styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  nudgeCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.lg,
  },
  nudgeIconContainer: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  nudgeEmoji: {
    fontSize: 32,
  },
  nudgeTitle: {
    ...Typography.sectionHeader,
    color: Colors.light.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  nudgeSubtitle: {
    ...Typography.body,
    fontSize: 14,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 20,
  },
  nudgeActions: {
    width: '100%',
    gap: Spacing.sm,
  },
  resumeButton: {
    backgroundColor: Colors.light.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radii.md,
    alignItems: 'center',
  },
  resumeButtonPressed: {
    opacity: 0.85,
  },
  resumeButtonText: {
    ...Typography.button,
    color: Colors.light.textInverse,
    fontWeight: '700',
  },
  modalEndButton: {
    backgroundColor: Colors.light.surfaceMuted,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    alignItems: 'center',
  },
  modalEndButtonPressed: {
    opacity: 0.8,
  },
  modalEndButtonText: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    fontWeight: '600',
  },
});
