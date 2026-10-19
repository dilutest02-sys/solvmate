import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { ConceptMasteryPill } from '@/components/curriculum/ConceptMasteryPill';
import {
  ConceptMasteryRecord,
  createInitialConceptMastery,
} from '@/lib/mastery/concept-mastery-engine';
import { getStoredMasteryMap } from '@/lib/api/study';
import { SEEDED_CONCEPTS, fetchChapterFullStages } from '@/lib/api/curriculum';
import { PRESEEDED_CHAPTER_LAWS_OF_MOTION, SequencedConcept } from '@/lib/api/decks';
import { appStorage } from '@/lib/storage';
import { StoredDiagnosticEvaluation, DIAGNOSTIC_EVALUATIONS_STORAGE_KEY } from '@/lib/evaluation/ai-evaluator-client';

interface UnifiedConceptModel {
  id: string;
  title: string;
  sequence_order: number;
  summary: string;
  chapterTitle: string;
  video_url?: string | null;
  practiceQuestionsCount: number;
  targetLessonUnitId: string;
}

export default function ConceptRemediationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [concept, setConcept] = useState<UnifiedConceptModel | null>(null);
  const [mastery, setMastery] = useState<ConceptMasteryRecord | null>(null);
  const [recentMisconception, setRecentMisconception] = useState<{
    errorStep?: string | null;
    summary?: string | null;
    correction?: string | null;
    createdAt?: string;
  } | null>(null);
  const [activeReviewCardsCount, setActiveReviewCardsCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadConceptData() {
      if (!id) return;

      try {
        // 1. Resolve concept details from curriculum or deck pool
        const cleanId = String(id).toLowerCase();
        let matched: UnifiedConceptModel;

        // Check curriculum concepts
        const curricMatch = SEEDED_CONCEPTS.find(
          (c) =>
            c.id.toLowerCase() === cleanId ||
            c.title.toLowerCase().includes(cleanId) ||
            cleanId.includes(c.id.toLowerCase())
        );

        if (curricMatch) {
          matched = {
            id: curricMatch.id,
            title: curricMatch.title,
            sequence_order: curricMatch.sequence_order,
            summary: curricMatch.summary || 'Core syllabus concept reinforcement.',
            chapterTitle: 'Laws of Motion',
            video_url: curricMatch.video_url,
            practiceQuestionsCount: curricMatch.questions_count || 4,
            targetLessonUnitId: curricMatch.id,
          };
        } else {
          // Check deck pool concepts
          const deckMatch = PRESEEDED_CHAPTER_LAWS_OF_MOTION.concepts.find(
            (c: SequencedConcept) =>
              c.id.toLowerCase() === cleanId ||
              c.title.toLowerCase().includes(cleanId) ||
              cleanId.includes(c.id.toLowerCase())
          );

          if (deckMatch) {
            matched = {
              id: deckMatch.id,
              title: deckMatch.title,
              sequence_order: deckMatch.sequence_order,
              summary: deckMatch.summary || 'Core syllabus concept reinforcement.',
              chapterTitle: 'Laws of Motion & Friction',
              video_url: 'https://www.youtube.com/watch?v=qu_P4lbmV_I',
              practiceQuestionsCount: 4,
              targetLessonUnitId:
                deckMatch.sequence_order === 1
                  ? 'concept-laws-1'
                  : 'concept-laws-2',
            };
          } else {
            // General fallback
            matched = {
              id: String(id),
              title: String(id)
                .replace(/^concept-/, '')
                .split('-')
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(' '),
              sequence_order: 1,
              summary: 'Core syllabus concept reinforcement and step-by-step review.',
              chapterTitle: 'Physics Mechanics',
              video_url: null,
              practiceQuestionsCount: 3,
              targetLessonUnitId: 'concept-laws-1',
            };
          }
        }

        setConcept(matched);

        // 2. Load mastery status
        const masteryMap = await getStoredMasteryMap();
        const masteryRecord =
          masteryMap[matched.id] ||
          masteryMap[cleanId] ||
          createInitialConceptMastery(matched.id, 'demo-student');
        setMastery(masteryRecord);

        // 3. Find most recent diagnostic evaluation for this concept
        try {
          const rawEvals = await appStorage.getItem(DIAGNOSTIC_EVALUATIONS_STORAGE_KEY);
          if (rawEvals) {
            const evals: StoredDiagnosticEvaluation[] = JSON.parse(rawEvals);
            const related = evals.find((e) => {
              if (e.earliest_error_step || e.misconception_summary) {
                if (Array.isArray(e.concept_breakdown_json)) {
                  return e.concept_breakdown_json.some(
                    (b) =>
                      b.conceptId === matched?.id ||
                      b.conceptTag?.toLowerCase().includes(matched?.title.toLowerCase() || '')
                  );
                }
              }
              return false;
            });

            if (related) {
              setRecentMisconception({
                errorStep: related.earliest_error_step,
                summary: related.misconception_summary,
                createdAt: related.created_at,
              });
            }
          }
        } catch (diagErr) {
          console.warn('[ConceptRemediation] Error loading diagnostic evaluations:', diagErr);
        }

        // 4. Load active review queue count
        try {
          const rawQueue = await appStorage.getItem('@solvmate:review_queue');
          if (rawQueue) {
            const queueItems: Array<{ concept_id?: string; is_active?: boolean }> =
              JSON.parse(rawQueue);
            const activeCount = queueItems.filter(
              (q) =>
                (q.concept_id === matched?.id || q.concept_id === cleanId) &&
                q.is_active !== false
            ).length;
            setActiveReviewCardsCount(activeCount);
          }
        } catch (queueErr) {
          console.warn('[ConceptRemediation] Error loading review queue count:', queueErr);
        }
      } catch (err) {
        console.warn('[ConceptRemediation] Error loading concept remediation data:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void loadConceptData();
  }, [id]);

  if (isLoading || !concept) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
          <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: Spacing.sm }}>
            Loading Concept Remediation...
          </ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Navigation Bar */}
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={Colors.light.textPrimary} />
        </Pressable>

        <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
          <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
            1-CLICK CONCEPT REMEDIATION
          </ThemedText>
          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} numberOfLines={1}>
            {concept.chapterTitle}
          </ThemedText>
        </View>

        <View style={styles.conceptOrderPill}>
          <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
            Concept #{concept.sequence_order}
          </ThemedText>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* Concept Header & Status Card */}
        <Card style={styles.conceptHeaderCard}>
          <View style={styles.headerRow}>
            <View style={styles.conceptIconCircle}>
              <Ionicons name="sparkles" size={24} color={Colors.light.secondary} />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText variant="screenTitle" color={Colors.light.textPrimary}>
                {concept.title}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: 2 }}>
                Chapter: {concept.chapterTitle}
              </ThemedText>
            </View>
          </View>

          <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: Spacing.sm, lineHeight: 22 }}>
            {concept.summary}
          </ThemedText>

          {/* Mastery Status Pill */}
          <View style={styles.masteryPillRow}>
            <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '600', marginRight: Spacing.sm }}>
              Current Mastery:
            </ThemedText>
            <ConceptMasteryPill status={mastery?.status || 'not_assessed'} />
          </View>

          {/* Active Review Queue Notice */}
          {activeReviewCardsCount > 0 && (
            <View style={styles.reviewQueueBadge}>
              <Ionicons name="refresh-circle" size={16} color={Colors.light.warning} style={{ marginRight: 6 }} />
              <ThemedText variant="caption" color={Colors.light.warning} style={{ fontWeight: '700', flex: 1 }}>
                {activeReviewCardsCount} missed question(s) active in your 3-Strike Review Deck
              </ThemedText>
            </View>
          )}
        </Card>

        {/* Latest Diagnosed Misconception Callout */}
        {recentMisconception && (
          <Card style={styles.misconceptionCalloutCard}>
            <View style={styles.misconceptionHeaderRow}>
              <Ionicons name="warning-outline" size={20} color={Colors.light.error} style={{ marginRight: 6 }} />
              <ThemedText variant="bodySemiBold" color={Colors.light.error}>
                Latest Diagnosed Misconception
              </ThemedText>
            </View>

            {recentMisconception.errorStep && (
              <View style={styles.errorStepBox}>
                <ThemedText variant="caption" color={Colors.light.error} style={{ fontWeight: '700' }}>
                  MISSED STEP:
                </ThemedText>
                <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ marginTop: 2 }}>
                  {recentMisconception.errorStep}
                </ThemedText>
              </View>
            )}

            {recentMisconception.summary && (
              <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: Spacing.xs, lineHeight: 20 }}>
                {recentMisconception.summary}
              </ThemedText>
            )}
          </Card>
        )}

        {/* ============================================================= */}
        {/* THE 3 IMMEDIATE REMEDIATION ACTIONS (Journey B) */}
        {/* ============================================================= */}
        <ThemedText variant="sectionHeader" color={Colors.light.textPrimary} style={styles.sectionHeaderTitle}>
          Targeted Remediation Actions
        </ThemedText>
        <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginBottom: Spacing.md }}>
          Choose your preferred path to reinforce this concept and advance your mastery:
        </ThemedText>

        {/* Action 1: Open Full Lesson */}
        <Card style={styles.actionCard}>
          <View style={styles.actionCardHeader}>
            <View style={[styles.actionIconBadge, { backgroundColor: Colors.light.primaryLight }]}>
              <Ionicons name="videocam" size={24} color={Colors.light.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                1. Open Full Lesson (Video & 4-Phase Wizard)
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                Watch the short 7-10m conceptual overview video and run through the complete 4-phase learning wizard.
              </ThemedText>
            </View>
          </View>

          <Button
            title="🎥 Launch Lesson Wizard →"
            variant="primary"
            size="md"
            style={{ width: '100%', marginTop: Spacing.md }}
            onPress={() => {
              router.push(
                `/(student)/curriculum/lesson-unit?conceptId=${concept.targetLessonUnitId}&initialPhase=1` as any
              );
            }}
          />
        </Card>

        {/* Action 2: Open Interactive Visual Notes & Slides */}
        <Card style={styles.actionCard}>
          <View style={styles.actionCardHeader}>
            <View style={[styles.actionIconBadge, { backgroundColor: Colors.light.secondaryLight }]}>
              <Ionicons name="flash" size={24} color={Colors.light.secondary} />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                2. Open Interactive Visual Notes & Slides
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                Skip straight to Brilliant.org-style micro-slides with Blackboard step reveals and tap-to-uncover formula cards.
              </ThemedText>
            </View>
          </View>

          <Button
            title="⚡ Open Interactive Slides (Phase 2) →"
            variant="secondary"
            size="md"
            style={{ width: '100%', marginTop: Spacing.md }}
            onPress={() => {
              router.push(
                `/(student)/curriculum/lesson-unit?conceptId=${concept.targetLessonUnitId}&initialPhase=2` as any
              );
            }}
          />
        </Card>

        {/* Action 3: Start Focused Concept Practice */}
        <Card style={styles.actionCard}>
          <View style={styles.actionCardHeader}>
            <View style={[styles.actionIconBadge, { backgroundColor: Colors.light.infoBg }]}>
              <Ionicons name="checkbox" size={24} color={Colors.light.info} />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                3. Start Focused Concept Practice
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                Test yourself directly with single-concept questions across Thinking Levels 1–5 to verify recall independence.
              </ThemedText>
            </View>
          </View>

          <Button
            title="🎯 Start Focused Practice Quiz (Phase 4) →"
            variant="primary"
            size="md"
            style={{ width: '100%', marginTop: Spacing.md }}
            onPress={() => {
              router.push(
                `/(student)/curriculum/lesson-unit?conceptId=${concept.targetLessonUnitId}&initialPhase=4` as any
              );
            }}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  backButton: {
    padding: Spacing.xs,
  },
  conceptOrderPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  container: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  conceptHeaderCard: {
    backgroundColor: Colors.light.card,
    borderColor: Colors.light.border,
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  conceptIconCircle: {
    width: 48,
    height: 48,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  masteryPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  reviewQueueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    marginTop: Spacing.sm,
  },
  misconceptionCalloutCard: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    marginBottom: Spacing.lg,
    padding: Spacing.md,
  },
  misconceptionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorStepBox: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    marginTop: Spacing.xs,
  },
  sectionHeaderTitle: {
    marginBottom: 2,
  },
  actionCard: {
    backgroundColor: Colors.light.card,
    borderColor: Colors.light.border,
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  actionCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  actionIconBadge: {
    width: 44,
    height: 44,
    borderRadius: Radii.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
