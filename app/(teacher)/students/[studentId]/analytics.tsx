import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Button } from '@/components/ui/Button';
import { ConceptMasteryPill } from '@/components/curriculum/ConceptMasteryPill';
import {
  fetchStudentAnalyticsAndReportData,
  StudentAnalyticsReportData,
} from '@/lib/api/teacher-students';
import {
  generateParentProgressReportTxt,
  ParentReportConceptItem,
  ParentReportInput,
} from '@/lib/reports/txt-parent-report';

type MasteryFilter = 'all' | 'needs_reinforcement' | 'provisional_mastery' | 'retained_mastery';

const STAGE_KEYS = [
  { key: 'S1', label: 'Prereqs' },
  { key: 'S2', label: 'Concepts' },
  { key: 'S3', label: 'Procedures' },
  { key: 'S4', label: 'Analogies' },
  { key: 'S5', label: 'Evidence' },
];

export default function StudentAnalyticsScreen() {
  const router = useRouter();
  const { studentId } = useLocalSearchParams<{ studentId: string }>();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<StudentAnalyticsReportData | null>(null);
  const [activeFilter, setActiveFilter] = useState<MasteryFilter>('all');
  const [customTeacherNote, setCustomTeacherNote] = useState('');
  const [isPreviewExpanded, setIsPreviewExpanded] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      if (!studentId) return;
      setLoading(true);
      try {
        const result = await fetchStudentAnalyticsAndReportData(studentId);
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        console.warn('Error loading student analytics:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, [studentId]);

  // Filtered concepts
  const filteredConcepts = useMemo(() => {
    if (!data) return [];
    if (activeFilter === 'all') return data.concepts;
    return data.concepts.filter((c) => c.status === activeFilter);
  }, [data, activeFilter]);

  // Concept counts for filter tabs
  const counts = useMemo(() => {
    if (!data) return { all: 0, needs_reinforcement: 0, provisional_mastery: 0, retained_mastery: 0 };
    return {
      all: data.concepts.length,
      needs_reinforcement: data.concepts.filter((c) => c.status === 'needs_reinforcement').length,
      provisional_mastery: data.concepts.filter((c) => c.status === 'provisional_mastery').length,
      retained_mastery: data.concepts.filter((c) => c.status === 'retained_mastery').length,
    };
  }, [data]);

  // Demonstrated Mastery Ratio
  const masteryRatio = useMemo(() => {
    if (!data || data.concepts.length === 0) return { mastered: 0, total: 0, pct: 0 };
    const mastered = data.concepts.filter(
      (c) => c.status === 'retained_mastery' || c.status === 'provisional_mastery'
    ).length;
    const total = data.concepts.length;
    return {
      mastered,
      total,
      pct: Math.round((mastered / total) * 100),
    };
  }, [data]);

  // Plain-Text Parent Report string (updates live with custom teacher note)
  const reportTxt = useMemo(() => {
    if (!data) return '';
    const reportInput: ParentReportInput = {
      studentName: data.student.full_name,
      studentEmail: data.student.email,
      teacherName: data.teacherName,
      streakDays: data.streakDays,
      lastStudyDate: data.lastStudyDate,
      chapters: data.chapters,
      concepts: data.concepts,
      reviewSummary: data.reviewSummary,
      studySessions: data.studySessions,
      customTeacherNote: customTeacherNote,
    };
    return generateParentProgressReportTxt(reportInput);
  }, [data, customTeacherNote]);

  const handleShareToParent = async () => {
    if (!data) return;
    setIsSharing(true);
    try {
      const fileName = `${data.student.full_name.replace(/\s+/g, '_')}_Solvmate_Progress_Report.txt`;
      await Share.share({
        title: fileName,
        message: reportTxt,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown share error';
      Alert.alert('Share Error', message);
    } finally {
      setIsSharing(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Loading student mastery analytics...
          </ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ThemedText variant="sectionHeader">Student not found</ThemedText>
          <Button title="Back to Roster" variant="secondary" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Back to Student Roster"
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back" size={20} color={Colors.light.primary} />
            <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
              Roster
            </ThemedText>
          </TouchableOpacity>
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={14} color={Colors.light.secondary} />
            <ThemedText variant="caption" color={Colors.light.secondary}>
              Verified Evidence
            </ThemedText>
          </View>
        </View>

        {/* Top Summary Header */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryTopRow}>
            <View style={styles.avatarCircle}>
              <ThemedText variant="screenTitle" color={Colors.light.primary}>
                {data.student.full_name.charAt(0)}
              </ThemedText>
            </View>
            <View style={styles.studentDetails}>
              <ThemedText variant="sectionHeader" style={styles.studentName}>
                {data.student.full_name}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                {data.student.email} • {data.student.target_exam}
              </ThemedText>
            </View>
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metricItem}>
              <View style={styles.metricLabelRow}>
                <Ionicons name="flame" size={14} color={Colors.light.warning} />
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  Streak
                </ThemedText>
              </View>
              <ThemedText variant="bodySemiBold" color={Colors.light.warning}>
                {data.streakDays} Days
              </ThemedText>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <View style={styles.metricLabelRow}>
                <Ionicons name="checkmark-done" size={14} color={Colors.light.success} />
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  Demonstrated
                </ThemedText>
              </View>
              <ThemedText variant="bodySemiBold" color={Colors.light.success}>
                {masteryRatio.mastered}/{masteryRatio.total} ({masteryRatio.pct}%)
              </ThemedText>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <View style={styles.metricLabelRow}>
                <Ionicons name="alert-circle" size={14} color={Colors.light.error} />
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  Reinforce
                </ThemedText>
              </View>
              <ThemedText variant="bodySemiBold" color={Colors.light.error}>
                {counts.needs_reinforcement} Topics
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Weekly Study Habits Card (V1.5) */}
        {data.studySessions && (
          <Card style={styles.sectionCard}>
            <View style={styles.cardHeader}>
              <View style={styles.iconHeadingRow}>
                <Ionicons name="bar-chart-outline" size={20} color={Colors.light.secondary} />
                <ThemedText variant="sectionHeader">Weekly Study Habits</ThemedText>
              </View>
              <View style={styles.habitBadge}>
                <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                  {data.studySessions.daysGoalMet}/7 Days Met
                </ThemedText>
              </View>
            </View>

            <View style={styles.habitStatsGrid}>
              <View style={styles.habitStatBox}>
                <ThemedText variant="caption" color={Colors.light.textSubdued}>
                  Active Time
                </ThemedText>
                <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
                  {Math.floor(data.studySessions.totalActiveMinutesThisWeek / 60)}h{' '}
                  {data.studySessions.totalActiveMinutesThisWeek % 60}m
                </ThemedText>
              </View>

              <View style={styles.habitStatBox}>
                <ThemedText variant="caption" color={Colors.light.textSubdued}>
                  Idle Time
                </ThemedText>
                <ThemedText variant="bodySemiBold" color={Colors.light.textSecondary}>
                  {Math.floor(data.studySessions.totalIdleMinutesThisWeek / 60)}h{' '}
                  {data.studySessions.totalIdleMinutesThisWeek % 60}m
                </ThemedText>
              </View>

              <View style={styles.habitStatBox}>
                <ThemedText variant="caption" color={Colors.light.textSubdued}>
                  Engagement
                </ThemedText>
                <ThemedText variant="bodySemiBold" color={Colors.light.success}>
                  {Math.round(
                    (data.studySessions.totalActiveMinutesThisWeek /
                      Math.max(
                        1,
                        data.studySessions.totalActiveMinutesThisWeek +
                          data.studySessions.totalIdleMinutesThisWeek
                      )) *
                      100
                  )}%
                </ThemedText>
              </View>

              <View style={styles.habitStatBox}>
                <ThemedText variant="caption" color={Colors.light.textSubdued}>
                  Effectiveness
                </ThemedText>
                <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
                  Grade {data.studySessions.averageGrade} ({data.studySessions.averageEffectivenessScore}/100)
                </ThemedText>
              </View>
            </View>

            {data.studySessions.bestSessionDate && (
              <View style={styles.bestSessionRow}>
                <Ionicons name="trophy-outline" size={14} color={Colors.light.warning} />
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  Best Session: {data.studySessions.bestSessionDate} · Score {data.studySessions.bestSessionScore}/100
                </ThemedText>
              </View>
            )}
          </Card>
        )}

        {/* 5-Stage Chapter Progression Card */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.iconHeadingRow}>
              <Ionicons name="git-commit-outline" size={20} color={Colors.light.primary} />
              <ThemedText variant="sectionHeader">5-Stage Syllabus Progression</ThemedText>
            </View>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              Stepping-stone verification per chapter
            </ThemedText>
          </View>

          <View style={styles.chaptersList}>
            {data.chapters.map((chapter, idx) => (
              <View key={`${chapter.chapterTitle}-${idx}`} style={styles.chapterItem}>
                <View style={styles.chapterTitleRow}>
                  <ThemedText variant="bodySemiBold">
                    {chapter.chapterTitle}
                  </ThemedText>
                  <View
                    style={[
                      styles.chapterProgressPill,
                      chapter.isFullyCompleted && styles.chapterProgressPillDone,
                    ]}
                  >
                    <ThemedText
                      variant="caption"
                      color={
                        chapter.isFullyCompleted
                          ? Colors.light.success
                          : Colors.light.primary
                      }
                    >
                      {chapter.stagesCompleted}/5 Stages
                    </ThemedText>
                  </View>
                </View>

                {/* Visual Stage Pills */}
                <View style={styles.stagesRow}>
                  {STAGE_KEYS.map((s, sIdx) => {
                    const isDone = chapter.stagesCompleted >= sIdx + 1;
                    return (
                      <View
                        key={s.key}
                        style={[
                          styles.stagePill,
                          isDone ? styles.stagePillDone : styles.stagePillPending,
                        ]}
                      >
                        <Ionicons
                          name={isDone ? 'checkmark-circle' : 'ellipse-outline'}
                          size={12}
                          color={isDone ? Colors.light.success : Colors.light.textSubdued}
                        />
                        <ThemedText
                          variant="caption"
                          color={isDone ? Colors.light.success : Colors.light.textSubdued}
                          style={styles.stagePillText}
                        >
                          {s.key}: {s.label}
                        </ThemedText>
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        </Card>

        {/* Demonstrated Concept Mastery Card */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.iconHeadingRow}>
              <Ionicons name="ribbon-outline" size={20} color={Colors.light.primary} />
              <ThemedText variant="sectionHeader">Demonstrated Concept Mastery</ThemedText>
            </View>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              Requires recall, explanation & application across time
            </ThemedText>
          </View>

          {/* Filter Segmented Control */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            <TouchableOpacity
              style={[
                styles.filterTab,
                activeFilter === 'all' && styles.filterTabActive,
              ]}
              onPress={() => setActiveFilter('all')}
            >
              <ThemedText
                variant="caption"
                color={activeFilter === 'all' ? Colors.light.textInverse : Colors.light.textSecondary}
              >
                All ({counts.all})
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterTab,
                activeFilter === 'needs_reinforcement' && styles.filterTabActiveError,
              ]}
              onPress={() => setActiveFilter('needs_reinforcement')}
            >
              <ThemedText
                variant="caption"
                color={activeFilter === 'needs_reinforcement' ? Colors.light.textInverse : Colors.light.masteryReinforce}
              >
                Needs Reinforcement ({counts.needs_reinforcement})
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterTab,
                activeFilter === 'provisional_mastery' && styles.filterTabActiveWarning,
              ]}
              onPress={() => setActiveFilter('provisional_mastery')}
            >
              <ThemedText
                variant="caption"
                color={activeFilter === 'provisional_mastery' ? Colors.light.textInverse : Colors.light.masteryProvisional}
              >
                Provisional ({counts.provisional_mastery})
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterTab,
                activeFilter === 'retained_mastery' && styles.filterTabActiveSuccess,
              ]}
              onPress={() => setActiveFilter('retained_mastery')}
            >
              <ThemedText
                variant="caption"
                color={activeFilter === 'retained_mastery' ? Colors.light.textInverse : Colors.light.masteryRetained}
              >
                Retained ({counts.retained_mastery})
              </ThemedText>
            </TouchableOpacity>
          </ScrollView>

          {/* Concepts List */}
          <View style={styles.conceptsList}>
            {filteredConcepts.map((item: ParentReportConceptItem, idx: number) => (
              <View key={`${item.conceptTitle}-${idx}`} style={styles.conceptRow}>
                <View style={styles.conceptHeaderRow}>
                  <View style={styles.conceptTitleWrap}>
                    <ThemedText variant="bodySemiBold">{item.conceptTitle}</ThemedText>
                    <ThemedText variant="caption" color={Colors.light.textSecondary}>
                      {item.chapterTitle}
                    </ThemedText>
                  </View>
                  <ConceptMasteryPill status={item.status} />
                </View>

                {/* Evidence Metrics */}
                <View style={styles.conceptStatsRow}>
                  <View style={styles.statPill}>
                    <ThemedText variant="caption" color={Colors.light.textSecondary}>
                      Accuracy:
                    </ThemedText>
                    <ThemedText variant="caption" color={Colors.light.textPrimary} style={styles.statBold}>
                      {Math.round(item.accuracyScore)}%
                    </ThemedText>
                  </View>

                  <View style={styles.statPill}>
                    <ThemedText variant="caption" color={Colors.light.textSecondary}>
                      Attempts:
                    </ThemedText>
                    <ThemedText variant="caption" color={Colors.light.textPrimary} style={styles.statBold}>
                      {item.totalAttempts}
                    </ThemedText>
                  </View>

                  <View
                    style={[
                      styles.higherOrderBadge,
                      item.higherOrderPassed
                        ? styles.higherOrderBadgePassed
                        : styles.higherOrderBadgePending,
                    ]}
                  >
                    <Ionicons
                      name={item.higherOrderPassed ? 'checkmark-circle' : 'time-outline'}
                      size={12}
                      color={
                        item.higherOrderPassed
                          ? Colors.light.success
                          : Colors.light.textSubdued
                      }
                    />
                    <ThemedText
                      variant="caption"
                      color={
                        item.higherOrderPassed
                          ? Colors.light.success
                          : Colors.light.textSubdued
                      }
                    >
                      {item.higherOrderPassed ? 'Higher-Order Passed' : 'Higher-Order Pending'}
                    </ThemedText>
                  </View>
                </View>

                {/* Diagnosed Misconception Callout Box */}
                {item.latestMisconceptionNote && (
                  <View style={styles.misconceptionBox}>
                    <View style={styles.misconceptionHeader}>
                      <Ionicons name="alert-circle" size={14} color={Colors.light.error} />
                      <ThemedText variant="caption" color={Colors.light.error} style={styles.misconceptionTitle}>
                        Diagnosed Reasoning Gap:
                      </ThemedText>
                    </View>
                    <ThemedText variant="body" color={Colors.light.textPrimary} style={styles.misconceptionText}>
                      "{item.latestMisconceptionNote.trim()}"
                    </ThemedText>
                  </View>
                )}
              </View>
            ))}

            {filteredConcepts.length === 0 && (
              <View style={styles.emptyFilteredBox}>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  No concepts match the selected filter.
                </ThemedText>
              </View>
            )}
          </View>
        </Card>

        {/* 3-Strike Review Queue & FSRS Spaced Repetition Card */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.iconHeadingRow}>
              <Ionicons name="repeat-outline" size={20} color={Colors.light.primary} />
              <ThemedText variant="sectionHeader">Mistake Deck (3-Strike) & FSRS Spaced Memory</ThemedText>
            </View>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              Requires 3 consecutive unassisted correct solves to clear mistakes
            </ThemedText>
          </View>

          <View style={styles.reviewGrid}>
            <View style={styles.reviewGridBox}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Active 3-Strike Mistakes
              </ThemedText>
              <ThemedText variant="sectionHeader" color={Colors.light.error}>
                {data.reviewSummary.activeThreeStrikeCount}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued}>
                Pending 3x streak
              </ThemedText>
            </View>

            <View style={styles.reviewGridBox}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Cleared Mistakes
              </ThemedText>
              <ThemedText variant="sectionHeader" color={Colors.light.success}>
                {data.reviewSummary.clearedThreeStrikeCount}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued}>
                3/3 correct cleared ✓
              </ThemedText>
            </View>

            <View style={styles.reviewGridBox}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Due FSRS Reviews
              </ThemedText>
              <ThemedText variant="sectionHeader" color={Colors.light.warning}>
                {data.reviewSummary.dueFsrsCount}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued}>
                Due today
              </ThemedText>
            </View>

            <View style={styles.reviewGridBox}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Total FSRS Enrolled
              </ThemedText>
              <ThemedText variant="sectionHeader" color={Colors.light.primary}>
                {data.reviewSummary.totalFsrsEnrolled}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued}>
                Stage 5 memory facts
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Parent Progress Report Studio Card */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.iconHeadingRow}>
              <Ionicons name="document-text-outline" size={20} color={Colors.light.primary} />
              <ThemedText variant="sectionHeader">Parent Progress Report Studio</ThemedText>
            </View>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              Generate a clean, WhatsApp-friendly .txt progress report for parents
            </ThemedText>
          </View>

          {/* Multiline Teacher Note Input */}
          <View style={styles.noteInputContainer}>
            <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
              Custom Teacher Note for Parent (Live Preview):
            </ThemedText>
            <TextInput
              style={styles.noteTextInput}
              multiline
              numberOfLines={4}
              placeholder="Add personalized feedback, exam focus advice, or home encouragement for the parent..."
              placeholderTextColor={Colors.light.textSubdued}
              value={customTeacherNote}
              onChangeText={setCustomTeacherNote}
            />
          </View>

          {/* Toggle Monospace Preview */}
          <TouchableOpacity
            style={styles.previewToggle}
            onPress={() => setIsPreviewExpanded((prev) => !prev)}
            accessibilityRole="button"
          >
            <Ionicons
              name={isPreviewExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={Colors.light.primary}
            />
            <ThemedText variant="caption" color={Colors.light.primary} style={styles.previewToggleText}>
              {isPreviewExpanded ? 'Hide Plain-Text Preview' : 'Show Full Plain-Text (.txt) Preview'}
            </ThemedText>
          </TouchableOpacity>

          {/* Monospace Preview Box */}
          {isPreviewExpanded && (
            <View style={styles.monospacePreviewContainer}>
              <ScrollView
                style={styles.monospaceScrollView}
                nestedScrollEnabled
                showsVerticalScrollIndicator
              >
                <ThemedText style={styles.monospaceText}>
                  {reportTxt}
                </ThemedText>
              </ScrollView>
            </View>
          )}

          {/* Primary Action Button: 1-Tap WhatsApp / Share */}
          <View style={styles.actionButtonContainer}>
            <Button
              title={
                isSharing
                  ? 'Preparing Report...'
                  : '📲 Share Report to Parent (WhatsApp / .txt)'
              }
              variant="primary"
              size="lg"
              disabled={isSharing}
              onPress={handleShareToParent}
            />
            <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.shareSubtext}>
              Uses native device Share sheet to send directly via WhatsApp, SMS, or save as a .txt file in 1 tap.
            </ThemedText>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
  },
  container: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.primaryLight,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
  },
  summaryCard: {
    gap: Spacing.md,
    padding: Spacing.md,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  studentDetails: {
    flex: 1,
    gap: Spacing.xs,
  },
  studentName: {
    color: Colors.light.textPrimary,
  },
  metricsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  metricItem: {
    alignItems: 'center',
    gap: 2,
  },
  metricLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.light.border,
  },
  sectionCard: {
    gap: Spacing.md,
    padding: Spacing.md,
  },
  cardHeader: {
    gap: Spacing.xs,
  },
  iconHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  habitBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  habitStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  habitStatBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm,
    borderRadius: Radii.md,
  },
  bestSessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  chaptersList: {
    gap: Spacing.md,
  },
  chapterItem: {
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  chapterTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chapterProgressPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  chapterProgressPillDone: {
    backgroundColor: Colors.light.successBg,
  },
  stagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  stagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.xs + 2,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  stagePillDone: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  stagePillPending: {
    backgroundColor: Colors.light.card,
    borderColor: Colors.light.border,
  },
  stagePillText: {
    fontSize: 11,
    lineHeight: 14,
  },
  filterScroll: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  filterTab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  filterTabActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  filterTabActiveError: {
    backgroundColor: Colors.light.error,
    borderColor: Colors.light.error,
  },
  filterTabActiveWarning: {
    backgroundColor: Colors.light.warning,
    borderColor: Colors.light.warning,
  },
  filterTabActiveSuccess: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondary,
  },
  conceptsList: {
    gap: Spacing.md,
  },
  conceptRow: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  conceptHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  conceptTitleWrap: {
    flex: 1,
    gap: 2,
  },
  conceptStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statBold: {
    fontWeight: '600',
  },
  higherOrderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  higherOrderBadgePassed: {
    backgroundColor: Colors.light.successBg,
  },
  higherOrderBadgePending: {
    backgroundColor: Colors.light.surfaceMuted,
  },
  misconceptionBox: {
    backgroundColor: Colors.light.errorBg,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    gap: Spacing.xs,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.error,
  },
  misconceptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  misconceptionTitle: {
    fontWeight: '600',
  },
  misconceptionText: {
    fontSize: 13,
    lineHeight: 18,
  },
  emptyFilteredBox: {
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  reviewGridBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
  },
  noteInputContainer: {
    gap: Spacing.xs,
  },
  noteTextInput: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    padding: Spacing.md,
    color: Colors.light.textPrimary,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
    minHeight: 90,
  },
  previewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  previewToggleText: {
    fontWeight: '600',
  },
  monospacePreviewContainer: {
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    padding: Spacing.md,
    maxHeight: 240,
  },
  monospaceScrollView: {
    flex: 1,
  },
  monospaceText: {
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 16,
    color: Colors.light.textPrimary,
  },
  actionButtonContainer: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  shareSubtext: {
    textAlign: 'center',
  },
});
