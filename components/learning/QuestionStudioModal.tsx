import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CognitiveLevelBadge, CognitiveLevel } from '@/components/learning/CognitiveLevelBadge';
import {
  parsePipeSeparatedQuestions,
  resolveQuestionDestinationFromConcepts,
  PipeImportFormatVersion,
  PipeImportParseResult,
} from '@/lib/parsers/pipe-parser';
import {
  AutoRoutingSaveResult,
  PRESEEDED_CHAPTER_LAWS_OF_MOTION,
  SampleChapter,
  saveParsedQuestionsToDeck,
  saveQuestionWithAutoRouting,
} from '@/lib/api/decks';

export interface QuestionStudioModalProps {
  visible: boolean;
  onClose: () => void;
  chapter?: SampleChapter;
  targetDeckId?: string | null;
  targetDeckTitle?: string | null;
  onQuestionSaved?: (result: AutoRoutingSaveResult | { count: number }) => void;
}

type StudioTab = 'visual' | 'bulk';
type QuestionType = 'mcq' | 'one_word' | 'long_answer';

interface McqOptionField {
  id: string;
  text: string;
  misconceptionNote: string;
  linkedConceptId?: string;
}

const SAMPLE_V2_NEET_JEE = `#SOLVMATE_IMPORT_V2
MCQ|A 5 kg block rests on a horizontal frictionless surface. A force of 20 N is applied. What is its acceleration?|A|4 m/s²;2 m/s²;10 m/s²;0.25 m/s²|Using F = ma, a = F/m = 20/5 = 4 m/s².|Recall Newton second law;a = F/m|1|concept-newton-2|concept-newton-2::Correct formula application::1
MCQ|A force of 50 N acts at an angle of 60° to the horizontal on a mass of 10 kg. What is the horizontal component of the force?|B|50 N;25 N;43.3 N;10 N|Horizontal component Fx = F * cos(60°) = 50 * 0.5 = 25 N.|cos(60) = 0.5;Fx = F cos θ|2|concept-force-components|concept-force-components::Vector component resolution::1
MCQ|A 2 kg block is on an inclined plane of angle 30°. The coefficient of static friction is μs = 0.6. Will the block slide?|A|No, static friction prevents motion;Yes, block accelerates down;Block oscillates;Insufficient data|tan(30°) ≈ 0.577. Since tan(θ) <= μs (0.577 <= 0.6), the block will not slide.|Compare tan(θ) with μs;Critical angle of repose|3|concept-newton-2;concept-friction-inclined|concept-newton-2::Force balance::1;concept-friction-inclined::Friction threshold::2`;

const SAMPLE_V1_LEGACY = `#SOLVMATE_IMPORT_V1
MCQ|What is the SI unit of force?|Newton|Newton;Joule;Watt;Pascal|Force is measured in Newtons (kg m/s²).|F = ma
ONE_WORD|Name the property of an object to resist changes in its state of motion.|inertia|inertia;law of inertia|Inertia is directly proportional to mass.|First Law`;

export function QuestionStudioModal({
  visible,
  onClose,
  chapter = PRESEEDED_CHAPTER_LAWS_OF_MOTION,
  targetDeckId,
  targetDeckTitle,
  onQuestionSaved,
}: QuestionStudioModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('visual');

  // Stage 2 Concept Filtering: strictly include concepts belonging to Stage 2 (or default)
  const stage2Concepts = useMemo(() => {
    return chapter.concepts.filter(
      (c) => !c.stage_type || c.stage_type === 'concept'
    );
  }, [chapter.concepts]);

  // Visual Tab State
  const [questionType, setQuestionType] = useState<QuestionType>('mcq');
  const [cognitiveLevel, setCognitiveLevel] = useState<CognitiveLevel>(2);
  const [selectedConceptIds, setSelectedConceptIds] = useState<string[]>(
    chapter.concepts.filter((c) => !c.stage_type || c.stage_type === 'concept').length > 0
      ? [chapter.concepts.filter((c) => !c.stage_type || c.stage_type === 'concept')[0].id]
      : []
  );
  const [isChapterExam, setIsChapterExam] = useState<boolean>(false);
  const [promptText, setPromptText] = useState<string>('');
  const [correctOptionId, setCorrectOptionId] = useState<string>('A');
  const [mcqOptions, setMcqOptions] = useState<McqOptionField[]>([
    { id: 'A', text: '', misconceptionNote: '', linkedConceptId: '' },
    { id: 'B', text: '', misconceptionNote: '', linkedConceptId: '' },
    { id: 'C', text: '', misconceptionNote: '', linkedConceptId: '' },
    { id: 'D', text: '', misconceptionNote: '', linkedConceptId: '' },
  ]);
  const [oneWordAnswer, setOneWordAnswer] = useState<string>('');
  const [acceptedVariationsText, setAcceptedVariationsText] = useState<string>('');
  const [explanation, setExplanation] = useState<string>('');
  const [hints, setHints] = useState<string[]>(['']);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Bulk Tab State
  const [formatVersion, setFormatVersion] = useState<PipeImportFormatVersion>('V2');
  const [rawBulkText, setRawBulkText] = useState<string>('');

  // Live Auto-Routing resolution for Visual Tab
  const autoRoutingDestination = useMemo(() => {
    const matched = stage2Concepts
      .filter((c) => selectedConceptIds.includes(c.id))
      .map((c) => ({ id: c.id, title: c.title, sequence_order: c.sequence_order }));
    return resolveQuestionDestinationFromConcepts(matched, isChapterExam);
  }, [stage2Concepts, selectedConceptIds, isChapterExam]);

  // Real-time Pipe Parser for Bulk Tab
  const bulkParseResult: PipeImportParseResult | null = useMemo(() => {
    if (!rawBulkText.trim()) return null;
    return parsePipeSeparatedQuestions(rawBulkText, { formatVersion });
  }, [rawBulkText, formatVersion]);

  // Concept selection toggle
  const toggleConcept = (conceptId: string) => {
    setIsChapterExam(false);
    setSelectedConceptIds((prev) =>
      prev.includes(conceptId)
        ? prev.length > 1
          ? prev.filter((id) => id !== conceptId)
          : prev
        : [...prev, conceptId]
    );
  };

  const updateMcqOption = (
    id: string,
    text: string,
    misconceptionNote?: string,
    linkedConceptId?: string
  ) => {
    setMcqOptions((prev) =>
      prev.map((opt) =>
        opt.id === id
          ? {
              ...opt,
              text,
              misconceptionNote:
                misconceptionNote !== undefined ? misconceptionNote : opt.misconceptionNote,
              linkedConceptId:
                linkedConceptId !== undefined ? linkedConceptId : opt.linkedConceptId,
            }
          : opt
      )
    );
  };

  const handleAddHint = () => {
    setHints((prev) => [...prev, '']);
  };

  const handleUpdateHint = (index: number, text: string) => {
    setHints((prev) => {
      const copy = [...prev];
      copy[index] = text;
      return copy;
    });
  };

  const handleRemoveHint = (index: number) => {
    setHints((prev) => prev.filter((_, i) => i !== index));
  };

  // Save Visual Question
  const handleSaveVisualQuestion = async () => {
    if (!promptText.trim()) {
      Alert.alert('Required Field', 'Please enter a question prompt.');
      return;
    }

    let correctAnswer = '';
    let optionsPayload: Array<{
      id: string;
      text: string;
      misconceptionNote?: string;
      linkedConceptId?: string;
    }> = [];
    let acceptedVariations: string[] = [];

    if (questionType === 'mcq') {
      const validOptions = mcqOptions.filter((o) => o.text.trim().length > 0);
      if (validOptions.length < 2) {
        Alert.alert('Incomplete MCQ', 'Please fill in at least 2 options.');
        return;
      }
      const chosenOpt = mcqOptions.find((o) => o.id === correctOptionId);
      if (!chosenOpt || !chosenOpt.text.trim()) {
        Alert.alert('Correct Answer Missing', 'The selected correct option cannot be blank.');
        return;
      }
      correctAnswer = correctOptionId;
      optionsPayload = validOptions.map((o) => ({
        id: o.id,
        text: o.text.trim(),
        misconceptionNote: o.misconceptionNote.trim() || undefined,
        linkedConceptId: o.linkedConceptId?.trim() || undefined,
      }));
    } else if (questionType === 'one_word') {
      if (!oneWordAnswer.trim()) {
        Alert.alert('Required Field', 'Please enter the expected one-word answer.');
        return;
      }
      correctAnswer = oneWordAnswer.trim();
      acceptedVariations = acceptedVariationsText
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);
    } else {
      correctAnswer = oneWordAnswer.trim() || 'Model Solution Provided';
    }

    setIsSaving(true);
    try {
      const result = await saveQuestionWithAutoRouting({
        chapterId: chapter.id,
        selectedConceptIds,
        isChapterExam,
        questionType,
        cognitiveLevel,
        promptText: promptText.trim(),
        correctAnswer,
        options: optionsPayload,
        acceptedVariations,
        explanation: explanation.trim(),
        hints: hints.map((h) => h.trim()).filter(Boolean),
      });

      Alert.alert(
        'Question Saved & Auto-Routed',
        `Successfully routed into "${result.label}".`,
        [
          {
            text: 'OK',
            onPress: () => {
              if (onQuestionSaved) onQuestionSaved(result);
              onClose();
            },
          },
        ]
      );
    } catch (e) {
      Alert.alert('Error', 'Failed to save question. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Save Bulk Pipe Questions
  const handleSaveBulkQuestions = async () => {
    if (!bulkParseResult || !bulkParseResult.isValid || bulkParseResult.validRows.length === 0) {
      Alert.alert('Validation Errors', 'Please fix row errors before saving.');
      return;
    }

    setIsSaving(true);
    try {
      const destinationDeckId = targetDeckId || 'deck-pool-cumul-2';
      const result = await saveParsedQuestionsToDeck(
        destinationDeckId,
        bulkParseResult.validRows
      );

      Alert.alert(
        'Bulk Import Successful',
        `Successfully saved ${result.count} question(s) into ${targetDeckTitle || 'selected deck'}.`,
        [
          {
            text: 'Done',
            onPress: () => {
              if (onQuestionSaved) onQuestionSaved({ count: result.count });
              onClose();
            },
          },
        ]
      );
    } catch (e) {
      Alert.alert('Error', 'Failed to save bulk questions.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <Card style={styles.modalContent}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerTitles}>
              <ThemedText variant="sectionHeader">Question Studio</ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                {chapter.subject_title} · {chapter.title}
              </ThemedText>
            </View>
            <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={Colors.light.textSubdued} />
            </Pressable>
          </View>

          {/* Segmented Tab Switcher */}
          <View style={styles.tabBar}>
            <Pressable
              onPress={() => setActiveTab('visual')}
              style={[styles.tabButton, activeTab === 'visual' && styles.tabButtonActive]}
            >
              <Ionicons
                name="create-outline"
                size={16}
                color={activeTab === 'visual' ? Colors.light.primary : Colors.light.textSecondary}
              />
              <ThemedText
                variant="caption"
                color={activeTab === 'visual' ? Colors.light.primary : Colors.light.textSecondary}
                style={activeTab === 'visual' ? styles.tabTextActive : styles.tabText}
              >
                Visual Builder (Primary)
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('bulk')}
              style={[styles.tabButton, activeTab === 'bulk' && styles.tabButtonActive]}
            >
              <Ionicons
                name="cloud-upload-outline"
                size={16}
                color={activeTab === 'bulk' ? Colors.light.primary : Colors.light.textSecondary}
              />
              <ThemedText
                variant="caption"
                color={activeTab === 'bulk' ? Colors.light.primary : Colors.light.textSecondary}
                style={activeTab === 'bulk' ? styles.tabTextActive : styles.tabText}
              >
                Bulk Paste (Pipe V1/V2)
              </ThemedText>
            </Pressable>
          </View>

          {/* TAB 1: VISUAL BUILDER */}
          {activeTab === 'visual' ? (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
              {/* Question Type Selector */}
              <View style={styles.fieldSection}>
                <ThemedText variant="caption" style={styles.fieldLabel}>
                  Question Type
                </ThemedText>
                <View style={styles.pillRow}>
                  {[
                    { id: 'mcq', label: 'MCQ' },
                    { id: 'one_word', label: 'One-Word' },
                    { id: 'long_answer', label: 'Long Answer / Working' },
                  ].map((type) => {
                    const isSelected = questionType === type.id;
                    return (
                      <Pressable
                        key={type.id}
                        onPress={() => setQuestionType(type.id as QuestionType)}
                        style={[styles.typePill, isSelected && styles.typePillActive]}
                      >
                        <ThemedText
                          variant="caption"
                          color={isSelected ? Colors.light.primary : Colors.light.textPrimary}
                          style={isSelected ? styles.pillTextActive : styles.pillText}
                        >
                          {type.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Cognitive Thinking Level Selector */}
              <View style={styles.fieldSection}>
                <ThemedText variant="caption" style={styles.fieldLabel}>
                  Cognitive Thinking Level (1–5)
                </ThemedText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.levelRow}>
                  {([1, 2, 3, 4, 5] as CognitiveLevel[]).map((level) => {
                    const isSelected = cognitiveLevel === level;
                    return (
                      <Pressable
                        key={level}
                        onPress={() => setCognitiveLevel(level)}
                        style={[styles.levelChip, isSelected && styles.levelChipActive]}
                      >
                        <CognitiveLevelBadge level={level} compact />
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Concept Checkboxes & Live Auto-Routing Banner */}
              <View style={styles.fieldSection}>
                <View style={styles.conceptHeaderRow}>
                  <ThemedText variant="caption" style={styles.fieldLabel}>
                    Linked Concepts (Auto-Routing Checkbox Rule)
                  </ThemedText>
                  <Pressable
                    onPress={() => setIsChapterExam((prev) => !prev)}
                    style={[styles.examToggle, isChapterExam && styles.examToggleActive]}
                  >
                    <Ionicons
                      name={isChapterExam ? 'school' : 'school-outline'}
                      size={14}
                      color={isChapterExam ? Colors.light.warning : Colors.light.textSubdued}
                    />
                    <ThemedText
                      variant="caption"
                      color={isChapterExam ? Colors.light.warning : Colors.light.textSubdued}
                      style={styles.boldText}
                    >
                      Chapter Exam
                    </ThemedText>
                  </Pressable>
                </View>

                {/* Concept Checkbox List (Stage 2 Concepts) */}
                <View style={styles.checkboxList}>
                  {stage2Concepts.map((concept) => {
                    const isChecked = selectedConceptIds.includes(concept.id);
                    return (
                      <Pressable
                        key={concept.id}
                        onPress={() => toggleConcept(concept.id)}
                        style={[styles.conceptCheckboxRow, isChecked && styles.conceptRowChecked]}
                      >
                        <Ionicons
                          name={isChecked ? 'checkbox' : 'square-outline'}
                          size={20}
                          color={isChecked ? Colors.light.secondary : Colors.light.textSubdued}
                        />
                        <View style={styles.conceptTextCol}>
                          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                            Lesson {concept.sequence_order} · {concept.title}
                          </ThemedText>
                          {concept.summary && (
                            <ThemedText variant="caption" color={Colors.light.textSubdued} numberOfLines={1}>
                              {concept.summary}
                            </ThemedText>
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Live Auto-Routing Destination Banner */}
                <View style={styles.autoRoutingBanner}>
                  <Ionicons name="git-merge" size={18} color={Colors.light.secondary} />
                  <View style={styles.bannerTextCol}>
                    <ThemedText variant="caption" color={Colors.light.secondary} style={styles.bannerLabel}>
                      AUTO-ROUTING DESTINATION
                    </ThemedText>
                    <ThemedText variant="bodySemiBold" color={Colors.light.secondary}>
                      {autoRoutingDestination.label}
                    </ThemedText>
                  </View>
                </View>
              </View>

              {/* Question Prompt */}
              <View style={styles.fieldSection}>
                <ThemedText variant="caption" style={styles.fieldLabel}>
                  Question Prompt *
                </ThemedText>
                <TextInput
                  style={[styles.input, styles.textAreaPrompt]}
                  placeholder="Enter the problem statement, formula, or scenario..."
                  placeholderTextColor={Colors.light.textSubdued}
                  value={promptText}
                  onChangeText={setPromptText}
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* MCQ Options with Radio + Distractor Misconception Note */}
              {questionType === 'mcq' && (
                <View style={styles.fieldSection}>
                  <ThemedText variant="caption" style={styles.fieldLabel}>
                    MCQ Options & Distractor Notes (Radio = Correct)
                  </ThemedText>
                  <View style={styles.mcqGrid}>
                    {mcqOptions.map((opt) => {
                      const isCorrect = correctOptionId === opt.id;
                      return (
                        <View
                          key={opt.id}
                          style={[styles.mcqOptionCard, isCorrect && styles.mcqOptionCardCorrect]}
                        >
                          <View style={styles.optionHeaderRow}>
                            <Pressable
                              onPress={() => setCorrectOptionId(opt.id)}
                              style={styles.radioHitbox}
                            >
                              <Ionicons
                                name={isCorrect ? 'radio-button-on' : 'radio-button-off'}
                                size={20}
                                color={isCorrect ? Colors.light.success : Colors.light.textSubdued}
                              />
                              <ThemedText
                                variant="bodySemiBold"
                                color={isCorrect ? Colors.light.success : Colors.light.textPrimary}
                              >
                                Option {opt.id} {isCorrect ? '(Correct Answer)' : ''}
                              </ThemedText>
                            </Pressable>
                          </View>

                          <TextInput
                            style={styles.input}
                            placeholder={`Option ${opt.id} text...`}
                            placeholderTextColor={Colors.light.textSubdued}
                            value={opt.text}
                            onChangeText={(txt) => updateMcqOption(opt.id, txt)}
                          />

                          {!isCorrect && (
                            <View style={styles.distractorContainer}>
                              <TextInput
                                style={[styles.input, styles.distractorInput]}
                                placeholder="Misconception Note (1-line pitfall note if chosen)..."
                                placeholderTextColor={Colors.light.textSubdued}
                                value={opt.misconceptionNote}
                                onChangeText={(note) =>
                                  updateMcqOption(opt.id, opt.text, note, opt.linkedConceptId)
                                }
                              />
                              <View style={styles.linkedConceptContainer}>
                                <ThemedText
                                  variant="caption"
                                  color={Colors.light.textSubdued}
                                  style={styles.linkedConceptTitle}
                                >
                                  Linked Weak Concept (if chosen):
                                </ThemedText>
                                <ScrollView
                                  horizontal
                                  showsHorizontalScrollIndicator={false}
                                  contentContainerStyle={styles.linkedConceptPillRow}
                                >
                                  <Pressable
                                    onPress={() =>
                                      updateMcqOption(opt.id, opt.text, opt.misconceptionNote, undefined)
                                    }
                                    style={[
                                      styles.linkedConceptChip,
                                      !opt.linkedConceptId && styles.linkedConceptChipActive,
                                    ]}
                                  >
                                    <ThemedText
                                      variant="caption"
                                      color={!opt.linkedConceptId ? Colors.light.primary : Colors.light.textSecondary}
                                      style={!opt.linkedConceptId ? styles.boldText : undefined}
                                    >
                                      None
                                    </ThemedText>
                                  </Pressable>
                                  {stage2Concepts.map((sc) => {
                                    const isSelected = opt.linkedConceptId === sc.id;
                                    return (
                                      <Pressable
                                        key={sc.id}
                                        onPress={() =>
                                          updateMcqOption(
                                            opt.id,
                                            opt.text,
                                            opt.misconceptionNote,
                                            isSelected ? undefined : sc.id
                                          )
                                        }
                                        style={[
                                          styles.linkedConceptChip,
                                          isSelected && styles.linkedConceptChipActive,
                                        ]}
                                      >
                                        <ThemedText
                                          variant="caption"
                                          color={isSelected ? Colors.light.primary : Colors.light.textSecondary}
                                          style={isSelected ? styles.boldText : undefined}
                                        >
                                          L{sc.sequence_order}: {sc.title}
                                        </ThemedText>
                                      </Pressable>
                                    );
                                  })}
                                </ScrollView>
                              </View>
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* One-Word Answer Fields */}
              {questionType === 'one_word' && (
                <View style={styles.fieldSection}>
                  <ThemedText variant="caption" style={styles.fieldLabel}>
                    Correct Answer *
                  </ThemedText>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. inertia"
                    placeholderTextColor={Colors.light.textSubdued}
                    value={oneWordAnswer}
                    onChangeText={setOneWordAnswer}
                  />

                  <ThemedText variant="caption" style={[styles.fieldLabel, { marginTop: Spacing.sm }]}>
                    Accepted Variations (; separated)
                  </ThemedText>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. law of inertia; rotational inertia"
                    placeholderTextColor={Colors.light.textSubdued}
                    value={acceptedVariationsText}
                    onChangeText={setAcceptedVariationsText}
                  />
                </View>
              )}

              {/* Explanation */}
              <View style={styles.fieldSection}>
                <ThemedText variant="caption" style={styles.fieldLabel}>
                  Explanation
                </ThemedText>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Step-by-step physical reasoning or derivation..."
                  placeholderTextColor={Colors.light.textSubdued}
                  value={explanation}
                  onChangeText={setExplanation}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Hints */}
              <View style={styles.fieldSection}>
                <View style={styles.hintHeaderRow}>
                  <ThemedText variant="caption" style={styles.fieldLabel}>
                    Hints (Progressive Scaffolding)
                  </ThemedText>
                  <Pressable onPress={handleAddHint} style={styles.addHintBtn}>
                    <Ionicons name="add-circle" size={16} color={Colors.light.primary} />
                    <ThemedText variant="caption" color={Colors.light.primary} style={styles.boldText}>
                      Add Hint
                    </ThemedText>
                  </Pressable>
                </View>

                {hints.map((hint, idx) => (
                  <View key={idx} style={styles.hintRow}>
                    <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.hintIndex}>
                      #{idx + 1}
                    </ThemedText>
                    <TextInput
                      style={[styles.input, styles.hintInput]}
                      placeholder={`Hint #${idx + 1}...`}
                      placeholderTextColor={Colors.light.textSubdued}
                      value={hint}
                      onChangeText={(txt) => handleUpdateHint(idx, txt)}
                    />
                    {hints.length > 1 && (
                      <Pressable onPress={() => handleRemoveHint(idx)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={18} color={Colors.light.error} />
                      </Pressable>
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          ) : (
            /* TAB 2: BULK PASTE (PIPE V1/V2) */
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
              {/* Format Toggle & Load Sample */}
              <View style={styles.bulkTopRow}>
                <View style={styles.versionToggleGroup}>
                  <Pressable
                    onPress={() => setFormatVersion('V2')}
                    style={[styles.versionPill, formatVersion === 'V2' && styles.versionPillActive]}
                  >
                    <ThemedText
                      variant="caption"
                      color={formatVersion === 'V2' ? Colors.light.primary : Colors.light.textSecondary}
                      style={formatVersion === 'V2' ? styles.boldText : styles.normalText}
                    >
                      V2 (9-Field)
                    </ThemedText>
                  </Pressable>
                  <Pressable
                    onPress={() => setFormatVersion('V1')}
                    style={[styles.versionPill, formatVersion === 'V1' && styles.versionPillActive]}
                  >
                    <ThemedText
                      variant="caption"
                      color={formatVersion === 'V1' ? Colors.light.primary : Colors.light.textSecondary}
                      style={formatVersion === 'V1' ? styles.boldText : styles.normalText}
                    >
                      V1 (6-Field)
                    </ThemedText>
                  </Pressable>
                </View>

                <Pressable
                  onPress={() => setRawBulkText(formatVersion === 'V2' ? SAMPLE_V2_NEET_JEE : SAMPLE_V1_LEGACY)}
                  style={styles.sampleLoaderBtn}
                >
                  <Ionicons name="sparkles" size={13} color={Colors.light.secondary} />
                  <ThemedText variant="caption" color={Colors.light.secondary} style={styles.boldText}>
                    Load Sample
                  </ThemedText>
                </Pressable>
              </View>

              {/* Bulk Input Text Area */}
              <TextInput
                style={styles.bulkInputArea}
                placeholder={`Paste pipe-separated rows here...\n\nExample:\nMCQ|What is 2+2?|4|2;3;4;5|Basic addition||1|math_add|`}
                placeholderTextColor={Colors.light.textSubdued}
                value={rawBulkText}
                onChangeText={setRawBulkText}
                multiline
                numberOfLines={8}
                autoCapitalize="none"
                autoCorrect={false}
              />

              {/* Validation Preview */}
              {bulkParseResult && (
                <View style={styles.previewContainer}>
                  <View style={styles.previewHeaderRow}>
                    <ThemedText variant="bodySemiBold">Validation Preview</ThemedText>
                    <View style={styles.badgeRow}>
                      <View style={[styles.statBadge, { backgroundColor: Colors.light.successBg }]}>
                        <Ionicons name="checkmark-circle" size={13} color={Colors.light.success} />
                        <ThemedText variant="caption" color={Colors.light.success} style={styles.boldText}>
                          {bulkParseResult.validRows.length} Valid
                        </ThemedText>
                      </View>
                      {bulkParseResult.invalidRows.length > 0 && (
                        <View style={[styles.statBadge, { backgroundColor: Colors.light.errorBg }]}>
                          <Ionicons name="alert-circle" size={13} color={Colors.light.error} />
                          <ThemedText variant="caption" color={Colors.light.error} style={styles.boldText}>
                            {bulkParseResult.invalidRows.length} Errors
                          </ThemedText>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Invalid Rows */}
                  {bulkParseResult.invalidRows.map((inv) => (
                    <View key={`inv-${inv.rowNumber}`} style={styles.invalidRowCard}>
                      <ThemedText variant="caption" color={Colors.light.error} style={styles.boldText}>
                        Row {inv.rowNumber}: {inv.errors.join('; ')}
                      </ThemedText>
                    </View>
                  ))}

                  {/* Valid Rows */}
                  {bulkParseResult.validRows.map((row) => (
                    <View key={`val-${row.rowNumber}`} style={styles.validRowCard}>
                      <View style={styles.validMetaRow}>
                        <ThemedText variant="caption" color={Colors.light.success} style={styles.boldText}>
                          Row {row.rowNumber} · {row.questionType.toUpperCase()}
                        </ThemedText>
                        <CognitiveLevelBadge level={row.thinkingLevel} compact />
                      </View>
                      <ThemedText variant="body" color={Colors.light.textPrimary} numberOfLines={2}>
                        {row.promptText}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          )}

          {/* Footer Actions */}
          <View style={styles.footerRow}>
            <Button
              title="Cancel"
              variant="outline"
              size="md"
              style={styles.footerBtn}
              onPress={onClose}
            />
            {activeTab === 'visual' ? (
              <Button
                title="Save & Auto-Route"
                variant="primary"
                size="md"
                style={styles.footerBtn}
                loading={isSaving}
                onPress={handleSaveVisualQuestion}
              />
            ) : (
              <Button
                title={
                  bulkParseResult?.isValid
                    ? `Save ${bulkParseResult.validRows.length} Questions`
                    : 'Fix Errors to Save'
                }
                variant="primary"
                size="md"
                style={styles.footerBtn}
                disabled={!bulkParseResult?.isValid}
                loading={isSaving}
                onPress={handleSaveBulkQuestions}
              />
            )}
          </View>
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  modalContent: {
    width: '100%',
    maxHeight: '92%',
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadows.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitles: {
    gap: 2,
    flex: 1,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: 3,
    gap: Spacing.xs,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.sm,
  },
  tabButtonActive: {
    backgroundColor: Colors.light.card,
    ...Shadows.sm,
  },
  tabText: {
    fontWeight: '500',
  },
  tabTextActive: {
    fontWeight: '700',
  },
  scrollBody: {
    gap: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  fieldSection: {
    gap: Spacing.xs,
  },
  fieldLabel: {
    fontWeight: '700',
    color: Colors.light.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 11,
  },
  pillRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  typePill: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
  },
  typePillActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  pillText: {
    fontWeight: '500',
  },
  pillTextActive: {
    fontWeight: '700',
  },
  levelRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  levelChip: {
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  levelChipActive: {
    borderColor: Colors.light.primary,
  },
  conceptHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  examToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
  },
  examToggleActive: {
    backgroundColor: Colors.light.warningBg,
    borderColor: Colors.light.warning,
    borderWidth: 1,
  },
  checkboxList: {
    gap: Spacing.xs,
    marginTop: 4,
  },
  conceptCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
  },
  conceptRowChecked: {
    borderColor: Colors.light.secondary,
    backgroundColor: Colors.light.secondaryLight,
  },
  conceptTextCol: {
    flex: 1,
  },
  autoRoutingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.light.secondaryLight,
    borderWidth: 1.5,
    borderColor: Colors.light.secondary,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    marginTop: Spacing.xs,
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerLabel: {
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.light.textPrimary,
    ...Typography.body,
  },
  textAreaPrompt: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  mcqGrid: {
    gap: Spacing.sm,
  },
  mcqOptionCard: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    gap: Spacing.xs,
  },
  mcqOptionCardCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  optionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  radioHitbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  distractorInput: {
    backgroundColor: Colors.light.card,
    fontSize: 12,
    paddingVertical: 4,
    borderColor: Colors.light.border,
  },
  distractorContainer: {
    gap: 4,
    marginTop: 2,
  },
  linkedConceptContainer: {
    gap: 4,
    marginTop: 2,
  },
  linkedConceptTitle: {
    fontSize: 11,
    fontWeight: '600',
  },
  linkedConceptPillRow: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 2,
  },
  linkedConceptChip: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.surfaceMuted,
  },
  linkedConceptChipActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.secondaryLight,
  },
  hintHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addHintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  hintIndex: {
    fontWeight: '700',
    width: 24,
  },
  hintInput: {
    flex: 1,
  },
  bulkTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  versionToggleGroup: {
    flexDirection: 'row',
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.sm,
    padding: 2,
    gap: 2,
  },
  versionPill: {
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
  },
  versionPillActive: {
    backgroundColor: Colors.light.card,
    ...Shadows.sm,
  },
  sampleLoaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.light.secondaryLight,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
  },
  bulkInputArea: {
    minHeight: 140,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    textAlignVertical: 'top',
    color: Colors.light.textPrimary,
  },
  previewContainer: {
    gap: Spacing.xs,
  },
  previewHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
  },
  invalidRowCard: {
    backgroundColor: Colors.light.errorBg,
    borderWidth: 1,
    borderColor: Colors.light.error,
    borderRadius: Radii.sm,
    padding: Spacing.xs,
  },
  validRowCard: {
    backgroundColor: Colors.light.successBg,
    borderWidth: 1,
    borderColor: Colors.light.success,
    borderRadius: Radii.sm,
    padding: Spacing.xs,
    gap: 2,
  },
  validMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.sm,
  },
  footerBtn: {
    flex: 1,
  },
  boldText: {
    fontWeight: '700',
  },
  normalText: {
    fontWeight: '500',
  },
});
