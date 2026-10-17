import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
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
import { useAuth } from '@/lib/auth-context';
import {
  DeckWithStats,
  TeacherStudentItem,
  assignDeckToStudents,
  createDeck,
  fetchTeacherDecks,
  fetchTeacherStudents,
} from '@/lib/api/decks';
import { DeckType } from '@/types/database';

const DECK_TYPE_CONFIG: Record<
  DeckType,
  { label: string; icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }
> = {
  assigned_deck: {
    label: 'Assigned Deck',
    icon: 'folder-outline',
    color: Colors.light.primary,
    bg: Colors.light.primaryLight,
  },
  concept_practice: {
    label: 'Concept Practice',
    icon: 'bulb-outline',
    color: Colors.light.secondary,
    bg: Colors.light.secondaryLight,
  },
  integration_quiz: {
    label: 'Cumulative Quiz',
    icon: 'git-merge-outline',
    color: Colors.light.info,
    bg: Colors.light.infoBg,
  },
  chapter_exam: {
    label: 'Chapter Exam',
    icon: 'school-outline',
    color: Colors.light.warning,
    bg: Colors.light.warningBg,
  },
};

export default function TeacherDecksScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [decks, setDecks] = useState<DeckWithStats[]>([]);
  const [students, setStudents] = useState<TeacherStudentItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  // Create Deck Modal State
  const [isCreateModalVisible, setIsCreateModalVisible] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newDescription, setNewDescription] = useState<string>('');
  const [newDeckType, setNewDeckType] = useState<DeckType>('concept_practice');
  const [newUpToOrder, setNewUpToOrder] = useState<string>('2');
  const [isCreating, setIsCreating] = useState<boolean>(false);

  // Assign Deck Modal State
  const [isAssignModalVisible, setIsAssignModalVisible] = useState<boolean>(false);
  const [activeDeckToAssign, setActiveDeckToAssign] = useState<DeckWithStats | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [isAssigning, setIsAssigning] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [deckList, studentList] = await Promise.all([
        fetchTeacherDecks(user?.id),
        fetchTeacherStudents(user?.id),
      ]);
      setDecks(deckList);
      setStudents(studentList);
    } catch (err) {
      console.warn('[TeacherDecksScreen] Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateDeck = async () => {
    if (!newTitle.trim()) {
      Alert.alert('Required Field', 'Please enter a title for the deck.');
      return;
    }

    setIsCreating(true);
    try {
      const orderNum = parseInt(newUpToOrder, 10);
      const created = await createDeck({
        teacherId: user?.id,
        title: newTitle.trim(),
        description: newDescription.trim() || null,
        deckType: newDeckType,
        upToConceptOrder:
          newDeckType === 'integration_quiz' && !isNaN(orderNum) ? orderNum : null,
      });

      setDecks((prev) => [created, ...prev]);
      setIsCreateModalVisible(false);
      setNewTitle('');
      setNewDescription('');
      setNewDeckType('concept_practice');
      setNewUpToOrder('2');
      Alert.alert('Deck Created', `"${created.title}" has been created. You can now import questions.`);
    } catch (err) {
      Alert.alert('Error', 'Failed to create deck. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const openAssignModal = (deck: DeckWithStats) => {
    setActiveDeckToAssign(deck);
    setSelectedStudentIds(deck.assigned_student_ids || []);
    setIsAssignModalVisible(true);
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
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
      Alert.alert('Assignments Updated', `Deck assigned to ${selectedStudentIds.length} student(s).`);
    } catch (err) {
      Alert.alert('Error', 'Failed to update student assignments.');
    } finally {
      setIsAssigning(false);
    }
  };

  const filteredDecks = decks.filter((deck) => {
    if (selectedFilter === 'all') return true;
    return deck.deck_type === selectedFilter;
  });

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.headerTextGroup}>
            <ThemedText variant="screenTitle" style={styles.title}>
              Question Decks
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              Create assessment decks and bulk-import questions via the V1/V2 pipe parser.
            </ThemedText>
          </View>

          {/* Quick Action Buttons */}
          <View style={styles.actionRow}>
            <Button
              title="Import Questions"
              iconName="cloud-upload-outline"
              variant="outline"
              size="sm"
              style={styles.actionButton}
              onPress={() => router.push('/(teacher)/decks/import' as any)}
            />

            <Button
              title="Create Deck"
              iconName="add"
              variant="primary"
              size="sm"
              style={styles.actionButton}
              onPress={() => setIsCreateModalVisible(true)}
            />
          </View>
        </View>

        {/* Deck Type Filter Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {[
            { id: 'all', label: 'All Decks' },
            { id: 'assigned_deck', label: 'Assigned' },
            { id: 'concept_practice', label: 'Concept Practice' },
            { id: 'integration_quiz', label: 'Cumulative Quiz' },
            { id: 'chapter_exam', label: 'Chapter Exam' },
          ].map((tab) => {
            const isSelected = selectedFilter === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setSelectedFilter(tab.id)}
                style={[styles.filterChip, isSelected && styles.filterChipActive]}
              >
                <ThemedText
                  variant="caption"
                  color={isSelected ? Colors.light.primary : Colors.light.textSecondary}
                  style={isSelected ? styles.filterChipTextActive : styles.filterChipText}
                >
                  {tab.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Decks List */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.light.primary} />
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              Loading decks...
            </ThemedText>
          </View>
        ) : filteredDecks.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="layers-outline" size={44} color={Colors.light.textSubdued} />
            <ThemedText variant="sectionHeader" style={styles.emptyTitle}>
              No Decks Found
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.emptySubtitle}>
              Create your first question deck or import questions via the V1/V2 pipe parser.
            </ThemedText>
            <Button
              title="Create First Deck"
              variant="primary"
              size="md"
              style={styles.emptyButton}
              onPress={() => setIsCreateModalVisible(true)}
            />
          </Card>
        ) : (
          <View style={styles.deckList}>
            {filteredDecks.map((deck) => {
              const typeCfg = DECK_TYPE_CONFIG[deck.deck_type] || DECK_TYPE_CONFIG.assigned_deck;
              const assignedCount = deck.assigned_student_ids?.length || 0;

              return (
                <Card key={deck.id} style={styles.deckCard}>
                  {/* Card Top Row: Badges */}
                  <View style={styles.cardHeaderRow}>
                    <View style={[styles.deckTypeBadge, { backgroundColor: typeCfg.bg }]}>
                      <Ionicons name={typeCfg.icon} size={14} color={typeCfg.color} style={styles.badgeIcon} />
                      <ThemedText variant="caption" color={typeCfg.color} style={styles.badgeText}>
                        {typeCfg.label}
                      </ThemedText>
                    </View>

                    <View style={styles.statsGroup}>
                      {deck.up_to_concept_order && (
                        <View style={styles.statPill}>
                          <ThemedText variant="caption" color={Colors.light.info}>
                            Concepts 1..{deck.up_to_concept_order}
                          </ThemedText>
                        </View>
                      )}
                      <View style={styles.statPill}>
                        <Ionicons name="document-text-outline" size={13} color={Colors.light.textSecondary} />
                        <ThemedText variant="caption" color={Colors.light.textSecondary}>
                          {deck.question_count} Qs
                        </ThemedText>
                      </View>
                    </View>
                  </View>

                  {/* Title & Description */}
                  <ThemedText variant="sectionHeader" style={styles.deckTitle}>
                    {deck.title}
                  </ThemedText>
                  {deck.description && (
                    <ThemedText variant="body" color={Colors.light.textSecondary} numberOfLines={2}>
                      {deck.description}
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

                  {/* Card Actions */}
                  <View style={styles.cardActionRow}>
                    <Button
                      title="Import Qs"
                      iconName="cloud-upload-outline"
                      variant="outline"
                      size="sm"
                      style={styles.cardBtn}
                      onPress={() => router.push(`/(teacher)/decks/import?deckId=${deck.id}` as any)}
                    />

                    <Button
                      title={`Assign (${assignedCount})`}
                      iconName="person-add-outline"
                      variant="secondary"
                      size="sm"
                      style={styles.cardBtn}
                      onPress={() => openAssignModal(deck)}
                    />
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* CREATE DECK MODAL */}
      <Modal visible={isCreateModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <Card style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="sectionHeader">Create Assessment Deck</ThemedText>
              <Pressable onPress={() => setIsCreateModalVisible(false)} hitSlop={12}>
                <Ionicons name="close" size={22} color={Colors.light.textSubdued} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
              {/* Title Input */}
              <View style={styles.inputGroup}>
                <ThemedText variant="caption" style={styles.inputLabel}>
                  Deck Title *
                </ThemedText>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Newton Laws Single-Concept Practice"
                  placeholderTextColor={Colors.light.textSubdued}
                  value={newTitle}
                  onChangeText={setNewTitle}
                />
              </View>

              {/* Description Input */}
              <View style={styles.inputGroup}>
                <ThemedText variant="caption" style={styles.inputLabel}>
                  Description (Optional)
                </ThemedText>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Describe the target learning outcome or chapter scope..."
                  placeholderTextColor={Colors.light.textSubdued}
                  value={newDescription}
                  onChangeText={setNewDescription}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Deck Type Selector */}
              <View style={styles.inputGroup}>
                <ThemedText variant="caption" style={styles.inputLabel}>
                  Assessment Type *
                </ThemedText>
                <View style={styles.typeSelectorGrid}>
                  {(
                    [
                      'concept_practice',
                      'integration_quiz',
                      'chapter_exam',
                      'assigned_deck',
                    ] as DeckType[]
                  ).map((type) => {
                    const cfg = DECK_TYPE_CONFIG[type];
                    const isSelected = newDeckType === type;
                    return (
                      <Pressable
                        key={type}
                        onPress={() => setNewDeckType(type)}
                        style={[
                          styles.typeChoiceCard,
                          isSelected && { borderColor: cfg.color, backgroundColor: cfg.bg },
                        ]}
                      >
                        <Ionicons
                          name={cfg.icon}
                          size={18}
                          color={isSelected ? cfg.color : Colors.light.textSecondary}
                        />
                        <ThemedText
                          variant="caption"
                          color={isSelected ? cfg.color : Colors.light.textPrimary}
                          style={styles.typeChoiceText}
                        >
                          {cfg.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Integration Quiz Concept Order */}
              {newDeckType === 'integration_quiz' && (
                <View style={styles.inputGroup}>
                  <ThemedText variant="caption" style={styles.inputLabel}>
                    Up To Concept Order (N) *
                  </ThemedText>
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. 3 (Integrates concepts 1..3)"
                    placeholderTextColor={Colors.light.textSubdued}
                    value={newUpToOrder}
                    onChangeText={setNewUpToOrder}
                    keyboardType="number-pad"
                  />
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.helperText}>
                    Cumulative quizzes strictly require questions that integrate $\ge 2$ concepts from $1..N$.
                  </ThemedText>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalActionRow}>
              <Button
                title="Cancel"
                variant="outline"
                size="md"
                style={styles.modalBtn}
                onPress={() => setIsCreateModalVisible(false)}
              />
              <Button
                title="Create Deck"
                variant="primary"
                size="md"
                style={styles.modalBtn}
                loading={isCreating}
                onPress={handleCreateDeck}
              />
            </View>
          </Card>
        </View>
      </Modal>

      {/* ASSIGN TO STUDENTS MODAL */}
      <Modal visible={isAssignModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <Card style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <ThemedText variant="sectionHeader">Assign Deck</ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  {activeDeckToAssign?.title}
                </ThemedText>
              </View>
              <Pressable onPress={() => setIsAssignModalVisible(false)} hitSlop={12}>
                <Ionicons name="close" size={22} color={Colors.light.textSubdued} />
              </Pressable>
            </View>

            <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.assignSubtitle}>
              Select the students who should receive this deck in their active Study queue:
            </ThemedText>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.studentList}>
              {students.map((student) => {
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

            <View style={styles.modalActionRow}>
              <Button
                title="Cancel"
                variant="outline"
                size="md"
                style={styles.modalBtn}
                onPress={() => setIsAssignModalVisible(false)}
              />
              <Button
                title={`Save Assignments (${selectedStudentIds.length})`}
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
  },
  header: {
    gap: Spacing.md,
  },
  headerTextGroup: {
    gap: Spacing.xs,
  },
  title: {
    color: Colors.light.primary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnIcon: {
    marginRight: Spacing.xs,
  },
  btnText: {
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  filterChip: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  filterChipActive: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
  },
  filterChipText: {
    fontWeight: '500',
  },
  filterChipTextActive: {
    fontWeight: '700',
  },
  loadingContainer: {
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.md,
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
    maxWidth: 300,
  },
  emptyButton: {
    marginTop: Spacing.md,
  },
  deckList: {
    gap: Spacing.md,
  },
  deckCard: {
    gap: Spacing.md,
    backgroundColor: Colors.light.card,
    ...Shadows.sm,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deckTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
  },
  badgeIcon: {
    marginRight: Spacing.xs,
  },
  badgeText: {
    fontWeight: '600',
  },
  statsGroup: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.surfaceMuted,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
  },
  deckTitle: {
    color: Colors.light.textPrimary,
  },
  assignedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  cardActionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.md,
  },
  cardBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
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
  modalScroll: {
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  inputGroup: {
    gap: Spacing.xs,
  },
  inputLabel: {
    fontWeight: '700',
    color: Colors.light.textSecondary,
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
  typeSelectorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  typeChoiceCard: {
    flexBasis: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.background,
  },
  typeChoiceText: {
    fontWeight: '600',
  },
  helperText: {
    marginTop: Spacing.xs,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  modalBtn: {
    flex: 1,
  },
  assignSubtitle: {
    marginBottom: Spacing.xs,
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
});
