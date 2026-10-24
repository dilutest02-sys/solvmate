import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { STARTER_V01_DECK } from '@/constants/starter-v01-deck';
import { useAuth } from '@/lib/auth-context';
import { fetchStudentGoal, getDefaultStudyGoal, getStudyProgressToday, TodayStudyProgress } from '@/lib/api/study-goals';
import { useStudySessionContext } from '@/contexts/StudySessionContext';
import { LiveSessionBar } from '@/components/tracking/LiveSessionBar';
import { SessionSummaryModal } from '@/components/tracking/SessionSummaryModal';
import { StudentStudyGoal } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { ConceptMasteryPill } from '@/components/curriculum/ConceptMasteryPill';
import {
  ChapterConceptMasteryItem,
  fetchChapterConceptsWithMastery,
  fetchDueFsrsCardCount,
  fetchStudentAssignedDecks,
  StudentDeckCardItem,
} from '@/lib/api/study';
import {
  fetchReviewQueueCounts,
  ReviewQueueCounts,
} from '@/lib/api/review-queue';

export default function StudentStudyDashboard() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const studentId = user?.id || 'demo-student-uuid';
  const { isSessionActive, startSession, lastScore, lastSummary, isSummaryModalVisible, dismissSummaryModal } = useStudySessionContext();

  const [assignedDecks, setAssignedDecks] = useState<StudentDeckCardItem[]>([]);
  const [chapterConcepts, setChapterConcepts] = useState<ChapterConceptMasteryItem[]>([]);
  const [dueCardCount, setDueCardCount] = useState<number>(0);
  const [studentGoal, setStudentGoal] = useState<StudentStudyGoal | null>(null);
  const [todayGoalProgress, setTodayGoalProgress] = useState<TodayStudyProgress | null>(null);
  const [reviewQueueCounts, setReviewQueueCounts] = useState<ReviewQueueCounts>({
    totalActive: 0,
    zeroStrikes: 0,
    oneStrike: 0,
    twoStrikes: 0,
  });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = useCallback(async () => {
    try {
      const [decks, dueCount, concepts, rqCounts, goal, progress] = await Promise.all([
        fetchStudentAssignedDecks(studentId),
        fetchDueFsrsCardCount(studentId),
        fetchChapterConceptsWithMastery(studentId),
        fetchReviewQueueCounts(studentId),
        fetchStudentGoal(studentId),
        getStudyProgressToday(studentId),
      ]);
      setAssignedDecks(decks);
      setDueCardCount(dueCount);
      setChapterConcepts(concepts);
      setReviewQueueCounts(rqCounts);
      setStudentGoal(goal || getDefaultStudyGoal(studentId));
      setTodayGoalProgress(progress);
    } catch (err) {
      console.warn('[StudyDashboard] Error loading dashboard data:', err);
    }
  }, [studentId]);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [loadDashboardData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const getDeckTypeLabel = (type: string) => {
    switch (type) {
      case 'concept_practice':
        return 'Stage A · Concept Practice';
      case 'integration_quiz':
        return 'Stage B · Integration Quiz';
      case 'chapter_exam':
        return 'Exam Diagnostic';
      default:
        return 'Practice Pack';
    }
  };

  // Split decks into intuitive categories
  const conceptPracticeDecks = assignedDecks.filter(
    (d) => d.deck_type === 'concept_practice'
  );
  const integrationQuizDecks = assignedDecks.filter(
    (d) => d.deck_type === 'integration_quiz'
  );
  const customPracticePacks = assignedDecks.filter(
    (d) => d.deck_type !== 'concept_practice' && d.deck_type !== 'integration_quiz'
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.light.primary}
          />
        }
      >
        {/* Welcome Header */}
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Study Dashboard
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Welcome back, {profile?.full_name || 'Student'}! Ready for active recall?
          </ThemedText>
        </View>

        {/* Daily Streak Banner */}
        <Card style={styles.streakBanner}>
          <View style={styles.streakInfo}>
            <ThemedText variant="caption" color={Colors.light.primary} style={styles.streakLabel}>
              DAILY STREAK
            </ThemedText>
            <ThemedText variant="sectionHeader" color={Colors.light.textPrimary}>
              {profile?.streak_count ?? 0} Day Streak 🔥
            </ThemedText>
          </View>
          <View style={styles.streakBadge}>
            <ThemedText variant="caption" color={Colors.light.secondary}>
              v0.5 3-Strike & FSRS Spaced Reviews
            </ThemedText>
          </View>
        </Card>

        {/* ========================================================================= */}
        {/* DAILY STUDY GOAL & HABITS */}
        {/* ========================================================================= */}
        <Card style={styles.goalCard}>
          <View style={styles.goalCardHeader}>
            <View style={styles.goalTitleRow}>
              <Ionicons name="flag" size={18} color={Colors.light.primary} style={{ marginRight: 6 }} />
              <ThemedText variant="sectionHeader" style={{ fontSize: 16 }}>
                Today's Study Goal
              </ThemedText>
            </View>
            <Pressable
              onPress={() => router.push('/(student)/study/set-goal' as any)}
              style={styles.editGoalBtn}
            >
              <Ionicons name="create-outline" size={15} color={Colors.light.primary} style={{ marginRight: 3 }} />
              <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                {studentGoal ? 'Edit Goal' : 'Set Goal'}
              </ThemedText>
            </Pressable>
          </View>

          {studentGoal && todayGoalProgress ? (
            <View style={{ marginTop: Spacing.sm }}>
              <View style={styles.goalProgressTrack}>
                <View
                  style={[
                    styles.goalProgressFill,
                    { width: `${todayGoalProgress.percentComplete}%` },
                  ]}
                />
              </View>

              <View style={styles.goalMetricsRow}>
                <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                  {todayGoalProgress.studiedMinutes}m / {todayGoalProgress.targetMinutes}m{' '}
                  <ThemedText variant="caption" color={Colors.light.textSecondary}>
                    ({todayGoalProgress.percentComplete}%)
                  </ThemedText>
                </ThemedText>

                {studentGoal.scheduled_start_time ? (
                  <View style={styles.slotTag}>
                    <Ionicons name="time-outline" size={12} color={Colors.light.secondary} style={{ marginRight: 3 }} />
                    <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '600', fontSize: 11 }}>
                      Slot: {studentGoal.scheduled_start_time.slice(0, 5)} - {studentGoal.scheduled_end_time?.slice(0, 5)}
                    </ThemedText>
                  </View>
                ) : (
                  <ThemedText variant="caption" color={Colors.light.textSubdued}>
                    Flexible Slot
                  </ThemedText>
                )}
              </View>

              {!isSessionActive ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Start study session"
                  onPress={() => startSession(studentId)}
                  style={styles.startSessionCtaBtn}
                >
                  <Ionicons name="play-circle" size={18} color={Colors.light.textInverse} />
                  <ThemedText variant="bodySemiBold" color={Colors.light.textInverse}>
                    ▶️ Start Study Session
                  </ThemedText>
                </Pressable>
              ) : (
                <View style={styles.sessionActiveBadge}>
                  <View style={styles.sessionActiveDot} />
                  <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                    Study Session in Progress ⏱️
                  </ThemedText>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.emptyGoalBox}>
              <ThemedText variant="body" color={Colors.light.textSecondary}>
                No daily study target set yet. Lock in 2 hours a day to build exam mastery!
              </ThemedText>
              <Pressable
                onPress={() => router.push('/(student)/study/set-goal' as any)}
                style={styles.setGoalCtaBtn}
              >
                <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                  Set Daily Target (e.g. 2 hrs) →
                </ThemedText>
              </Pressable>
            </View>
          )}
        </Card>

        {/* ========================================================================= */}
        {/* SECTION 1: 🔥 Mistake Review Deck (3-Strike Queue) */}
        {/* ========================================================================= */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleWithIcon}>
            <Ionicons name="flame" size={20} color={Colors.light.error} />
            <ThemedText variant="sectionHeader">Mistake Review Deck (3-Strike Rule)</ThemedText>
          </View>
          <View style={styles.priorityPill}>
            <ThemedText variant="caption" color={Colors.light.error} style={{ fontWeight: '700' }}>
              High Priority
            </ThemedText>
          </View>
        </View>
        <ThemedText variant="caption" color={Colors.light.textSecondary}>
          Answer correctly 3 separate times unassisted without hints to permanently clear a mistake:
        </ThemedText>

        <Card
          style={[
            styles.reviewDeckCard,
            reviewQueueCounts.totalActive > 0
              ? styles.reviewDeckCardActive
              : styles.reviewDeckCardClean,
          ]}
        >
          <View style={styles.reviewDeckHeaderRow}>
            <View style={styles.reviewDeckIconCol}>
              <View
                style={[
                  styles.reviewDeckIconCircle,
                  {
                    backgroundColor:
                      reviewQueueCounts.totalActive > 0
                        ? Colors.light.errorBg
                        : Colors.light.successBg,
                  },
                ]}
              >
                <Ionicons
                  name={reviewQueueCounts.totalActive > 0 ? 'refresh-circle' : 'checkmark-done'}
                  size={30}
                  color={
                    reviewQueueCounts.totalActive > 0
                      ? Colors.light.error
                      : Colors.light.success
                  }
                />
              </View>
            </View>

            <View style={styles.reviewDeckContentCol}>
              <ThemedText variant="sectionHeader" style={styles.reviewDeckTitle}>
                {reviewQueueCounts.totalActive > 0
                  ? `${reviewQueueCounts.totalActive} Active Mistakes to Clear`
                  : 'Zero Active Mistakes! All Clear 🎉'}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ lineHeight: 18 }}>
                {reviewQueueCounts.totalActive > 0
                  ? 'Missed questions enter this deck. Answer each 3 times consecutively without hints to permanently remove them.'
                  : 'You have answered all missed questions 3 consecutive times unassisted! Excellent retention.'}
              </ThemedText>

              {/* Mini Breakdown of Strikes */}
              {reviewQueueCounts.totalActive > 0 && (
                <View style={styles.strikeBreakdownRow}>
                  <View style={[styles.strikePill, { backgroundColor: Colors.light.errorBg, borderColor: Colors.light.error }]}>
                    <ThemedText variant="caption" color={Colors.light.error} style={{ fontWeight: '700' }}>
                      0/3 Strikes: {reviewQueueCounts.zeroStrikes}
                    </ThemedText>
                  </View>
                  <View style={[styles.strikePill, { backgroundColor: Colors.light.warningBg, borderColor: Colors.light.warning }]}>
                    <ThemedText variant="caption" color={Colors.light.warning} style={{ fontWeight: '700' }}>
                      1/3 Strikes: {reviewQueueCounts.oneStrike}
                    </ThemedText>
                  </View>
                  <View style={[styles.strikePill, { backgroundColor: Colors.light.secondaryLight, borderColor: Colors.light.secondary }]}>
                    <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                      2/3 Strikes: {reviewQueueCounts.twoStrikes}
                    </ThemedText>
                  </View>
                </View>
              )}

              {reviewQueueCounts.totalActive > 0 && (
                <Button
                  title="Start 3-Strike Review Session →"
                  variant="primary"
                  size="sm"
                  iconName="flash-outline"
                  onPress={() => router.push('/(student)/study/review-deck' as any)}
                  style={styles.reviewBtn}
                />
              )}
            </View>
          </View>
        </Card>

        {/* ========================================================================= */}
        {/* SECTION 2: 🧠 Daily Memory Recall (FSRS Spaced Repetition) */}
        {/* ========================================================================= */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleWithIcon}>
            <Ionicons name="sparkles" size={18} color={Colors.light.secondary} />
            <ThemedText variant="sectionHeader">Daily Memory Recall (FSRS)</ThemedText>
          </View>
          <View style={styles.fsrsSectionPill}>
            <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
              Spaced Repetition
            </ThemedText>
          </View>
        </View>
        <ThemedText variant="caption" color={Colors.light.textSecondary}>
          Spaced intervals due today to strengthen memory retention and prevent forgetting:
        </ThemedText>

        <Card
          style={[
            styles.fsrsBanner,
            dueCardCount > 0 ? styles.fsrsBannerDue : styles.fsrsBannerClean,
          ]}
        >
          <View style={styles.fsrsIconCol}>
            <View
              style={[
                styles.fsrsIconCircle,
                {
                  backgroundColor:
                    dueCardCount > 0
                      ? Colors.light.warningBg
                      : Colors.light.successBg,
                },
              ]}
            >
              <Ionicons
                name={dueCardCount > 0 ? 'time-outline' : 'checkmark-done'}
                size={24}
                color={
                  dueCardCount > 0
                    ? Colors.light.warning
                    : Colors.light.success
                }
              />
            </View>
          </View>

          <View style={styles.fsrsContentCol}>
            <ThemedText variant="sectionHeader" style={styles.fsrsTitle}>
              {dueCardCount > 0
                ? `${dueCardCount} FSRS Review Cards Due`
                : 'All Reviews Up to Date! 🎉'}
            </ThemedText>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              {dueCardCount > 0
                ? 'Spaced repetition intervals are due today (including Stage 5 Evidence drill cards). Strengthen your memory traces!'
                : 'No pending spaced repetition reviews today. Keep practicing your syllabus decks below!'}
            </ThemedText>

            {dueCardCount > 0 && (
              <Button
                title="Review Due Memory Cards →"
                variant="secondary"
                size="sm"
                iconName="time-outline"
                onPress={() =>
                  router.push(
                    `/(student)/study/session?deckId=deck-demo-1&title=${encodeURIComponent(
                      'Due Memory Recall'
                    )}`
                  )
                }
                style={styles.reviewBtn}
              />
            )}
          </View>
        </Card>

        {/* ========================================================================= */}
        {/* SECTION 3: 📚 Assigned Practice Packs & Chapter Exams */}
        {/* ========================================================================= */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleWithIcon}>
            <Ionicons name="library-outline" size={20} color={Colors.light.primary} />
            <ThemedText variant="sectionHeader">Assigned Practice Packs & Chapter Exams</ThemedText>
          </View>
        </View>
        <ThemedText variant="caption" color={Colors.light.textSecondary}>
          Teacher-curated homework, single-concept lesson practice, and multi-concept integration exams:
        </ThemedText>

        {/* Chapter Concept Mastery Status Card (Physics -> Laws of Motion) */}
        <Card style={styles.chapterMasteryCard}>
          <View style={styles.chapterHeaderRow}>
            <View style={styles.chapterIconCircle}>
              <Ionicons name="ribbon-outline" size={20} color={Colors.light.primary} />
            </View>
            <View style={styles.chapterHeaderCol}>
              <ThemedText variant="caption" color={Colors.light.primary} style={styles.chapterSubtitle}>
                PHYSICS · CHAPTER 1
              </ThemedText>
              <ThemedText variant="sectionHeader" color={Colors.light.textPrimary}>
                Laws of Motion & Friction
              </ThemedText>
            </View>
          </View>

          <ThemedText variant="caption" color={Colors.light.textSecondary}>
            Evidence-based Concept Mastery status evaluated across your lesson drills and cumulative quizzes:
          </ThemedText>

          <View style={styles.conceptsList}>
            {chapterConcepts.map((concept) => (
              <View key={concept.id} style={styles.conceptRow}>
                <View style={styles.conceptOrderCircle}>
                  <ThemedText variant="caption" color={Colors.light.primary} style={styles.orderText}>
                    {concept.sequence_order}
                  </ThemedText>
                </View>

                <View style={styles.conceptDetailsCol}>
                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                    {concept.title}
                  </ThemedText>
                  <ThemedText
                    variant="caption"
                    color={Colors.light.textSubdued}
                    numberOfLines={1}
                  >
                    {concept.summary}
                  </ThemedText>
                </View>

                <ConceptMasteryPill status={concept.status} />
              </View>
            ))}
          </View>
        </Card>

        {/* Stage B · Cumulative Quizzes & Exams (with "Help me understand my mistake" support) */}
        <View style={[styles.sectionHeaderRow, { marginTop: Spacing.md }]}>
          <ThemedText variant="bodySemiBold">Stage B · Cumulative Quizzes & Exams</ThemedText>
          <View style={styles.stageBPill}>
            <ThemedText variant="caption" color={Colors.light.secondary}>
              Multi-Concept Integration
            </ThemedText>
          </View>
        </View>

        {integrationQuizDecks.map((item) => (
          <Card key={item.id} style={styles.quizCard}>
            <View style={styles.assignedHeaderRow}>
              <View style={styles.stageBBadge}>
                <ThemedText variant="caption" color={Colors.light.secondary}>
                  Stage B Cumulative Quiz
                </ThemedText>
              </View>
              <ConceptMasteryPill status={item.mastery_status} />
            </View>

            <ThemedText variant="sectionHeader" style={styles.assignedTitle}>
              {item.title}
            </ThemedText>

            {item.description && (
              <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.assignedDesc}>
                {item.description}
              </ThemedText>
            )}

            <View style={styles.assignedMetaRow}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                {item.question_count} Questions · Multi-Concept Synthesis
              </ThemedText>
            </View>

            <Button
              title="Take Integration Quiz"
              variant="outline"
              size="sm"
              iconName="cube-outline"
              onPress={() =>
                router.push(
                  `/(student)/study/session?deckId=${item.id}&title=${encodeURIComponent(
                    item.title
                  )}`
                )
              }
              style={styles.openBtn}
            />
          </Card>
        ))}

        {/* Stage A · Single-Concept Lesson Practice Pools */}
        <View style={[styles.sectionHeaderRow, { marginTop: Spacing.md }]}>
          <ThemedText variant="bodySemiBold">Stage A · Lesson Practice Pools</ThemedText>
          <View style={styles.stageAPill}>
            <ThemedText variant="caption" color={Colors.light.primary}>
              Single-Concept Drill
            </ThemedText>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator size="small" color={Colors.light.primary} style={styles.loader} />
        ) : conceptPracticeDecks.length > 0 ? (
          conceptPracticeDecks.map((item) => (
            <Card key={item.id} style={styles.poolCard}>
              <View style={styles.assignedHeaderRow}>
                <View style={styles.stageABadge}>
                  <ThemedText variant="caption" color={Colors.light.primary}>
                    Stage A Practice
                  </ThemedText>
                </View>
                <ConceptMasteryPill status={item.mastery_status} />
              </View>

              <ThemedText variant="sectionHeader" style={styles.assignedTitle}>
                {item.title}
              </ThemedText>

              {item.description && (
                <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.assignedDesc}>
                  {item.description}
                </ThemedText>
              )}

              <View style={styles.assignedMetaRow}>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  {item.question_count} Practice Questions · Levels L1–L4
                </ThemedText>
              </View>

              <Button
                title="Practice Lesson"
                variant="primary"
                size="sm"
                iconName="play-outline"
                onPress={() =>
                  router.push(
                    `/(student)/study/session?deckId=${item.id}&title=${encodeURIComponent(
                      item.title
                    )}`
                  )
                }
                style={styles.openBtn}
              />
            </Card>
          ))
        ) : null}

        {/* Teacher Assigned Practice Packs */}
        {customPracticePacks.length > 0 && (
          <View style={{ marginTop: Spacing.sm }}>
            <View style={styles.sectionHeaderRow}>
              <ThemedText variant="bodySemiBold">Teacher Curated Homework</ThemedText>
            </View>
            {customPracticePacks.map((item) => (
              <Card key={item.id} style={styles.assignedCard}>
                <View style={styles.assignedHeaderRow}>
                  <View style={styles.deckTypeTag}>
                    <ThemedText variant="caption" color={Colors.light.primary}>
                      {getDeckTypeLabel(item.deck_type)}
                    </ThemedText>
                  </View>
                  <ConceptMasteryPill status={item.mastery_status} />
                </View>

                <ThemedText variant="sectionHeader" style={styles.assignedTitle}>
                  {item.title}
                </ThemedText>

                {item.description && (
                  <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.assignedDesc}>
                    {item.description}
                  </ThemedText>
                )}

                <View style={styles.assignedMetaRow}>
                  <ThemedText variant="caption" color={Colors.light.textSecondary}>
                    {item.question_count} Questions
                  </ThemedText>
                  {item.assigned_at && (
                    <ThemedText variant="caption" color={Colors.light.textSubdued}>
                      · Assigned {new Date(item.assigned_at).toLocaleDateString()}
                    </ThemedText>
                  )}
                </View>

                <Button
                  title="Start Practice Pack"
                  variant="outline"
                  size="sm"
                  iconName="book-outline"
                  onPress={() =>
                    router.push(
                      `/(student)/study/session?deckId=${item.id}&title=${encodeURIComponent(
                        item.title
                      )}`
                    )
                  }
                  style={styles.openBtn}
                />
              </Card>
            ))}
          </View>
        )}

        {/* Featured Starter Deck */}
        <View style={[styles.sectionHeaderRow, { marginTop: Spacing.md }]}>
          <ThemedText variant="bodySemiBold">Featured Practice Deck</ThemedText>
          <View style={styles.readyPill}>
            <ThemedText variant="caption" color={Colors.light.success}>
              Ready to Play
            </ThemedText>
          </View>
        </View>

        <Card style={styles.starterDeckCard}>
          <View style={styles.deckMetaRow}>
            <View style={styles.subjectTag}>
              <ThemedText variant="caption" color={Colors.light.primary}>
                {STARTER_V01_DECK.subject}
              </ThemedText>
            </View>
            <ThemedText variant="caption" color={Colors.light.textSubdued}>
              {STARTER_V01_DECK.totalQuestions} Questions · Levels L1–L3
            </ThemedText>
          </View>

          <ThemedText variant="sectionHeader" style={styles.deckTitle}>
            {STARTER_V01_DECK.title}
          </ThemedText>

          <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.deckDesc}>
            {STARTER_V01_DECK.description}
          </ThemedText>

          <Button
            title="Start Study Session"
            variant="primary"
            iconName="play-circle-outline"
            onPress={() =>
              router.push(
                `/(student)/study/session?deckId=deck-v01-starter&title=${encodeURIComponent(
                  STARTER_V01_DECK.title
                )}`
              )
            }
            style={styles.startBtn}
          />
        </Card>
      </ScrollView>

      {isSessionActive && <LiveSessionBar onSessionEnded={loadDashboardData} />}

      <SessionSummaryModal
        visible={isSummaryModalVisible}
        score={lastScore}
        summary={lastSummary}
        goalTargetMinutes={studentGoal?.daily_target_minutes || 120}
        onDismiss={() => {
          dismissSummaryModal();
          loadDashboardData();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  container: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
    gap: Spacing.md,
  },
  header: {
    gap: Spacing.xs,
  },
  title: {
    letterSpacing: -0.5,
  },
  streakBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderColor: Colors.light.border,
    padding: Spacing.md,
  },
  streakInfo: {
    gap: 2,
  },
  streakLabel: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  streakBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  sectionTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flex: 1,
  },
  priorityPill: {
    backgroundColor: Colors.light.errorBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.error,
  },
  fsrsSectionPill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
  },
  // Section 1 Review Deck Card
  reviewDeckCard: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
  },
  reviewDeckCardActive: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.error,
    backgroundColor: Colors.light.card,
  },
  reviewDeckCardClean: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.success,
    backgroundColor: Colors.light.card,
  },
  reviewDeckHeaderRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  reviewDeckIconCol: {
    paddingTop: 2,
  },
  reviewDeckIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewDeckContentCol: {
    flex: 1,
    gap: Spacing.xs,
  },
  reviewDeckTitle: {
    color: Colors.light.textPrimary,
  },
  strikeBreakdownRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginVertical: 4,
  },
  strikePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  // Section 2 FSRS Banner
  fsrsBanner: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.lg,
  },
  fsrsBannerDue: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.warning,
    backgroundColor: Colors.light.card,
  },
  fsrsBannerClean: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.success,
    backgroundColor: Colors.light.card,
  },
  fsrsIconCol: {
    paddingTop: 2,
  },
  fsrsIconCircle: {
    width: 42,
    height: 42,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fsrsContentCol: {
    flex: 1,
    gap: Spacing.xs,
  },
  fsrsTitle: {
    color: Colors.light.textPrimary,
  },
  reviewBtn: {
    marginTop: Spacing.xs,
    alignSelf: 'flex-start',
  },
  // Section 3 Chapter Mastery Card
  chapterMasteryCard: {
    gap: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: Colors.light.card,
  },
  chapterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  chapterIconCircle: {
    width: 38,
    height: 38,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterHeaderCol: {
    flex: 1,
    gap: 2,
  },
  chapterSubtitle: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  conceptsList: {
    gap: Spacing.sm,
    marginTop: 4,
  },
  conceptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.light.surfaceMuted,
  },
  conceptOrderCircle: {
    width: 26,
    height: 26,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderText: {
    fontWeight: '700',
  },
  conceptDetailsCol: {
    flex: 1,
    gap: 2,
  },
  stageAPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  stageBPill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  readyPill: {
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  poolCard: {
    gap: Spacing.xs,
    padding: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  quizCard: {
    gap: Spacing.xs,
    padding: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.secondary,
  },
  assignedCard: {
    gap: Spacing.xs,
    padding: Spacing.md,
  },
  assignedHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: 4,
  },
  stageABadge: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.sm,
  },
  stageBBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.sm,
  },
  deckTypeTag: {
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  assignedTitle: {
    color: Colors.light.textPrimary,
  },
  assignedMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  assignedDesc: {
    lineHeight: 20,
    marginTop: 2,
  },
  openBtn: {
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  starterDeckCard: {
    gap: Spacing.sm,
    borderColor: Colors.light.primary,
    borderWidth: 1.5,
  },
  deckMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subjectTag: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.sm,
  },
  deckTitle: {
    color: Colors.light.textPrimary,
  },
  deckDesc: {
    lineHeight: 22,
  },
  startBtn: {
    marginTop: Spacing.xs,
  },
  loader: {
    marginVertical: Spacing.md,
  },
  goalCard: {
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  goalCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editGoalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: Spacing.xs,
  },
  goalProgressTrack: {
    height: 8,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.border,
    overflow: 'hidden',
    marginTop: Spacing.xs,
  },
  goalProgressFill: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
    borderRadius: Radii.pill,
  },
  goalMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  slotTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radii.sm,
  },
  emptyGoalBox: {
    marginTop: Spacing.xs,
    gap: Spacing.xs,
  },
  setGoalCtaBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  startSessionCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.md,
    marginTop: Spacing.sm,
  },
  sessionActiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.secondaryLight,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
  },
  sessionActiveDot: {
    width: 8,
    height: 8,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondary,
  },
});
