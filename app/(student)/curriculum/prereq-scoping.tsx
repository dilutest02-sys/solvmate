import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import {
  ChapterFullStages,
  CurriculumStagePrerequisite,
  fetchChapterFullStages,
  fetchStudentPrerequisiteChecks,
  markUnitCompleted,
  togglePrerequisiteCheck,
} from '@/lib/api/curriculum';

const DEFAULT_CHAPTER_ID = 'chap-laws-of-motion';
const DEMO_STUDENT_ID = 'student-demo-1';

export default function PrereqScopingRunner() {
  const router = useRouter();
  const params = useLocalSearchParams<{ step?: string }>();
  const [activeStep, setActiveStep] = useState<1 | 2>(params.step === '2' ? 2 : 1);
  const [stagesData, setStagesData] = useState<ChapterFullStages | null>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [selectedPrereq, setSelectedPrereq] = useState<CurriculumStagePrerequisite | null>(null);
  const [isMicroModalVisible, setIsMicroModalVisible] = useState<boolean>(false);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function load() {
      try {
        const [full, checks] = await Promise.all([
          fetchChapterFullStages(DEFAULT_CHAPTER_ID),
          fetchStudentPrerequisiteChecks(DEMO_STUDENT_ID, DEFAULT_CHAPTER_ID),
        ]);
        setStagesData(full);
        setCheckedIds(checks);
      } catch (err) {
        console.warn('[PrereqRunner] Error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleToggleCheck = async (prereqId: string) => {
    const isCurrentlyChecked = checkedIds.includes(prereqId);
    const updated = await togglePrerequisiteCheck(
      DEMO_STUDENT_ID,
      DEFAULT_CHAPTER_ID,
      prereqId,
      !isCurrentlyChecked
    );
    setCheckedIds(updated);
  };

  const handleOpenMicroPage = (p: CurriculumStagePrerequisite) => {
    setSelectedPrereq(p);
    setShowAnswer(false);
    setIsMicroModalVisible(true);
  };

  const handleMicroPageSolve = async () => {
    if (selectedPrereq) {
      setShowAnswer(true);
      const updated = await togglePrerequisiteCheck(
        DEMO_STUDENT_ID,
        DEFAULT_CHAPTER_ID,
        selectedPrereq.id,
        true
      );
      setCheckedIds(updated);
    }
  };

  const handleFinishScoping = async () => {
    await markUnitCompleted(
      DEMO_STUDENT_ID,
      DEFAULT_CHAPTER_ID,
      'scoping-done',
      'stage_1_scoping_completed'
    );
    Alert.alert(
      'Stage 1 Complete! 🎉',
      'You have finished the Prerequisites and Chapter Scoping. Stage 2 Concepts are now unlocked!',
      [
        {
          text: 'Go to Concepts',
          onPress: () => router.replace('/(student)/curriculum' as any),
        },
      ]
    );
  };

  if (isLoading || !stagesData) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </SafeAreaView>
    );
  }

  const prereqs = stagesData.stage1.prerequisites;
  const knownCount = checkedIds.length;
  const totalCount = prereqs.length;
  const progressPct = totalCount > 0 ? (knownCount / totalCount) * 100 : 100;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Header Bar */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.light.textPrimary} />
        </Pressable>
        <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
          <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
            STAGE 1 • {activeStep === 1 ? 'NODE 1.1' : 'NODE 1.2'}
          </ThemedText>
          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
            {activeStep === 1 ? 'Interactive Prerequisites' : 'Full Chapter Scoping'}
          </ThemedText>
        </View>

        {/* Step Pill */}
        <View style={styles.stepPill}>
          <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
            {activeStep}/2
          </ThemedText>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ============================================================= */}
        {/* STEP 1: INTERACTIVE PREREQUISITES */}
        {/* ============================================================= */}
        {activeStep === 1 && (
          <View>
            <Card style={styles.introCard}>
              <View style={styles.cardHeaderRow}>
                <Ionicons name="checkbox-outline" size={22} color={Colors.light.primary} style={{ marginRight: 8 }} />
                <ThemedText variant="sectionHeader" style={{ flex: 1 }}>
                  Before-Class Prerequisite Check
                </ThemedText>
              </View>
              <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4 }}>
                Review key high-school algebra & trigonometry concepts needed for Laws of Motion. Tick off what you know, or tap any card to open a 2-minute micro-page!
              </ThemedText>

              {/* Progress bar */}
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
              </View>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: 4 }}>
                {knownCount} of {totalCount} prerequisites checked ({Math.round(progressPct)}%)
              </ThemedText>
            </Card>

            {/* List of prerequisites */}
            <View style={styles.prereqList}>
              {prereqs.map((item, idx) => {
                const isChecked = checkedIds.includes(item.id);
                return (
                  <Card
                    key={item.id}
                    style={[
                      styles.prereqCard,
                      isChecked && styles.prereqCardChecked,
                    ]}
                  >
                    <View style={styles.prereqHeaderRow}>
                      <Pressable
                        onPress={() => handleToggleCheck(item.id)}
                        style={styles.checkTouchArea}
                      >
                        <Ionicons
                          name={isChecked ? 'checkbox' : 'square-outline'}
                          size={26}
                          color={isChecked ? Colors.light.success : Colors.light.textSubdued}
                        />
                      </Pressable>

                      <View style={{ flex: 1, marginLeft: Spacing.sm }}>
                        <ThemedText
                          variant="bodySemiBold"
                          color={isChecked ? Colors.light.textPrimary : Colors.light.textPrimary}
                          style={isChecked && { textDecorationLine: 'none' }}
                        >
                          {idx + 1}. {item.title}
                        </ThemedText>
                        {item.worked_example && (
                          <ThemedText variant="caption" color={Colors.light.textSubdued} numberOfLines={1}>
                            e.g. {item.worked_example}
                          </ThemedText>
                        )}
                      </View>
                    </View>

                    {/* Don't know this button */}
                    <View style={styles.prereqActionRow}>
                      <Pressable
                        style={styles.learnMoreBtn}
                        onPress={() => handleOpenMicroPage(item)}
                      >
                        <Ionicons name="book-outline" size={16} color={Colors.light.primary} style={{ marginRight: 4 }} />
                        <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '600' }}>
                          Don't know this? Tap to learn →
                        </ThemedText>
                      </Pressable>

                      {isChecked && (
                        <View style={styles.knownBadge}>
                          <Ionicons name="checkmark" size={14} color={Colors.light.success} style={{ marginRight: 2 }} />
                          <ThemedText variant="caption" color={Colors.light.success} style={{ fontWeight: '600' }}>
                            Known
                          </ThemedText>
                        </View>
                      )}
                    </View>
                  </Card>
                );
              })}
            </View>

            {/* Bottom Action Button */}
            <Button
              title="Continue to Chapter Scoping →"
              variant="primary"
              size="lg"
              onPress={() => setActiveStep(2)}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        )}

        {/* ============================================================= */}
        {/* STEP 2: FULL CHAPTER SCOPING */}
        {/* ============================================================= */}
        {activeStep === 2 && (
          <View>
            <Card style={styles.introCard}>
              <View style={styles.cardHeaderRow}>
                <Ionicons name="map-outline" size={22} color={Colors.light.primary} style={{ marginRight: 8 }} />
                <ThemedText variant="sectionHeader" style={{ flex: 1 }}>
                  Full Chapter Big-Picture Scoping
                </ThemedText>
              </View>
              <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4 }}>
                Get the bird's-eye view of how all 3 Newton's Laws, friction vectors, and free-body recipes fit together before diving into individual lessons.
              </ThemedText>
            </Card>

            {/* Video Player Card */}
            {stagesData.stage1.scopingVideoUrl && (
              <Card style={styles.videoCard}>
                <View style={styles.videoHeaderRow}>
                  <Ionicons name="logo-youtube" size={24} color={Colors.light.error} style={{ marginRight: 8 }} />
                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                    7–10m Visual Overview: Laws of Motion
                  </ThemedText>
                </View>
                <View style={styles.videoPlaceholder}>
                  <Ionicons name="play-circle" size={54} color={Colors.light.primary} />
                  <ThemedText variant="bodySemiBold" color={Colors.light.primary} style={{ marginTop: 8 }}>
                    Watch Big-Picture Overview
                  </ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: 2 }}>
                    {stagesData.stage1.scopingVideoUrl}
                  </ThemedText>
                </View>
              </Card>
            )}

            {/* Scoping Notes */}
            {stagesData.stage1.scopingNotesMarkdown && (
              <Card style={styles.notesCard}>
                <ThemedText variant="sectionHeader" style={{ marginBottom: Spacing.xs }}>
                  Chapter Blueprint
                </ThemedText>
                <ThemedText variant="body" color={Colors.light.textPrimary} style={{ lineHeight: 22 }}>
                  {stagesData.stage1.scopingNotesMarkdown}
                </ThemedText>
              </Card>
            )}

            {/* Big-Picture Roadmap Cards */}
            <ThemedText variant="sectionHeader" style={{ marginTop: Spacing.md, marginBottom: Spacing.sm }}>
              Sequential Chapter Roadmap
            </ThemedText>
            <View style={styles.mapItemsGrid}>
              {stagesData.stage1.scopingMapItems.map((item, idx) => (
                <Card key={item.id} style={styles.mapCard}>
                  <View style={styles.mapCardNumberBadge}>
                    <ThemedText variant="caption" color="#FFFFFF" style={{ fontWeight: '700' }}>
                      {idx + 1}
                    </ThemedText>
                  </View>
                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ marginTop: 6 }}>
                    {item.title}
                  </ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                    {item.description}
                  </ThemedText>
                </Card>
              ))}
            </View>

            {/* Actions */}
            <View style={{ marginTop: Spacing.xl, gap: Spacing.sm }}>
              <Button
                title="Complete Stage 1 & Unlock Concepts 🎉"
                variant="primary"
                size="lg"
                onPress={handleFinishScoping}
              />
              <Button
                title="← Back to Prerequisites Check"
                variant="outline"
                onPress={() => setActiveStep(1)}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* ============================================================= */}
      {/* PREREQUISITE MICRO-PAGE MODAL */}
      {/* ============================================================= */}
      <Modal visible={isMicroModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                  2-MINUTE MICRO-PAGE
                </ThemedText>
                <ThemedText variant="sectionHeader" style={{ marginTop: 2 }}>
                  {selectedPrereq?.title}
                </ThemedText>
              </View>
              <Pressable onPress={() => setIsMicroModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={Colors.light.textSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {/* Micro Explanation */}
              <View style={styles.microSection}>
                <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                  CORE PRINCIPLE:
                </ThemedText>
                <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 4, lineHeight: 22 }}>
                  {selectedPrereq?.explanation_markdown}
                </ThemedText>
              </View>

              {/* Worked Example */}
              {selectedPrereq?.worked_example && (
                <View style={styles.exampleBox}>
                  <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                    WORKED EXAMPLE:
                  </ThemedText>
                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ marginTop: 2 }}>
                    {selectedPrereq.worked_example}
                  </ThemedText>
                </View>
              )}

              {/* Quick-Check Verification */}
              {selectedPrereq?.quick_check_question && (
                <View style={styles.quickCheckBox}>
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                    QUICK CHECK (TEST YOURSELF):
                  </ThemedText>
                  <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 4 }}>
                    {selectedPrereq.quick_check_question}
                  </ThemedText>

                  {showAnswer && selectedPrereq.quick_check_answer && (
                    <View style={styles.answerRevealedBox}>
                      <Ionicons name="checkmark-circle" size={18} color={Colors.light.success} style={{ marginRight: 6 }} />
                      <ThemedText variant="bodySemiBold" color={Colors.light.success}>
                        {selectedPrereq.quick_check_answer}
                      </ThemedText>
                    </View>
                  )}
                </View>
              )}
            </ScrollView>

            {/* Modal Bottom Actions */}
            <View style={styles.modalActions}>
              {!showAnswer ? (
                <Button
                  title="Check Answer & Mark Ready [✓]"
                  variant="primary"
                  onPress={handleMicroPageSolve}
                  style={{ width: '100%' }}
                />
              ) : (
                <Button
                  title="Done — Prerequisite Marked [✓]"
                  variant="secondary"
                  onPress={() => setIsMicroModalVisible(false)}
                  style={{ width: '100%' }}
                />
              )}
            </View>
          </View>
        </View>
      </Modal>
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
  stepPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radii.pill,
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
  progressBarTrack: {
    height: 8,
    backgroundColor: Colors.light.border,
    borderRadius: Radii.pill,
    marginTop: Spacing.md,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
    borderRadius: Radii.pill,
  },
  prereqList: {
    gap: Spacing.md,
  },
  prereqCard: {
    padding: Spacing.md,
    borderColor: Colors.light.border,
  },
  prereqCardChecked: {
    borderColor: Colors.light.success,
    backgroundColor: '#F0FDF4',
  },
  prereqHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkTouchArea: {
    paddingTop: 2,
  },
  prereqActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  learnMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  knownBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  videoCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  videoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  videoPlaceholder: {
    height: 180,
    backgroundColor: Colors.light.primaryLight,
    borderRadius: Radii.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
  },
  notesCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  mapItemsGrid: {
    gap: Spacing.sm,
  },
  mapCard: {
    padding: Spacing.md,
  },
  mapCardNumberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.light.card,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    padding: Spacing.lg,
    maxHeight: '85%',
    ...Shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    paddingBottom: Spacing.sm,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  microSection: {
    marginBottom: Spacing.md,
  },
  exampleBox: {
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginBottom: Spacing.md,
  },
  quickCheckBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginBottom: Spacing.md,
  },
  answerRevealedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    marginTop: Spacing.sm,
  },
  modalActions: {
    marginTop: Spacing.md,
  },
});
