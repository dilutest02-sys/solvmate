import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { QuestionStudioModal } from '@/components/learning/QuestionStudioModal';
import { useAuth } from '@/lib/auth-context';
import {
  ChapterPoolSummary,
  createPracticePack,
  DeckWithStats,
  fetchChapterPoolSummary,
  fetchTeacherDecks,
  fetchTeacherStudents,
  PRESEEDED_CHAPTER_LAWS_OF_MOTION,
  TeacherStudentItem,
  assignDeckToStudents,
} from '@/lib/api/decks';

export default function TeacherDecksScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [decks, setDecks] = useState<DeckWithStats[]>([]);
  const [students, setStudents] = useState<TeacherStudentItem[]>([]);
  const [poolSummary, setPoolSummary] = useState<ChapterPoolSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Question Studio Modal State
  const [isStudioVisible, setIsStudioVisible] = useState<boolean>(false);
  const [studioTargetDeckId, setStudioTargetDeckId] = useState<string | null>(null);
  const [studioTargetDeckTitle, setStudioTargetDeckTitle] = useState<string | null>(null);

  // Create Custom Pack Modal State
  const [isCreatePackModalVisible, setIsCreatePackModalVisible] = useState<boolean>(false);
  const [newPackTitle, setNewPackTitle] = useState<string>('');
  const [newPackDescription, setNewPackDescription] = useState<string>('');
  const [isCreatingPack, setIsCreatingPack] = useState<boolean>(false);

  // Assign Deck Modal State
  const [isAssignModalVisible, setIsAssignModalVisible] = useState<boolean>(false);
  const [activeDeckToAssign, setActiveDeckToAssign] = useState<DeckWithStats | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [studentSearchQuery, setStudentSearchQuery] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState<boolean>(false);

  const activeChapter = PRESEEDED_CHAPTER_LAWS_OF_MOTION;

  const loadData = useCallback(async () => {
    try {
      const [allDecks, studentList, pools] = await Promise.all([
        fetchTeacherDecks(user?.id),
        fetchTeacherStudents(user?.id),
        fetchChapterPoolSummary(activeChapter.id),
      ]);
      setDecks(allDecks);
      setStudents(studentList);
      setPoolSummary(pools);
    } catch (err) {
      console.warn('[TeacherDecksScreen] Error loading data:', err);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [user?.id, activeChapter.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Open Studio for Auto-Routing into Chapter Pools
  const handleOpenChapterStudio = () => {
    setStudioTargetDeckId(null);
    setStudioTargetDeckTitle(null);
    setIsStudioVisible(true);
  };

  // Open Studio for adding questions to a Custom Practice Pack
  const handleOpenPackStudio = (deck: DeckWithStats) => {
    setStudioTargetDeckId(deck.id);
    setStudioTargetDeckTitle(deck.title);
    setIsStudioVisible(true);
  };

  // Create a Custom Practice Pack
  const handleCreatePracticePack = async () => {
    if (!newPackTitle.trim()) {
      Alert.alert('Required Field', 'Please provide a title for the practice pack.');
      return;
    }

    setIsCreatingPack(true);
    try {
      const created = await createPracticePack({
        teacherId: user?.id,
        title: newPackTitle.trim(),
        description: newPackDescription.trim() || null,
        chapterId: activeChapter.id,
      });

      setDecks((prev) => [created, ...prev]);
      setIsCreatePackModalVisible(false);
      setNewPackTitle('');
      setNewPackDescription('');
      Alert.alert('Pack Created', `"${created.title}" is ready. You can now add questions or assign it.`);
    } catch (err) {
      Alert.alert('Error', 'Failed to create practice pack.');
    } finally {
      setIsCreatingPack(false);
    }
  };

  // Student Assignment
  const openAssignModal = (deck: DeckWithStats) => {
    setActiveDeckToAssign(deck);
    setSelectedStudentIds(deck.assigned_student_ids || []);
    setStudentSearchQuery('');
    setIsAssignModalVisible(true);
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
  };

  const toggleSelectAllStudents = () => {
    if (selectedStudentIds.length === students.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(students.map((s) => s.id));
    }
  };

  const handleSaveAssignments = async () => {
    if (!activeDeckToAssign) return;

    setIsAssigning(true);
    try {
      await assignDeckToStudents(activeDeckToAssign.id, selectedStudentIds, user?.id);
      setDecks((prev) =>
        prev.map((d) =>
          d.id === activeDeckToAssign.id
            ? { ...d, assigned_student_ids: selectedStudentIds }
            : d
        )
      );
      setIsAssignModalVisible(false);
      Alert.alert(
        'Assignments Saved',
        `Pack assigned to ${selectedStudentIds.length} student${
          selectedStudentIds.length === 1 ? '' : 's'
        }.`
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to update student assignments.');
    } finally {
      setIsAssigning(false);
    }
  };

  // Filter custom packs
  const customPacks = decks.filter((d) => d.deck_type === 'assigned_deck');

  const filteredStudents = students.filter((s) =>
    s.full_name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
    (s.email && s.email.toLowerCase().includes(studentSearchQuery.toLowerCase()))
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
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.headerTextGroup}>
            <ThemedText variant="screenTitle" style={styles.title}>
              Practice Packs & Question Bank
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              Create questions using the Auto-Routing Concept Checkbox Rule or curate custom homework packs for students.
            </ThemedText>
          </View>
        </View>

        {/* SECTION 1: CHAPTER QUESTION BANK & AUTO-ROUTED POOLS */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <ThemedText variant="sectionHeader">Chapter Question Bank & Auto-Routed Pools</ThemedText>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              {activeChapter.subject_title} · {activeChapter.title}
            </ThemedText>
          </View>

          <Button
            title="+ Add Question"
            variant="primary"
            size="sm"
            iconName="add-circle-outline"
            onPress={handleOpenChapterStudio}
          />
        </View>

        {/* Auto-Routing Explanation Card */}
        <Card style={styles.ruleCard}>
          <View style={styles.ruleHeader}>
            <Ionicons name="sparkles" size={18} color={Colors.light.secondary} />
            <ThemedText variant="caption" color={Colors.light.secondary} style={styles.boldText}>
              LOCKED AUTO-ROUTING RULE ACTIVE
            </ThemedText>
          </View>
          <ThemedText variant="body" color={Colors.light.textPrimary} style={styles.ruleDescription}>
            Check <ThemedText variant="bodySemiBold">1 Concept</ThemedText> on a question to auto-route into that Lesson's Stage A Practice. Check <ThemedText variant="bodySemiBold">2 or more Concepts</ThemedText> to auto-route into the Post-Lesson N Cumulative Integration Quiz!
          </ThemedText>
        </Card>

        {isLoading ? (
          <ActivityIndicator size="large" color={Colors.light.primary} style={styles.loader} />
        ) : (
          <View style={styles.poolsGrid}>
            {/* Stage A: Single Concept Lesson Practice Pools */}
            <View style={styles.poolSubGroup}>
              <View style={styles.subGroupHeader}>
                <ThemedText variant="bodySemiBold" color={Colors.light.textSecondary}>
                  STAGE A · LESSON PRACTICE POOLS (1 CONCEPT)
                </ThemedText>
              </View>

              {poolSummary?.lessonPractices.map((pool) => (
                <Card key={pool.conceptId} style={styles.poolCard}>
                  <View style={styles.poolCardRow}>
                    <View style={styles.poolIconBadge}>
                      <ThemedText variant="caption" color={Colors.light.secondary} style={styles.boldText}>
                        L{pool.sequenceOrder}
                      </ThemedText>
                    </View>
                    <View style={styles.poolInfoCol}>
                      <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                        {pool.title}
                      </ThemedText>
                      <ThemedText variant="caption" color={Colors.light.textSecondary}>
                        Stage A Single-Concept Practice · Lesson {pool.sequenceOrder}
                      </ThemedText>
                    </View>
                    <View style={styles.countPill}>
                      <Ionicons name="document-text-outline" size={13} color={Colors.light.textSecondary} />
                      <ThemedText variant="caption" color={Colors.light.textSecondary} style={styles.boldText}>
                        {pool.questionCount} Qs
                      </ThemedText>
                    </View>
                  </View>
                </Card>
              ))}
            </View>

            {/* Stage B: Cumulative Integration Quiz Pools */}
            <View style={styles.poolSubGroup}>
              <View style={styles.subGroupHeader}>
                <ThemedText variant="bodySemiBold" color={Colors.light.textSecondary}>
                  STAGE B · CUMULATIVE QUIZ POOLS (2+ CONCEPTS)
                </ThemedText>
              </View>

              {poolSummary?.cumulativeQuizzes.map((quiz) => (
                <Card key={`cumul-${quiz.upToOrder}`} style={[styles.poolCard, styles.cumulCard]}>
                  <View style={styles.poolCardRow}>
                    <View style={[styles.poolIconBadge, styles.cumulBadge]}>
                      <Ionicons name="git-merge" size={14} color={Colors.light.info} />
                    </View>
                    <View style={styles.poolInfoCol}>
                      <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                        {quiz.title}
                      </ThemedText>
                      <ThemedText variant="caption" color={Colors.light.textSecondary}>
                        Strictly integrates Concepts 1 through {quiz.upToOrder}
                      </ThemedText>
                    </View>
                    <View style={styles.countPill}>
                      <Ionicons name="document-text-outline" size={13} color={Colors.light.textSecondary} />
                      <ThemedText variant="caption" color={Colors.light.textSecondary} style={styles.boldText}>
                        {quiz.questionCount} Qs
                      </ThemedText>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          </View>
        )}

        {/* SECTION 2: CUSTOM STUDENT PRACTICE PACKS */}
        <View style={[styles.sectionHeaderRow, { marginTop: Spacing.md }]}>
          <View>
            <ThemedText variant="sectionHeader">Custom Student Practice Packs</ThemedText>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              Assign targeted homework, weekend revision, or exam drills directly to student cohorts.
            </ThemedText>
          </View>

          <Button
            title="+ New Pack"
            variant="outline"
            size="sm"
            iconName="add"
            onPress={() => setIsCreatePackModalVisible(true)}
          />
        </View>

        {/* Practice Packs List */}
        {customPacks.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="folder-open-outline" size={40} color={Colors.light.textSubdued} />
            <ThemedText variant="sectionHeader" style={styles.emptyTitle}>
              No Practice Packs Yet
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.emptySubtitle}>
              Create a custom homework pack to assign questions to students.
            </ThemedText>
            <Button
              title="Create First Practice Pack"
              variant="primary"
              size="md"
              style={styles.emptyBtn}
              onPress={() => setIsCreatePackModalVisible(true)}
            />
          </Card>
        ) : (
          <View style={styles.packList}>
            {customPacks.map((pack) => {
              const assignedCount = pack.assigned_student_ids?.length || 0;
              return (
                <Card key={pack.id} style={styles.packCard}>
                  {/* Card Header */}
                  <View style={styles.packHeaderRow}>
                    <View style={styles.packBadge}>
                      <Ionicons name="layers-outline" size={13} color={Colors.light.primary} />
                      <ThemedText variant="caption" color={Colors.light.primary} style={styles.boldText}>
                        Practice Pack
                      </ThemedText>
                    </View>

                    <View style={styles.packStatsGroup}>
                      <View style={styles.countPill}>
                        <Ionicons name="document-text-outline" size={12} color={Colors.light.textSecondary} />
                        <ThemedText variant="caption" color={Colors.light.textSecondary} style={styles.boldText}>
                          {pack.question_count} Qs
                        </ThemedText>
                      </View>
                    </View>
                  </View>

                  {/* Title & Description */}
                  <ThemedText variant="sectionHeader" style={styles.packTitle}>
                    {pack.title}
                  </ThemedText>
                  {pack.description && (
                    <ThemedText variant="body" color={Colors.light.textSecondary} numberOfLines={2}>
                      {pack.description}
                    </ThemedText>
                  )}

                  {/* Assigned Students Info */}
                  <View style={styles.assignedRow}>
                    <Ionicons name="people-outline" size={14} color={Colors.light.textSubdued} />
                    <ThemedText variant="caption" color={Colors.light.textSubdued}>
                      {assignedCount > 0
                        ? `Assigned to ${assignedCount} student${assignedCount === 1 ? '' : 's'}`
                        : 'Not assigned to any students yet'}
                    </ThemedText>
                  </View>

                  {/* Pack Actions */}
                  <View style={styles.packActionRow}>
                    <Button
                      title="Add / Import Qs"
                      variant="outline"
                      size="sm"
                      iconName="add-circle-outline"
                      style={styles.packBtn}
                      onPress={() => handleOpenPackStudio(pack)}
                    />

                    <Button
                      title={`Assign (${assignedCount})`}
                      variant="secondary"
                      size="sm"
                      iconName="person-add-outline"
                      style={styles.packBtn}
                      onPress={() => openAssignModal(pack)}
                    />
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* QUESTION STUDIO MODAL (VISUAL + BULK) */}
      <QuestionStudioModal
        visible={isStudioVisible}
        onClose={() => setIsStudioVisible(false)}
        chapter={activeChapter}
        targetDeckId={studioTargetDeckId}
        targetDeckTitle={studioTargetDeckTitle}
        onQuestionSaved={() => loadData()}
      />

      {/* CREATE PRACTICE PACK MODAL */}
      <Modal visible={isCreatePackModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <Card style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <ThemedText variant="sectionHeader">Create Practice Pack</ThemedText>
              <Pressable onPress={() => setIsCreatePackModalVisible(false)} hitSlop={12}>
                <Ionicons name="close" size={22} color={Colors.light.textSubdued} />
              </Pressable>
            </View>

            <View style={styles.inputGroup}>
              <ThemedText variant="caption" style={styles.inputLabel}>
                Pack Title *
              </ThemedText>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Weekend Friction & Inclines Booster"
                placeholderTextColor={Colors.light.textSubdued}
                value={newPackTitle}
                onChangeText={setNewPackTitle}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText variant="caption" style={styles.inputLabel}>
                Description (Optional)
              </ThemedText>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Target goals, focus concepts, or cohort instructions..."
                placeholderTextColor={Colors.light.textSubdued}
                value={newPackDescription}
                onChangeText={setNewPackDescription}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.modalActionRow}>
              <Button
                title="Cancel"
                variant="outline"
                size="md"
                style={styles.modalBtn}
                onPress={() => setIsCreatePackModalVisible(false)}
              />
              <Button
                title="Create Pack"
                variant="primary"
                size="md"
                style={styles.modalBtn}
                loading={isCreatingPack}
                onPress={handleCreatePracticePack}
              />
            </View>
          </Card>
        </View>
      </Modal>

      {/* ASSIGN TO STUDENTS MODAL */}
      <Modal visible={isAssignModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <Card style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleCol}>
                <ThemedText variant="sectionHeader">Assign Practice Pack</ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSecondary} numberOfLines={1}>
                  {activeDeckToAssign?.title}
                </ThemedText>
              </View>
              <Pressable onPress={() => setIsAssignModalVisible(false)} hitSlop={12}>
                <Ionicons name="close" size={22} color={Colors.light.textSubdued} />
              </Pressable>
            </View>

            {/* Quick Actions & Search */}
            <View style={styles.assignHeaderActions}>
              <TextInput
                style={[styles.textInput, styles.searchInput]}
                placeholder="Search students..."
                placeholderTextColor={Colors.light.textSubdued}
                value={studentSearchQuery}
                onChangeText={setStudentSearchQuery}
              />
              <Button
                title={selectedStudentIds.length === students.length ? 'Deselect All' : 'Select All'}
                variant="outline"
                size="sm"
                onPress={toggleSelectAllStudents}
              />
            </View>

            {/* Student List */}
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.studentList}>
              {filteredStudents.map((student) => {
                const isSelected = selectedStudentIds.includes(student.id);
                return (
                  <Pressable
                    key={student.id}
                    onPress={() => toggleStudentSelection(student.id)}
                    style={[styles.studentRow, isSelected && styles.studentRowSelected]}
                  >
                    <Ionicons
                      name={isSelected ? 'checkbox' : 'square-outline'}
                      size={20}
                      color={isSelected ? Colors.light.primary : Colors.light.textSubdued}
                    />
                    <View style={styles.studentInfo}>
                      <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                        {student.full_name}
                      </ThemedText>
                      {student.email && (
                        <ThemedText variant="caption" color={Colors.light.textSubdued}>
                          {student.email}
                        </ThemedText>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Assign Save Footer */}
            <View style={styles.modalActionRow}>
              <Button
                title="Cancel"
                variant="outline"
                size="md"
                style={styles.modalBtn}
                onPress={() => setIsAssignModalVisible(false)}
              />
              <Button
                title={`Assign (${selectedStudentIds.length})`}
                variant="secondary"
                size="md"
                style={styles.modalBtn}
                loading={isAssigning}
                onPress={handleSaveAssignments}
              />
            </View>
          </Card>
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
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  header: {
    gap: Spacing.xs,
  },
  headerTextGroup: {
    gap: Spacing.xs,
  },
  title: {
    color: Colors.light.primary,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  ruleCard: {
    backgroundColor: Colors.light.secondaryLight,
    borderColor: `${Colors.light.secondary}44`,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  ruleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  ruleDescription: {
    lineHeight: 20,
    fontSize: 13,
  },
  loader: {
    marginVertical: Spacing.xl,
  },
  poolsGrid: {
    gap: Spacing.md,
  },
  poolSubGroup: {
    gap: Spacing.sm,
  },
  subGroupHeader: {
    paddingHorizontal: Spacing.xs,
  },
  poolCard: {
    backgroundColor: Colors.light.card,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  cumulCard: {
    borderColor: `${Colors.light.info}33`,
  },
  poolCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  poolIconBadge: {
    width: 36,
    height: 36,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cumulBadge: {
    backgroundColor: Colors.light.infoBg,
  },
  poolInfoCol: {
    flex: 1,
    gap: 2,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.light.surfaceMuted,
    paddingVertical: 3,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.sm,
    backgroundColor: Colors.light.card,
  },
  emptyTitle: {
    marginTop: Spacing.sm,
  },
  emptySubtitle: {
    textAlign: 'center',
    maxWidth: 280,
  },
  emptyBtn: {
    marginTop: Spacing.md,
  },
  packList: {
    gap: Spacing.md,
  },
  packCard: {
    gap: Spacing.sm,
    backgroundColor: Colors.light.card,
    ...Shadows.sm,
  },
  packHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  packBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.light.primaryLight,
    paddingVertical: 3,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
  },
  packStatsGroup: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  packTitle: {
    color: Colors.light.textPrimary,
  },
  assignedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  packActionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.md,
    marginTop: Spacing.xs,
  },
  packBtn: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  modalTitleCol: {
    flex: 1,
  },
  inputGroup: {
    gap: Spacing.xs,
  },
  inputLabel: {
    fontWeight: '700',
    color: Colors.light.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.light.textPrimary,
    ...Typography.body,
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  assignHeaderActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
  },
  studentList: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
  },
  studentRowSelected: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
  },
  studentInfo: {
    flex: 1,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  modalBtn: {
    flex: 1,
  },
  boldText: {
    fontWeight: '700',
  },
});
