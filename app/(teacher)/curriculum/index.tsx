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
const BRAIN_LAB_AUTHORING_STORAGE_KEY =
  '@solvmate:v2_brain_lab_authoring_modules';

import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';
import { StickyNoteVisualType } from '@/lib/habit/duolingo-path-compiler';

export type StudioCurriculumTrack =
  | 'track_a_entrance_curriculum'
  | 'track_b_how_to_learn'
  | 'track_c_duolingo_path';

type StudioWorkstationTab =
  | 'opus_importer'
  | 'subnote_html_designer'
  | 'model_clone_vault'
  | 'knowledge_graph_wiring';

type BrainLabSubTab = 'masterclass' | 'reinforcement_drills';

const STARTER_SUBJECTS = [
  {
    id: 'subj-phys',
    title: 'Physics',
    chapter1: 'Chapter 1: Units, Measurements & Motion',
  },
  {
    id: 'subj-chem',
    title: 'Chemistry',
    chapter1: 'Chapter 1: Basic Concepts of Matter & Atoms',
  },
  {
    id: 'subj-bio',
    title: 'Biology',
    chapter1: 'Chapter 1: The Living World & Cell Systems',
  },
  {
    id: 'subj-math',
    title: 'Mathematics',
    chapter1: 'Chapter 1: Sets, Relations & Trig Foundations',
  },
] as const;

interface TeacherBrainLabDraftModule {
  id: string;
  weekNumber: number;
  badgeTitle: string;
  title: string;
  summary: string;
  youtubeUrl: string;
  keyStep1: string;
  keyStep2: string;
  keyStep3: string;
  quickCheckQuestion: string;
  quickCheckOption0: string;
  quickCheckOption1: string;
  quickCheckOption2: string;
  correctOptionIndex: number;
  drills: Array<{
    dayNumber: 1 | 2 | 3 | 4 | 5;
    dayTitle: string;
    entranceSubjectTag: string;
    exerciseTypeLabel: string;
    scenarioPrompt: string;
    option0: string;
    option1: string;
    option2: string;
    correctIndex: number;
    skillReflexTakeaway: string;
  }>;
}

const DEFAULT_BRAIN_LAB_MODULE: TeacherBrainLabDraftModule = {
  id: 'meta-mod-1',
  weekNumber: 1,
  badgeTitle: '🧠 Skill 1: 2D-to-3D Mind Architect',
  title: 'Turning 2D Textbook Paragraphs into a 3D Cause-Effect Network',
  summary:
    'Learn how to extract Cause → Mechanism → Effect nodes, then complete 5-Day Skill Reinforcement Drills using high-yield Entrance concepts!',
  youtubeUrl: 'https://www.youtube.com/watch?v=5MgBikgcWnY',
  keyStep1:
    'Step 1: Strip away filler words and circle only the active physical or biological variables.',
  keyStep2:
    'Step 2: Wire directed arrows showing [Driving Cause] → [System Opposition] → [Net Effect].',
  keyStep3:
    'Step 3: Anchor the new 3D triangle to an everyday system you already know.',
  quickCheckQuestion:
    'Why do we convert a 2D textbook paragraph into a 3D node-and-arrow web before memorizing formulas?',
  quickCheckOption0:
    'Because long-term memory locks in cause-and-effect relationships between nodes, not page order',
  quickCheckOption1: 'Because drawing boxes takes up more time',
  quickCheckOption2: 'So we can memorize every word in the paragraph verbatim',
  correctOptionIndex: 0,
  drills: [
    {
      dayNumber: 1,
      dayTitle: 'Day 1 Drill: Physics Force-Friction Node Extraction',
      entranceSubjectTag: 'PHYSICS ENTRANCE POINT • NEWTON’S SECOND LAW',
      exerciseTypeLabel: '2D-to-3D Node Extractor',
      scenarioPrompt:
        'Paragraph: "When a 30 N forward thrust acts on a 5 kg block across a rough surface with 10 N kinetic friction, the block accelerates at 4 m/s²." Which 3D causal chain correctly extracts this paragraph?',
      option0:
        '[Cause: 30N Pull - 10N Friction = 20N Net Force] → [Opposition: 5kg Mass] → [Effect: 4 m/s² Acceleration]',
      option1: '[Cause: 5kg Mass] → [Opposition: 4 m/s²] → [Effect: 30N Pull]',
      option2: '[Cause: 30N + 10N = 40N] → [Effect: 8 m/s² Acceleration]',
      correctIndex: 0,
      skillReflexTakeaway:
        'Reflex Locked: Always group (Driving Push - Opposing Friction) as the single Net Cause node!',
    },
    {
      dayNumber: 2,
      dayTitle: 'Day 2 Drill: Biology Osmosis & Cell Turgor Chain',
      entranceSubjectTag: 'BIOLOGY ENTRANCE POINT • CELL TRANSPORT',
      exerciseTypeLabel: '2D-to-3D Node Extractor',
      scenarioPrompt:
        'Paragraph: "Placing a plant cell in a hypotonic solution causes water to enter across the semi-permeable membrane, building turgor pressure against the rigid cell wall." Pick the exact 3D causal web:',
      option0:
        '[Cause: Higher Water Potential Outside (Hypotonic)] → [Mechanism: Endosmosis Across Membrane] → [Effect: Turgor Pressure Against Cell Wall]',
      option1: '[Cause: Cell Wall Breaks] → [Effect: Hypotonic Solution Forms]',
      option2: '[Cause: Exosmosis] → [Effect: Plasmolysis Shrinkage]',
      correctIndex: 0,
      skillReflexTakeaway:
        'Reflex Locked: In Biology, always wire [Concentration Gradient] → [Membrane Direction] → [Structural Pressure]!',
    },
    {
      dayNumber: 3,
      dayTitle: 'Day 3 Drill: Chemistry Atomic Radius Trend Web',
      entranceSubjectTag: 'CHEMISTRY ENTRANCE POINT • PERIODIC TRENDS',
      exerciseTypeLabel: '2D-to-3D Node Extractor',
      scenarioPrompt:
        'Moving left to right across a Period, atomic radius decreases. How do you wire the 3D cause-and-effect nodes in your head?',
      option0:
        '[Cause: +1 Proton Added to Same Shell] → [Mechanism: Higher Effective Nuclear Charge (Z_eff) Pull] → [Effect: Valence Electron Cloud Pulled Closer]',
      option1: '[Cause: New Electron Shells Added] → [Effect: Atom Gets Larger]',
      option2: '[Cause: Shielding Increases Rapidly] → [Effect: Radius Expands]',
      correctIndex: 0,
      skillReflexTakeaway:
        'Reflex Locked: Never mug up periodic trends—wire [Nuclear Charge vs. Shell Count] → [Electrostatic Pull]!',
    },
    {
      dayNumber: 4,
      dayTitle: 'Day 4 Drill: Maths Trigonometric Component Split',
      entranceSubjectTag: 'MATHS & PHYSICS POINT • VECTOR RESOLUTION',
      exerciseTypeLabel: '20-Second Entrance Trap Spotter',
      scenarioPrompt:
        'A ramp makes angle θ with the horizontal floor. Gravity mg pulls straight down. Which 3D mental rule prevents swapping sin θ and cos θ?',
      option0:
        'Test θ = 0° (flat floor): at 0°, sliding pull down the ramp is 0, and sin 0° = 0 — so down-ramp MUST be mg sin θ!',
      option1: 'Always guess mg cos θ for every ramp direction',
      option2: 'Memorize page numbers from the textbook',
      correctIndex: 0,
      skillReflexTakeaway:
        'Reflex Locked: Extreme-angle testing (θ = 0° or 90°) verifies any 3D physics diagram in 5 seconds!',
    },
    {
      dayNumber: 5,
      dayTitle: 'Day 5 Drill: Cross-Subject Master Synthesis',
      entranceSubjectTag: 'HIGH-YIELD SYNTHESIS • FLUIDS, CIRCUITS & MOTION',
      exerciseTypeLabel: 'Cross-Chapter 3D Bridge',
      scenarioPrompt:
        'Final Day 5 Skill Lock: What single 3D equation skeleton unites Acceleration (a = F_net/m), Electric Current (I = V/R), and Heat Flow?',
      option0:
        'Rate of Flow / Change = (Net Driving Potential or Push) ÷ (System Inertia or Resistance)',
      option1: 'Every chapter uses a completely unrelated random rule',
      option2: 'Flow = Resistance × Opposition',
      correctIndex: 0,
      skillReflexTakeaway:
        '100% Skill Familiarity Achieved! You now automatically convert 2D text into 3D networks.',
    },
  ],
};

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
          '<div style="padding:16px;background:aliceblue;border-radius:12px"><h3>Interactive Trig Triangle</h3><p>sin 30° = Opposite / Hypotenuse = 1 / 2</p></div>',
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
            options: [
              { id: 'A', text: '1/2' },
              { id: 'B', text: '1' },
            ],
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
            options: [
              { id: 'A', text: '0.5 kg' },
              { id: 'B', text: '5 kg' },
            ],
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
        ],
      },
    ],
    units: [
      {
        tempId: 'concept-1',
        stageType: 'concept',
        sequenceOrder: 1,
        title: 'Newton’s Second Law & Net Unbalanced Force',
        summary:
          'Acceleration equals Net Unbalanced Force divided by Mass (a = F_net / m).',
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
              '<div style="padding:16px;background:mintcream;border:2px solid teal;border-radius:12px"><h4>Interactive F_net Visualizer</h4><p>F_net = F_pull - f_friction → a = F_net / m</p></div>',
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

  // Track Selector: Track A vs Track B vs Track C
  const [activeTrack, setActiveTrack] = useState<StudioCurriculumTrack>(
    'track_a_entrance_curriculum'
  );

  // Solvmate Live Store Connection
  const liveStore = useSolvmateLiveStore();

  // Track C (Duolingo Path & Sticky-Note Visual Composer) State
  const [globalBannerDraft, setGlobalBannerDraft] = useState<string>(
    liveStore.globalFounderAnnouncement
  );
  const [bannerFeedback, setBannerFeedback] = useState<string | null>(null);

  const [stickyTargetNodeId, setStickyTargetNodeId] = useState<string>(
    liveStore.masterPathNodes[0]?.id ?? 'node-b1-skill-loop'
  );
  const [stickyVisualType, setStickyVisualType] =
    useState<StickyNoteVisualType>('yellow_tip');
  const [stickyTitle, setStickyTitle] = useState<string>('');
  const [stickyBody, setStickyBody] = useState<string>('');
  const [stickyDiagramFormula, setStickyDiagramFormula] = useState<string>('');
  const [stickyFeedback, setStickyFeedback] = useState<string | null>(null);

  const handleUpdateGlobalBanner = () => {
    liveStore.actions.setGlobalFounderAnnouncement(globalBannerDraft);
    setBannerFeedback(
      'Global announcement banner published live to all student screens!'
    );
    setTimeout(() => setBannerFeedback(null), 3000);
  };

  const handlePinStickyNote = () => {
    if (!stickyTitle.trim() || !stickyBody.trim()) {
      setStickyFeedback(
        'Please enter both a title and body text for the sticky note.'
      );
      return;
    }

    liveStore.actions.addTeacherStickyNote({
      id: `sticky-${Date.now()}`,
      attachedToMasterNodeId: stickyTargetNodeId,
      targetGrade: 'all',
      targetStudentId: null,
      noteType: stickyVisualType,
      authorLabel: 'Dr. Anand (Academic Director)',
      title: stickyTitle.trim(),
      bodyText: stickyBody.trim(),
      diagramFormulaOrSvgText: stickyDiagramFormula.trim() || null,
      audioDurationSeconds:
        stickyVisualType === 'audio_15s_voice' ? 15 : null,
      audioTranscriptPreview: null,
      createdAt: new Date().toISOString(),
    });

    setStickyTitle('');
    setStickyBody('');
    setStickyDiagramFormula('');
    setStickyFeedback('Sticky note pinned to stepping stone successfully!');
    setTimeout(() => setStickyFeedback(null), 3500);
  };

  // Track B ("How to Learn" Studio) State
  const [brainLabSubTab, setBrainLabSubTab] =
    useState<BrainLabSubTab>('masterclass');
  const [brainLabModule, setBrainLabModule] =
    useState<TeacherBrainLabDraftModule>(DEFAULT_BRAIN_LAB_MODULE);
  const [selectedDrillDayIndex, setSelectedDrillDayIndex] =
    useState<number>(0);
  const [brainLabSaveFeedback, setBrainLabSaveFeedback] =
    useState<string | null>(null);

  // Track A (Entrance High-Yield Curriculum Studio) State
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

  // Tab 2: Sub-Note Designer + Entrance High-Yield Point State
  const [subNoteType, setSubNoteType] =
    useState<SubNoteType>('interactive_html');
  const [subNoteTitle, setSubNoteTitle] = useState<string>(
    'Sub-Note 2.1: Visualizing Net Force vs. Opposing Friction'
  );
  const [subNoteHighYieldPoint, setSubNoteHighYieldPoint] = useState<string>(
    'NEET/JEE High-Yield Point: Opposing friction force f_k must be subtracted from F_pull before dividing by mass m to calculate acceleration.'
  );
  const [subNoteYoutubeUrl, setSubNoteYoutubeUrl] = useState<string>(
    'https://www.youtube.com/watch?v=5MgBikgcWnY'
  );
  const [subNoteHtmlPayload, setSubNoteHtmlPayload] = useState<string>(
    '<div style="padding:16px;background:aliceblue;border-left:4px solid navy;border-radius:8px;">\n  <h3>Interactive Force Balance</h3>\n  <p>F_net = F_pull (28 N) - f_friction (8 N) = 20 N → a = 20 / 4 = 5 m/s²</p>\n</div>'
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

  const handleSaveBrainLabModule = async () => {
    try {
      await AsyncStorage.setItem(
        BRAIN_LAB_AUTHORING_STORAGE_KEY,
        JSON.stringify({
          savedAt: new Date().toISOString(),
          module: brainLabModule,
        })
      );
    } catch {
      // Ignore demo storage error
    }
    setBrainLabSaveFeedback(
      `✓ Saved Week ${brainLabModule.weekNumber} Masterclass + 5-Day Skill Drills (${brainLabModule.drills.length} Drills on Entrance Concepts) to Brain Lab Knowledge Base!`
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

  const currentDrill = brainLabModule.drills[selectedDrillDayIndex];

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Studio Command Bar with Founder/Admin Identity & Track Switcher */}
      <View style={styles.studioTopBar}>
        <View style={styles.studioBrandRow}>
          <View style={styles.studioIconBadge}>
            <Ionicons
              color={Colors.light.primary}
              name="laptop-outline"
              size={20}
            />
          </View>
          <View>
            <ThemedText style={styles.studioBadgeText} variant="caption">
              FOUNDER & TEACHER STUDIO • adhilkp3778@gmail.com (1440PX
              WORKSTATION)
            </ThemedText>
            <ThemedText variant="sectionHeader">
              Dual-Track Learning & Curriculum Authoring Hub
            </ThemedText>
          </View>
        </View>

        {/* Studio Track Switcher: Track A vs Track B */}
        <View style={styles.trackSwitcherRow}>
          <Pressable
            onPress={() => setActiveTrack('track_a_entrance_curriculum')}
            style={[
              styles.trackSwitcherBtn,
              activeTrack === 'track_a_entrance_curriculum' &&
                styles.trackSwitcherBtnActive,
            ]}
          >
            <Ionicons
              color={
                activeTrack === 'track_a_entrance_curriculum'
                  ? Colors.light.card
                  : Colors.light.primary
              }
              name="school-outline"
              size={16}
            />
            <ThemedText
              style={
                activeTrack === 'track_a_entrance_curriculum'
                  ? styles.trackBtnTextActive
                  : styles.primaryText
              }
              variant="caption"
            >
              🎯 Track A: Entrance High-Yield Curriculum Studio
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => setActiveTrack('track_b_how_to_learn')}
            style={[
              styles.trackSwitcherBtn,
              activeTrack === 'track_b_how_to_learn' &&
                styles.trackSwitcherBtnActive,
            ]}
          >
            <Ionicons
              color={
                activeTrack === 'track_b_how_to_learn'
                  ? Colors.light.card
                  : Colors.light.secondary
              }
              name="bulb-outline"
              size={16}
            />
            <ThemedText
              style={
                activeTrack === 'track_b_how_to_learn'
                  ? styles.trackBtnTextActive
                  : styles.secondaryAccent
              }
              variant="caption"
            >
              🧠 Track B: &ldquo;How to Learn&rdquo; Skill & 5-Day Exercise Studio
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => setActiveTrack('track_c_duolingo_path')}
            style={[
              styles.trackSwitcherBtn,
              activeTrack === 'track_c_duolingo_path' &&
                styles.trackSwitcherBtnActive,
            ]}
          >
            <Ionicons
              color={
                activeTrack === 'track_c_duolingo_path'
                  ? Colors.light.card
                  : Colors.light.info
              }
              name="map-outline"
              size={16}
            />
            <ThemedText
              style={
                activeTrack === 'track_c_duolingo_path'
                  ? styles.trackBtnTextActive
                  : styles.infoText
              }
              variant="caption"
            >
              🗺️ Track C: Duolingo Path & Sticky-Note Builder
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.outerScroll}>
        {/* ========================================================================= */}
        {/* TRACK A: 🎯 ENTRANCE HIGH-YIELD CURRICULUM STUDIO (OPUS 5.5 + 30X CLONES) */}
        {/* ========================================================================= */}
        {activeTrack === 'track_a_entrance_curriculum' ? (
          <View
            style={[
              styles.threePaneContainer,
              isDesktopWide && styles.threePaneDesktopRow,
            ]}
          >
            {/* LEFT PANE (22%): SUBJECT, CHAPTER & 5-STAGE HIERARCHY NAVIGATOR */}
            <Card
              style={[
                styles.leftPaneCard,
                isDesktopWide && styles.leftPaneDesktopWidth,
              ]}
            >
              <ThemedText style={styles.paneSectionLabel} variant="caption">
                1. SELECT SUBJECT (CHAPTER 1 SEED)
              </ThemedText>
              <View style={styles.subjectList}>
                {STARTER_SUBJECTS.map((subj, idx) => {
                  const active = idx === selectedSubjectIdx;
                  return (
                    <Pressable
                      key={subj.id}
                      onPress={() => setSelectedSubjectIdx(idx)}
                      style={[
                        styles.subjectItemBtn,
                        active && styles.subjectItemBtnActive,
                      ]}
                    >
                      <ThemedText
                        style={active ? styles.primaryText : styles.defaultText}
                        variant="bodySemiBold"
                      >
                        {subj.title}
                      </ThemedText>
                      <ThemedText
                        style={styles.secondaryText}
                        variant="caption"
                      >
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
                  <Ionicons
                    color={Colors.light.secondary}
                    name="bulb-outline"
                    size={16}
                  />
                  <ThemedText variant="caption">
                    Brain Lab: How to Learn (Track B)
                  </ThemedText>
                </View>
                <View style={styles.treeNodeItem}>
                  <Ionicons
                    color={Colors.light.primary}
                    name="shield-checkmark-outline"
                    size={16}
                  />
                  <ThemedText variant="caption">
                    Stage 1: Prereq Carousel + 50-Q Pool (5/5 Gate)
                  </ThemedText>
                </View>
                <View style={styles.treeNodeItem}>
                  <Ionicons
                    color={Colors.light.primary}
                    name="layers-outline"
                    size={16}
                  />
                  <ThemedText variant="caption">
                    Stage 2: Bite-Sized Sub-Notes + Model Q + 30x Clones
                  </ThemedText>
                </View>
                <View style={styles.treeNodeItem}>
                  <Ionicons
                    color={Colors.light.primary}
                    name="construct-outline"
                    size={16}
                  />
                  <ThemedText variant="caption">
                    Stage 3: Step-by-Step Procedure Recipes
                  </ThemedText>
                </View>
                <View style={styles.treeNodeItem}>
                  <Ionicons
                    color={Colors.light.secondary}
                    name="git-network-outline"
                    size={16}
                  />
                  <ThemedText variant="caption">
                    Stage 4: Eagle-Eye Analogies + 3D Canvas
                  </ThemedText>
                </View>
                <View style={styles.treeNodeItem}>
                  <Ionicons
                    color={Colors.light.warning}
                    name="hourglass-outline"
                    size={16}
                  />
                  <ThemedText variant="caption">
                    Stage 5: Evidence & Reference Vault (60s Timer)
                  </ThemedText>
                </View>
              </View>
            </Card>

            {/* CENTER PANE (50%): 4-TAB AUTHORING & OPUS 5.5 WORKSTATION */}
            <Card
              style={[
                styles.centerPaneCard,
                isDesktopWide && styles.centerPaneDesktopWidth,
              ]}
            >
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
                    <Pressable
                      key={tab.id}
                      onPress={() => setActiveTab(tab.id)}
                      style={[
                        styles.workstationTabBtn,
                        active && styles.workstationTabBtnActive,
                      ]}
                    >
                      <ThemedText
                        style={
                          active ? styles.primaryText : styles.secondaryText
                        }
                        variant="caption"
                      >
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
                        Sub-Notes, Model Question Step Reveals, and 30x Clones)
                        in Opus 5.5 and import them here in 1 click!
                      </ThemedText>
                    </View>
                    <Button
                      onPress={() => setShowMasterPrompt((prev) => !prev)}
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
                      <TextInput
                        editable={false}
                        multiline
                        style={styles.codeTextAreaSmall}
                        value={generatedOpusMasterPrompt}
                      />
                    </View>
                  ) : null}

                  <View style={styles.rowBetween}>
                    <ThemedText variant="bodySemiBold">
                      Paste Opus 5.5 JSON + HTML Bundle Below:
                    </ThemedText>
                    <Button
                      onPress={() => {
                        setRawBundleJson(SAMPLE_OPUS_BUNDLE_JSON);
                        setValidationResult(
                          parseAndValidateOpusChapterBundle(
                            SAMPLE_OPUS_BUNDLE_JSON
                          )
                        );
                      }}
                      title="Load Sample Class 9 Physics Bundle"
                      variant="secondary"
                    />
                  </View>

                  <TextInput
                    multiline
                    onChangeText={setRawBundleJson}
                    placeholder="Paste SOLVMATE_OPUS_BUNDLE_V2 JSON here..."
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.codeTextAreaLarge}
                    value={rawBundleJson}
                  />

                  <View style={styles.rowBetween}>
                    <Button
                      onPress={handleValidateOpusBundle}
                      title="🔍 Validate Opus 5.5 Bundle"
                      variant="outline"
                    />
                    <Button
                      disabled={!validationResult?.isValid}
                      onPress={handleSaveValidatedBundle}
                      title="🚀 Import & Save Full Chapter to Knowledge Base"
                      variant="primary"
                    />
                  </View>

                  {validationResult ? (
                    <View
                      style={[
                        styles.validationBox,
                        validationResult.isValid
                          ? styles.validationPass
                          : styles.validationFail,
                      ]}
                    >
                      <ThemedText
                        style={
                          validationResult.isValid
                            ? styles.successText
                            : styles.errorText
                        }
                        variant="bodySemiBold"
                      >
                        {validationResult.isValid
                          ? '✓ Bundle Validated — Ready for 1-Click Import!'
                          : `✗ Validation Failed (${validationResult.errors.length} error(s))`}
                      </ThemedText>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        Stats: {validationResult.stats.prerequisiteCount}{' '}
                        Prereq(s) (
                        {validationResult.stats.prerequisiteQuestionCount} Pool
                        Qs) • {validationResult.stats.conceptUnitCount} Concept
                        Unit(s) • {validationResult.stats.subNoteCount}{' '}
                        Sub-Note(s) •{' '}
                        {validationResult.stats.totalCloneQuestionCount} Clone
                        Qs • {validationResult.stats.knowledgeEdgeCount} Brain
                        Map Edge(s)
                      </ThemedText>
                      {validationResult.errors.map((err, i) => (
                        <ThemedText
                          key={i}
                          style={styles.errorText}
                          variant="caption"
                        >
                          • {err}
                        </ThemedText>
                      ))}
                    </View>
                  ) : null}

                  {bundleSaveFeedback ? (
                    <View style={[styles.validationBox, styles.validationPass]}>
                      <ThemedText
                        style={styles.successText}
                        variant="bodySemiBold"
                      >
                        {bundleSaveFeedback}
                      </ThemedText>
                    </View>
                  ) : null}
                </View>
              ) : null}

              {/* TAB 2: BITE-SIZED SUB-NOTE, CAROUSEL & ENTRANCE HIGH-YIELD DESIGNER */}
              {activeTab === 'subnote_html_designer' ? (
                <View style={styles.tabBodyStack}>
                  <ThemedText variant="sectionHeader">
                    🎨 Bite-Sized Sub-Note, Carousel & Stage 5 (60s) Designer
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Every concept is broken into separate sequential Sub-Notes
                    so students never see an overwhelming wall of text.
                  </ThemedText>

                  <View style={styles.gradeSelectorRow}>
                    {(
                      [
                        { id: 'video_note', label: '🎥 Video Sub-Note' },
                        { id: 'interactive_html', label: '⚡ Opus HTML5 Slide' },
                        { id: 'carousel_pdf', label: '📑 Colorful Carousel/PDF' },
                        {
                          id: 'model_question_reveal',
                          label: '🛡️ Stage 5 (60s Card)',
                        },
                      ] as const
                    ).map((item) => {
                      const active = subNoteType === item.id;
                      return (
                        <Pressable
                          key={item.id}
                          onPress={() => setSubNoteType(item.id)}
                          style={[
                            styles.gradePill,
                            active && styles.gradePillActive,
                          ]}
                        >
                          <ThemedText
                            style={
                              active
                                ? styles.gradePillTextActive
                                : styles.secondaryText
                            }
                            variant="caption"
                          >
                            {item.label}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>

                  <ThemedText variant="bodySemiBold">Sub-Note Title</ThemedText>
                  <TextInput
                    onChangeText={setSubNoteTitle}
                    style={styles.singleInput}
                    value={subNoteTitle}
                  />

                  {/* Entrance Exam High-Yield Point Input Box */}
                  <ThemedText variant="bodySemiBold">
                    Entrance Exam High-Yield Point (Physics / Chemistry /
                    Biology / Maths)
                  </ThemedText>
                  <TextInput
                    multiline
                    onChangeText={setSubNoteHighYieldPoint}
                    placeholder="e.g. NEET/JEE High-Yield: Subtract opposing friction before dividing by mass..."
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.codeTextAreaSmall}
                    value={subNoteHighYieldPoint}
                  />

                  {subNoteType === 'video_note' ? (
                    <>
                      <ThemedText variant="bodySemiBold">
                        YouTube Lecture URL (Plays inside Solvmate Cinema
                        Player)
                      </ThemedText>
                      <TextInput
                        onChangeText={setSubNoteYoutubeUrl}
                        style={styles.singleInput}
                        value={subNoteYoutubeUrl}
                      />
                    </>
                  ) : null}

                  {subNoteType === 'model_question_reveal' ? (
                    <>
                      <ThemedText variant="bodySemiBold">
                        Stage 5 Reference Deep-Study Countdown (Minimum 60
                        Seconds)
                      </ThemedText>
                      <TextInput
                        keyboardType="numeric"
                        onChangeText={setStage5TimerSeconds}
                        style={styles.singleInput}
                        value={stage5TimerSeconds}
                      />
                    </>
                  ) : null}

                  <ThemedText variant="bodySemiBold">
                    Interactive HTML5 / SVG / Carousel Payload (Live Preview on
                    Right →)
                  </ThemedText>
                  <TextInput
                    multiline
                    onChangeText={setSubNoteHtmlPayload}
                    style={styles.codeTextAreaLarge}
                    value={subNoteHtmlPayload}
                  />

                  <Button
                    onPress={() =>
                      setSubNoteSavedMsg(
                        `✓ Saved "${subNoteTitle}" (${subNoteType}) with High-Yield Point to ${activeSubject.title}!`
                      )
                    }
                    title="💾 Save Sub-Note to Concept Flow"
                    variant="primary"
                  />

                  {subNoteSavedMsg ? (
                    <View style={[styles.validationBox, styles.validationPass]}>
                      <ThemedText
                        style={styles.successText}
                        variant="bodySemiBold"
                      >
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
                        {
                          id: 'model_archetype',
                          label: '🔬 Model Q (Step Reveal)',
                        },
                        { id: 'single_mcq', label: 'Single MCQ' },
                        { id: 'multi_mcq', label: 'Multi-Correct MCQ' },
                        { id: 'assertion_reason', label: 'Assertion-Reason' },
                        { id: 'match_nodes', label: 'Match Nodes' },
                      ] as const
                    ).map((f) => {
                      const active = questionFormat === f.id;
                      return (
                        <Pressable
                          key={f.id}
                          onPress={() => setQuestionFormat(f.id)}
                          style={[
                            styles.gradePill,
                            active && styles.gradePillActive,
                          ]}
                        >
                          <ThemedText
                            style={
                              active
                                ? styles.gradePillTextActive
                                : styles.secondaryText
                            }
                            variant="caption"
                          >
                            {f.label}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>

                  {/* Root Concept Mapping Checkboxes */}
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
                        {
                          id: 'concept-3',
                          label: 'C3: Inclined Planes (mg sinθ)',
                        },
                      ].map((c) => {
                        const checked = taggedConceptIds.includes(c.id);
                        return (
                          <Pressable
                            key={c.id}
                            onPress={() => toggleConceptTag(c.id)}
                            style={[
                              styles.gradePill,
                              checked && styles.gradePillActive,
                            ]}
                          >
                            <ThemedText
                              style={
                                checked
                                  ? styles.gradePillTextActive
                                  : styles.secondaryText
                              }
                              variant="caption"
                            >
                              {checked ? '✓ ' : '+ '}
                              {c.label}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <ThemedText variant="bodySemiBold">
                    Question Prompt
                  </ThemedText>
                  <TextInput
                    multiline
                    onChangeText={setQuestionPromptText}
                    style={styles.codeTextAreaSmall}
                    value={questionPromptText}
                  />

                  <ThemedText variant="bodySemiBold">
                    Model Question Step-by-Step Reveal Lines
                  </ThemedText>
                  <TextInput
                    onChangeText={setStep1RevealText}
                    style={styles.singleInput}
                    value={step1RevealText}
                  />
                  <TextInput
                    onChangeText={setStep2RevealText}
                    style={styles.singleInput}
                    value={step2RevealText}
                  />

                  <ThemedText variant="bodySemiBold">
                    Pre-Seeded Wrong Option &ldquo;Concept Crack&rdquo; Diagnostic
                    Note
                  </ThemedText>
                  <TextInput
                    onChangeText={setWrongOptionTrapNote}
                    style={styles.singleInput}
                    value={wrongOptionTrapNote}
                  />

                  <Button
                    onPress={() =>
                      setVaultSavedMsg(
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
                      <ThemedText
                        style={styles.successText}
                        variant="bodySemiBold"
                      >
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
                    finishes a lesson, their Second-Brain Neural Graph animates
                    how the new topic connects to old concepts!
                  </ThemedText>

                  <ThemedText variant="bodySemiBold">
                    Upstream / Source Concept Node
                  </ThemedText>
                  <TextInput
                    onChangeText={setEdgeSourceConcept}
                    style={styles.singleInput}
                    value={edgeSourceConcept}
                  />

                  <ThemedText variant="bodySemiBold">
                    Connection Relationship Type
                  </ThemedText>
                  <View style={styles.gradeSelectorRow}>
                    {(
                      [
                        { id: 'prerequisite_of', label: 'Prerequisite Of →' },
                        { id: 'builds_on', label: 'Builds On →' },
                        { id: 'analogy_to', label: 'Analogy To ↔' },
                        {
                          id: 'cross_subject_link',
                          label: 'Cross-Subject Link ↔',
                        },
                      ] as const
                    ).map((rel) => {
                      const active = edgeRelationType === rel.id;
                      return (
                        <Pressable
                          key={rel.id}
                          onPress={() => setEdgeRelationType(rel.id)}
                          style={[
                            styles.gradePill,
                            active && styles.gradePillActive,
                          ]}
                        >
                          <ThemedText
                            style={
                              active
                                ? styles.gradePillTextActive
                                : styles.secondaryText
                            }
                            variant="caption"
                          >
                            {rel.label}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>

                  <ThemedText variant="bodySemiBold">
                    Downstream / Target Concept Node
                  </ThemedText>
                  <TextInput
                    onChangeText={setEdgeTargetConcept}
                    style={styles.singleInput}
                    value={edgeTargetConcept}
                  />

                  <ThemedText variant="bodySemiBold">
                    3D Synthesis Explanation Shown to Student
                  </ThemedText>
                  <TextInput
                    onChangeText={setEdgeExplanation}
                    style={styles.singleInput}
                    value={edgeExplanation}
                  />

                  <Button
                    onPress={handleAddKnowledgeEdge}
                    title="🔗 Wire Neural Edge into Second-Brain Graph"
                    variant="primary"
                  />

                  <View style={styles.edgesList}>
                    {wiredEdgesList.map((edge) => (
                      <View key={edge.id} style={styles.edgeCardItem}>
                        <ThemedText
                          style={styles.primaryText}
                          variant="caption"
                        >
                          {edge.type.toUpperCase()}
                        </ThemedText>
                        <ThemedText variant="bodySemiBold">
                          {edge.source} ⟶ {edge.target}
                        </ThemedText>
                        <ThemedText
                          style={styles.secondaryText}
                          variant="caption"
                        >
                          {edge.note}
                        </ThemedText>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}
            </Card>

            {/* RIGHT PANE (28%): LIVE STUDENT MOBILE PHONE SIMULATOR PREVIEW */}
            <Card
              style={[
                styles.rightPaneCard,
                isDesktopWide && styles.rightPaneDesktopWidth,
              ]}
            >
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

              <View style={styles.phoneSimulatorFrame}>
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

                  {/* Live Entrance High-Yield Point Display */}
                  <View style={styles.simHighYieldBox}>
                    <ThemedText style={styles.primaryText} variant="caption">
                      🎯 ENTRANCE HIGH-YIELD POINT:
                    </ThemedText>
                    <ThemedText variant="caption">
                      {subNoteHighYieldPoint}
                    </ThemedText>
                  </View>

                  <View style={styles.simHtmlRenderBox}>
                    <ThemedText style={styles.primaryText} variant="caption">
                      ⚡ Interactive HTML / Formula Preview:
                    </ThemedText>
                    <ThemedText variant="caption">
                      {subNoteHtmlPayload.replace(/<[^>]+>/g, ' ').trim()}
                    </ThemedText>
                  </View>

                  <View style={styles.simModelStepBox}>
                    <ThemedText
                      style={styles.secondaryAccent}
                      variant="caption"
                    >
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
        ) : activeTrack === 'track_b_how_to_learn' ? (
          /* ========================================================================= */
          /* TRACK B: 🧠 "HOW TO LEARN" SKILL & 5-DAY EXERCISE STUDIO                   */
          /* ========================================================================= */
          <View
            style={[
              styles.threePaneContainer,
              isDesktopWide && styles.threePaneDesktopRow,
            ]}
          >
            {/* Left Column: Weekly Skill Navigator */}
            <Card
              style={[
                styles.leftPaneCard,
                isDesktopWide && styles.leftPaneDesktopWidth,
              ]}
            >
              <ThemedText style={styles.paneSectionLabel} variant="caption">
                1. SELECT WEEKLY SKILL LOOP
              </ThemedText>
              <View style={styles.subjectList}>
                <Pressable
                  onPress={() =>
                    setBrainLabModule((p) => ({
                      ...p,
                      id: 'meta-mod-1',
                      weekNumber: 1,
                      badgeTitle: '🧠 Skill 1: 2D-to-3D Mind Architect',
                      title:
                        'Turning 2D Textbook Paragraphs into a 3D Cause-Effect Network',
                    }))
                  }
                  style={[styles.subjectItemBtn, styles.subjectItemBtnActive]}
                >
                  <ThemedText style={styles.primaryText} variant="bodySemiBold">
                    Week 1 • 2D-to-3D Mind Architect
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Sessions 1–2 Class + 5-Day Entrance Drills
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() =>
                    setBrainLabModule((p) => ({
                      ...p,
                      id: 'meta-mod-2',
                      weekNumber: 2,
                      badgeTitle: '⚡ Skill 2: Feynman First-Principles Simplifier',
                      title:
                        'Eliminating Jargon & Spotting Entrance Misconception Traps',
                    }))
                  }
                  style={styles.subjectItemBtn}
                >
                  <ThemedText style={styles.defaultText} variant="bodySemiBold">
                    Week 2 • Feynman Simplifier
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Sessions 1–2 Class + 5-Day Entrance Drills
                  </ThemedText>
                </Pressable>
              </View>

              <ThemedText style={styles.paneSectionLabel} variant="caption">
                2. 2+5 WEEKLY PEDAGOGY LOOP
              </ThemedText>
              <View style={styles.treeNodesList}>
                <View style={styles.treeNodeItem}>
                  <Ionicons
                    color={Colors.light.secondary}
                    name="videocam-outline"
                    size={16}
                  />
                  <ThemedText variant="caption">
                    Days 1–2: 25m Weekly Masterclass
                  </ThemedText>
                </View>
                <View style={styles.treeNodeItem}>
                  <Ionicons
                    color={Colors.light.success}
                    name="fitness-outline"
                    size={16}
                  />
                  <ThemedText variant="caption">
                    Days 3–7: 5-Day Entrance Drills (Block 1)
                  </ThemedText>
                </View>
                <View style={styles.treeNodeItem}>
                  <Ionicons
                    color={Colors.light.primary}
                    name="speedometer-outline"
                    size={16}
                  />
                  <ThemedText variant="caption">
                    100% Reflex Meter (Excluded from FSRS)
                  </ThemedText>
                </View>
              </View>
            </Card>

            {/* Center Column: Brain Lab Masterclass & 5-Day Drill Authoring */}
            <Card
              style={[
                styles.centerPaneCard,
                isDesktopWide && styles.centerPaneDesktopWidth,
              ]}
            >
              {/* Sub-Tabs: Masterclass vs 5-Day Drills */}
              <View style={styles.workstationTabsRow}>
                <Pressable
                  onPress={() => setBrainLabSubTab('masterclass')}
                  style={[
                    styles.workstationTabBtn,
                    brainLabSubTab === 'masterclass' &&
                      styles.workstationTabBtnActive,
                  ]}
                >
                  <ThemedText
                    style={
                      brainLabSubTab === 'masterclass'
                        ? styles.primaryText
                        : styles.secondaryText
                    }
                    variant="caption"
                  >
                    🎥 1. Weekly Masterclass (Days 1–2)
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => setBrainLabSubTab('reinforcement_drills')}
                  style={[
                    styles.workstationTabBtn,
                    brainLabSubTab === 'reinforcement_drills' &&
                      styles.workstationTabBtnActive,
                  ]}
                >
                  <ThemedText
                    style={
                      brainLabSubTab === 'reinforcement_drills'
                        ? styles.primaryText
                        : styles.secondaryText
                    }
                    variant="caption"
                  >
                    🏋️ 2. 5-Day Skill Drills on Entrance Points
                  </ThemedText>
                </Pressable>
              </View>

              {brainLabSubTab === 'masterclass' ? (
                <View style={styles.tabBodyStack}>
                  <ThemedText variant="sectionHeader">
                    🎥 How-to-Learn Weekly Masterclass Authoring
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Taught in 1–2 classes per week during Block 1 (25 mins).
                    Provides the cognitive formula that students practice for
                    the next 5 days.
                  </ThemedText>

                  <ThemedText variant="bodySemiBold">Masterclass Title</ThemedText>
                  <TextInput
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({ ...p, title: val }))
                    }
                    style={styles.singleInput}
                    value={brainLabModule.title}
                  />

                  <ThemedText variant="bodySemiBold">
                    Badge Title (Emoji + Technique Name)
                  </ThemedText>
                  <TextInput
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({ ...p, badgeTitle: val }))
                    }
                    style={styles.singleInput}
                    value={brainLabModule.badgeTitle}
                  />

                  <ThemedText variant="bodySemiBold">
                    Summary & Cognitive Purpose
                  </ThemedText>
                  <TextInput
                    multiline
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({ ...p, summary: val }))
                    }
                    style={styles.codeTextAreaSmall}
                    value={brainLabModule.summary}
                  />

                  <ThemedText variant="bodySemiBold">
                    YouTube Masterclass Video URL
                  </ThemedText>
                  <TextInput
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({ ...p, youtubeUrl: val }))
                    }
                    style={styles.singleInput}
                    value={brainLabModule.youtubeUrl}
                  />

                  <ThemedText variant="bodySemiBold">
                    The 3-Step Execution Formula
                  </ThemedText>
                  <TextInput
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({ ...p, keyStep1: val }))
                    }
                    placeholder="Step 1: Strip away filler words..."
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.singleInput}
                    value={brainLabModule.keyStep1}
                  />
                  <TextInput
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({ ...p, keyStep2: val }))
                    }
                    placeholder="Step 2: Wire directed arrows..."
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.singleInput}
                    value={brainLabModule.keyStep2}
                  />
                  <TextInput
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({ ...p, keyStep3: val }))
                    }
                    placeholder="Step 3: Anchor the triangle..."
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.singleInput}
                    value={brainLabModule.keyStep3}
                  />

                  <ThemedText variant="bodySemiBold">
                    Quick Check Question (Unlocks 5-Day Drills)
                  </ThemedText>
                  <TextInput
                    multiline
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({
                        ...p,
                        quickCheckQuestion: val,
                      }))
                    }
                    style={styles.codeTextAreaSmall}
                    value={brainLabModule.quickCheckQuestion}
                  />

                  <ThemedText variant="bodySemiBold">
                    Options (Option 0 is Verified Correct)
                  </ThemedText>
                  <TextInput
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({
                        ...p,
                        quickCheckOption0: val,
                      }))
                    }
                    placeholder="Correct Option (Option 0)"
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.singleInput}
                    value={brainLabModule.quickCheckOption0}
                  />
                  <TextInput
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({
                        ...p,
                        quickCheckOption1: val,
                      }))
                    }
                    placeholder="Distractor Option 1"
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.singleInput}
                    value={brainLabModule.quickCheckOption1}
                  />
                  <TextInput
                    onChangeText={(val) =>
                      setBrainLabModule((p) => ({
                        ...p,
                        quickCheckOption2: val,
                      }))
                    }
                    placeholder="Distractor Option 2"
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.singleInput}
                    value={brainLabModule.quickCheckOption2}
                  />

                  <Button
                    onPress={handleSaveBrainLabModule}
                    title="💾 Save Masterclass to Knowledge Base"
                    variant="primary"
                  />
                </View>
              ) : (
                <View style={styles.tabBodyStack}>
                  <ThemedText variant="sectionHeader">
                    🏋️ 5-Day Skill-Reinforcement Drills (Entrance Concepts)
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Every day’s drill reinforces the learning technique using
                    real Physics, Chemistry, Biology & Maths entrance exam
                    questions.
                  </ThemedText>

                  {/* Day 1..5 Tabs */}
                  <View style={styles.gradeSelectorRow}>
                    {brainLabModule.drills.map((drill, idx) => {
                      const active = idx === selectedDrillDayIndex;
                      return (
                        <Pressable
                          key={drill.dayNumber}
                          onPress={() => setSelectedDrillDayIndex(idx)}
                          style={[
                            styles.gradePill,
                            active && styles.gradePillActive,
                          ]}
                        >
                          <ThemedText
                            style={
                              active
                                ? styles.gradePillTextActive
                                : styles.secondaryText
                            }
                            variant="caption"
                          >
                            Day {drill.dayNumber}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>

                  {currentDrill ? (
                    <>
                      <ThemedText variant="bodySemiBold">
                        Day {currentDrill.dayNumber} Drill Title
                      </ThemedText>
                      <TextInput
                        onChangeText={(val) => {
                          const updated = [...brainLabModule.drills];
                          const target = updated[selectedDrillDayIndex];
                          if (target) {
                            target.dayTitle = val;
                            setBrainLabModule((p) => ({
                              ...p,
                              drills: updated,
                            }));
                          }
                        }}
                        style={styles.singleInput}
                        value={currentDrill.dayTitle}
                      />

                      <ThemedText variant="bodySemiBold">
                        Entrance Subject Tag (e.g., PHYSICS ENTRANCE POINT)
                      </ThemedText>
                      <TextInput
                        onChangeText={(val) => {
                          const updated = [...brainLabModule.drills];
                          const target = updated[selectedDrillDayIndex];
                          if (target) {
                            target.entranceSubjectTag = val;
                            setBrainLabModule((p) => ({
                              ...p,
                              drills: updated,
                            }));
                          }
                        }}
                        style={styles.singleInput}
                        value={currentDrill.entranceSubjectTag}
                      />

                      <ThemedText variant="bodySemiBold">
                        Exercise Type Label (e.g., 2D-to-3D Node Extractor)
                      </ThemedText>
                      <TextInput
                        onChangeText={(val) => {
                          const updated = [...brainLabModule.drills];
                          const target = updated[selectedDrillDayIndex];
                          if (target) {
                            target.exerciseTypeLabel = val;
                            setBrainLabModule((p) => ({
                              ...p,
                              drills: updated,
                            }));
                          }
                        }}
                        style={styles.singleInput}
                        value={currentDrill.exerciseTypeLabel}
                      />

                      <ThemedText variant="bodySemiBold">
                        Entrance Scenario Prompt (High-Yield Problem Statement)
                      </ThemedText>
                      <TextInput
                        multiline
                        onChangeText={(val) => {
                          const updated = [...brainLabModule.drills];
                          const target = updated[selectedDrillDayIndex];
                          if (target) {
                            target.scenarioPrompt = val;
                            setBrainLabModule((p) => ({
                              ...p,
                              drills: updated,
                            }));
                          }
                        }}
                        style={styles.codeTextAreaSmall}
                        value={currentDrill.scenarioPrompt}
                      />

                      <ThemedText variant="bodySemiBold">
                        Option 0 (Correct 3D Causal Solution)
                      </ThemedText>
                      <TextInput
                        onChangeText={(val) => {
                          const updated = [...brainLabModule.drills];
                          const target = updated[selectedDrillDayIndex];
                          if (target) {
                            target.option0 = val;
                            setBrainLabModule((p) => ({
                              ...p,
                              drills: updated,
                            }));
                          }
                        }}
                        style={styles.singleInput}
                        value={currentDrill.option0}
                      />

                      <ThemedText variant="bodySemiBold">
                        Option 1 (Common 2D Memorization Trap)
                      </ThemedText>
                      <TextInput
                        onChangeText={(val) => {
                          const updated = [...brainLabModule.drills];
                          const target = updated[selectedDrillDayIndex];
                          if (target) {
                            target.option1 = val;
                            setBrainLabModule((p) => ({
                              ...p,
                              drills: updated,
                            }));
                          }
                        }}
                        style={styles.singleInput}
                        value={currentDrill.option1}
                      />

                      <ThemedText variant="bodySemiBold">
                        Option 2 (Formula Swap Distractor)
                      </ThemedText>
                      <TextInput
                        onChangeText={(val) => {
                          const updated = [...brainLabModule.drills];
                          const target = updated[selectedDrillDayIndex];
                          if (target) {
                            target.option2 = val;
                            setBrainLabModule((p) => ({
                              ...p,
                              drills: updated,
                            }));
                          }
                        }}
                        style={styles.singleInput}
                        value={currentDrill.option2}
                      />

                      <ThemedText variant="bodySemiBold">
                        Skill Reflex Takeaway (Shown after solving)
                      </ThemedText>
                      <TextInput
                        onChangeText={(val) => {
                          const updated = [...brainLabModule.drills];
                          const target = updated[selectedDrillDayIndex];
                          if (target) {
                            target.skillReflexTakeaway = val;
                            setBrainLabModule((p) => ({
                              ...p,
                              drills: updated,
                            }));
                          }
                        }}
                        style={styles.singleInput}
                        value={currentDrill.skillReflexTakeaway}
                      />
                    </>
                  ) : null}

                  <Button
                    onPress={handleSaveBrainLabModule}
                    title="💾 Save All 5-Day Drills to Knowledge Base"
                    variant="primary"
                  />
                </View>
              )}

              {brainLabSaveFeedback ? (
                <View style={[styles.validationBox, styles.validationPass]}>
                  <ThemedText
                    style={styles.successText}
                    variant="bodySemiBold"
                  >
                    {brainLabSaveFeedback}
                  </ThemedText>
                </View>
              ) : null}
            </Card>

            {/* Right Column: Live Mobile Preview of How-to-Learn Screen */}
            <Card
              style={[
                styles.rightPaneCard,
                isDesktopWide && styles.rightPaneDesktopWidth,
              ]}
            >
              <View style={styles.rowBetween}>
                <ThemedText style={styles.paneSectionLabel} variant="caption">
                  📱 BRAIN LAB LIVE MOBILE PREVIEW
                </ThemedText>
                <View style={styles.liveBadge}>
                  <ThemedText style={styles.liveBadgeText} variant="caption">
                    WEEK {brainLabModule.weekNumber}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.phoneSimulatorFrame}>
                <View style={styles.simPhoneTopBar}>
                  <ThemedText style={styles.primaryText} variant="caption">
                    25m Block 1 • Skill Lab
                  </ThemedText>
                  <ThemedText style={styles.secondaryAccent} variant="caption">
                    ⚡ 80% Reflex
                  </ThemedText>
                </View>

                <View style={styles.simPhoneBody}>
                  {brainLabSubTab === 'masterclass' ? (
                    <>
                      <View style={styles.simHtmlRenderBox}>
                        <ThemedText
                          style={styles.secondaryAccent}
                          variant="caption"
                        >
                          {brainLabModule.badgeTitle}
                        </ThemedText>
                        <ThemedText variant="bodySemiBold">
                          {brainLabModule.title}
                        </ThemedText>
                      </View>
                      <View style={styles.simModelStepBox}>
                        <ThemedText
                          style={styles.primaryText}
                          variant="caption"
                        >
                          🎥 Masterclass Video:
                        </ThemedText>
                        <ThemedText variant="caption">
                          {brainLabModule.youtubeUrl}
                        </ThemedText>
                      </View>
                      <View style={styles.simHtmlRenderBox}>
                        <ThemedText
                          style={styles.primaryText}
                          variant="caption"
                        >
                          Formula: {brainLabModule.keyStep1}
                        </ThemedText>
                        <ThemedText variant="caption">
                          {brainLabModule.keyStep2}
                        </ThemedText>
                      </View>
                      <View style={styles.simCrackBox}>
                        <ThemedText
                          style={styles.errorText}
                          variant="caption"
                        >
                          Check: {brainLabModule.quickCheckQuestion}
                        </ThemedText>
                      </View>
                    </>
                  ) : currentDrill ? (
                    <View style={styles.simModelStepBox}>
                      <ThemedText style={styles.primaryText} variant="caption">
                        {currentDrill.entranceSubjectTag}
                      </ThemedText>
                      <ThemedText variant="bodySemiBold">
                        {currentDrill.dayTitle}
                      </ThemedText>
                      <ThemedText variant="caption">
                        {currentDrill.scenarioPrompt}
                      </ThemedText>
                      <View style={styles.simCrackBox}>
                        <ThemedText
                          style={styles.successText}
                          variant="caption"
                        >
                          ✓ Correct: {currentDrill.option0}
                        </ThemedText>
                      </View>
                      <ThemedText
                        style={styles.secondaryAccent}
                        variant="caption"
                      >
                        💡 {currentDrill.skillReflexTakeaway}
                      </ThemedText>
                    </View>
                  ) : null}
                </View>
              </View>
            </Card>
          </View>
        ) : (
          /* ========================================================================= */
          /* TRACK C: 🗺️ DUOLINGO PATH & STICKY-NOTE VISUAL COMPOSER                    */
          /* ========================================================================= */
          <View
            style={[
              styles.threePaneContainer,
              isDesktopWide && styles.threePaneDesktopRow,
            ]}
          >
            {/* LEFT COLUMN: Section 1 (Banner Editor) + Section 3 (Sticky Note Form) */}
            <View
              style={[
                styles.leftPaneCard,
                isDesktopWide && styles.trackCPaneLeftDesktop,
              ]}
            >
              {/* SECTION 1: GLOBAL PINNED STUDENT BANNER EDITOR */}
              <Card style={styles.trackCSectionCard}>
                <View style={styles.trackCHeaderRow}>
                  <Ionicons
                    color={Colors.light.primary}
                    name="megaphone-outline"
                    size={20}
                  />
                  <View style={styles.flexOne}>
                    <ThemedText variant="sectionHeader">
                      Global Pinned Student Banner
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Broadcasts live on all student 2-hour winding paths
                    </ThemedText>
                  </View>
                </View>

                <TextInput
                  multiline
                  numberOfLines={3}
                  onChangeText={setGlobalBannerDraft}
                  placeholder="Enter broadcast announcement banner for students..."
                  placeholderTextColor={Colors.light.textSubdued}
                  style={styles.trackCMultilineInput}
                  value={globalBannerDraft}
                />

                <Button
                  onPress={handleUpdateGlobalBanner}
                  title="📢 Update Global Banner on All Student Screens"
                  variant="primary"
                />

                {bannerFeedback ? (
                  <View style={styles.feedbackSuccessBox}>
                    <Ionicons
                      color={Colors.light.success}
                      name="checkmark-circle-outline"
                      size={16}
                    />
                    <ThemedText style={styles.successText} variant="caption">
                      {bannerFeedback}
                    </ThemedText>
                  </View>
                ) : null}
              </Card>

              {/* SECTION 3: PIN A TEACHER STICKY NOTE, DIAGRAM FORMULA, OR 15S VOICE TIP */}
              <Card style={styles.trackCSectionCard}>
                <View style={styles.trackCHeaderRow}>
                  <Ionicons
                    color={Colors.light.secondary}
                    name="bookmark-outline"
                    size={20}
                  />
                  <View style={styles.flexOne}>
                    <ThemedText variant="sectionHeader">
                      Pin Teacher Sticky Note
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Attach pedagogical tips, formulas, or 15s audio directly to a stepping stone
                    </ThemedText>
                  </View>
                </View>

                {/* Target Node Selector */}
                <View style={styles.formGroup}>
                  <ThemedText style={styles.formLabel} variant="caption">
                    1. SELECT TARGET STEPPING STONE ON THE PATH
                  </ThemedText>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizontalPillsScroll}
                  >
                    {liveStore.masterPathNodes.map((node, idx) => {
                      const isSelected = stickyTargetNodeId === node.id;
                      return (
                        <Pressable
                          key={node.id}
                          onPress={() => setStickyTargetNodeId(node.id)}
                          style={[
                            styles.targetNodePill,
                            isSelected && styles.targetNodePillActive,
                          ]}
                        >
                          <ThemedText
                            style={
                              isSelected
                                ? styles.primaryText
                                : styles.secondaryText
                            }
                            variant="caption"
                          >
                            #{idx + 1} {node.title}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* Sticky Note Visual Type Selector */}
                <View style={styles.formGroup}>
                  <ThemedText style={styles.formLabel} variant="caption">
                    2. STICKY NOTE TYPE & VISUAL THEME
                  </ThemedText>
                  <View style={styles.visualTypePillsRow}>
                    {(
                      [
                        { id: 'yellow_tip', label: '💡 Amber Tip' },
                        { id: 'teal_shortcut', label: '⚡ Teal Shortcut' },
                        { id: 'red_trap_warning', label: '⚠️ Trap Warning' },
                        { id: 'diagram_card', label: '📐 Diagram Card' },
                        { id: 'audio_15s_voice', label: '🎙️ 15s Voice Note' },
                      ] as const
                    ).map((t) => {
                      const isSelected = stickyVisualType === t.id;
                      return (
                        <Pressable
                          key={t.id}
                          onPress={() => setStickyVisualType(t.id)}
                          style={[
                            styles.visualTypePill,
                            isSelected && styles.visualTypePillActive,
                          ]}
                        >
                          <ThemedText
                            style={
                              isSelected
                                ? styles.secondaryAccent
                                : styles.secondaryText
                            }
                            variant="caption"
                          >
                            {t.label}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Title */}
                <View style={styles.formGroup}>
                  <ThemedText style={styles.formLabel} variant="caption">
                    3. NOTE TITLE
                  </ThemedText>
                  <TextInput
                    onChangeText={setStickyTitle}
                    placeholder="e.g., Opposing Friction Trap"
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.trackCInput}
                    value={stickyTitle}
                  />
                </View>

                {/* Body Text */}
                <View style={styles.formGroup}>
                  <ThemedText style={styles.formLabel} variant="caption">
                    4. PEDAGOGICAL GUIDANCE BODY
                  </ThemedText>
                  <TextInput
                    multiline
                    numberOfLines={3}
                    onChangeText={setStickyBody}
                    placeholder="e.g., Friction always opposes relative surface motion, never blindly oppose applied force!"
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.trackCMultilineInput}
                    value={stickyBody}
                  />
                </View>

                {/* Optional Diagram Formula */}
                <View style={styles.formGroup}>
                  <ThemedText style={styles.formLabel} variant="caption">
                    5. FORMULA OR DIAGRAM / SVG / LATEX (OPTIONAL)
                  </ThemedText>
                  <TextInput
                    multiline
                    numberOfLines={2}
                    onChangeText={setStickyDiagramFormula}
                    placeholder="e.g., F_net = F_pull - f_k = m * a"
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.trackCMultilineInput}
                    value={stickyDiagramFormula}
                  />
                </View>

                {/* Audio 15s notice */}
                {stickyVisualType === 'audio_15s_voice' ? (
                  <View style={styles.voiceNoteInfoBanner}>
                    <Ionicons
                      color={Colors.light.secondary}
                      name="mic-outline"
                      size={18}
                    />
                    <ThemedText style={styles.secondaryAccent} variant="caption">
                      🎙️ 15-Second Audio Tip will be enabled for this stepping stone.
                    </ThemedText>
                  </View>
                ) : null}

                <Button
                  onPress={handlePinStickyNote}
                  title="📌 Pin Sticky Note to Stepping Stone"
                  variant="secondary"
                />

                {stickyFeedback ? (
                  <View style={styles.feedbackSuccessBox}>
                    <Ionicons
                      color={Colors.light.secondary}
                      name="checkmark-circle-outline"
                      size={16}
                    />
                    <ThemedText style={styles.secondaryAccent} variant="caption">
                      {stickyFeedback}
                    </ThemedText>
                  </View>
                ) : null}
              </Card>
            </View>

            {/* RIGHT COLUMN: Section 2 (Order Controller) + Existing Sticky Notes */}
            <View
              style={[
                styles.centerPaneCard,
                isDesktopWide && styles.trackCPaneRightDesktop,
              ]}
            >
              {/* SECTION 2: VISUAL STEPPING-STONE ORDER & LOCK CONTROLLER */}
              <Card style={styles.trackCSectionCard}>
                <View style={styles.trackCHeaderRow}>
                  <Ionicons
                    color={Colors.light.primary}
                    name="trail-sign-outline"
                    size={22}
                  />
                  <View style={styles.flexOne}>
                    <ThemedText variant="sectionHeader">
                      Visual Stepping-Stone Order & Lock Controller
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Sequence of {liveStore.masterPathNodes.length} stepping stones (#1 to #{liveStore.masterPathNodes.length}). Moves reflect instantly across student apps.
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.steppingStonesList}>
                  {liveStore.masterPathNodes.map((node, index) => {
                    const isFirst = index === 0;
                    const isLast = index === liveStore.masterPathNodes.length - 1;
                    const attachedNotes = liveStore.stickyNotes.filter(
                      (n) => n.attachedToMasterNodeId === node.id
                    );

                    return (
                      <View key={node.id} style={styles.steppingStoneRow}>
                        <View style={styles.stoneLeftGroup}>
                          <View style={styles.orderBadge}>
                            <ThemedText
                              style={styles.primaryText}
                              variant="caption"
                            >
                              #{index + 1}
                            </ThemedText>
                          </View>

                          <View style={styles.stoneInfoGroup}>
                            <View style={styles.rowCenter}>
                              <ThemedText variant="bodySemiBold">
                                {node.title}
                              </ThemedText>
                              <View style={styles.stageTagPill}>
                                <ThemedText
                                  style={styles.primaryText}
                                  variant="caption"
                                >
                                  {node.entranceHighYieldTag}
                                </ThemedText>
                              </View>
                            </View>

                            <ThemedText
                              style={styles.secondaryText}
                              variant="caption"
                            >
                              {node.subtitle} • Block {node.blockNumber} • {node.estimatedMinutes}m
                            </ThemedText>

                            {/* Attached Sticky Note Badges */}
                            {attachedNotes.length > 0 ? (
                              <View style={styles.attachedNotesRow}>
                                {attachedNotes.map((an) => (
                                  <View
                                    key={an.id}
                                    style={styles.attachedNoteChip}
                                  >
                                    <Ionicons
                                      color={Colors.light.secondary}
                                      name="bookmark"
                                      size={12}
                                    />
                                    <ThemedText
                                      style={styles.secondaryAccent}
                                      variant="caption"
                                    >
                                      {an.title}
                                    </ThemedText>
                                  </View>
                                ))}
                              </View>
                            ) : null}
                          </View>
                        </View>

                        {/* Reorder Buttons */}
                        <View style={styles.stoneReorderBtns}>
                          <Pressable
                            disabled={isFirst}
                            onPress={() =>
                              liveStore.actions.moveMasterPathNode(
                                node.id,
                                'up'
                              )
                            }
                            style={[
                              styles.reorderBtn,
                              isFirst && styles.reorderBtnDisabled,
                            ]}
                          >
                            <Ionicons
                              color={
                                isFirst
                                  ? Colors.light.textSubdued
                                  : Colors.light.primary
                              }
                              name="arrow-up"
                              size={16}
                            />
                            <ThemedText
                              style={
                                isFirst
                                  ? styles.secondaryText
                                  : styles.primaryText
                              }
                              variant="caption"
                            >
                              Up
                            </ThemedText>
                          </Pressable>

                          <Pressable
                            disabled={isLast}
                            onPress={() =>
                              liveStore.actions.moveMasterPathNode(
                                node.id,
                                'down'
                              )
                            }
                            style={[
                              styles.reorderBtn,
                              isLast && styles.reorderBtnDisabled,
                            ]}
                          >
                            <Ionicons
                              color={
                                isLast
                                  ? Colors.light.textSubdued
                                  : Colors.light.primary
                              }
                              name="arrow-down"
                              size={16}
                            />
                            <ThemedText
                              style={
                                isLast
                                  ? styles.secondaryText
                                  : styles.primaryText
                              }
                              variant="caption"
                            >
                              Down
                            </ThemedText>
                          </Pressable>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </Card>

              {/* LIST EXISTING STICKY NOTES WITH 1-TAP DELETE */}
              <Card style={styles.trackCSectionCard}>
                <View style={styles.trackCHeaderRow}>
                  <Ionicons
                    color={Colors.light.textPrimary}
                    name="chatbox-ellipses-outline"
                    size={20}
                  />
                  <View style={styles.flexOne}>
                    <ThemedText variant="sectionHeader">
                      Live Pinned Sticky Notes ({liveStore.stickyNotes.length})
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Active teacher notes, formulas, and voice reminders on the path
                    </ThemedText>
                  </View>
                </View>

                {liveStore.stickyNotes.length === 0 ? (
                  <View style={styles.emptyNotesBox}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      No sticky notes currently pinned. Use the composer on the left to add one!
                    </ThemedText>
                  </View>
                ) : (
                  <View style={styles.stickyNotesList}>
                    {liveStore.stickyNotes.map((note) => {
                      const targetNode = liveStore.masterPathNodes.find((n) => n.id === note.attachedToMasterNodeId);

                      const isTip = note.noteType === 'yellow_tip';
                      const isShortcut = note.noteType === 'teal_shortcut';
                      const isWarning = note.noteType === 'red_trap_warning';

                      return (
                        <View
                          key={note.id}
                          style={[
                            styles.stickyNoteItemCard,
                            isTip && styles.stickyNoteTip,
                            isShortcut && styles.stickyNoteShortcut,
                            isWarning && styles.stickyNoteWarning,
                          ]}
                        >
                          <View style={styles.rowBetween}>
                            <View style={styles.rowCenter}>
                              <Ionicons
                                color={
                                  isWarning
                                    ? Colors.light.error
                                    : isShortcut
                                    ? Colors.light.secondary
                                    : Colors.light.warning
                                }
                                name={
                                  note.noteType === 'audio_15s_voice'
                                    ? 'mic-outline'
                                    : note.noteType === 'diagram_card'
                                    ? 'calculator-outline'
                                    : isWarning
                                    ? 'warning-outline'
                                    : 'bulb-outline'
                                }
                                size={18}
                              />
                              <ThemedText variant="bodySemiBold">
                                {note.title}
                              </ThemedText>
                            </View>

                            <Pressable
                              onPress={() =>
                                liveStore.actions.removeTeacherStickyNote(
                                  note.id
                                )
                              }
                              style={styles.deleteNoteBtn}
                            >
                              <Ionicons
                                color={Colors.light.error}
                                name="trash-outline"
                                size={16}
                              />
                              <ThemedText
                                style={styles.errorText}
                                variant="caption"
                              >
                                Delete
                              </ThemedText>
                            </Pressable>
                          </View>

                          <ThemedText
                            style={styles.primaryText}
                            variant="caption"
                          >
                            📍 Attached to:{' '}
                            {targetNode
                              ? `#${targetNode.sequenceOrder} ${targetNode.title}`
                              : note.attachedToMasterNodeId}{' '}
                            • by {note.authorLabel}
                          </ThemedText>

                          <ThemedText
                            style={styles.defaultText}
                            variant="caption"
                          >
                            {note.bodyText}
                          </ThemedText>

                          {note.diagramFormulaOrSvgText ? (
                            <View style={styles.diagramFormulaPreviewBox}>
                              <ThemedText
                                style={styles.formulaPreviewText}
                                variant="caption"
                              >
                                📐 {note.diagramFormulaOrSvgText}
                              </ThemedText>
                            </View>
                          ) : null}

                          {note.audioDurationSeconds ? (
                            <View style={styles.rowCenter}>
                              <Ionicons
                                color={Colors.light.secondary}
                                name="play-circle-outline"
                                size={14}
                              />
                              <ThemedText
                                style={styles.secondaryAccent}
                                variant="caption"
                              >
                                🎙️ 15-Second Voice Guidance Attached
                              </ThemedText>
                            </View>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                )}
              </Card>
            </View>
          </View>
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
  trackSwitcherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.surfaceMuted,
    padding: 4,
    borderRadius: Radii.pill,
  },
  trackSwitcherBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  trackSwitcherBtnActive: {
    backgroundColor: Colors.light.primary,
  },
  trackBtnTextActive: {
    color: Colors.light.card,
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
  simHighYieldBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
    gap: 4,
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
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  trackCPaneLeftDesktop: {
    width: '38%',
    gap: Spacing.md,
  },
  trackCPaneRightDesktop: {
    width: '60%',
    gap: Spacing.md,
  },
  trackCSectionCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  trackCHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  trackCInput: {
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
  },
  trackCMultilineInput: {
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    padding: Spacing.md,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    minHeight: 64,
  },
  feedbackSuccessBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: Spacing.sm,
    backgroundColor: Colors.light.successBg,
    borderRadius: Radii.sm,
  },
  formGroup: {
    gap: 6,
  },
  formLabel: {
    color: Colors.light.textSecondary,
    fontWeight: '700',
  },
  horizontalPillsScroll: {
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingVertical: 4,
  },
  targetNodePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  targetNodePillActive: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
  },
  visualTypePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  visualTypePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  visualTypePillActive: {
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.secondary,
  },
  voiceNoteInfoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: Spacing.sm,
    backgroundColor: Colors.light.secondaryLight,
    borderRadius: Radii.sm,
  },
  steppingStonesList: {
    gap: Spacing.sm,
  },
  steppingStoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  stoneLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
    minWidth: 260,
  },
  orderBadge: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stoneInfoGroup: {
    flex: 1,
    gap: 2,
  },
  stageTagPill: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  chameleonTagPill: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
  },
  attachedNotesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  attachedNoteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
  },
  stoneReorderBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  reorderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  reorderBtnDisabled: {
    opacity: 0.4,
  },
  emptyNotesBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
  },
  stickyNotesList: {
    gap: Spacing.sm,
  },
  stickyNoteItemCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
    gap: 6,
  },
  stickyNoteTip: {
    borderColor: Colors.light.warning,
    backgroundColor: Colors.light.warningBg,
  },
  stickyNoteShortcut: {
    borderColor: Colors.light.secondary,
    backgroundColor: Colors.light.secondaryLight,
  },
  stickyNoteWarning: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  deleteNoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
  },
  diagramFormulaPreviewBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  formulaPreviewText: { letterSpacing: 0.5, color: Colors.light.textPrimary },
  infoText: {
    color: Colors.light.info,
    fontWeight: '700',
  },
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
