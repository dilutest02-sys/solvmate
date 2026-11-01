// File: app/(teacher)/curriculum/index.tsx
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  buildOpusMasterPromptTemplate,
  OpusBundleValidationResult,
  parseAndValidateOpusChapterBundle,
} from '@/lib/parsers/opus-bundle-importer';
import {
  KnowledgeEdgeType,
  StudentGradeLevel,
  SubNoteType,
  V2QuestionFormat,
} from '@/types/database';

const STUDIO_SAVED_BUNDLES_KEY = '@solvmate:v2_studio_saved_bundles';

type StudioWorkstationTab =
  | 'opus_importer'
  | 'subnote_html_designer'
  | 'model_clone_vault'
  | 'knowledge_graph_wiring';

const STARTER_SUBJECTS = [
  { id: 'subj-phys', title: 'Physics', chapter1: 'Chapter 1: Units, Measurements & Motion' },
  { id: 'subj-chem', title: 'Chemistry', chapter1: 'Chapter 1: Basic Concepts of Matter & Atoms' },
  { id: 'subj-bio', title: 'Biology', chapter1: 'Chapter 1: The Living World & Cell Systems' },
  { id: 'subj-math', title: 'Mathematics', chapter1: 'Chapter 1: Sets, Relations & Trig Foundations' },
] as const;

const SAMPLE_OPUS_BUNDLE_JSON = JSON.stringify(
  {
    schemaVersion: 'SOLVMATE_OPUS_BUNDLE_V2',
    targetGrade: 'class_9',
    subjectTitle: 'Physics',
    chapterTitle: 'Chapter 1: Units, Measurements & Laws of Motion',
    chapterDescription:
      'Class 8–10 Entrance Foundation chapter with 5/5 Prerequisite Gate, Bite-Sized HTML Sub-Notes, Model Question Step-by-Step Reveal, and Shuffled Clone Variations.',
    scopingVideoUrl: 'https://www.youtube.com/watch?v=5MgBikgcWnY',
    scopingNotesMarkdown:
      'Connects SI Units & Vector Splitting to Newton’s First and Second Laws.',
    prerequisites: [
      {
        tempId: 'prereq-trig-1',
        title: 'Standard Sine & Cosine Values (0°, 30°, 60°, 90°) & SI Units',
        explanationMarkdown: 'sin 30° = 0.5, cos 60° = 0.5, 1 kg = 1000 g.',
        interactiveHtmlPayload:
          '<div style="padding:16px;background:#EFF6FF;border-radius:12px"><h3>Interactive Trig Triangle</h3><p>sin 30° = Opposite / Hypotenuse = 1 / 2</p></div>',
        carouselSlides: [
          {
            slideNumber: 1,
            heading: 'Essential Angles',
            bodyText: 'Always resolve tilted forces into F cos θ and F sin θ.',
            formulaOrVisual: 'sin 30° = 1/2 | cos 60° = 1/2',
          },
        ],
        requiredPassCount: 5,
        questionPool: [
          {
            tempId: 'pq-1',
            v2Format: 'single_mcq',
            cognitiveLevel: 1,
            promptText: 'What is sin 30°?',
            correctAnswer: '1/2',
            correctOptionIds: ['A'],
            options: [{ id: 'A', text: '1/2' }, { id: 'B', text: '1' }],
            assertionText: null,
            reasonText: null,
            matchPairs: [],
            stepByStepReveal: [],
            parentModelTempId: null,
            explanation: 'sin 30° = 0.5',
            hints: [],
            interactiveHtmlPayload: '',
            timeLimitSeconds: 45,
            linkedConceptTempIds: ['concept-1'],
          },
          {
            tempId: 'pq-2',
            v2Format: 'single_mcq',
            cognitiveLevel: 1,
            promptText: 'Convert 500 g to kg:',
            correctAnswer: '0.5 kg',
            correctOptionIds: ['A'],
            options: [{ id: 'A', text: '0.5 kg' }, { id: 'B', text: '5 kg' }],
            assertionText: null,
            reasonText: null,
            matchPairs: [],
            stepByStepReveal: [],
            parentModelTempId: null,
            explanation: '500 / 1000 = 0.5 kg',
            hints: [],
            interactiveHtmlPayload: '',
            timeLimitSeconds: 45,
            linkedConceptTempIds: ['concept-1'],
          },
          {
            tempId: 'pq-3',
            v2Format: 'single_mcq',
            cognitiveLevel: 1,
            promptText: 'What is cos 60°?',
            correctAnswer: '1/2',
            correctOptionIds: ['A'],
            options: [{ id: 'A', text: '1/2' }, { id: 'B', text: '0' }],
            assertionText: null,
            reasonText: null,
            matchPairs: [],
            stepByStepReveal: [],
            parentModelTempId: null,
            explanation: 'cos 60° = 1/2',
            hints: [],
            interactiveHtmlPayload: '',
            timeLimitSeconds: 45,
            linkedConceptTempIds: ['concept-1'],
          },
          {
            tempId: 'pq-4',
            v2Format: 'single_mcq',
            cognitiveLevel: 1,
            promptText: '1 Newton equals:',
            correctAnswer: '1 kg·m/s²',
            correctOptionIds: ['A'],
            options: [{ id: 'A', text: '1 kg·m/s²' }, { id: 'B', text: '1 g·cm/s²' }],
            assertionText: null,
            reasonText: null,
            matchPairs: [],
            stepByStepReveal: [],
            parentModelTempId: null,
            explanation: 'SI definition of Newton',
            hints: [],
            interactiveHtmlPayload: '',
            timeLimitSeconds: 45,
            linkedConceptTempIds: ['concept-1'],
          },
          {
            tempId: 'pq-5',
            v2Format: 'single_mcq',
            cognitiveLevel: 1,
            promptText: 'Net force of 20 N right and 5 N left is:',
            correctAnswer: '15 N right',
            correctOptionIds: ['A'],
            options: [{ id: 'A', text: '15 N right' }, { id: 'B', text: '25 N right' }],
            assertionText: null,
            reasonText: null,
            matchPairs: [],
            stepByStepReveal: [],
            parentModelTempId: null,
            explanation: '20 - 5 = 15 N',
            hints: [],
            interactiveHtmlPayload: '',
            timeLimitSeconds: 45,
            linkedConceptTempIds: ['concept-1'],
          },
        ],
      },
    ],
    units: [
      {
        tempId: 'concept-1',
        stageType: 'concept',
        sequenceOrder: 1,
        title: 'Newton’s Second Law & Net Unbalanced Force',
        summary: 'Acceleration equals Net Unbalanced Force divided by Mass (a = F_net / m).',
        subNotes: [
          {
            tempId: 'sub-1',
            subNoteType: 'video_note',
            title: 'Sub-Note 1: Why Only Net Force Causes Acceleration',
            youtubeUrl: 'https://www.youtube.com/watch?v=5MgBikgcWnY',
            interactiveHtmlPayload: '',
            carouselSlides: [],
            sequenceOrder: 1,
            estimatedMinutes: 6,
          },
          {
            tempId: 'sub-2',
            subNoteType: 'interactive_html',
            title: 'Sub-Note 2: Interactive Force-Friction Visualizer',
            youtubeUrl: null,
            interactiveHtmlPayload:
              '<div style="padding:16px;background:#F0FDFA;border:2px solid #0D9488;border-radius:12px"><h4>Interactive F_net Visualizer</h4><p>F_net = F_pull - f_friction → a = F_net / m</p></div>',
            carouselSlides: [],
            sequenceOrder: 2,
            estimatedMinutes: 5,
          },
        ],
        modelQuestion: {
          tempId: 'model-1',
          v2Format: 'model_archetype',
          cognitiveLevel: 2,
          promptText:
            'A 4 kg block is pulled with 28 N against 8 N friction. Find its acceleration.',
          correctAnswer: '5 m/s²',
          correctOptionIds: ['A'],
          options: [],
          assertionText: null,
          reasonText: null,
          matchPairs: [],
          stepByStepReveal: [
            {
              stepNumber: 1,
              title: 'Step 1: Find Net Force',
              formulaOrText: 'F_net = 28 N - 8 N = 20 N',
              explanation: 'Subtract opposing friction from pull force.',
            },
            {
              stepNumber: 2,
              title: 'Step 2: Divide by Mass',
              formulaOrText: 'a = 20 N / 4 kg = 5 m/s²',
              explanation: 'Apply Newton’s Second Law.',
            },
          ],
          parentModelTempId: null,
          explanation: 'a = (28 - 8) / 4 = 5 m/s².',
          hints: [],
          interactiveHtmlPayload: '',
          timeLimitSeconds: 60,
          linkedConceptTempIds: ['concept-1'],
        },
        cloneQuestions: [
          {
            tempId: 'clone-1',
            v2Format: 'single_mcq',
            cognitiveLevel: 2,
            promptText:
              'A 5 kg block is pulled with 35 N against 10 N friction. Find a:',
            correctAnswer: 'A',
            correctOptionIds: ['A'],
            options: [
              { id: 'A', text: '5 m/s²', linked_concept_id: 'concept-1' },
              {
                id: 'B',
                text: '7 m/s²',
                linked_concept_id: 'concept-1',
                misconception_note: 'Forgot to subtract 10 N friction!',
              },
            ],
            assertionText: null,
            reasonText: null,
            matchPairs: [],
            stepByStepReveal: [],
            parentModelTempId: 'model-1',
            explanation: '(35 - 10) / 5 = 5 m/s²',
            hints: [],
            interactiveHtmlPayload: '',
            timeLimitSeconds: 60,
            linkedConceptTempIds: ['concept-1'],
          },
          {
            tempId: 'clone-2',
            v2Format: 'multi_mcq',
            cognitiveLevel: 3,
            promptText:
              'Which changes double acceleration a = F_net / m? (Select all that apply)',
            correctAnswer: 'A,B',
            correctOptionIds: ['A', 'B'],
            options: [
              { id: 'A', text: 'Doubling F_net', linked_concept_id: 'concept-1' },
              { id: 'B', text: 'Halving mass m', linked_concept_id: 'concept-1' },
              {
                id: 'C',
                text: 'Doubling both F_net and m',
                linked_concept_id: 'concept-1',
                misconception_note: '2F / 2m leaves acceleration unchanged!',
              },
            ],
            assertionText: null,
            reasonText: null,
            matchPairs: [],
            stepByStepReveal: [],
            parentModelTempId: 'model-1',
            explanation: 'Doubling F_net or halving m doubles a.',
            hints: [],
            interactiveHtmlPayload: '',
            timeLimitSeconds: 60,
            linkedConceptTempIds: ['concept-1'],
          },
        ],
      },
    ],
    cumulativeQuestions: [],
    knowledgeGraphEdges: [
      {
        sourceConceptTempId: 'prereq-trig-1',
        targetConceptTempId: 'concept-1',
        edgeType: 'prerequisite_of',
        connectionExplanation: 'Vector splitting powers F_net calculation.',
        interactiveHtmlAnalogy: '',
      },
    ],
  },
  null,
  2
);

export default function TeacherLaptopWebStudioScreen() {
  const { width } = useWindowDimensions();
  const isDesktopWide = width >= 1024;

  // Left Pane State
  const [selectedSubjectIdx, setSelectedSubjectIdx] = useState<number>(0);
  const [selectedGrade, setSelectedGrade] =
    useState<StudentGradeLevel>('class_9');
  const [activeTab, setActiveTab] =
    useState<StudioWorkstationTab>('opus_importer');

  // Tab 1: Opus 5.5 Master Prompt & Bundle Importer State
  const [showMasterPrompt, setShowMasterPrompt] = useState<boolean>(false);
  const [rawBundleJson, setRawBundleJson] = useState<string>(
    SAMPLE_OPUS_BUNDLE_JSON
  );
  const [validationResult, setValidationResult] =
    useState<OpusBundleValidationResult | null>(null);
  const [bundleSaveFeedback, setBundleSaveFeedback] = useState<string | null>(
    null
  );

  // Tab 2: Interactive Sub-Note, Carousel & Stage 5 (60s) Designer State
  const [subNoteType, setSubNoteType] =
    useState<SubNoteType>('interactive_html');
  const [subNoteTitle, setSubNoteTitle] = useState<string>(
    'Sub-Note 2.1: Visualizing Net Force vs. Opposing Friction'
  );
  const [subNoteYoutubeUrl, setSubNoteYoutubeUrl] = useState<string>(
    'https://www.youtube.com/watch?v=5MgBikgcWnY'
  );
  const [subNoteHtmlPayload, setSubNoteHtmlPayload] = useState<string>(
    '<div style="padding:16px;background:#EFF6FF;border-left:4px solid #1E3A8A;border-radius:8px;">\n  <h3>Interactive Force Balance</h3>\n  <p>F_net = F_pull (28 N) - f_friction (8 N) = 20 N → a = 20 / 4 = 5 m/s²</p>\n</div>'
  );
  const [stage5TimerSeconds, setStage5TimerSeconds] = useState<string>('60');
  const [subNoteSavedMsg, setSubNoteSavedMsg] = useState<string | null>(null);

  // Tab 3: Model Question + 30x Clone Vault & Multi-Concept Mapper State
  const [questionFormat, setQuestionFormat] =
    useState<V2QuestionFormat>('multi_mcq');
  const [questionPromptText, setQuestionPromptText] = useState<string>(
    'A 3 kg robotics rover experiences a 24 N forward thrust and 6 N opposing friction. Which statements are true?'
  );
  const [step1RevealText, setStep1RevealText] = useState<string>(
    'Step 1: F_net = 24 N - 6 N = 18 N (Subtract opposing friction first)'
  );
  const [step2RevealText, setStep2RevealText] = useState<string>(
    'Step 2: a = F_net / m = 18 N / 3 kg = 6 m/s²'
  );
  const [taggedConceptIds, setTaggedConceptIds] = useState<string[]>([
    'concept-1',
  ]);
  const [wrongOptionTrapNote, setWrongOptionTrapNote] = useState<string>(
    'Concept Crack: Forgot to subtract 6 N friction before dividing by 3 kg mass!'
  );
  const [vaultSavedMsg, setVaultSavedMsg] = useState<string | null>(null);

  // Tab 4: Obsidian Knowledge Graph Edge Wiring State
  const [edgeSourceConcept, setEdgeSourceConcept] = useState<string>(
    'Physics: Newton’s Second Law (F_net = ma)'
  );
  const [edgeTargetConcept, setEdgeTargetConcept] = useState<string>(
    'Biology: Heart Blood Pressure & Vascular Resistance'
  );
  const [edgeRelationType, setEdgeRelationType] =
    useState<KnowledgeEdgeType>('analogy_to');
  const [edgeExplanation, setEdgeExplanation] = useState<string>(
    'Both systems obey Flow/Acceleration = Driving Push ÷ System Resistance.'
  );
  const [wiredEdgesList, setWiredEdgesList] = useState<
    Array<{
      id: string;
      source: string;
      target: string;
      type: KnowledgeEdgeType;
      note: string;
    }>
  >([
    {
      id: 'ke-1',
      source: 'Maths: Trigonometric Ratios (sin θ, cos θ)',
      target: 'Physics: Inclined Plane Resolution (mg sin θ)',
      type: 'prerequisite_of',
      note: 'Required to split gravity along and perpendicular to the ramp.',
    },
    {
      id: 'ke-2',
      source: 'Physics: Newton’s Second Law (a = F_net / m)',
      target: 'Electricity: Ohm’s Law (I = V / R)',
      type: 'analogy_to',
      note: 'Voltage acts like Force push; Resistance acts like Mass/Friction.',
    },
  ]);

  const activeSubject = STARTER_SUBJECTS[selectedSubjectIdx];

  const generatedOpusMasterPrompt = useMemo(() => {
    return buildOpusMasterPromptTemplate({
      targetGrade: selectedGrade,
      subjectTitle: activeSubject.title,
      chapterTitle: activeSubject.chapter1,
      cloneCountPerConcept: 30,
      prereqPoolSize: 50,
    });
  }, [activeSubject, selectedGrade]);

  const handleValidateOpusBundle = () => {
    setBundleSaveFeedback(null);
    const res = parseAndValidateOpusChapterBundle(rawBundleJson);
    setValidationResult(res);
  };

  const handleSaveValidatedBundle = async () => {
    if (!validationResult?.isValid || !validationResult.bundle) return;
    try {
      await AsyncStorage.setItem(
        STUDIO_SAVED_BUNDLES_KEY,
        JSON.stringify({
          savedAt: new Date().toISOString(),
          bundle: validationResult.bundle,
        })
      );
    } catch {
      // Ignore demo storage error
    }
    setBundleSaveFeedback(
      `✓ Saved "${validationResult.bundle.subjectTitle} — ${validationResult.bundle.chapterTitle}" (${validationResult.stats.prerequisiteQuestionCount} Prereq Qs, ${validationResult.stats.subNoteCount} Sub-Notes, ${validationResult.stats.totalCloneQuestionCount} Clone Qs, ${validationResult.stats.knowledgeEdgeCount} Brain Map Edges) to Knowledge Base!`
    );
  };

  const toggleConceptTag = (conceptId: string) => {
    setTaggedConceptIds((prev) =>
      prev.includes(conceptId)
        ? prev.length > 1
          ? prev.filter((id) => id !== conceptId)
          : prev
        : [...prev, conceptId]
    );
  };

  const handleAddKnowledgeEdge = () => {
    if (!edgeSourceConcept.trim() || !edgeTargetConcept.trim()) return;
    setWiredEdgesList((prev) => [
      {
        id: `ke-${Date.now()}`,
        source: edgeSourceConcept.trim(),
        target: edgeTargetConcept.trim(),
        type: edgeRelationType,
        note: edgeExplanation.trim(),
      },
      ...prev,
    ]);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Laptop Studio Command Bar */}
      <View style={styles.studioTopBar}>
        <View style={styles.studioBrandRow}>
          <View style={styles.studioIconBadge}>
            <Ionicons color={Colors.light.primary} name="laptop-outline" size={20}/>
          </View>
          <View>
            <ThemedText style={styles.studioBadgeText} variant="caption">
              SOLVMATE FOUNDER & TEACHER LAPTOP WEB STUDIO (1440PX WORKSTATION)
            </ThemedText>
            <ThemedText variant="sectionHeader">
              Knowledge Graph, Sub-Note HTML & 30x Clone Vault
            </ThemedText>
          </View>
        </View>

        {/* Class 8 / 9 / 10 Target Selector Pills */}
        <View style={styles.gradeSelectorRow}>
          {(
            [
              { id: 'class_8', label: 'Class 8' },
              { id: 'class_9', label: 'Class 9' },
              { id: 'class_10', label: 'Class 10' },
              { id: 'class_11', label: 'Plus-One' },
            ] as const
          ).map((g) => {
            const active = selectedGrade === g.id;
            return (
              <Pressable key={g.id} onPress={() => setSelectedGrade(g.id)}
                style={[styles.gradePill, active && styles.gradePillActive]}
              >
                <ThemedText style={active ? styles.gradePillTextActive : styles.secondaryText} variant="caption">
                  {g.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.outerScroll}>
        <View style={[styles.threePaneContainer, isDesktopWide && styles.threePaneDesktopRow]}>
          {/* =============================================================== */}
          {/* LEFT PANE (22%): SUBJECT, CHAPTER & 5-STAGE HIERARCHY NAVIGATOR */}
          {/* =============================================================== */}
          <Card style={[styles.leftPaneCard, isDesktopWide && styles.leftPaneDesktopWidth]}>
            <ThemedText style={styles.paneSectionLabel} variant="caption">
              1. SELECT SUBJECT (CHAPTER 1 SEED)
            </ThemedText>
            <View style={styles.subjectList}>
              {STARTER_SUBJECTS.map((subj, idx) => {
                const active = idx === selectedSubjectIdx;
                return (
                  <Pressable key={subj.id} onPress={() => setSelectedSubjectIdx(idx)}
                    style={[
                      styles.subjectItemBtn,
                      active && styles.subjectItemBtnActive,
                    ]}
                  >
                    <ThemedText style={active ? styles.primaryText : styles.defaultText} variant="bodySemiBold">
                      {subj.title}
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      {subj.chapter1}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <ThemedText style={styles.paneSectionLabel} variant="caption">
              2. CHAPTER KNOWLEDGE TREE NODES
            </ThemedText>
            <View style={styles.treeNodesList}>
              <View style={styles.treeNodeItem}>
                <Ionicons color={Colors.light.secondary} name="bulb-outline" size={16}/>
                <ThemedText variant="caption">
                  Brain Lab: How to Learn (Separate Track)
                </ThemedText>
              </View>
              <View style={styles.treeNodeItem}>
                <Ionicons color={Colors.light.primary} name="shield-checkmark-outline" size={16}/>
                <ThemedText variant="caption">
                  Stage 1: Prereq Carousel + 50-Q Pool (5/5 Gate)
                </ThemedText>
              </View>
              <View style={styles.treeNodeItem}>
                <Ionicons color={Colors.light.primary} name="layers-outline" size={16}/>
                <ThemedText variant="caption">
                  Stage 2: Bite-Sized Sub-Notes + Model Q + 30x Clones
                </ThemedText>
              </View>
              <View style={styles.treeNodeItem}>
                <Ionicons color={Colors.light.primary} name="construct-outline" size={16}/>
                <ThemedText variant="caption">
                  Stage 3: Step-by-Step Procedure Recipes
                </ThemedText>
              </View>
              <View style={styles.treeNodeItem}>
                <Ionicons color={Colors.light.secondary} name="git-network-outline" size={16}/>
                <ThemedText variant="caption">
                  Stage 4: Eagle-Eye Analogies + 3D Canvas
                </ThemedText>
              </View>
              <View style={styles.treeNodeItem}>
                <Ionicons color={Colors.light.warning} name="hourglass-outline" size={16}/>
                <ThemedText variant="caption">
                  Stage 5: Evidence & Reference Vault (60s Timer)
                </ThemedText>
              </View>
            </View>
          </Card>

          {/* =============================================================== */}
          {/* CENTER PANE (50%): 4-TAB AUTHORING & OPUS 5.5 WORKSTATION       */}
          {/* =============================================================== */}
          <Card style={[styles.centerPaneCard, isDesktopWide && styles.centerPaneDesktopWidth]}>
            {/* 4 Workstation Tabs */}
            <View style={styles.workstationTabsRow}>
              {(
                [
                  { id: 'opus_importer', label: '⚡ 1. Opus 5.5 Importer' },
                  { id: 'subnote_html_designer', label: '🎨 2. Sub-Note & HTML' },
                  { id: 'model_clone_vault', label: '🔬 3. Model Q & Clones' },
                  { id: 'knowledge_graph_wiring', label: '🕸️ 4. Brain Map Edges' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <Pressable key={tab.id} onPress={() => setActiveTab(tab.id)}
                    style={[
                      styles.workstationTabBtn,
                      active && styles.workstationTabBtnActive,
                    ]}
                  >
                    <ThemedText style={active ? styles.primaryText : styles.secondaryText} variant="caption">
                      {tab.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            {/* TAB 1: 1-CLICK OPUS 5.5 JSON + INTERACTIVE HTML BUNDLE IMPORTER */}
            {activeTab === 'opus_importer' ? (
              <View style={styles.tabBodyStack}>
                <View style={styles.rowBetween}>
                  <View style={styles.flexOne}>
                    <ThemedText variant="sectionHeader">
                      ⚡ 1-Click Claude Opus 5.5 Chapter & 30x Clone Importer
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Generate entire chapters (Prerequisite 50-Q pools, HTML
                      Sub-Notes, Model Question Step Reveals, and 30x Clones) in
                      Opus 5.5 and import them here in 1 click!
                    </ThemedText>
                  </View>
                  <Button onPress={() => setShowMasterPrompt((prev) => !prev)}
                    title={
                      showMasterPrompt
                        ? 'Hide Opus 5.5 Master Prompt'
                        : '📋 View Opus 5.5 Master Prompt'
                    }
                    variant="outline"
                  />
                </View>

                {showMasterPrompt ? (
                  <View style={styles.promptTemplateBox}>
                    <ThemedText style={styles.primaryText} variant="caption">
                      COPY & PASTE THIS PROMPT INTO CLAUDE OPUS 5.5:
                    </ThemedText>
                    <TextInput editable={false} multiline style={styles.codeTextAreaSmall} value={generatedOpusMasterPrompt}/>
                  </View>
                ) : null}

                <View style={styles.rowBetween}>
                  <ThemedText variant="bodySemiBold">
                    Paste Opus 5.5 JSON + HTML Bundle Below:
                  </ThemedText>
                  <Button onPress={() => {
                      setRawBundleJson(SAMPLE_OPUS_BUNDLE_JSON);
                      setValidationResult(
                        parseAndValidateOpusChapterBundle(SAMPLE_OPUS_BUNDLE_JSON)
                      );
                    }}
                    title="Load Sample Class 9 Physics Bundle"
                    variant="secondary"
                  />
                </View>

                <TextInput multiline onChangeText={setRawBundleJson} placeholder="Paste SOLVMATE_OPUS_BUNDLE_V2 JSON here..." placeholderTextColor={Colors.light.textSubdued} style={styles.codeTextAreaLarge} value={rawBundleJson}/>

                <View style={styles.rowBetween}>
                  <Button onPress={handleValidateOpusBundle} title="🔍 Validate Opus 5.5 Bundle" variant="outline"/>
                  <Button disabled={!validationResult?.isValid} onPress={handleSaveValidatedBundle} title="🚀 Import & Save Full Chapter to Knowledge Base" variant="primary"/>
                </View>

                {validationResult ? (
                  <View style={[styles.validationBox, validationResult.isValid ? styles.validationPass : styles.validationFail]}>
                    <ThemedText style={validationResult.isValid ? styles.successText : styles.errorText} variant="bodySemiBold">
                      {validationResult.isValid
                        ? '✓ Bundle Validated — Ready for 1-Click Import!'
                        : `✗ Validation Failed (${validationResult.errors.length} error(s))`}
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Stats: {validationResult.stats.prerequisiteCount} Prereq(s) (
                      {validationResult.stats.prerequisiteQuestionCount} Pool Qs)
                      • {validationResult.stats.conceptUnitCount} Concept Unit(s)
                      • {validationResult.stats.subNoteCount} Sub-Note(s) •{' '}
                      {validationResult.stats.totalCloneQuestionCount} Clone Qs •{' '}
                      {validationResult.stats.knowledgeEdgeCount} Brain Map Edge(s)
                    </ThemedText>
                    {validationResult.errors.map((err, i) => (
                      <ThemedText key={i} style={styles.errorText} variant="caption">
                        • {err}
                      </ThemedText>
                    ))}
                  </View>
                ) : null}

                {bundleSaveFeedback ? (
                  <View style={[styles.validationBox, styles.validationPass]}>
                    <ThemedText style={styles.successText} variant="bodySemiBold">
                      {bundleSaveFeedback}
                    </ThemedText>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* TAB 2: BITE-SIZED SUB-NOTE, CAROUSEL & INTERACTIVE HTML DESIGNER */}
            {activeTab === 'subnote_html_designer' ? (
              <View style={styles.tabBodyStack}>
                <ThemedText variant="sectionHeader">
                  🎨 Bite-Sized Sub-Note, Carousel & Stage 5 (60s) Designer
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Every concept is broken into separate sequential Sub-Notes so
                  students never see an overwhelming wall of text.
                </ThemedText>

                <View style={styles.gradeSelectorRow}>
                  {(
                    [
                      { id: 'video_note', label: '🎥 Video Sub-Note' },
                      { id: 'interactive_html', label: '⚡ Opus HTML5 Slide' },
                      { id: 'carousel_pdf', label: '📑 Colorful Carousel/PDF' },
                      { id: 'model_question_reveal', label: '🛡️ Stage 5 (60s Card)' },
                    ] as const
                  ).map((item) => {
                    const active = subNoteType === item.id;
                    return (
                      <Pressable key={item.id} onPress={() => setSubNoteType(item.id)}
                        style={[
                          styles.gradePill,
                          active && styles.gradePillActive,
                        ]}
                      >
                        <ThemedText style={active ? styles.gradePillTextActive : styles.secondaryText} variant="caption">
                          {item.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                <ThemedText variant="bodySemiBold">Sub-Note Title</ThemedText>
                <TextInput onChangeText={setSubNoteTitle} style={styles.singleInput} value={subNoteTitle}/>

                {subNoteType === 'video_note' ? (
                  <>
                    <ThemedText variant="bodySemiBold">
                      YouTube Lecture URL (Plays inside Solvmate Cinema Player)
                    </ThemedText>
                    <TextInput onChangeText={setSubNoteYoutubeUrl} style={styles.singleInput} value={subNoteYoutubeUrl}/>
                  </>
                ) : null}

                {subNoteType === 'model_question_reveal' ? (
                  <>
                    <ThemedText variant="bodySemiBold">
                      Stage 5 Reference Deep-Study Countdown (Minimum 60 Seconds)
                    </ThemedText>
                    <TextInput keyboardType="numeric" onChangeText={setStage5TimerSeconds} style={styles.singleInput} value={stage5TimerSeconds}/>
                  </>
                ) : null}

                <ThemedText variant="bodySemiBold">
                  Interactive HTML5 / SVG / Carousel Payload (Live Preview on
                  Right →)
                </ThemedText>
                <TextInput multiline onChangeText={setSubNoteHtmlPayload} style={styles.codeTextAreaLarge} value={subNoteHtmlPayload}/>

                <Button onPress={() =>
                    setSubNoteSavedMsg(
                      `✓ Saved "${subNoteTitle}" (${subNoteType}) to ${activeSubject.title}!`
                    )
                  }
                  title="💾 Save Sub-Note to Concept Flow"
                  variant="primary"
                />

                {subNoteSavedMsg ? (
                  <View style={[styles.validationBox, styles.validationPass]}>
                    <ThemedText style={styles.successText} variant="bodySemiBold">
                      {subNoteSavedMsg}
                    </ThemedText>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* TAB 3: MODEL QUESTION + 30x CLONE VAULT & MULTI-CONCEPT MAPPER */}
            {activeTab === 'model_clone_vault' ? (
              <View style={styles.tabBodyStack}>
                <ThemedText variant="sectionHeader">
                  🔬 Model Question Reveal + 30x Clone Question Vault
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Map every question to 1 Concept (Concept Practice) or 2+
                  Concepts (Cumulative 1..N Integration), and tag every wrong
                  option with its Concept Crack note!
                </ThemedText>

                {/* Question Format Picker */}
                <View style={styles.gradeSelectorRow}>
                  {(
                    [
                      { id: 'model_archetype', label: '🔬 Model Q (Step Reveal)' },
                      { id: 'single_mcq', label: 'Single MCQ' },
                      { id: 'multi_mcq', label: 'Multi-Correct MCQ' },
                      { id: 'assertion_reason', label: 'Assertion-Reason' },
                      { id: 'match_nodes', label: 'Match Nodes' },
                    ] as const
                  ).map((f) => {
                    const active = questionFormat === f.id;
                    return (
                      <Pressable key={f.id} onPress={() => setQuestionFormat(f.id)}
                        style={[
                          styles.gradePill,
                          active && styles.gradePillActive,
                        ]}
                      >
                        <ThemedText style={active ? styles.gradePillTextActive : styles.secondaryText} variant="caption">
                          {f.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Root Concept Mapping Checkboxes (1 Concept vs. 2+ Cumulative) */}
                <View style={styles.conceptRoutingBox}>
                  <ThemedText style={styles.primaryText} variant="caption">
                    ROOT CONCEPT MAPPING •{' '}
                    {taggedConceptIds.length === 1
                      ? 'AUTO-ROUTES TO: SINGLE-CONCEPT CLONE POOL'
                      : `AUTO-ROUTES TO: CUMULATIVE INTEGRATION QUIZ (${taggedConceptIds.length} CONCEPTS COMBINED)`}
                  </ThemedText>
                  <View style={styles.gradeSelectorRow}>
                    {[
                      { id: 'concept-1', label: 'C1: Inertia & Frames' },
                      { id: 'concept-2', label: 'C2: F_net = ma & Friction' },
                      { id: 'concept-3', label: 'C3: Inclined Planes (mg sinθ)' },
                    ].map((c) => {
                      const checked = taggedConceptIds.includes(c.id);
                      return (
                        <Pressable key={c.id} onPress={() => toggleConceptTag(c.id)}
                          style={[
                            styles.gradePill,
                            checked && styles.gradePillActive,
                          ]}
                        >
                          <ThemedText style={checked ? styles.gradePillTextActive : styles.secondaryText} variant="caption">
                            {checked ? '✓ ' : '+ '}
                            {c.label}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <ThemedText variant="bodySemiBold">Question Prompt</ThemedText>
                <TextInput multiline onChangeText={setQuestionPromptText} style={styles.codeTextAreaSmall} value={questionPromptText}/>

                <ThemedText variant="bodySemiBold">
                  Model Question Step-by-Step Reveal Lines
                </ThemedText>
                <TextInput onChangeText={setStep1RevealText} style={styles.singleInput} value={step1RevealText}/>
                <TextInput onChangeText={setStep2RevealText} style={styles.singleInput} value={step2RevealText}/>

                <ThemedText variant="bodySemiBold">
                  Pre-Seeded Wrong Option &ldquo;Concept Crack&rdquo; Diagnostic
                  Note
                </ThemedText>
                <TextInput onChangeText={setWrongOptionTrapNote} style={styles.singleInput} value={wrongOptionTrapNote}/>

                <Button onPress={() => setVaultSavedMsg(
                      `✓ Registered Question (${questionFormat}) mapped to [${taggedConceptIds.join(
                        ', '
                      )}] in Knowledge Vault!`
                    )
                  }
                  title="➕ Register Question in Knowledge Vault"
                  variant="primary"
                />

                {vaultSavedMsg ? (
                  <View style={[styles.validationBox, styles.validationPass]}>
                    <ThemedText style={styles.successText} variant="bodySemiBold">
                      {vaultSavedMsg}
                    </ThemedText>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* TAB 4: OBSIDIAN SECOND-BRAIN KNOWLEDGE GRAPH WIRING */}
            {activeTab === 'knowledge_graph_wiring' ? (
              <View style={styles.tabBodyStack}>
                <ThemedText variant="sectionHeader">
                  🕸️ Obsidian Second-Brain Neural Edge Connector
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Wire directed connections between concepts so when a student
                  finishes a lesson, their Second-Brain Neural Graph animates how
                  the new topic connects to old concepts!
                </ThemedText>

                <ThemedText variant="bodySemiBold">
                  Upstream / Source Concept Node
                </ThemedText>
                <TextInput onChangeText={setEdgeSourceConcept} style={styles.singleInput} value={edgeSourceConcept}/>

                <ThemedText variant="bodySemiBold">
                  Connection Relationship Type
                </ThemedText>
                <View style={styles.gradeSelectorRow}>
                  {(
                    [
                      { id: 'prerequisite_of', label: 'Prerequisite Of →' },
                      { id: 'builds_on', label: 'Builds On →' },
                      { id: 'analogy_to', label: 'Analogy To ↔' },
                      { id: 'cross_subject_link', label: 'Cross-Subject Link ↔' },
                    ] as const
                  ).map((rel) => {
                    const active = edgeRelationType === rel.id;
                    return (
                      <Pressable key={rel.id} onPress={() => setEdgeRelationType(rel.id)}
                        style={[
                          styles.gradePill,
                          active && styles.gradePillActive,
                        ]}
                      >
                        <ThemedText style={active ? styles.gradePillTextActive : styles.secondaryText} variant="caption">
                          {rel.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                <ThemedText variant="bodySemiBold">
                  Downstream / Target Concept Node
                </ThemedText>
                <TextInput onChangeText={setEdgeTargetConcept} style={styles.singleInput} value={edgeTargetConcept}/>

                <ThemedText variant="bodySemiBold">
                  3D Synthesis Explanation Shown to Student
                </ThemedText>
                <TextInput onChangeText={setEdgeExplanation} style={styles.singleInput} value={edgeExplanation}/>

                <Button onPress={handleAddKnowledgeEdge} title="🔗 Wire Neural Edge into Second-Brain Graph" variant="primary"/>

                <View style={styles.edgesList}>
                  {wiredEdgesList.map((edge) => (
                    <View key={edge.id} style={styles.edgeCardItem}>
                      <ThemedText style={styles.primaryText} variant="caption">
                        {edge.type.toUpperCase()}
                      </ThemedText>
                      <ThemedText variant="bodySemiBold">
                        {edge.source} ⟶ {edge.target}
                      </ThemedText>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        {edge.note}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
          </Card>

          {/* =============================================================== */}
          {/* RIGHT PANE (28%): LIVE STUDENT MOBILE PHONE SIMULATOR PREVIEW   */}
          {/* =============================================================== */}
          <Card style={[styles.rightPaneCard, isDesktopWide && styles.rightPaneDesktopWidth]}>
            <View style={styles.rowBetween}>
              <ThemedText style={styles.paneSectionLabel} variant="caption">
                📱 LIVE STUDENT MOBILE PREVIEW
              </ThemedText>
              <View style={styles.liveBadge}>
                <ThemedText style={styles.liveBadgeText} variant="caption">
                  {selectedGrade.replace('_', ' ').toUpperCase()}
                </ThemedText>
              </View>
            </View>

            {/* Simulated Mobile Phone Screen Frame */}
            <View style={styles.phoneSimulatorFrame}>
              {/* Simulated Student Compact Top Bar */}
              <View style={styles.simPhoneTopBar}>
                <ThemedText style={styles.primaryText} variant="caption">
                  2h 00m Goal • 65%
                </ThemedText>
                <ThemedText style={styles.secondaryAccent} variant="caption">
                  25m: 18:40 🔥12
                </ThemedText>
              </View>

              <View style={styles.simPhoneBody}>
                <ThemedText style={styles.secondaryAccent} variant="caption">
                  {activeSubject.title.toUpperCase()} • LIVE PREVIEW
                </ThemedText>
                <ThemedText variant="bodySemiBold">{subNoteTitle}</ThemedText>

                <View style={styles.simHtmlRenderBox}>
                  <ThemedText style={styles.primaryText} variant="caption">
                    ⚡ Interactive HTML / Formula Preview:
                  </ThemedText>
                  <ThemedText variant="caption">
                    {subNoteHtmlPayload.replace(/<[^>]+>/g, ' ').trim()}
                  </ThemedText>
                </View>

                <View style={styles.simModelStepBox}>
                  <ThemedText style={styles.secondaryAccent} variant="caption">
                    🔬 Model Question Step-by-Step Reveal:
                  </ThemedText>
                  <ThemedText variant="caption">{step1RevealText}</ThemedText>
                  <ThemedText variant="caption">{step2RevealText}</ThemedText>
                </View>

                <View style={styles.simCrackBox}>
                  <ThemedText style={styles.errorText} variant="caption">
                    🚨 {wrongOptionTrapNote}
                  </ThemedText>
                </View>
              </View>
            </View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  flexOne: {
    flex: 1,
  },
  studioTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  studioBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  studioIconBadge: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studioBadgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  gradeSelectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  gradePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  gradePillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  gradePillTextActive: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  outerScroll: {
    padding: Spacing.md,
    maxWidth: 1440,
    width: '100%',
    alignSelf: 'center',
  },
  threePaneContainer: {
    gap: Spacing.md,
  },
  threePaneDesktopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  leftPaneCard: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  leftPaneDesktopWidth: {
    width: '22%',
  },
  centerPaneCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  centerPaneDesktopWidth: {
    width: '50%',
  },
  rightPaneCard: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  rightPaneDesktopWidth: {
    width: '26%',
  },
  paneSectionLabel: {
    color: Colors.light.secondary,
    fontWeight: '700',
    marginTop: Spacing.xs,
  },
  subjectList: {
    gap: Spacing.xs,
  },
  subjectItemBtn: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
    gap: 2,
  },
  subjectItemBtnActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  treeNodesList: {
    gap: Spacing.xs,
  },
  treeNodeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: Spacing.xs,
  },
  workstationTabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    paddingBottom: Spacing.sm,
  },
  workstationTabBtn: {
    flex: 1,
    minWidth: 120,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
  },
  workstationTabBtnActive: {
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  tabBodyStack: {
    gap: Spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  promptTemplateBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    gap: Spacing.xs,
  },
  singleInput: {
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    ...Typography.body,
  },
  codeTextAreaSmall: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    textAlignVertical: 'top',
    fontFamily: 'monospace',
    fontSize: 12,
  },
  codeTextAreaLarge: {
    minHeight: 190,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    textAlignVertical: 'top',
    fontFamily: 'monospace',
    fontSize: 12,
  },
  validationBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: 4,
  },
  validationPass: {
    backgroundColor: Colors.light.successBg,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  validationFail: {
    backgroundColor: Colors.light.errorBg,
    borderWidth: 1,
    borderColor: Colors.light.error,
  },
  conceptRoutingBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    gap: Spacing.xs,
  },
  edgesList: {
    gap: Spacing.xs,
  },
  edgeCardItem: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.secondary,
    gap: 2,
  },
  liveBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  liveBadgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  phoneSimulatorFrame: {
    borderWidth: 3,
    borderColor: Colors.light.textPrimary,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.background,
    overflow: 'hidden',
  },
  simPhoneTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 8,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  simPhoneBody: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  simHtmlRenderBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.primaryLight,
    gap: 4,
  },
  simModelStepBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.secondaryLight,
    gap: 2,
  },
  simCrackBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccent: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  defaultText: {
    color: Colors.light.textPrimary,
  },
  successText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});