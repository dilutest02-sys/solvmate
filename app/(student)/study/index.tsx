import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { STARTER_V01_DECK } from '@/constants/starter-v01-deck';
import { useAuth } from '@/lib/auth-context';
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

export default function StudentStudyDashboard() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const studentId = user?.id || 'demo-student-uuid';

  const [assignedDecks, setAssignedDecks] = useState<StudentDeckCardItem[]>([]);
  const [chapterConcepts, setChapterConcepts] = useState<ChapterConceptMasteryItem[]>([]);
  const [dueCardCount, setDueCardCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = useCallback(async () => {
    try {
      const [decks, dueCount, concepts] = await Promise.all([
        fetchStudentAssignedDecks(studentId),
        fetchDueFsrsCardCount(studentId),
        fetchChapterConceptsWithMastery(studentId),
      ]);
      setAssignedDecks(decks);
      setDueCardCount(dueCount);
      setChapterConcepts(concepts);
    } catch (err) {
      console.warn('[StudyDashboard] Error loading dashboard data:', err);
    }
  }, [studentId]);

  useEffect(() => {
    setLoading(true);
    loadDashboardData().finally(() => setLoading(false));
  }, [loadDashboardData]);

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
              v0.2 FSRS & Mastery
            </ThemedText>
          </View>
        </Card>

        {/* Quick Action: Due FSRS Review Cards Banner */}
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
                ? 'Spaced repetition intervals are due today. Strengthen your memory traces!'
                : 'No pending spaced repetition reviews today. Keep practicing below!'}
            </ThemedText>

            {dueCardCount > 0 && (
              <Button
                title="Start Due Review Session"
                variant="primary"
                size="sm"
                iconName="flash-outline"
                onPress={() =>
                  router.push(
                    `/(student)/study/session?deckId=deck-demo-1&title=${encodeURIComponent(
                      'Due FSRS Reviews'
                    )}`
                  )
                }
                style={styles.reviewBtn}
              />
            )}
          </View>
        </Card>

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

        {/* Section 1: Stage A · Single-Concept Lesson Practice Pools */}
        <View style={styles.sectionHeaderRow}>
          <ThemedText variant="sectionHeader">Stage A · Lesson Practice Pools</ThemedText>
          <View style={styles.stageAPill}>
            <ThemedText variant="caption" color={Colors.light.primary}>
              Single-Concept Pools
            </ThemedText>
          </View>
        </View>
        <ThemedText variant="caption" color={Colors.light.textSecondary}>
          Targeted drill on isolated concepts across Thinking Levels L1–L4 with instant deterministic evaluation:
        </ThemedText>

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

        {/* Section 2: Stage B · Cumulative Integration Quizzes */}
        <View style={styles.sectionHeaderRow}>
          <ThemedText variant="sectionHeader">Stage B · Cumulative Quizzes</ThemedText>
          <View style={styles.stageBPill}>
            <ThemedText variant="caption" color={Colors.light.secondary}>
              Concepts 1..N
            </ThemedText>
          </View>
        </View>
        <ThemedText variant="caption" color={Colors.light.textSecondary}>
          Multi-concept integration quizzes unlocking higher-order Application and Transfer:
        </ThemedText>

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

        {/* Section 3: Teacher Assigned Practice Packs */}
        <View style={styles.sectionHeaderRow}>
          <ThemedText variant="sectionHeader">Assigned Practice Packs</ThemedText>
          <View style={styles.readyPill}>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              Teacher Curated
            </ThemedText>
          </View>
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

        {/* Section 4: Featured Core Deck */}
        <View style={styles.sectionHeaderRow}>
          <ThemedText variant="sectionHeader">Featured Practice Deck</ThemedText>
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
    gap: Spacing.md,
  },
  header: {
    marginBottom: Spacing.xs,
  },
  title: {
    color: Colors.light.primary,
  },
  streakBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    borderColor: `${Colors.light.primary}33`,
  },
  streakInfo: {
    gap: 2,
  },
  streakLabel: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  streakBadge: {
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  fsrsBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    gap: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1.5,
  },
  fsrsBannerDue: {
    backgroundColor: Colors.light.warningBg,
    borderColor: `${Colors.light.warning}55`,
  },
  fsrsBannerClean: {
    backgroundColor: Colors.light.card,
    borderColor: Colors.light.border,
  },
  fsrsIconCol: {
    marginTop: 2,
  },
  fsrsIconCircle: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fsrsContentCol: {
    flex: 1,
    gap: 4,
  },
  fsrsTitle: {
    color: Colors.light.textPrimary,
  },
  reviewBtn: {
    marginTop: Spacing.xs,
    alignSelf: 'flex-start',
  },
  chapterMasteryCard: {
    gap: Spacing.sm,
    padding: Spacing.md,
    borderColor: `${Colors.light.primary}33`,
    borderWidth: 1.5,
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
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  stageAPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: `${Colors.light.primary}33`,
  },
  stageBPill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: `${Colors.light.secondary}33`,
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
});
