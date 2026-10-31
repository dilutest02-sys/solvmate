// File: components/habit/EarlyExitAndGradeModal.tsx
import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  calculateSessionEffectivenessAndGrade,
  evaluateEarlyExitAttempt,
} from '@/lib/habit/daily-mission-and-debt-engine';

interface EarlyExitAndGradeModalProps {
  visible: boolean;
  studentName: string;
  elapsedSecondsInCurrentBlock: number;
  inAppSecondsToday: number;
  effectiveLearningSecondsToday: number;
  completedPomodoroBlocksToday: number;
  accuracyScorePctToday: number;
  dailyTargetMinutes: number;
  totalSGradesCount: number;
  onContinueStudying: () => void;
  onConfirmExit: () => void;
}

interface LeaderboardPeerRow {
  rank: number;
  name: string;
  sGrades: number;
  effectivePct: number;
  points: number;
  isCurrentUser?: boolean;
  movement: 'up' | 'down' | 'same';
}

export function EarlyExitAndGradeModal({
  visible,
  studentName,
  elapsedSecondsInCurrentBlock,
  inAppSecondsToday,
  effectiveLearningSecondsToday,
  completedPomodoroBlocksToday,
  accuracyScorePctToday,
  dailyTargetMinutes,
  totalSGradesCount,
  onContinueStudying,
  onConfirmExit,
}: EarlyExitAndGradeModalProps) {
  const earlyExitCheck = evaluateEarlyExitAttempt(
    elapsedSecondsInCurrentBlock,
    25
  );

  const report = calculateSessionEffectivenessAndGrade({
    inAppSeconds: Math.max(60, inAppSecondsToday),
    effectiveLearningSeconds: effectiveLearningSecondsToday,
    completedPomodoroBlocks: completedPomodoroBlocksToday,
    accuracyScorePct: accuracyScorePctToday,
    dailyTargetMinutes,
  });

  const inAppMins = Math.max(1, Math.round(inAppSecondsToday / 60));
  const effectiveMins = Math.round(effectiveLearningSecondsToday / 60);
  const wastedIdleMins = Math.max(0, inAppMins - effectiveMins);

  const userSGrades =
    totalSGradesCount + (report.grade === 'S' ? 1 : 0);

  const userMovement: 'up' | 'down' | 'same' =
    report.grade === 'S' || report.grade === 'A' ? 'up' : 'down';

  const leaderboardRows: LeaderboardPeerRow[] = [
    {
      rank: 1,
      name: 'Devika Krishnan (Class 10)',
      sGrades: 14,
      effectivePct: 96,
      points: 3420,
      isCurrentUser: false,
      movement: 'same' as const,
    },
    {
      rank: 2,
      name: `${studentName} (You)`,
      sGrades: userSGrades,
      effectivePct: report.effectiveRatioPct,
      points: 2450 + report.pointsEarned,
      isCurrentUser: true,
      movement: userMovement,
    },
    {
      rank: 3,
      name: 'Rohan Varghese (Class 9)',
      sGrades: 7,
      effectivePct: 88,
      points: 2390,
      isCurrentUser: false,
      movement: 'up' as const,
    },
    {
      rank: 4,
      name: 'Meenakshi Nair (Class 8)',
      sGrades: 6,
      effectivePct: 84,
      points: 2110,
      isCurrentUser: false,
      movement: 'down' as const,
    },
  ].sort((a, b) => b.points - a.points);

  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onContinueStudying}
    >
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.backdrop}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* 1. <25 Minute Early Exit Warning Banner */}
          {!earlyExitCheck.canRegisterCurrentBlock ? (
            <Card style={styles.warningCard}>
              <View style={styles.warningHeaderRow}>
                <Ionicons name="warning" size={24} color={Colors.light.error} />
                <ThemedText variant="sectionHeader" style={styles.errorTitle}>
                  {earlyExitCheck.warningTitle}
                </ThemedText>
              </View>
              <ThemedText variant="body" style={styles.warningBody}>
                {earlyExitCheck.warningMessage}
              </ThemedText>
              <Button
                title={earlyExitCheck.primaryCtaLabel}
                onPress={onContinueStudying}
                variant="primary"
              />
            </Card>
          ) : null}

          {/* 2. S-to-F Session Effectiveness Grade Card */}
          <Card style={styles.gradeCard}>
            <View style={styles.gradeTopRow}>
              <View style={styles.gradeTitleCol}>
                <ThemedText variant="caption" style={styles.captionSub}>
                  SESSION EFFECTIVENESS SCORECARD
                </ThemedText>
                <ThemedText variant="screenTitle">
                  Current Grade: {report.grade}
                </ThemedText>
                <ThemedText variant="bodySemiBold" style={styles.percentileText}>
                  {report.percentileRankLabel}
                </ThemedText>
              </View>

              <View
                style={[
                  styles.gradeCircle,
                  report.grade === 'S' || report.grade === 'A'
                    ? styles.gradeCircleHigh
                    : report.grade === 'B' || report.grade === 'C'
                    ? styles.gradeCircleMid
                    : styles.gradeCircleLow,
                ]}
              >
                <ThemedText variant="screenTitle" style={styles.gradeLetter}>
                  {report.grade}
                </ThemedText>
              </View>
            </View>

            {/* Effective Learning Time vs. In-App Time Comparison */}
            <View style={styles.timeComparisonBox}>
              <View style={styles.timeStatCol}>
                <ThemedText variant="caption" style={styles.captionSub}>
                  In-App Time
                </ThemedText>
                <ThemedText variant="sectionHeader">{inAppMins}m</ThemedText>
              </View>
              <View style={styles.timeStatCol}>
                <ThemedText variant="caption" style={styles.captionSub}>
                  Effective Learning
                </ThemedText>
                <ThemedText variant="sectionHeader" style={styles.successText}>
                  {effectiveMins}m ({report.effectiveRatioPct}%)
                </ThemedText>
              </View>
              <View style={styles.timeStatCol}>
                <ThemedText variant="caption" style={styles.captionSub}>
                  Idle / Wasted Gap
                </ThemedText>
                <ThemedText
                  variant="sectionHeader"
                  style={wastedIdleMins <= 3 ? styles.successText : styles.errorTitle}
                >
                  {wastedIdleMins}m
                </ThemedText>
              </View>
            </View>

            {/* Weighted Metric Bars (Engagement 30%, Accuracy 25%, Progress 25%, Focus 20%) */}
            <View style={styles.metricsList}>
              <View style={styles.metricRow}>
                <ThemedText variant="caption">
                  Engagement (30% weight)
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  {report.engagementScorePct}%
                </ThemedText>
              </View>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFillPrimary,
                    { width: `${report.engagementScorePct}%` },
                  ]}
                />
              </View>

              <View style={styles.metricRow}>
                <ThemedText variant="caption">
                  Quiz & Gate Accuracy (25% weight)
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  {report.accuracyScorePct}%
                </ThemedText>
              </View>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFillSecondary,
                    { width: `${report.accuracyScorePct}%` },
                  ]}
                />
              </View>

              <View style={styles.metricRow}>
                <ThemedText variant="caption">
                  2-Hour Mission Progress (25% weight)
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  {report.progressScorePct}%
                </ThemedText>
              </View>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFillPrimary,
                    { width: `${report.progressScorePct}%` },
                  ]}
                />
              </View>
            </View>
          </Card>

          {/* 3. Live S-Grade & Effective Learning Leaderboard */}
          <Card style={styles.gradeCard}>
            <ThemedText variant="sectionHeader">
              🏅 Live S-Grade & Effective Focus Leaderboard
            </ThemedText>
            <ThemedText variant="caption" style={styles.captionSub}>
              Ranked by genuine Effective Learning % and S-Grades achieved:
            </ThemedText>

            <View style={styles.leaderboardList}>
              {leaderboardRows.map((peer, idx) => (
                <View
                  key={peer.name}
                  style={[
                    styles.leaderRow,
                    peer.isCurrentUser && styles.leaderRowCurrent,
                  ]}
                >
                  <View style={styles.leaderLeft}>
                    <ThemedText variant="bodySemiBold" style={styles.rankNum}>
                      #{idx + 1}
                    </ThemedText>
                    <Ionicons
                      name={
                        peer.movement === 'up'
                          ? 'caret-up'
                          : peer.movement === 'down'
                          ? 'caret-down'
                          : 'remove'
                      }
                      size={16}
                      color={
                        peer.movement === 'up'
                          ? Colors.light.success
                          : peer.movement === 'down'
                          ? Colors.light.error
                          : Colors.light.textSubdued
                      }
                    />
                    <View>
                      <ThemedText
                        variant="bodySemiBold"
                        style={
                          peer.isCurrentUser
                            ? styles.primaryText
                            : styles.defaultText
                        }
                      >
                        {peer.name}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.captionSub}>
                        {peer.sGrades} S-Grades • {peer.effectivePct}% Effective
                        Focus
                      </ThemedText>
                    </View>
                  </View>
                  <ThemedText variant="bodySemiBold" style={styles.primaryText}>
                    {peer.points} pts
                  </ThemedText>
                </View>
              ))}
            </View>
          </Card>

          {/* 4. Bottom Exit Confirmation Bar */}
          <Card style={styles.confirmExitCard}>
            <ThemedText variant="sectionHeader" style={styles.confirmTitle}>
              Are you sure you want to leave?
            </ThemedText>
            <ThemedText variant="caption" style={styles.captionSub}>
              All session metrics are saved to your Parent & Progress Report.
            </ThemedText>
            <View style={styles.confirmButtonsRow}>
              <Button
                title="No — Keep Studying (Climb Rank)"
                onPress={onContinueStudying}
                variant="primary"
              />
              <Button
                title="Yes — Save Grade & Exit"
                onPress={onConfirmExit}
                variant="outline"
              />
            </View>
          </Card>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  warningCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    gap: Spacing.sm,
  },
  warningHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  errorTitle: {
    color: Colors.light.error,
    flex: 1,
  },
  warningBody: {
    color: Colors.light.textPrimary,
  },
  gradeCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  gradeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  gradeTitleCol: {
    flex: 1,
    gap: 4,
  },
  captionSub: {
    color: Colors.light.textSecondary,
  },
  percentileText: {
    color: Colors.light.secondary,
  },
  gradeCircle: {
    width: 68,
    height: 68,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  gradeCircleHigh: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  gradeCircleMid: {
    backgroundColor: Colors.light.warningBg,
    borderColor: Colors.light.warning,
  },
  gradeCircleLow: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
  },
  gradeLetter: {
    color: Colors.light.textPrimary,
  },
  timeComparisonBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
  },
  timeStatCol: {
    alignItems: 'center',
    gap: 2,
  },
  successText: {
    color: Colors.light.success,
  },
  primaryText: {
    color: Colors.light.primary,
  },
  defaultText: {
    color: Colors.light.textPrimary,
  },
  metricsList: {
    gap: Spacing.xs,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  barTrack: {
    height: 8,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  barFillPrimary: {
    height: '100%',
    backgroundColor: Colors.light.primary,
  },
  barFillSecondary: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
  },
  leaderboardList: {
    gap: Spacing.sm,
  },
  leaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  leaderRowCurrent: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
  },
  leaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  rankNum: {
    color: Colors.light.textSecondary,
    width: 26,
  },
  confirmExitCard: {
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  confirmTitle: {
    color: Colors.light.textPrimary,
  },
  confirmButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
});
