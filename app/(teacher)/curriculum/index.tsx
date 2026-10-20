import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import { CognitiveLevelBadge } from '@/components/learning/CognitiveLevelBadge';
import { QuestionStudioModal } from '@/components/learning/QuestionStudioModal';
import { PRESEEDED_CHAPTER_LAWS_OF_MOTION } from '@/lib/api/decks';
import {
  fetchCurriculumSubjects,
  fetchChaptersForSubject,
  fetchChapterFullStages,
  upsertPrerequisite,
  deletePrerequisite,
  updateChapterScoping,
  upsertConceptUnit,
  upsertProcedureUnit,
  upsertAnalogyUnit,
  upsertEvidenceUnit,
  toggleStudentChapterUnlock,
  fetchStudentUnlockedChapters,
  ChapterFullStages,
  CurriculumStagePrerequisite,
} from '@/lib/api/curriculum';
import { Subject, Chapter, ConceptPriorityTag } from '@/types/database';

type StageTab = 'stage1' | 'stage2' | 'stage3' | 'stage4' | 'stage5';

export default function TeacherCurriculumScreen() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('subj-physics');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<string>('chap-laws-of-motion');
  const [chapterStages, setChapterStages] = useState<ChapterFullStages | null>(null);
  const [activeStage, setActiveStage] = useState<StageTab>('stage1');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals
  const [isQuestionModalVisible, setIsQuestionModalVisible] = useState<boolean>(false);
  const [selectedPrereqForModal, setSelectedPrereqForModal] = useState<CurriculumStagePrerequisite | null>(null);
  const [isPrereqModalVisible, setIsPrereqModalVisible] = useState<boolean>(false);
  const [isAddPrereqModalVisible, setIsAddPrereqModalVisible] = useState<boolean>(false);
  const [isUnlockModalVisible, setIsUnlockModalVisible] = useState<boolean>(false);
  const [isStudentUnlocked, setIsStudentUnlocked] = useState<boolean>(true);

  // Form states for adding prerequisite
  const [newPrereqTitle, setNewPrereqTitle] = useState('');
  const [newPrereqExplanation, setNewPrereqExplanation] = useState('');
  const [newPrereqExample, setNewPrereqExample] = useState('');
  const [newPrereqQuestion, setNewPrereqQuestion] = useState('');
  const [newPrereqAnswer, setNewPrereqAnswer] = useState('');

  // Form states for editing scoping
  const [isEditScopingVisible, setIsEditScopingVisible] = useState(false);

  const cyclePriority = (current?: ConceptPriorityTag): ConceptPriorityTag => {
    if (current === 'high') return 'medium';
    if (current === 'medium') return 'low';
    return 'high';
  };

  const handleCycleConceptPriority = (conceptId: string) => {
    if (!chapterStages) return;
    setChapterStages((prev) => {
      if (!prev) return prev;
      const updated = prev.stage2.concepts.map((c) => {
        if (c.id === conceptId) {
          return { ...c, priority_tag: cyclePriority(c.priority_tag) };
        }
        return c;
      });
      return {
        ...prev,
        stage2: {
          ...prev.stage2,
          concepts: updated,
        },
      };
    });
  };

  const handleCycleProcedurePriority = (procedureId: string) => {
    if (!chapterStages) return;
    setChapterStages((prev) => {
      if (!prev) return prev;
      const updated = prev.stage3.procedures.map((p) => {
        if (p.id === procedureId) {
          return { ...p, priority_tag: cyclePriority(p.priority_tag) };
        }
        return p;
      });
      return {
        ...prev,
        stage3: {
          ...prev.stage3,
          procedures: updated,
        },
      };
    });
  };
  const [scopingVideoUrlInput, setScopingVideoUrlInput] = useState('');
  const [scopingNotesInput, setScopingNotesInput] = useState('');

  const demoStudentId = 'student-demo-1';
  const demoStudentName = 'Adil Khan (Class 11 NEET)';

  useEffect(() => {
    loadSubjectsAndChapters();
  }, []);

  useEffect(() => {
    if (selectedSubjectId) {
      loadChapters(selectedSubjectId);
    }
  }, [selectedSubjectId]);

  useEffect(() => {
    if (selectedChapterId) {
      loadChapterStages(selectedChapterId);
      checkStudentUnlock(selectedChapterId);
    }
  }, [selectedChapterId]);

  const loadSubjectsAndChapters = async () => {
    setIsLoading(true);
    try {
      const subs = await fetchCurriculumSubjects();
      setSubjects(subs);
      if (subs.length > 0) {
        setSelectedSubjectId(subs[0].id);
        const chaps = await fetchChaptersForSubject(subs[0].id);
        setChapters(chaps);
        if (chaps.length > 0) {
          setSelectedChapterId(chaps[0].id);
          await loadChapterStages(chaps[0].id);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadChapters = async (subjId: string) => {
    const chaps = await fetchChaptersForSubject(subjId);
    setChapters(chaps);
    if (chaps.length > 0 && !chaps.some((c) => c.id === selectedChapterId)) {
      setSelectedChapterId(chaps[0].id);
    }
  };

  const loadChapterStages = async (chapId: string) => {
    const data = await fetchChapterFullStages(chapId);
    setChapterStages(data);
    if (data) {
      setScopingVideoUrlInput(data.stage1.scopingVideoUrl || '');
      setScopingNotesInput(data.stage1.scopingNotesMarkdown || '');
    }
  };

  const checkStudentUnlock = async (chapId: string) => {
    const unlocked = await fetchStudentUnlockedChapters(demoStudentId);
    setIsStudentUnlocked(unlocked.includes(chapId));
  };

  const handleToggleUnlock = async (val: boolean) => {
    setIsStudentUnlocked(val);
    await toggleStudentChapterUnlock(demoStudentId, selectedChapterId, val);
  };

  const handleSavePrerequisite = async () => {
    if (!newPrereqTitle.trim() || !newPrereqExplanation.trim()) {
      Alert.alert('Required Fields', 'Please enter at least a title and micro-page explanation.');
      return;
    }

    await upsertPrerequisite({
      chapter_id: selectedChapterId,
      title: newPrereqTitle.trim(),
      explanation_markdown: newPrereqExplanation.trim(),
      worked_example: newPrereqExample.trim() || null,
      quick_check_question: newPrereqQuestion.trim() || null,
      quick_check_answer: newPrereqAnswer.trim() || null,
    });

    setNewPrereqTitle('');
    setNewPrereqExplanation('');
    setNewPrereqExample('');
    setNewPrereqQuestion('');
    setNewPrereqAnswer('');
    setIsAddPrereqModalVisible(false);
    await loadChapterStages(selectedChapterId);
  };

  const handleDeletePrereq = async (id: string) => {
    await deletePrerequisite(id);
    await loadChapterStages(selectedChapterId);
  };

  const handleSaveScoping = async () => {
    await updateChapterScoping(selectedChapterId, {
      scopingVideoUrl: scopingVideoUrlInput.trim(),
      scopingNotesMarkdown: scopingNotesInput.trim(),
    });
    setIsEditScopingVisible(false);
    await loadChapterStages(selectedChapterId);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <View style={{ flex: 1 }}>
              <ThemedText variant="screenTitle" style={styles.title}>
                Shared Curriculum
              </ThemedText>
              <ThemedText variant="body" color={Colors.light.textSecondary}>
                5-Stage Chapter Path (Flow A) • Standardized NEET/JEE Master Spine
              </ThemedText>
            </View>
            <Button
              title="Unlocks"
              iconName="key-outline"
              variant="outline"
              size="sm"
              onPress={() => setIsUnlockModalVisible(true)}
              style={styles.unlockBtn}
            />
          </View>

          {/* Subject & Chapter Selectors */}
          <View style={styles.selectorsCard}>
            <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.selectorLabel}>
              SUBJECT
            </ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
              {subjects.map((sub) => {
                const isSelected = sub.id === selectedSubjectId;
                return (
                  <Pressable
                    key={sub.id}
                    onPress={() => setSelectedSubjectId(sub.id)}
                    style={[styles.pill, isSelected && styles.pillActive]}
                  >
                    <Ionicons
                      name={sub.id.includes('bio') ? 'leaf-outline' : 'planet-outline'}
                      size={14}
                      color={isSelected ? Colors.light.textInverse : Colors.light.textSecondary}
                      style={{ marginRight: 6 }}
                    />
                    <ThemedText
                      variant="caption"
                      color={isSelected ? Colors.light.textInverse : Colors.light.textSecondary}
                      style={{ fontWeight: isSelected ? '700' : '500' }}
                    >
                      {sub.title}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ThemedText variant="caption" color={Colors.light.textSubdued} style={[styles.selectorLabel, { marginTop: Spacing.sm }]}>
              CHAPTER
            </ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
              {chapters.map((chap) => {
                const isSelected = chap.id === selectedChapterId;
                return (
                  <Pressable
                    key={chap.id}
                    onPress={() => setSelectedChapterId(chap.id)}
                    style={[styles.pill, isSelected && styles.pillActiveSecondary]}
                  >
                    <ThemedText
                      variant="caption"
                      color={isSelected ? Colors.light.textInverse : Colors.light.textSecondary}
                      style={{ fontWeight: isSelected ? '700' : '500' }}
                    >
                      {chap.title}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>

        {/* 5-Stage Stepping-Stone Stage Tabs */}
        <View style={styles.stageTabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stageTabsRow}>
            <Pressable
              onPress={() => setActiveStage('stage1')}
              style={[styles.stageTab, activeStage === 'stage1' && styles.stageTabActive]}
            >
              <ThemedText variant="caption" color={activeStage === 'stage1' ? Colors.light.primary : Colors.light.textSecondary} style={styles.stageTabTitle}>
                Stage 1: Prereqs & Scope
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.stageTabSubtitle}>
                {chapterStages?.stage1.prerequisites.length || 0} Prerequisites
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => setActiveStage('stage2')}
              style={[styles.stageTab, activeStage === 'stage2' && styles.stageTabActive]}
            >
              <ThemedText variant="caption" color={activeStage === 'stage2' ? Colors.light.primary : Colors.light.textSecondary} style={styles.stageTabTitle}>
                Stage 2: Concepts
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.stageTabSubtitle}>
                {chapterStages?.stage2.concepts.length || 0} Concepts • 1..N Quizzes
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => setActiveStage('stage3')}
              style={[styles.stageTab, activeStage === 'stage3' && styles.stageTabActive]}
            >
              <ThemedText variant="caption" color={activeStage === 'stage3' ? Colors.light.primary : Colors.light.textSecondary} style={styles.stageTabTitle}>
                Stage 3: Procedures
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.stageTabSubtitle}>
                {chapterStages?.stage3.procedures.length || 0} Recipes
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => setActiveStage('stage4')}
              style={[styles.stageTab, activeStage === 'stage4' && styles.stageTabActive]}
            >
              <ThemedText variant="caption" color={activeStage === 'stage4' ? Colors.light.primary : Colors.light.textSecondary} style={styles.stageTabTitle}>
                Stage 4: Analogies
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.stageTabSubtitle}>
                {chapterStages?.stage4.analogies.length || 0} Cross-Topics (0 Quizzes)
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => setActiveStage('stage5')}
              style={[styles.stageTab, activeStage === 'stage5' && styles.stageTabActive]}
            >
              <ThemedText variant="caption" color={activeStage === 'stage5' ? Colors.light.primary : Colors.light.textSecondary} style={styles.stageTabTitle}>
                Stage 5: Evidence & Ref
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.stageTabSubtitle}>
                {chapterStages?.stage5.evidenceItems.length || 0} Cards • 100% FSRS
              </ThemedText>
            </Pressable>
          </ScrollView>
        </View>

        {/* ============================================================= */}
        {/* STAGE 1: PREREQUISITES & FULL CHAPTER SCOPING */}
        {/* ============================================================= */}
        {activeStage === 'stage1' && chapterStages && (
          <View style={styles.stageBody}>
            {/* Node 1.1 Prerequisites */}
            <Card style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1 }}>
                  <ThemedText variant="sectionHeader">Node 1.1: Interactive Prerequisites</ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSecondary}>
                    Tappable pills for students before class. Clicking opens a 2-min Prerequisite Micro-Page.
                  </ThemedText>
                </View>
                <Button
                  title="+ Add Prereq"
                  variant="outline"
                  size="sm"
                  onPress={() => setIsAddPrereqModalVisible(true)}
                />
              </View>

              <View style={styles.prereqList}>
                {chapterStages.stage1.prerequisites.map((p, idx) => (
                  <View key={p.id} style={styles.prereqItem}>
                    <View style={styles.prereqNumberBadge}>
                      <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                        {idx + 1}
                      </ThemedText>
                    </View>
                    <View style={{ flex: 1 }}>
                      <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                        {p.title}
                      </ThemedText>
                      {p.worked_example && (
                        <ThemedText variant="caption" color={Colors.light.textSubdued} numberOfLines={1}>
                          Example: {p.worked_example}
                        </ThemedText>
                      )}
                    </View>
                    <Pressable
                      style={styles.microPageLinkBtn}
                      onPress={() => {
                        setSelectedPrereqForModal(p);
                        setIsPrereqModalVisible(true);
                      }}
                    >
                      <Ionicons name="book-outline" size={14} color={Colors.light.secondary} style={{ marginRight: 4 }} />
                      <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '600' }}>
                        Micro-Page
                      </ThemedText>
                    </Pressable>
                    <Pressable style={styles.deleteIconBtn} onPress={() => handleDeletePrereq(p.id)}>
                      <Ionicons name="trash-outline" size={16} color={Colors.light.error} />
                    </Pressable>
                  </View>
                ))}
              </View>
            </Card>

            {/* Node 1.2 Full Chapter Scoping */}
            <Card style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1 }}>
                  <ThemedText variant="sectionHeader">Node 1.2: Full Chapter Scoping</ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSecondary}>
                    7–10m overview video URL + big-picture chapter map. Completing Stage 1 unlocks Stage 2.
                  </ThemedText>
                </View>
                <Button
                  title="Edit Scoping"
                  variant="outline"
                  size="sm"
                  onPress={() => setIsEditScopingVisible(true)}
                />
              </View>

              {chapterStages.stage1.scopingVideoUrl ? (
                <View style={styles.videoUrlBanner}>
                  <Ionicons name="logo-youtube" size={20} color={Colors.light.error} style={{ marginRight: 8 }} />
                  <ThemedText variant="caption" color={Colors.light.textPrimary} style={{ flex: 1 }} numberOfLines={1}>
                    {chapterStages.stage1.scopingVideoUrl}
                  </ThemedText>
                </View>
              ) : null}

              {chapterStages.stage1.scopingNotesMarkdown ? (
                <View style={styles.notesBox}>
                  <ThemedText variant="body" color={Colors.light.textPrimary}>
                    {chapterStages.stage1.scopingNotesMarkdown}
                  </ThemedText>
                </View>
              ) : null}

              <ThemedText variant="bodySemiBold" style={{ marginTop: Spacing.sm }}>
                Big-Picture Chapter Map:
              </ThemedText>
              <View style={styles.mapItemsList}>
                {chapterStages.stage1.scopingMapItems.map((item, i) => (
                  <View key={item.id} style={styles.mapItemRow}>
                    <View style={styles.mapDot} />
                    <View style={{ flex: 1 }}>
                      <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                        {item.title}
                      </ThemedText>
                      <ThemedText variant="caption" color={Colors.light.textSecondary}>
                        {item.description}
                      </ThemedText>
                    </View>
                  </View>
                ))}
              </View>
            </Card>
          </View>
        )}

        {/* ============================================================= */}
        {/* STAGE 2: CONCEPTS & CUMULATIVE INTEGRATION QUIZZES */}
        {/* ============================================================= */}
        {activeStage === 'stage2' && chapterStages && (
          <View style={styles.stageBody}>
            <View style={styles.cardHeaderRow}>
              <View style={{ flex: 1 }}>
                <ThemedText variant="sectionHeader">Concepts (`1..N`) & Stage Gates</ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  4 Stepping Stones per Concept: Video → Notes → Higher-Order Chat (65%) → Practice Quiz.
                </ThemedText>
              </View>
              <Button
                title="+ Add Question / Quiz"
                variant="primary"
                size="sm"
                onPress={() => setIsQuestionModalVisible(true)}
              />
            </View>

            {chapterStages.stage2.concepts.map((c) => (
              <Card key={c.id} style={styles.conceptCard}>
                <View style={styles.conceptTitleRow}>
                  <View style={styles.conceptIndexBadge}>
                    <ThemedText variant="caption" color={Colors.light.textInverse} style={{ fontWeight: '700' }}>
                      C{c.sequence_order}
                    </ThemedText>
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                      {c.title}
                    </ThemedText>
                    {c.summary && (
                      <ThemedText variant="caption" color={Colors.light.textSecondary} numberOfLines={2}>
                        {c.summary}
                      </ThemedText>
                    )}
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Priority: ${c.priority_tag || 'medium'}. Tap to cycle priority.`}
                    onPress={() => handleCycleConceptPriority(c.id)}
                    style={styles.priorityBadgeTouch}
                  >
                    {c.priority_tag === 'high' ? (
                      <View style={styles.highYieldBadge}>
                        <ThemedText variant="caption" color={Colors.light.warning} style={styles.priorityBadgeText}>
                          🔥 High Yield
                        </ThemedText>
                      </View>
                    ) : c.priority_tag === 'low' ? (
                      <View style={styles.lowYieldBadge}>
                        <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.priorityBadgeText}>
                          📎 Low Yield
                        </ThemedText>
                      </View>
                    ) : (
                      <View style={styles.mediumGhostBadge}>
                        <Ionicons name="pricetag-outline" size={14} color={Colors.light.textSubdued} />
                      </View>
                    )}
                  </Pressable>
                </View>

                {/* 4 Stepping Stones Indicators */}
                <View style={styles.steppingStonesRow}>
                  <View style={styles.steppingStoneChip}>
                    <Ionicons name="play-circle" size={14} color={Colors.light.error} />
                    <ThemedText variant="caption" color={Colors.light.textPrimary} style={styles.chipText}>
                      7m Video
                    </ThemedText>
                  </View>
                  <View style={styles.steppingStoneChip}>
                    <Ionicons name="document-text" size={14} color={Colors.light.primary} />
                    <ThemedText variant="caption" color={Colors.light.textPrimary} style={styles.chipText}>
                      Visual Notes
                    </ThemedText>
                  </View>
                  <View style={styles.steppingStoneChip}>
                    <Ionicons name="chatbubbles" size={14} color={Colors.light.secondary} />
                    <ThemedText variant="caption" color={Colors.light.textPrimary} style={styles.chipText}>
                      Higher-Order Chat
                    </ThemedText>
                  </View>
                  <View style={styles.steppingStoneChip}>
                    <Ionicons name="help-circle" size={14} color={Colors.light.warning} />
                    <ThemedText variant="caption" color={Colors.light.textPrimary} style={styles.chipText}>
                      Practice Quiz
                    </ThemedText>
                  </View>
                </View>

                {/* Higher-Order Thinking Prompt & Anchors */}
                {c.higher_order_prompt && (
                  <View style={styles.higherOrderBox}>
                    <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                      Zero-AI Higher-Order Chat Prompt:
                    </ThemedText>
                    <ThemedText variant="caption" color={Colors.light.textPrimary} style={{ marginTop: 2 }}>
                      "{c.higher_order_prompt}"
                    </ThemedText>

                    <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: Spacing.xs, fontWeight: '600' }}>
                      Core-Idea Anchors (65% Threshold):
                    </ThemedText>
                    <View style={styles.anchorPillsWrap}>
                      {c.higher_order_anchors_json.map((anc) => (
                        <View key={anc.id} style={styles.anchorPill}>
                          <Ionicons name="key-outline" size={11} color={Colors.light.primary} />
                          <ThemedText variant="caption" color={Colors.light.primary} style={{ fontSize: 11, fontWeight: '600', marginLeft: 3 }}>
                            {anc.label}
                          </ThemedText>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </Card>
            ))}

            {/* Stage B Cumulative Integration Quiz Card */}
            <Card style={[styles.card, { borderColor: Colors.light.secondary, borderWidth: 1.5 }]}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1 }}>
                  <ThemedText variant="sectionHeader" color={Colors.light.secondary}>
                    Stage B: Cumulative Integration Quiz (Concepts 1 + 2)
                  </ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSecondary}>
                    Strictly tests Concepts 1..2 combined without leaking untaught Concept 3 questions.
                  </ThemedText>
                </View>
                <CognitiveLevelBadge level={4} />
              </View>

              <View style={styles.cumulQuestionsList}>
                {chapterStages.stage2.cumulativeQuizQuestions.map((q, idx) => (
                  <View key={q.id} style={styles.cumulQuestionItem}>
                    <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                      Q{idx + 1} ({q.question_type.toUpperCase()} • Level {q.cognitive_level})
                    </ThemedText>
                    <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginVertical: 4 }}>
                      {q.prompt_text}
                    </ThemedText>
                    <ThemedText variant="caption" color={Colors.light.success} style={{ fontWeight: '600' }}>
                      Answer: {q.correct_answer}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </Card>
          </View>
        )}

        {/* ============================================================= */}
        {/* STAGE 3: PROCEDURES (PROBLEM-SOLVING RECIPES) */}
        {/* ============================================================= */}
        {activeStage === 'stage3' && chapterStages && (
          <View style={styles.stageBody}>
            <View style={styles.cardHeaderRow}>
              <View style={{ flex: 1 }}>
                <ThemedText variant="sectionHeader">Stage 3: Procedures (Problem-Solving Recipes)</ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  2–10 Step-by-Step algorithmic recipes for NEET/JEE numerical problems.
                </ThemedText>
              </View>
            </View>

            {chapterStages.stage3.procedures.map((proc, idx) => (
              <Card key={proc.id} style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.procedureBadge}>
                    <ThemedText variant="caption" color={Colors.light.textInverse} style={{ fontWeight: '700' }}>
                      P{idx + 1}
                    </ThemedText>
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                      {proc.title}
                    </ThemedText>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Priority: ${proc.priority_tag || 'medium'}. Tap to cycle priority.`}
                    onPress={() => handleCycleProcedurePriority(proc.id)}
                    style={styles.priorityBadgeTouch}
                  >
                    {proc.priority_tag === 'high' ? (
                      <View style={styles.highYieldBadge}>
                        <ThemedText variant="caption" color={Colors.light.warning} style={styles.priorityBadgeText}>
                          🔥 High Yield
                        </ThemedText>
                      </View>
                    ) : proc.priority_tag === 'low' ? (
                      <View style={styles.lowYieldBadge}>
                        <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.priorityBadgeText}>
                          📎 Low Yield
                        </ThemedText>
                      </View>
                    ) : (
                      <View style={styles.mediumGhostBadge}>
                        <Ionicons name="pricetag-outline" size={14} color={Colors.light.textSubdued} />
                      </View>
                    )}
                  </Pressable>
                </View>

                {proc.video_url && (
                  <View style={styles.videoUrlBanner}>
                    <Ionicons name="videocam-outline" size={16} color={Colors.light.primary} style={{ marginRight: 6 }} />
                    <ThemedText variant="caption" color={Colors.light.textPrimary} numberOfLines={1}>
                      {proc.video_url}
                    </ThemedText>
                  </View>
                )}

                <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700', marginTop: Spacing.sm }}>
                  RECIPE STEPS:
                </ThemedText>
                <View style={styles.recipeStepsWrap}>
                  {proc.recipe_steps.map((step, sIdx) => (
                    <View key={sIdx} style={styles.recipeStepRow}>
                      <View style={styles.stepNumCircle}>
                        <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700', fontSize: 10 }}>
                          {sIdx + 1}
                        </ThemedText>
                      </View>
                      <ThemedText variant="body" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                        {step}
                      </ThemedText>
                    </View>
                  ))}
                </View>

                {proc.higher_order_prompt && (
                  <View style={styles.higherOrderBox}>
                    <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                      Higher-Order Procedure Thinking Prompt:
                    </ThemedText>
                    <ThemedText variant="caption" color={Colors.light.textPrimary} style={{ marginTop: 2 }}>
                      "{proc.higher_order_prompt}"
                    </ThemedText>
                  </View>
                )}
              </Card>
            ))}
          </View>
        )}

        {/* ============================================================= */}
        {/* STAGE 4: ANALOGIES (ZERO QUIZZES) */}
        {/* ============================================================= */}
        {activeStage === 'stage4' && chapterStages && (
          <View style={styles.stageBody}>
            <Card style={styles.infoBannerCard}>
              <Ionicons name="information-circle-outline" size={20} color={Colors.light.secondary} style={{ marginRight: 8 }} />
              <ThemedText variant="caption" color={Colors.light.secondary} style={{ flex: 1, fontWeight: '600' }}>
                Stage 4 contains ZERO quizzes. It is dedicated purely to cross-topic analogies, visual schema construction, and pathway transfer.
              </ThemedText>
            </Card>

            {chapterStages.stage4.analogies.map((a, idx) => (
              <Card key={a.id} style={styles.card}>
                <View style={styles.analogyHeader}>
                  <View style={styles.analogyBadge}>
                    <ThemedText variant="caption" color={Colors.light.textInverse} style={{ fontWeight: '700' }}>
                      A{idx + 1}
                    </ThemedText>
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                      {a.title}
                    </ThemedText>
                    <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '600' }}>
                      Linked Subject/Chapter: {a.connected_chapter_title}
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.analogyContentBox}>
                  <ThemedText variant="body" color={Colors.light.textPrimary}>
                    {a.content_markdown}
                  </ThemedText>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* ============================================================= */}
        {/* STAGE 5: EVIDENCE & REFERENCE (100% DRILL + DIRECT FSRS) */}
        {/* ============================================================= */}
        {activeStage === 'stage5' && chapterStages && (
          <View style={styles.stageBody}>
            <Card style={[styles.infoBannerCard, { borderColor: Colors.light.primary }]}>
              <Ionicons name="repeat-outline" size={20} color={Colors.light.primary} style={{ marginRight: 8 }} />
              <ThemedText variant="caption" color={Colors.light.primary} style={{ flex: 1, fontWeight: '600' }}>
                Stage 5 drills high-yield constants and exact values until 100% correct in the session, automatically enrolling them into Anki/FSRS for spaced repetition.
              </ThemedText>
            </Card>

            <View style={styles.evidenceGrid}>
              {chapterStages.stage5.evidenceItems.map((ev, idx) => (
                <Card key={ev.id} style={styles.evidenceCard}>
                  <View style={styles.evidenceTopRow}>
                    <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                      CARD {idx + 1} • {ev.context_text.toUpperCase()}
                    </ThemedText>
                    <Ionicons name="flash" size={14} color={Colors.light.warning} />
                  </View>

                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ marginVertical: 4 }}>
                    {ev.prompt}
                  </ThemedText>

                  <View style={styles.exactValueBanner}>
                    <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700', fontSize: 13 }}>
                      Exact Value: {ev.exact_value} {ev.unit ? `(${ev.unit})` : ''}
                    </ThemedText>
                  </View>

                  <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: Spacing.xs }}>
                    {ev.explanation}
                  </ThemedText>
                </Card>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* ============================================================= */}
      {/* MODAL 1: PREREQUISITE MICRO-PAGE VIEWER */}
      {/* ============================================================= */}
      <Modal visible={isPrereqModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="sectionHeader">Prerequisite Micro-Page</ThemedText>
              <Pressable onPress={() => setIsPrereqModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.light.textSecondary} />
              </Pressable>
            </View>

            {selectedPrereqForModal && (
              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 450 }}>
                <ThemedText variant="bodySemiBold" color={Colors.light.primary} style={{ marginBottom: Spacing.sm }}>
                  {selectedPrereqForModal.title}
                </ThemedText>

                <View style={styles.microPageExplanationBox}>
                  <ThemedText variant="body" color={Colors.light.textPrimary}>
                    {selectedPrereqForModal.explanation_markdown}
                  </ThemedText>
                </View>

                {selectedPrereqForModal.worked_example && (
                  <View style={styles.workedExampleBox}>
                    <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                      WORKED EXAMPLE:
                    </ThemedText>
                    <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 2 }}>
                      {selectedPrereqForModal.worked_example}
                    </ThemedText>
                  </View>
                )}

                {selectedPrereqForModal.quick_check_question && (
                  <View style={styles.quickCheckBox}>
                    <ThemedText variant="caption" color={Colors.light.warning} style={{ fontWeight: '700' }}>
                      QUICK CHECK:
                    </ThemedText>
                    <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 2 }}>
                      {selectedPrereqForModal.quick_check_question}
                    </ThemedText>
                    {selectedPrereqForModal.quick_check_answer && (
                      <ThemedText variant="caption" color={Colors.light.success} style={{ marginTop: 4, fontWeight: '600' }}>
                        Answer: {selectedPrereqForModal.quick_check_answer}
                      </ThemedText>
                    )}
                  </View>
                )}
              </ScrollView>
            )}

            <Button
              title="Done Reading Micro-Page"
              variant="primary"
              onPress={() => setIsPrereqModalVisible(false)}
              style={{ marginTop: Spacing.md }}
            />
          </View>
        </View>
      </Modal>

      {/* ============================================================= */}
      {/* MODAL 2: ADD PREREQUISITE */}
      {/* ============================================================= */}
      <Modal visible={isAddPrereqModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="sectionHeader">Add Chapter Prerequisite</ThemedText>
              <Pressable onPress={() => setIsAddPrereqModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.light.textSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Prerequisite Pill Title (e.g., "sin 30° = 1/2"):
              </ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Enter prerequisite title..."
                value={newPrereqTitle}
                onChangeText={setNewPrereqTitle}
              />

              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: Spacing.xs }}>
                Micro-Page Explanation (Markdown):
              </ThemedText>
              <TextInput
                style={[styles.input, { height: 90 }]}
                placeholder="Detailed 2-min lesson explanation for this prerequisite..."
                multiline
                value={newPrereqExplanation}
                onChangeText={setNewPrereqExplanation}
              />

              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: Spacing.xs }}>
                Worked Example:
              </ThemedText>
              <TextInput
                style={styles.input}
                placeholder="e.g. F = 100 * sin 30° = 50 N"
                value={newPrereqExample}
                onChangeText={setNewPrereqExample}
              />

              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: Spacing.xs }}>
                Quick Check Question:
              </ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Test question for student self-check..."
                value={newPrereqQuestion}
                onChangeText={setNewPrereqQuestion}
              />

              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: Spacing.xs }}>
                Quick Check Answer:
              </ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Correct answer..."
                value={newPrereqAnswer}
                onChangeText={setNewPrereqAnswer}
              />
            </ScrollView>

            <View style={styles.modalActionsRow}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setIsAddPrereqModalVisible(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="Save Prereq"
                variant="primary"
                onPress={handleSavePrerequisite}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* ============================================================= */}
      {/* MODAL 3: EDIT SCOPING */}
      {/* ============================================================= */}
      <Modal visible={isEditScopingVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="sectionHeader">Edit Node 1.2 Scoping</ThemedText>
              <Pressable onPress={() => setIsEditScopingVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.light.textSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Overview YouTube Video URL (7–10 min):
              </ThemedText>
              <TextInput
                style={styles.input}
                placeholder="https://www.youtube.com/watch?v=..."
                value={scopingVideoUrlInput}
                onChangeText={setScopingVideoUrlInput}
              />

              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: Spacing.sm }}>
                Chapter Big-Picture Summary (Markdown):
              </ThemedText>
              <TextInput
                style={[styles.input, { height: 120 }]}
                placeholder="Overall chapter roadmap overview..."
                multiline
                value={scopingNotesInput}
                onChangeText={setScopingNotesInput}
              />
            </ScrollView>

            <View style={styles.modalActionsRow}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setIsEditScopingVisible(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="Save Scoping"
                variant="primary"
                onPress={handleSaveScoping}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* ============================================================= */}
      {/* MODAL 4: STUDENT UNLOCK CONTROLS */}
      {/* ============================================================= */}
      <Modal visible={isUnlockModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText variant="sectionHeader">Student Unlock Controls</ThemedText>
              <Pressable onPress={() => setIsUnlockModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.light.textSecondary} />
              </Pressable>
            </View>

            <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginBottom: Spacing.md }}>
              Manage student access to <ThemedText variant="bodySemiBold" color={Colors.light.primary}>"{chapterStages?.chapter.title || 'Current Chapter'}"</ThemedText>.
            </ThemedText>

            <View style={styles.studentUnlockRow}>
              <View style={{ flex: 1 }}>
                <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                  {demoStudentName}
                </ThemedText>
                <ThemedText variant="caption" color={isStudentUnlocked ? Colors.light.success : Colors.light.textSubdued}>
                  {isStudentUnlocked ? 'Unlocked & Active' : 'Locked (Restricted)'}
                </ThemedText>
              </View>
              <Switch
                value={isStudentUnlocked}
                onValueChange={handleToggleUnlock}
                trackColor={{ false: Colors.light.border, true: Colors.light.primary }}
              />
            </View>

            <Button
              title="Done"
              variant="primary"
              onPress={() => setIsUnlockModalVisible(false)}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        </View>
      </Modal>

      {/* ============================================================= */}
      {/* MODAL 5: UNIFIED QUESTION STUDIO (VISUAL STUDIO + BULK PIPE) */}
      {/* ============================================================= */}
      <QuestionStudioModal
        visible={isQuestionModalVisible}
        onClose={() => setIsQuestionModalVisible(false)}
        chapter={PRESEEDED_CHAPTER_LAWS_OF_MOTION}
        onQuestionSaved={async () => {
          setIsQuestionModalVisible(false);
          await loadChapterStages(selectedChapterId);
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
    paddingBottom: Spacing.xxl,
  },
  header: {
    marginBottom: Spacing.md,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  title: {
    color: Colors.light.primary,
  },
  unlockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectorsCard: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    marginTop: Spacing.xs,
    ...Shadows.sm,
  },
  selectorLabel: {
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  pillRow: {
    gap: Spacing.xs,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  pillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  pillActiveSecondary: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondary,
  },
  stageTabsContainer: {
    marginBottom: Spacing.md,
  },
  stageTabsRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  stageTab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    minWidth: 140,
  },
  stageTabActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  stageTabTitle: {
    fontWeight: '700',
  },
  stageTabSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  stageBody: {
    gap: Spacing.md,
  },
  card: {
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  prereqList: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  prereqItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    gap: Spacing.sm,
  },
  prereqNumberBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  microPageLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
  },
  deleteIconBtn: {
    padding: 4,
  },
  videoUrlBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    marginTop: Spacing.xs,
  },
  notesBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  mapItemsList: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  mapItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  mapDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.light.primary,
    marginTop: 6,
  },
  conceptCard: {
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  conceptTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  conceptIndexBadge: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  steppingStonesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginVertical: Spacing.xs,
  },
  steppingStoneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '500',
  },
  higherOrderBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm + 2,
    borderRadius: Radii.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.secondary,
  },
  anchorPillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 4,
  },
  anchorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  cumulQuestionsList: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  cumulQuestionItem: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  priorityBadgeTouch: {
    padding: 2,
    marginLeft: Spacing.xs,
  },
  highYieldBadge: {
    backgroundColor: Colors.light.warningBg,
    borderColor: Colors.light.warning,
    borderWidth: 1,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  lowYieldBadge: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.borderStrong,
    borderWidth: 1,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  mediumGhostBadge: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  priorityBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  procedureBadge: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  recipeStepsWrap: {
    gap: Spacing.xs,
  },
  recipeStepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  stepNumCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  infoBannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.secondary,
    borderWidth: 1,
    padding: Spacing.sm + 2,
  },
  analogyHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  analogyBadge: {
    backgroundColor: Colors.light.secondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  analogyContentBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm + 2,
    borderRadius: Radii.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.secondary,
  },
  evidenceGrid: {
    gap: Spacing.sm,
  },
  evidenceCard: {
    gap: Spacing.xs,
    ...Shadows.sm,
  },
  evidenceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exactValueBanner: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.sm,
    alignSelf: 'flex-start',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    ...Shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  microPageExplanationBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    marginBottom: Spacing.sm,
  },
  workedExampleBox: {
    backgroundColor: Colors.light.secondaryLight,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.secondary,
    marginBottom: Spacing.sm,
  },
  quickCheckBox: {
    backgroundColor: Colors.light.warningBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.warning,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    fontSize: 14,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.card,
    marginTop: 4,
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  studentUnlockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.sm,
  },
});
