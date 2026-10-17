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
  fetchDueFsrsCardCount,
  fetchStudentAssignedDecks,
  StudentDeckCardItem,
} from '@/lib/api/study';

export default function StudentStudyDashboard() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const studentId = user?.id || 'demo-student-uuid';

  const [assignedDecks, setAssignedDecks] = useState<StudentDeckCardItem[]>([]);
  const [dueCardCount, setDueCardCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = useCallback(async () => {
    try {
      const [decks, dueCount] = await Promise.all([
        fetchStudentAssignedDecks(studentId),
        fetchDueFsrsCardCount(studentId),
      ]);
      setAssignedDecks(decks);
      setDueCardCount(dueCount);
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
        return 'Assigned Deck';
    }
  };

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

        {/* Streak & Daily Status */}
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

        {/* Featured Starter Deck */}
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

        {/* Teacher Assigned Decks with Concept Mastery Pills */}
        <View style={styles.sectionHeaderRow}>
          <ThemedText variant="sectionHeader">Teacher Assigned Decks</ThemedText>
        </View>

        {loading ? (
          <ActivityIndicator size="small" color={Colors.light.primary} style={styles.loader} />
        ) : assignedDecks.length > 0 ? (
          assignedDecks.map((item) => (
            <Card key={item.id} style={styles.assignedCard}>
              <View style={styles.assignedHeaderRow}>
                <View style={styles.deckTypeTag}>
                  <ThemedText variant="caption" color={Colors.light.secondary}>
                    {getDeckTypeLabel(item.deck_type)}
                  </ThemedText>
                </View>
                <ConceptMasteryPill status={item.mastery_status} />
              </View>

              <ThemedText variant="sectionHeader" style={styles.assignedTitle}>
                {item.title}
              </ThemedText>

              <View style={styles.assignedMetaRow}>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  {item.question_count} Practice Questions
                </ThemedText>
                {item.assigned_at && (
                  <ThemedText variant="caption" color={Colors.light.textSubdued}>
                    · Assigned {new Date(item.assigned_at).toLocaleDateString()}
                  </ThemedText>
                )}
              </View>

              {item.description && (
                <ThemedText
                  variant="body"
                  color={Colors.light.textSecondary}
                  style={styles.assignedDesc}
                >
                  {item.description}
                </ThemedText>
              )}

              <Button
                title="Start Practice Session"
                variant="outline"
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
        ) : (
          <Card style={styles.emptyCard}>
            <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.emptyText}>
              No extra teacher-assigned decks yet. Complete the Featured Practice Deck above to verify your core knowledge!
            </ThemedText>
          </Card>
        )}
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
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  readyPill: {
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: `${Colors.light.success}33`,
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
  },
  assignedDesc: {
    lineHeight: 20,
    marginTop: 2,
  },
  openBtn: {
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  loader: {
    marginVertical: Spacing.md,
  },
  emptyCard: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.border,
  },
  emptyText: {
    fontStyle: 'italic',
  },
});
