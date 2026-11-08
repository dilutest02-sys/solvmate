// File: app/(teacher)/curriculum/index.tsx
import React, { createElement, useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  autoConfigureNodePackageFromHtml,
  compilePreBuiltStandardizedNodeHtml,
  DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
  DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
  DEFAULT_SMART_BULK_QUESTIONS_TEXT,
  HTML_PRESET_PROCEDURE_CLOZE_OCCLUSION,
  HTML_PRESET_STUDENT_MINDMAP_BUILDER,
  HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
  NodeRewardChestType,
  parseSingleNodeMarkdownIntoLegoBlocks,
  PathAutomationMode,
  SolvmateCourseDomainId,
  SteppingStoneNodePackage,
} from '@/lib/parsers/obsidian-markdown-compiler';
import {
  buildDailyOpeningVivaQueue,
  buildPostVideoConceptVivaQueue,
  CuriousGuyVivaQuestionItem,
  ModularHtmlNodeType,
} from '@/lib/viva/curious-guy-viva-queue-engine';
import {
  SOLVMATE_COURSE_DOMAINS,
  useSolvmateLiveStore,
} from '@/lib/store/solvmate-live-store';
import { SandboxedNodeHtmlViewer } from '@/components/media/SandboxedNodeHtmlViewer';
import { CuriousGuyVivaModal } from '@/components/viva/CuriousGuyVivaModal';

const MODULAR_NODE_TYPES: ReadonlyArray<{
  id: ModularHtmlNodeType;
  shortTag: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    id: 'pre_video_agenda',
    shortTag: '1. PRE-VIDEO AGENDA',
    label: '1. Pre-Video Agenda & Prereqs',
    icon: 'list-outline',
  },
  {
    id: 'video_takeaway',
    shortTag: '2. VIDEO + 10-MCQ LOOP',
    label: '2. Cinema Video + 10-MCQ Loop',
    icon: 'videocam-outline',
  },
  {
    id: 'swipeable_carousel',
    shortTag: '3. SLIDE CAROUSEL',
    label: '3. Summary + Slide Carousel',
    icon: 'images-outline',
  },
  {
    id: 'interactive_graph_lab',
    shortTag: '4. GRAPH & FORMULA LAB',
    label: '4. Graph & Formula Lab',
    icon: 'analytics-outline',
  },
  {
    id: 'procedure_cloze_occlusion',
    shortTag: '5. PROCEDURE / CLOZE / OCCLUSION',
    label: '5. Procedure, Cloze & Occlusion',
    icon: 'extension-puzzle-outline',
  },
  {
    id: 'tap_reveal_table',
    shortTag: '6. RECALL TABLE',
    label: '6. Dishonesty-Proof Table',
    icon: 'grid-outline',
  },
  {
    id: 'student_mindmap_builder',
    shortTag: '7. MIND-MAP BUILDER',
    label: '7. Student Mind-Map Builder',
    icon: 'git-network-outline',
  },
  {
    id: 'irt_quiz_arena',
    shortTag: '8. IRT QUIZ & CLONES',
    label: '8. 2PL IRT Quiz & Infinite Clones',
    icon: 'help-circle-outline',
  },
  {
    id: 'optional_concept_viva',
    shortTag: '9. CONCEPT VIVA',
    label: '9. Optional Concept Viva',
    icon: 'mic-outline',
  },
];

const DOMAIN_ICONS: Record<SolvmateCourseDomainId, keyof typeof Ionicons.glyphMap> = {
  igcse_curriculum: 'earth-outline',
  school_curriculum: 'school-outline',
  quran_mastery: 'book-outline',
  i_can_study: 'sparkles-outline',
  advanced_skills: 'rocket-outline',
};

const XP_CHOICES: readonly number[] = [15, 25, 40, 50];
const MULTIPLIER_CHOICES: ReadonlyArray<'1x' | '1.5x' | '2x'> = [
  '1x',
  '1.5x',
  '2x',
];
const CHEST_CHOICES: ReadonlyArray<{
  id: NodeRewardChestType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { id: 'none', label: 'No Chest', icon: 'remove-circle-outline' },
  {
    id: 'shortcut_card',
    label: 'Shortcut Card Chest',
    icon: 'flash-outline',
  },
  {
    id: 'streak_freeze_shield',
    label: 'Streak Freeze Chest',
    icon: 'shield-checkmark-outline',
  },
  {
    id: 'debt_waiver_15m',
    label: '-15m Debt Waiver Chest',
    icon: 'gift-outline',
  },
];

const PHONE_S_CURVE_OFFSETS: readonly number[] = [
  0, 34, 56, 34, 0, -34, -56, -34,
];

export default function TeacherAutoConfiguringHtmlStudioScreen() {
  const { enableDemoRole, signOut } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const activeStudent =
    liveStore.studentsById['demo-student-aarav'] ??
    Object.values(liveStore.studentsById)[0];
  const activeCaseFile =
    liveStore.deepTutorCaseFilesById['demo-student-aarav'];

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    liveStore.masterPathNodes[0]?.id ?? 'node-b1-skill-loop'
  );

  // True Student Phone Screen State: 'student_pathway' (Map) vs 'inside_lesson' (Opened Node)
  const [phoneScreenState, setPhoneScreenState] = useState<
    'student_pathway' | 'inside_lesson'
  >('student_pathway');

  // Inline Quick-Paste Box expanded for a specific node ID (when teacher wants to press Ctrl+V directly on a rectangle)
  const [inlinePasteNodeId, setInlinePasteNodeId] = useState<string | null>(
    null
  );
  const [inlinePasteText, setInlinePasteText] = useState<string>('');

  // Optional Manual Override Modal (Hidden unless teacher explicitly clicks the small gear icon)
  const [overrideModalVisible, setOverrideModalVisible] =
    useState<boolean>(false);
  const [overrideDraftPkg, setOverrideDraftPkg] =
    useState<SteppingStoneNodePackage>(() =>
      parseSingleNodeMarkdownIntoLegoBlocks(
        DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
        'node-init',
        'Interactive Node'
      )
    );

  // Viva Modal inside Studio
  const [studioVivaVisible, setStudioVivaVisible] = useState<boolean>(false);
  const [studioVivaIsOpeningGate, setStudioVivaIsOpeningGate] =
    useState<boolean>(true);
  const [studioCustomVivaQueue, setStudioCustomVivaQueue] = useState<
    CuriousGuyVivaQuestionItem[]
  >([]);

  // Pre-Built Standardized Node Creator Modal
  const [preBuiltModalVisible, setPreBuiltModalVisible] =
    useState<boolean>(false);
  const [preBuiltMode, setPreBuiltMode] = useState<
    'video_takeaway' | 'irt_quiz_arena'
  >('video_takeaway');
  const [preBuiltTargetNodeId, setPreBuiltTargetNodeId] = useState<
    string | null
  >(null);
  const [preBuiltInsertAtIndex, setPreBuiltInsertAtIndex] = useState<
    number | undefined
  >(undefined);
  const [preBuiltTitle, setPreBuiltTitle] = useState<string>('');
  const [preBuiltYoutubeUrl, setPreBuiltYoutubeUrl] = useState<string>('');
  const [preBuiltCoachTip, setPreBuiltCoachTip] = useState<string>('');
  const [preBuiltQuestionsText, setPreBuiltQuestionsText] = useState<string>(
    DEFAULT_SMART_BULK_QUESTIONS_TEXT
  );
  const [preBuiltInterleaveFsrs, setPreBuiltInterleaveFsrs] =
    useState<boolean>(true);
  const [preBuiltIncludeCareerPulse, setPreBuiltIncludeCareerPulse] =
    useState<boolean>(true);

  // Live Telemetry & Auto-Config Banner Log
  const [telemetryTickerEvents, setTelemetryTickerEvents] = useState<string[]>([
    'Zero-Modal Auto-Config Active: Click "Paste HTML" or "Upload .html" on any rectangle—Title, Archetype, XP, Timer, Chest & Coach Tip configure automatically!',
  ]);

  const appendTelemetryLog = (msg: string) => {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setTelemetryTickerEvents((prev) => [
      `[${timeStr}] ${msg}`,
      ...prev.slice(0, 4),
    ]);
  };

  const getPackageForNode = (
    nodeId: string,
    fallbackTitle: string
  ): SteppingStoneNodePackage => {
    const stored = liveStore.nodePackagesById?.[nodeId];
    if (stored) {
      return {
        ...stored,
        customHtmlDocument:
          stored.customHtmlDocument || DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
      };
    }
    return parseSingleNodeMarkdownIntoLegoBlocks(
      DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
      nodeId,
      fallbackTitle
    );
  };

  const activePhoneNodePkg = useMemo(() => {
    const matched = liveStore.masterPathNodes.find(
      (n) => n.id === selectedNodeId
    );
    return getPackageForNode(
      selectedNodeId,
      matched?.title ?? 'Interactive Lesson'
    );
  }, [liveStore.masterPathNodes, liveStore.nodePackagesById, selectedNodeId]);

  const dailyOpeningVivaQueue = useMemo(
    () =>
      buildDailyOpeningVivaQueue({
        yesterdayCompletedNodeTitles:
          activeStudent?.yesterdayCompletedNodeTitles ?? [],
        carryoverUnaskedQuestions:
          activeStudent?.vivaCarryoverUnaskedQueue ?? [],
        weaknessInventory: activeCaseFile?.weaknessInventory ?? {},
        fsrsMemoryMap: activeCaseFile?.fsrsMemoryMap ?? {},
      }),
    [
      activeCaseFile?.fsrsMemoryMap,
      activeCaseFile?.weaknessInventory,
      activeStudent?.vivaCarryoverUnaskedQueue,
      activeStudent?.yesterdayCompletedNodeTitles,
    ]
  );

  // =========================================================================
  // CORE ZERO-MODAL AUTO-CONFIGURATION HANDLER
  // =========================================================================
  const applyHtmlAndAutoConfigureNode = (
    rawHtml: string,
    targetNodeId: string,
    insertAtIndex?: number,
    fallbackTitle?: string
  ) => {
    const autoPkg = autoConfigureNodePackageFromHtml(
      rawHtml,
      targetNodeId,
      fallbackTitle ?? 'Interactive HTML Node'
    );
    liveStore.actions.saveSteppingStoneNodePackageAtIndex(
      autoPkg,
      insertAtIndex
    );
    setSelectedNodeId(autoPkg.nodeId);
    setInlinePasteNodeId(null);
    setInlinePasteText('');
    setPhoneScreenState('inside_lesson');

    appendTelemetryLog(
      `Auto-Configured "${autoPkg.title}" ➔ Archetype: ${autoPkg.modularNodeType} • ${autoPkg.estimatedMinutes}m • +${autoPkg.xpReward} XP (${autoPkg.xpMultiplierLabel}) • Chest: ${autoPkg.rewardChestAfterNode}!`
    );
  };

  const openPreBuiltCreatorModal = (
    mode: 'video_takeaway' | 'irt_quiz_arena',
    targetNodeId?: string,
    insertAtIndex?: number
  ) => {
    setPreBuiltMode(mode);
    setPreBuiltTargetNodeId(targetNodeId ?? null);
    setPreBuiltInsertAtIndex(insertAtIndex);
    setPreBuiltTitle(
      mode === 'video_takeaway'
        ? 'Kinematics: 1D Projectile Motion Masterclass'
        : 'Projectile Motion Speed Drill Arena'
    );
    setPreBuiltYoutubeUrl(
      mode === 'video_takeaway'
        ? 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
        : ''
    );
    setPreBuiltCoachTip(
      mode === 'video_takeaway'
        ? 'Pause at 02:45 to write down the trajectory equation before the first question!'
        : 'Look out for unit conversion traps between m/s and km/h!'
    );
    setPreBuiltQuestionsText(DEFAULT_SMART_BULK_QUESTIONS_TEXT);
    setPreBuiltInterleaveFsrs(true);
    setPreBuiltIncludeCareerPulse(true);
    setPreBuiltModalVisible(true);
  };

  const handleCompilePreBuiltNode = () => {
    const compiledHtml = compilePreBuiltStandardizedNodeHtml({
      templateMode:
        preBuiltMode === 'video_takeaway'
          ? 'prebuilt_video_mcq'
          : 'prebuilt_mcq_arena',
      nodeTitle:
        preBuiltTitle.trim() ||
        (preBuiltMode === 'video_takeaway'
          ? 'Video Masterclass'
          : 'MCQ Arena'),
      youtubeUrl: preBuiltYoutubeUrl.trim(),
      coachTip:
        preBuiltCoachTip.trim() ||
        'Focus on fundamental principles and speed!',
      rawQuestionsText: preBuiltQuestionsText,
      interleaveFsrsAndOcclusion: preBuiltInterleaveFsrs,
      includeCareerPulseCard: preBuiltIncludeCareerPulse,
    });

    const nodeId = preBuiltTargetNodeId ?? `node-prebuilt-${Date.now()}`;
    applyHtmlAndAutoConfigureNode(
      compiledHtml,
      nodeId,
      preBuiltInsertAtIndex,
      preBuiltTitle.trim() || 'Standardized Node'
    );
    setPreBuiltModalVisible(false);
  };

  // 1-Click Clipboard Paste onto an Existing Rectangle
  const handleOneClickClipboardPasteOnNode = async (
    nodeId: string,
    fallbackTitle: string
  ) => {
    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard?.readText
    ) {
      try {
        const clipText = await navigator.clipboard.readText();
        if (clipText && clipText.trim().length > 0) {
          applyHtmlAndAutoConfigureNode(
            clipText,
            nodeId,
            undefined,
            fallbackTitle
          );
          return;
        }
      } catch {
        // Fallback to inline paste box if browser blocks clipboard read
      }
    }
    setInlinePasteNodeId((prev) => (prev === nodeId ? null : nodeId));
    setInlinePasteText('');
  };

  // 1-Click Clipboard Paste to INSERT a Brand-New Auto-Configured Node at `targetIdx`
  const handlePasteAsNewNodeAtIndex = async (targetIdx: number) => {
    const newId = `node-auto-${Date.now()}`;
    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard?.readText
    ) {
      try {
        const clipText = await navigator.clipboard.readText();
        if (clipText && clipText.trim().length > 0) {
          applyHtmlAndAutoConfigureNode(
            clipText,
            newId,
            targetIdx,
            `Step ${targetIdx + 1}: Interactive Node`
          );
          return;
        }
      } catch {
        // If clipboard read permission is denied, insert node and open its inline paste box
      }
    }

    const defaultPkg = autoConfigureNodePackageFromHtml(
      DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
      newId,
      `Step ${targetIdx + 1}: Paste HTML Below`
    );
    liveStore.actions.saveSteppingStoneNodePackageAtIndex(
      defaultPkg,
      targetIdx
    );
    setSelectedNodeId(newId);
    setInlinePasteNodeId(newId);
    setInlinePasteText('');
  };

  // Single File `.html` Upload Directly onto a Rectangle
  const handleSingleNodeFileUpload = (
    nodeId: string,
    event: { target?: { files?: FileList | null } }
  ) => {
    const file = event.target?.files?.[0];
    if (!file) return;
    const cleanFileName = file.name.replace(/\.(html|htm|md|txt)$/i, '');
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (content) {
        applyHtmlAndAutoConfigureNode(
          content,
          nodeId,
          undefined,
          cleanFileName
        );
      }
    };
    reader.readAsText(file);
  };

  // Multi-File Batch `.html` Upload (Creates & Auto-Configures Multiple Rectangles at Once)
  const handleBatchHtmlFilesUpload = (
    insertStartIdx: number,
    event: { target?: { files?: FileList | null } }
  ) => {
    const files = event.target?.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file, offsetIdx) => {
      const reader = new FileReader();
      const cleanName = file.name.replace(/\.(html|htm|md|txt)$/i, '');
      reader.onload = () => {
        const content = typeof reader.result === 'string' ? reader.result : '';
        if (content) {
          const newId = `node-batch-${Date.now()}-${offsetIdx}`;
          applyHtmlAndAutoConfigureNode(
            content,
            newId,
            insertStartIdx + offsetIdx,
            cleanName
          );
        }
      };
      reader.readAsText(file);
    });
  };

  const handleClickRectangleToPreviewOnPhone = (
    nodeId: string,
    fallbackTitle: string
  ) => {
    const pkg = getPackageForNode(nodeId, fallbackTitle);
    setSelectedNodeId(nodeId);

    if (pkg.modularNodeType === 'optional_concept_viva') {
      setStudioVivaIsOpeningGate(false);
      setStudioCustomVivaQueue(
        buildPostVideoConceptVivaQueue({
          nodeId: pkg.nodeId,
          nodeTitle: pkg.title,
          coachTip: pkg.coachPopoverTip,
        })
      );
      setStudioVivaVisible(true);
      return;
    }

    setPhoneScreenState('inside_lesson');
    appendTelemetryLog(
      `Opened "${pkg.title}" inside Live Student Phone Simulator.`
    );
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* ================================================================= */}
      {/* 1. TOP ZERO-FRICTION STUDIO HEADER                                */}
      {/* ================================================================= */}
      <View style={styles.topHeaderBar}>
        <View>
          <View style={styles.rowCenter}>
            <Ionicons color={Colors.light.primary} name="flash" size={16} />
            <ThemedText style={styles.primaryText} variant="caption">
              ZERO-MODAL AUTO-CONFIGURING HTML NODE STUDIO
            </ThemedText>
          </View>
          <ThemedText variant="sectionHeader">
            Just Paste or Upload HTML on Any Rectangle — Title, Archetype, XP &amp;
            Chest Auto-Configure
          </ThemedText>
        </View>

        <View style={styles.rowCenter}>
          {/* Batch Upload Multiple .html Files at Once */}
          {Platform.OS === 'web' ? (
            <View>
              {createElement(
                'label',
                {
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '8px 14px',
                    borderRadius: 999,
                    backgroundColor: Colors.light.secondary,
                    color: Colors.light.card,
                    fontWeight: 700,
                    fontSize: 12,
                    cursor: 'pointer',
                  },
                },
                '+ Batch Upload .html Files',
                createElement('input', {
                  type: 'file',
                  accept: '.html,.htm,.md,.txt',
                  multiple: true,
                  onChange: (e: { target?: { files?: FileList | null } }) =>
                    handleBatchHtmlFilesUpload(
                      liveStore.masterPathNodes.length,
                      e
                    ),
                  style: { display: 'none' },
                })
              )}
            </View>
          ) : null}

          <Pressable
            onPress={() =>
              openPreBuiltCreatorModal(
                'video_takeaway',
                undefined,
                liveStore.masterPathNodes.length
              )
            }
            style={styles.preBuiltVideoHeaderBtn}
          >
            <Ionicons color={Colors.light.card} name="videocam" size={14} />
            <ThemedText style={styles.cardText} variant="caption">
              + Pre-Built Video + MCQ
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() =>
              openPreBuiltCreatorModal(
                'irt_quiz_arena',
                undefined,
                liveStore.masterPathNodes.length
              )
            }
            style={styles.preBuiltMcqHeaderBtn}
          >
            <Ionicons color={Colors.light.card} name="help-circle" size={14} />
            <ThemedText style={styles.cardText} variant="caption">
              + Pre-Built MCQ Arena
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() =>
              handlePasteAsNewNodeAtIndex(liveStore.masterPathNodes.length)
            }
            style={styles.addPrimaryHeaderBtn}
          >
            <Ionicons color={Colors.light.card} name="clipboard-outline" size={15} />
            <ThemedText style={styles.cardText} variant="caption">
              + Paste HTML as New Node
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => enableDemoRole('student')}
            style={styles.switchPortalPill}
          >
            <Ionicons color={Colors.light.primary} name="phone-portrait-outline" size={14} />
            <ThemedText style={styles.primaryText} variant="caption">
              Full Student App
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => enableDemoRole('parent')}
            style={styles.switchPortalPill}
          >
            <Ionicons color={Colors.light.secondary} name="shield-checkmark-outline" size={14} />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              Parent View
            </ThemedText>
          </Pressable>

          <Pressable onPress={signOut} style={styles.switchPortalPill}>
            <Ionicons color={Colors.light.error} name="log-out-outline" size={14} />
          </Pressable>
        </View>
      </View>

      {/* ================================================================= */}
      {/* 1.5. DOMAIN VAULT SELECTOR & 3-MODE NIGHTLY PATH COMPILER BAR     */}
      {/* ================================================================= */}
      <View style={styles.courseDomainBar}>
        <View style={styles.rowBetween}>
          <View style={styles.rowCenter}>
            <Ionicons color={Colors.light.primary} name="school-outline" size={16} />
            <ThemedText style={styles.primaryText} variant="caption">
              COURSE VAULT:
            </ThemedText>
            {SOLVMATE_COURSE_DOMAINS.map((domain) => {
              const isActive =
                (liveStore.activeStudioDomainId ?? 'igcse_curriculum') ===
                domain.domainId;
              const iconName = DOMAIN_ICONS[domain.domainId] ?? 'school-outline';
              return (
                <Pressable
                  key={domain.domainId}
                  onPress={() =>
                    liveStore.actions.setStudioActiveDomain(domain.domainId)
                  }
                  style={[
                    styles.domainPill,
                    isActive && styles.domainPillActive,
                  ]}
                >
                  <Ionicons
                    color={isActive ? Colors.light.card : Colors.light.textPrimary}
                    name={iconName}
                    size={13}
                  />
                  <ThemedText
                    style={isActive ? styles.cardText : styles.secondaryText}
                    variant="caption"
                  >
                    {domain.title}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.stealthNoticeBadge}>
            <Ionicons color={Colors.light.secondary} name="eye-off-outline" size={13} />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              Stealth Student Mode: Student only sees teacher-assigned domain
            </ThemedText>
          </View>
        </View>

        <View style={styles.nightlyModeRow}>
          <View style={styles.rowCenter}>
            <Ionicons color={Colors.light.secondary} name="git-branch-outline" size={15} />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              NIGHTLY PATH COMPILER AUTOMATION:
            </ThemedText>
          </View>
          <View style={styles.rowCenter}>
            {(
              [
                {
                  id: 'autonomous_nightly',
                  label: 'Full-Auto Nightly Compiler (FSRS + Weakness Sort)',
                  icon: 'sparkles',
                },
                {
                  id: 'copilot_approval',
                  label: 'Assisted (Teacher Review Required)',
                  icon: 'checkmark-circle-outline',
                },
                {
                  id: 'manual_path',
                  label: 'Manual Lock (Fixed Storyboard Order)',
                  icon: 'lock-closed-outline',
                },
              ] as const
            ).map((opt) => {
              const isSelected =
                (activeStudent?.pathAutomationMode ?? 'autonomous_nightly') ===
                opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() =>
                    liveStore.actions.setStudentPathAutomationMode(
                      activeStudent?.studentId ?? 'demo-student-aarav',
                      opt.id
                    )
                  }
                  style={[
                    styles.nightlyPill,
                    isSelected && styles.nightlyPillActive,
                  ]}
                >
                  <Ionicons
                    color={isSelected ? Colors.light.card : Colors.light.textPrimary}
                    name={opt.icon as keyof typeof Ionicons.glyphMap}
                    size={12}
                  />
                  <ThemedText
                    style={isSelected ? styles.cardText : styles.secondaryText}
                    variant="caption"
                  >
                    {opt.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* ================================================================= */}
      {/* 2. MAIN WORKSPACE (LEFT: AUTO-CONFIG RECTANGLES | RIGHT: PHONE)   */}
      {/* ================================================================= */}
      <ScrollView contentContainerStyle={styles.workstationScroll}>
        <View style={styles.splitWorkspaceRow}>
          {/* ------------------------------------------------------------- */}
          {/* LEFT COLUMN: ZERO-MODAL RECTANGULAR STORYBOARD                */}
          {/* ------------------------------------------------------------- */}
          <View style={styles.leftStoryboardCol}>
            {/* Top Insert Divider */}
            <View style={styles.insertDividerRow}>
              <View style={styles.dividerLine} />
              <Pressable
                onPress={() =>
                  openPreBuiltCreatorModal('video_takeaway', undefined, 0)
                }
                style={styles.preBuiltVideoBtn}
              >
                <Ionicons color={Colors.light.card} name="videocam" size={12} />
                <ThemedText style={styles.cardText} variant="caption">
                  + Video+MCQ (#1)
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() =>
                  openPreBuiltCreatorModal('irt_quiz_arena', undefined, 0)
                }
                style={styles.preBuiltMcqBtn}
              >
                <Ionicons color={Colors.light.card} name="help-circle" size={12} />
                <ThemedText style={styles.cardText} variant="caption">
                  + MCQ Arena (#1)
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() => handlePasteAsNewNodeAtIndex(0)}
                style={styles.insertBetweenPill}
              >
                <Ionicons color={Colors.light.primary} name="clipboard-outline" size={13} />
                <ThemedText style={styles.primaryText} variant="caption">
                  + Paste HTML (#1)
                </ThemedText>
              </Pressable>

              {Platform.OS === 'web' ? (
                <View>
                  {createElement(
                    'label',
                    {
                      style: {
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '4px 11px',
                        borderRadius: 999,
                        backgroundColor: Colors.light.secondaryLight,
                        color: Colors.light.secondary,
                        fontWeight: 700,
                        fontSize: 11,
                        cursor: 'pointer',
                      },
                    },
                    '+ Upload .html Here (#1)',
                    createElement('input', {
                      type: 'file',
                      accept: '.html,.htm,.md,.txt',
                      multiple: true,
                      onChange: (e: { target?: { files?: FileList | null } }) =>
                        handleBatchHtmlFilesUpload(0, e),
                      style: { display: 'none' },
                    })
                  )}
                </View>
              ) : null}
              <View style={styles.dividerLine} />
            </View>

            {/* RECTANGULAR NODE CARDS */}
            {liveStore.masterPathNodes.map((node, index) => {
              const pkg = getPackageForNode(node.id, node.title);
              const isSelected = node.id === selectedNodeId;
              const isInlinePasteOpen = inlinePasteNodeId === node.id;
              const archetypeMeta =
                MODULAR_NODE_TYPES.find(
                  (m) => m.id === (pkg.modularNodeType ?? 'interactive_graph_lab')
                ) ?? MODULAR_NODE_TYPES[3]!;
              const chestMeta =
                CHEST_CHOICES.find((c) => c.id === pkg.rewardChestAfterNode) ??
                CHEST_CHOICES[0]!;

              return (
                <View key={node.id} style={styles.rectangleWrapper}>
                  <Pressable
                    onPress={() =>
                      handleClickRectangleToPreviewOnPhone(node.id, node.title)
                    }
                    style={[
                      styles.nodeRectangleCard,
                      isSelected && styles.nodeRectangleCardSelected,
                    ]}
                  >
                    {/* TOP ROW: STEP #, AUTO-DETECTED ARCHETYPE & DIRECT PASTE/UPLOAD ACTIONS */}
                    <View style={styles.rowBetween}>
                      <View style={styles.rowCenter}>
                        <View
                          style={[
                            styles.stepBadgeBox,
                            isSelected && styles.stepBadgeBoxActive,
                          ]}
                        >
                          <ThemedText style={styles.cardText} variant="caption">
                            STEP {index + 1}
                          </ThemedText>
                        </View>

                        <View style={styles.archetypeBadgePill}>
                          <Ionicons color={Colors.light.primary} name={archetypeMeta.icon} size={14} />
                          <ThemedText style={styles.primaryText} variant="caption">
                            {archetypeMeta.shortTag}
                          </ThemedText>
                        </View>

                        <View
                          style={[
                            styles.statusPill,
                            pkg.isCustomHtmlUploaded
                              ? styles.statusPillReady
                              : styles.statusPillDraft,
                          ]}
                        >
                          <Ionicons
                            color={pkg.isCustomHtmlUploaded ? Colors.light.success : Colors.light.warning}
                            name={pkg.isCustomHtmlUploaded ? 'checkmark-circle' : 'flash'}
                            size={13}
                          />
                          <ThemedText
                            style={pkg.isCustomHtmlUploaded ? styles.successText : styles.warningText}
                            variant="caption"
                          >
                            {pkg.isCustomHtmlUploaded
                              ? 'Auto-Configured HTML'
                              : 'Starter Preset'}
                          </ThemedText>
                        </View>
                      </View>

                      {/* 1-CLICK PASTE HTML, UPLOAD .HTML, REORDER & OPTIONAL OVERRIDE */}
                      <View style={styles.rowCenter}>
                        <Pressable
                          onPress={() =>
                            handleOneClickClipboardPasteOnNode(
                              node.id,
                              node.title
                            )
                          }
                          style={styles.directPasteBtn}
                        >
                          <Ionicons color={Colors.light.card} name="clipboard-outline" size={14} />
                          <ThemedText style={styles.cardText} variant="caption">
                            Paste HTML
                          </ThemedText>
                        </Pressable>

                        {Platform.OS === 'web' ? (
                          <View>
                            {createElement(
                              'label',
                              {
                                style: {
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  padding: '5px 10px',
                                  borderRadius: 999,
                                  backgroundColor: Colors.light.secondary,
                                  color: Colors.light.card,
                                  fontWeight: 700,
                                  fontSize: 11,
                                  cursor: 'pointer',
                                },
                              },
                              'Upload .html',
                              createElement('input', {
                                type: 'file',
                                accept: '.html,.htm,.md,.txt',
                                onChange: (e: {
                                  target?: { files?: FileList | null };
                                }) => handleSingleNodeFileUpload(node.id, e),
                                style: { display: 'none' },
                              })
                            )}
                          </View>
                        ) : null}

                        <Pressable
                          onPress={() =>
                            liveStore.actions.moveMasterPathNode(node.id, 'up')
                          }
                          style={styles.rectActionIconBtn}
                        >
                          <Ionicons color={Colors.light.primary} name="arrow-up" size={14} />
                        </Pressable>

                        <Pressable
                          onPress={() =>
                            liveStore.actions.moveMasterPathNode(
                              node.id,
                              'down'
                            )
                          }
                          style={styles.rectActionIconBtn}
                        >
                          <Ionicons color={Colors.light.primary} name="arrow-down" size={14} />
                        </Pressable>

                        <Pressable
                          onPress={() =>
                            openPreBuiltCreatorModal('video_takeaway', node.id)
                          }
                          style={styles.rectActionIconBtn}
                        >
                          <Ionicons color={Colors.light.primary} name="videocam-outline" size={14} />
                        </Pressable>

                        <Pressable
                          onPress={() =>
                            openPreBuiltCreatorModal('irt_quiz_arena', node.id)
                          }
                          style={styles.rectActionIconBtn}
                        >
                          <Ionicons color={Colors.light.secondary} name="help-circle-outline" size={14} />
                        </Pressable>

                        {/* Small Optional Override Button (Only if teacher wants to tweak auto-settings) */}
                        <Pressable
                          onPress={() => {
                            setOverrideDraftPkg(pkg);
                            setOverrideModalVisible(true);
                          }}
                          style={styles.rectActionIconBtn}
                        >
                          <Ionicons color={Colors.light.textSecondary} name="options-outline" size={14} />
                        </Pressable>

                        <Pressable
                          onPress={() => {
                            liveStore.actions.deleteMasterPathNode(node.id);
                            const firstId =
                              liveStore.masterPathNodes[0]?.id ??
                              'node-b1-skill-loop';
                            setSelectedNodeId(firstId);
                          }}
                          style={styles.rectActionIconBtn}
                        >
                          <Ionicons color={Colors.light.error} name="trash-outline" size={14} />
                        </Pressable>
                      </View>
                    </View>

                    {/* INLINE 1-BOX INSTANT PASTE DRAWER (IF OPENED ON THIS RECTANGLE) */}
                    {isInlinePasteOpen ? (
                      <View style={styles.inlinePasteDrawer}>
                        <View style={styles.rowBetween}>
                          <ThemedText style={styles.primaryText} variant="caption">
                            Paste Gemini HTML Code Below — Auto-Configures &amp;
                            Saves Instantly on Paste:
                          </ThemedText>
                          <View style={styles.rowCenter}>
                            <Pressable
                              onPress={() =>
                                applyHtmlAndAutoConfigureNode(
                                  HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
                                  node.id,
                                  undefined,
                                  'Video + 10-MCQ Loop'
                                )
                              }
                              style={styles.miniPresetBtn}
                            >
                              <ThemedText style={styles.primaryText} variant="caption">
                                Test Video 10-MCQ HTML
                              </ThemedText>
                            </Pressable>
                            <Pressable
                              onPress={() =>
                                applyHtmlAndAutoConfigureNode(
                                  HTML_PRESET_STUDENT_MINDMAP_BUILDER,
                                  node.id,
                                  undefined,
                                  'Student Mind-Map Builder'
                                )
                              }
                              style={styles.miniPresetBtn}
                            >
                              <ThemedText style={styles.primaryText} variant="caption">
                                Test Mind-Map HTML
                              </ThemedText>
                            </Pressable>
                            <Pressable
                              onPress={() =>
                                applyHtmlAndAutoConfigureNode(
                                  HTML_PRESET_PROCEDURE_CLOZE_OCCLUSION,
                                  node.id,
                                  undefined,
                                  'Procedure & Image Occlusion'
                                )
                              }
                              style={styles.miniPresetBtn}
                            >
                              <ThemedText style={styles.primaryText} variant="caption">
                                Test Procedure/Occlusion
                              </ThemedText>
                            </Pressable>
                          </View>
                        </View>

                        <TextInput
                          multiline
                          onChangeText={(text) => {
                            setInlinePasteText(text);
                            if (
                              text.trim().length > 40 &&
                              (text.includes('<html') ||
                                text.includes('<!DOCTYPE') ||
                                text.includes('solvmate-node-manifest'))
                            ) {
                              applyHtmlAndAutoConfigureNode(
                                text,
                                node.id,
                                undefined,
                                node.title
                              );
                            }
                          }}
                          placeholder="Press Ctrl+V / Cmd+V here to paste HTML from Gemini (auto-saves immediately)..."
                          placeholderTextColor={Colors.light.textSubdued}
                          style={styles.inlinePasteInput}
                          value={inlinePasteText}
                        />
                      </View>
                    ) : null}

                    {/* MIDDLE ROW: AUTO-EXTRACTED TITLE & COACH TIP */}
                    <View style={styles.rectBodySection}>
                      <ThemedText variant="sectionHeader">
                        {pkg.title}
                      </ThemedText>
                      <ThemedText numberOfLines={2} style={styles.secondaryText} variant="caption">
                        Auto Coach Tip: &quot;{pkg.coachPopoverTip}&quot;
                      </ThemedText>
                    </View>

                    {/* BOTTOM ROW: AUTO-CONFIGURED MINUTES, XP, MULTIPLIER & REWARD CHEST */}
                    <View style={styles.rowBetween}>
                      <View style={styles.rowCenter}>
                        <View style={styles.metaChip}>
                          <Ionicons color={Colors.light.textSecondary} name="time-outline" size={13} />
                          <ThemedText style={styles.secondaryText} variant="caption">
                            {pkg.estimatedMinutes} mins
                          </ThemedText>
                        </View>

                        <View style={styles.metaChip}>
                          <Ionicons color={Colors.light.secondary} name="flash" size={13} />
                          <ThemedText style={styles.secondaryAccentText} variant="caption">
                            +{pkg.xpReward} XP ({pkg.xpMultiplierLabel})
                          </ThemedText>
                        </View>

                        {pkg.rewardChestAfterNode !== 'none' ? (
                          <View style={styles.metaChestChip}>
                            <Ionicons color={Colors.light.warning} name={chestMeta.icon} size={13} />
                            <ThemedText style={styles.warningText} variant="caption">
                              Auto Chest: {chestMeta.label}
                            </ThemedText>
                          </View>
                        ) : null}

                        {pkg.wikiLinks.length > 0 ? (
                          <View style={styles.metaChip}>
                            <Ionicons color={Colors.light.primary} name="git-network-outline" size={13} />
                            <ThemedText style={styles.primaryText} variant="caption">
                              {pkg.wikiLinks.length} [[Wiki-Links]]
                            </ThemedText>
                          </View>
                        ) : null}
                      </View>

                      <View style={styles.rowCenter}>
                        <Ionicons color={Colors.light.primary} name="phone-portrait-outline" size={14} />
                        <ThemedText style={styles.primaryText} variant="caption">
                          Click Rectangle to Test in Phone ➔
                        </ThemedText>
                      </View>
                    </View>
                  </Pressable>

                  {/* INSERT-IN-BETWEEN DIVIDER BELOW EVERY RECTANGLE */}
                  <View style={styles.insertDividerRow}>
                    <View style={styles.dividerLine} />
                    <Pressable
                      onPress={() =>
                        openPreBuiltCreatorModal(
                          'video_takeaway',
                          undefined,
                          index + 1
                        )
                      }
                      style={styles.preBuiltVideoBtn}
                    >
                      <Ionicons color={Colors.light.card} name="videocam" size={12} />
                      <ThemedText style={styles.cardText} variant="caption">
                        + Video+MCQ (#{index + 2})
                      </ThemedText>
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        openPreBuiltCreatorModal(
                          'irt_quiz_arena',
                          undefined,
                          index + 1
                        )
                      }
                      style={styles.preBuiltMcqBtn}
                    >
                      <Ionicons color={Colors.light.card} name="help-circle" size={12} />
                      <ThemedText style={styles.cardText} variant="caption">
                        + MCQ Arena (#{index + 2})
                      </ThemedText>
                    </Pressable>

                    <Pressable
                      onPress={() => handlePasteAsNewNodeAtIndex(index + 1)}
                      style={styles.insertBetweenPill}
                    >
                      <Ionicons color={Colors.light.primary} name="clipboard-outline" size={13} />
                      <ThemedText style={styles.primaryText} variant="caption">
                        + Paste HTML (#{index + 2})
                      </ThemedText>
                    </Pressable>

                    {Platform.OS === 'web' ? (
                      <View>
                        {createElement(
                          'label',
                          {
                            style: {
                              display: 'inline-flex',
                              alignItems: 'center',
                              padding: '4px 11px',
                              borderRadius: 999,
                              backgroundColor: Colors.light.secondaryLight,
                              color: Colors.light.secondary,
                              fontWeight: 700,
                              fontSize: 11,
                              cursor: 'pointer',
                            },
                          },
                          `+ Upload .html Here (#${index + 2})`,
                          createElement('input', {
                            type: 'file',
                            accept: '.html,.htm,.md,.txt',
                            multiple: true,
                            onChange: (e: {
                              target?: { files?: FileList | null };
                            }) => handleBatchHtmlFilesUpload(index + 1, e),
                            style: { display: 'none' },
                          })
                        )}
                      </View>
                    ) : null}
                    <View style={styles.dividerLine} />
                  </View>
                </View>
              );
            })}
          </View>

          {/* ------------------------------------------------------------- */}
          {/* RIGHT COLUMN: TRUE STUDENT APP PHONE SIMULATOR + TICKER       */}
          {/* ------------------------------------------------------------- */}
          <View style={styles.rightSimulatorCol}>
            <View style={styles.iphoneFrame}>
              <View style={styles.iphoneTopBar}>
                <View style={styles.speakerNotch} />

                {phoneScreenState === 'student_pathway' ? (
                  <View style={styles.rowBetween}>
                    <View style={styles.rowCenter}>
                      <Ionicons color={Colors.light.warning} name="flame" size={16} />
                      <ThemedText style={styles.warningText} variant="caption">
                        {activeStudent?.streakDays ?? 12}d Streak
                      </ThemedText>
                    </View>

                    <ThemedText style={styles.primaryText} variant="caption">
                      STUDENT APP PATHWAY
                    </ThemedText>

                    <View style={styles.rowCenter}>
                      <Ionicons color={Colors.light.secondary} name="flash" size={15} />
                      <ThemedText style={styles.secondaryAccentText} variant="caption">
                        +{activeStudent?.earnedXpToday ?? 120} XP
                      </ThemedText>
                    </View>
                  </View>
                ) : (
                  <View style={styles.rowBetween}>
                    <Pressable
                      onPress={() => setPhoneScreenState('student_pathway')}
                      style={styles.phoneBackBtn}
                    >
                      <Ionicons color={Colors.light.primary} name="arrow-back" size={15} />
                      <ThemedText style={styles.primaryText} variant="caption">
                        Back to Path
                      </ThemedText>
                    </Pressable>

                    <ThemedText numberOfLines={1} style={styles.phoneHeaderTitle} variant="caption">
                      {activePhoneNodePkg.title}
                    </ThemedText>

                    <View style={styles.rowCenter}>
                      <ThemedText style={styles.secondaryAccentText} variant="caption">
                        +{activePhoneNodePkg.xpReward} XP
                      </ThemedText>
                    </View>
                  </View>
                )}
              </View>

              {phoneScreenState === 'student_pathway' ? (
                <ScrollView contentContainerStyle={styles.phonePathwayScroll}>
                  <Pressable
                    onPress={() => {
                      setStudioVivaIsOpeningGate(true);
                      setStudioCustomVivaQueue(dailyOpeningVivaQueue);
                      setStudioVivaVisible(true);
                    }}
                    style={styles.phoneVivaGateBanner}
                  >
                    <View style={styles.rowBetween}>
                      <View style={styles.rowCenter}>
                        <Ionicons color={Colors.light.card} name="mic-circle" size={22} />
                        <View>
                          <ThemedText style={styles.cardText} variant="bodySemiBold">
                            Mandatory 10-Min Opening Viva
                          </ThemedText>
                          <ThemedText style={styles.vivaSubText} variant="caption">
                            Tap to Test 3-Tier Queue &amp; 10m Cutoff
                          </ThemedText>
                        </View>
                      </View>
                      <Ionicons color={Colors.light.card} name="play-circle" size={22} />
                    </View>
                  </Pressable>

                  <View style={styles.phoneStonesCanvas}>
                    {liveStore.masterPathNodes.map((node, idx) => {
                      const pkg = getPackageForNode(node.id, node.title);
                      const isSelected = node.id === selectedNodeId;
                      const isDone = (
                        activeStudent?.completedMasterNodeIds ?? []
                      ).includes(node.id);
                      const offsetPx =
                        PHONE_S_CURVE_OFFSETS[
                          idx % PHONE_S_CURVE_OFFSETS.length
                        ] ?? 0;
                      const archMeta =
                        MODULAR_NODE_TYPES.find(
                          (m) => m.id === pkg.modularNodeType
                        ) ?? MODULAR_NODE_TYPES[3]!;

                      return (
                        <View
                          key={node.id}
                          style={[
                            styles.phoneStoneItem,
                            { transform: [{ translateX: offsetPx }] },
                          ]}
                        >
                          <View style={styles.phoneXpFloatTag}>
                            <ThemedText style={styles.secondaryAccentText} variant="caption">
                              +{pkg.xpReward} XP ({pkg.xpMultiplierLabel})
                            </ThemedText>
                          </View>

                          <Pressable
                            onPress={() =>
                              handleClickRectangleToPreviewOnPhone(
                                node.id,
                                node.title
                              )
                            }
                            style={[
                              styles.phone3DCircle,
                              isDone && styles.phone3DCircleDone,
                              isSelected && styles.phone3DCircleSelected,
                            ]}
                          >
                            <Ionicons
                              color={isDone || isSelected ? Colors.light.card : Colors.light.primary}
                              name={archMeta.icon}
                              size={24}
                            />
                          </Pressable>

                          <ThemedText numberOfLines={1} style={styles.phoneStoneTitle} variant="caption">
                            {idx + 1}. {pkg.title}
                          </ThemedText>

                          {pkg.rewardChestAfterNode !== 'none' ? (
                            <Pressable
                              onPress={() => {
                                liveStore.actions.claimStudentRewardChest(
                                  activeStudent?.studentId ??
                                    'demo-student-aarav',
                                  node.id,
                                  pkg.rewardChestAfterNode
                                );
                                appendTelemetryLog(
                                  `Claimed Auto-Placed Chest (${pkg.rewardChestAfterNode}) after "${pkg.title}"!`
                                );
                              }}
                              style={styles.phoneChestBtn}
                            >
                              <Ionicons color={Colors.light.warning} name="gift" size={14} />
                              <ThemedText style={styles.warningText} variant="caption">
                                {pkg.rewardChestAfterNode.replace(/_/g, ' ')}
                              </ThemedText>
                            </Pressable>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                </ScrollView>
              ) : (
                <View style={styles.phoneHtmlViewport}>
                  <SandboxedNodeHtmlViewer
                    height={595}
                    nodeTitle={activePhoneNodePkg.title}
                    onCompleteNodeFromHtml={(xp) => {
                      liveStore.actions.markSteppingStoneCompleted(
                        activeStudent?.studentId ?? 'demo-student-aarav',
                        activePhoneNodePkg.nodeId
                      );
                      appendTelemetryLog(
                        `SOLVMATE_NODE_COMPLETE: "${activePhoneNodePkg.title}" completed (+${xp} XP)! Returned to Path.`
                      );
                      setPhoneScreenState('student_pathway');
                    }}
                    onMindMapSubmissionFromHtml={(mm) => {
                      liveStore.actions.recordStudentMindMapSubmission(
                        activeStudent?.studentId ?? 'demo-student-aarav',
                        mm
                      );
                      appendTelemetryLog(
                        `SOLVMATE_MINDMAP_SUBMISSION: ${mm.nodes.length} boxes & ${mm.edges.length} arrows saved to Teacher Audit!`
                      );
                    }}
                    onQuizAttemptFromHtml={(q) => {
                      liveStore.actions.recordStudentMicroTelemetryEvent({
                        studentId:
                          activeStudent?.studentId ?? 'demo-student-aarav',
                        dayOfWeekLabel: 'Thu',
                        eventType: 'question_attempt',
                        conceptId: activePhoneNodePkg.title,
                        questionId: q.questionTitle,
                        selectedOptionKey: q.selectedOption,
                        succeeded: q.succeeded,
                        responseLatencySec: q.latencySeconds,
                        assistedInCycle: false,
                        triggeredWeaknessId: q.triggeredWeaknessId,
                        modalityUsed: 'VISUAL_GEOMETRIC',
                        notesSummary: `Studio Phone Test: ${q.questionTitle} (${
                          q.succeeded ? 'PASS' : 'FAIL -> FSRS'
                        })`,
                      });
                      appendTelemetryLog(
                        `SOLVMATE_QUIZ_ATTEMPT (${q.speedCategory}): Option ${
                          q.selectedOption
                        } -> ${
                          q.succeeded
                            ? 'PASS'
                            : 'ROUTED TO FSRS (' + q.triggeredWeaknessId + ')'
                        }`
                      );
                    }}
                    onVideoDiagnosticFromHtml={(diag) => {
                      liveStore.actions.recordVideoDiagnosticSummary(
                        activeStudent?.studentId ?? 'demo-student-aarav',
                        diag
                      );
                      appendTelemetryLog(
                        `SOLVMATE_VIDEO_DIAGNOSTIC_SUMMARY: ${diag.weakConceptsOnFirstTry.length} weak concepts queued to FSRS.`
                      );
                    }}
                    onCareerPulseFromHtml={(stream) => {
                      liveStore.actions.recordCareerPulseChoice(
                        activeStudent?.studentId ?? 'demo-student-aarav',
                        stream
                      );
                      appendTelemetryLog(
                        `SOLVMATE_CAREER_PULSE: Student showed affinity for "${stream.toUpperCase()}"! Score logged.`
                      );
                    }}
                    rawHtmlOrMarkdown={
                      activePhoneNodePkg.customHtmlDocument ??
                      DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE
                    }
                  />

                  <View style={styles.phoneBottomFallbackBar}>
                    <Pressable
                      onPress={() => {
                        liveStore.actions.markSteppingStoneCompleted(
                          activeStudent?.studentId ?? 'demo-student-aarav',
                          activePhoneNodePkg.nodeId
                        );
                        setPhoneScreenState('student_pathway');
                      }}
                      style={styles.phoneFallbackCompleteBtn}
                    >
                      <Ionicons color={Colors.light.card} name="checkmark-circle" size={15} />
                      <ThemedText style={styles.cardText} variant="caption">
                        Complete Node (+{activePhoneNodePkg.xpReward} XP) &amp;
                        Return to Map
                      </ThemedText>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>

            {/* LIVE AUTO-CONFIG & TELEMETRY LOG */}
            <Card style={styles.telemetryTickerCard}>
              <View style={styles.rowCenter}>
                <Ionicons color={Colors.light.secondary} name="pulse-outline" size={15} />
                <ThemedText style={styles.secondaryAccentText} variant="caption">
                  LIVE AUTO-CONFIG &amp; TELEMETRY LOG
                </ThemedText>
              </View>
              {telemetryTickerEvents.map((logItem, idx) => (
                <ThemedText
                  key={idx}
                  numberOfLines={2}
                  style={idx === 0 ? styles.primaryText : styles.secondaryText}
                  variant="caption"
                >
                  {logItem}
                </ThemedText>
              ))}
            </Card>
          </View>
        </View>
      </ScrollView>

      {/* ================================================================= */}
      {/* 3. OPTIONAL MANUAL OVERRIDE MODAL (HIDDEN UNLESS GEAR CLICKED)    */}
      {/* ================================================================= */}
      <Modal animationType="fade" transparent visible={overrideModalVisible}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalWindowCard}>
            <View style={styles.rowBetween}>
              <ThemedText variant="sectionHeader">
                Optional Manual Override: {overrideDraftPkg.title}
              </ThemedText>
              <Pressable onPress={() => setOverrideModalVisible(false)}>
                <Ionicons color={Colors.light.textSecondary} name="close-circle" size={24} />
              </Pressable>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.flexOne}>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Override Title
                </ThemedText>
                <TextInput
                  onChangeText={(t) =>
                    setOverrideDraftPkg((prev) => ({ ...prev, title: t }))
                  }
                  style={styles.textInputField}
                  value={overrideDraftPkg.title}
                />
              </View>
              <View style={styles.minutesCol}>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Minutes
                </ThemedText>
                <TextInput
                  keyboardType="numeric"
                  onChangeText={(t) =>
                    setOverrideDraftPkg((prev) => ({
                      ...prev,
                      estimatedMinutes: Number.parseInt(t, 10) || 10,
                    }))
                  }
                  style={styles.textInputField}
                  value={String(overrideDraftPkg.estimatedMinutes)}
                />
              </View>
            </View>

            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                {XP_CHOICES.map((xp) => (
                  <Pressable
                    key={xp}
                    onPress={() =>
                      setOverrideDraftPkg((prev) => ({ ...prev, xpReward: xp }))
                    }
                    style={[
                      styles.optionPill,
                      overrideDraftPkg.xpReward === xp &&
                        styles.optionPillActive,
                    ]}
                  >
                    <ThemedText
                      style={
                        overrideDraftPkg.xpReward === xp
                          ? styles.cardText
                          : styles.primaryText
                      }
                      variant="caption"
                    >
                      +{xp} XP
                    </ThemedText>
                  </Pressable>
                ))}
              </View>

              <View style={styles.rowCenter}>
                {MULTIPLIER_CHOICES.map((mult) => (
                  <Pressable
                    key={mult}
                    onPress={() =>
                      setOverrideDraftPkg((prev) => ({
                        ...prev,
                        xpMultiplierLabel: mult,
                      }))
                    }
                    style={[
                      styles.optionPill,
                      overrideDraftPkg.xpMultiplierLabel === mult &&
                        styles.optionPillActive,
                    ]}
                  >
                    <ThemedText
                      style={
                        overrideDraftPkg.xpMultiplierLabel === mult
                          ? styles.cardText
                          : styles.primaryText
                      }
                      variant="caption"
                    >
                      {mult}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.rowCenter}>
              {CHEST_CHOICES.map((ch) => (
                <Pressable
                  key={ch.id}
                  onPress={() =>
                    setOverrideDraftPkg((prev) => ({
                      ...prev,
                      rewardChestAfterNode: ch.id,
                    }))
                  }
                  style={[
                    styles.optionPill,
                    overrideDraftPkg.rewardChestAfterNode === ch.id &&
                      styles.optionPillActive,
                  ]}
                >
                  <ThemedText
                    style={
                      overrideDraftPkg.rewardChestAfterNode === ch.id
                        ? styles.cardText
                        : styles.primaryText
                    }
                    variant="caption"
                  >
                    {ch.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            <View style={styles.modalFooterBar}>
              <Button
                onPress={() => setOverrideModalVisible(false)}
                title="Cancel"
                variant="secondary"
              />
              <Button
                onPress={() => {
                  liveStore.actions.saveSteppingStoneNodePackageAtIndex(
                    overrideDraftPkg
                  );
                  setOverrideModalVisible(false);
                }}
                title="✓ Save Overrides"
                variant="primary"
              />
            </View>
          </Card>
        </View>
      </Modal>

      {/* ================================================================= */}
      {/* 4. PRE-BUILT STANDARDIZED NODE CREATOR MODAL                      */}
      {/* ================================================================= */}
      <Modal animationType="slide" transparent visible={preBuiltModalVisible}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.preBuiltModalCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons
                  color={Colors.light.primary}
                  name={
                    preBuiltMode === 'video_takeaway'
                      ? 'videocam'
                      : 'help-circle'
                  }
                  size={20}
                />
                <ThemedText variant="sectionHeader">
                  {preBuiltMode === 'video_takeaway'
                    ? 'Pre-Built Video + MCQ Masterclass Creator'
                    : 'Pre-Built IRT Quiz Arena Creator'}
                </ThemedText>
              </View>
              <Pressable onPress={() => setPreBuiltModalVisible(false)}>
                <Ionicons
                  color={Colors.light.textSecondary}
                  name="close-circle"
                  size={24}
                />
              </Pressable>
            </View>

            {/* Mode Switcher Tabs */}
            <View style={styles.preBuiltTabsRow}>
              <Pressable
                onPress={() => setPreBuiltMode('video_takeaway')}
                style={[
                  styles.preBuiltTab,
                  preBuiltMode === 'video_takeaway' && styles.preBuiltTabActive,
                ]}
              >
                <Ionicons
                  color={
                    preBuiltMode === 'video_takeaway'
                      ? Colors.light.card
                      : Colors.light.primary
                  }
                  name="videocam-outline"
                  size={15}
                />
                <ThemedText
                  style={
                    preBuiltMode === 'video_takeaway'
                      ? styles.cardText
                      : styles.primaryText
                  }
                  variant="caption"
                >
                  Video + 10-MCQ Loop
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() => setPreBuiltMode('irt_quiz_arena')}
                style={[
                  styles.preBuiltTab,
                  preBuiltMode === 'irt_quiz_arena' && styles.preBuiltTabActive,
                ]}
              >
                <Ionicons
                  color={
                    preBuiltMode === 'irt_quiz_arena'
                      ? Colors.light.card
                      : Colors.light.primary
                  }
                  name="help-circle-outline"
                  size={15}
                />
                <ThemedText
                  style={
                    preBuiltMode === 'irt_quiz_arena'
                      ? styles.cardText
                      : styles.primaryText
                  }
                  variant="caption"
                >
                  Interactive MCQ Quiz Arena
                </ThemedText>
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.preBuiltModalScroll}>
              <View style={styles.preBuiltFormStack}>
                <View>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Lesson Title
                  </ThemedText>
                  <TextInput
                    onChangeText={setPreBuiltTitle}
                    placeholder="e.g. Kinematics: 1D Projectile Motion Masterclass"
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.textInputField}
                    value={preBuiltTitle}
                  />
                </View>

                {preBuiltMode === 'video_takeaway' ? (
                  <View>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      YouTube / Video URL (Supports youtube.com, youtu.be, or MP4)
                    </ThemedText>
                    <TextInput
                      onChangeText={setPreBuiltYoutubeUrl}
                      placeholder="https://www.youtube.com/watch?v=..."
                      placeholderTextColor={Colors.light.textSubdued}
                      style={styles.textInputField}
                      value={preBuiltYoutubeUrl}
                    />
                  </View>
                ) : null}

                <View>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Coach Popover Tip (Shown to student on phone)
                  </ThemedText>
                  <TextInput
                    onChangeText={setPreBuiltCoachTip}
                    placeholder="e.g. Pause at 02:45 to write down the formula!"
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.textInputField}
                    value={preBuiltCoachTip}
                  />
                </View>

                <View>
                  <View style={styles.rowBetween}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Smart Bulk Questions Paste (Parsed Automatically into Interactive MCQ Cards)
                    </ThemedText>
                    <Pressable
                      onPress={() =>
                        setPreBuiltQuestionsText(DEFAULT_SMART_BULK_QUESTIONS_TEXT)
                      }
                      style={styles.sampleFillBtn}
                    >
                      <Ionicons
                        color={Colors.light.primary}
                        name="sparkles-outline"
                        size={12}
                      />
                      <ThemedText style={styles.primaryText} variant="caption">
                        Fill Sample 10 MCQs
                      </ThemedText>
                    </Pressable>
                  </View>
                  <TextInput
                    multiline
                    onChangeText={setPreBuiltQuestionsText}
                    placeholder="Paste your questions in Q: ... A) ... B) ... Ans: ... Exp: ... format"
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.bulkQuestionsInput}
                    value={preBuiltQuestionsText}
                  />
                </View>

                <View style={styles.togglesContainer}>
                  <Pressable
                    onPress={() => setPreBuiltInterleaveFsrs((prev) => !prev)}
                    style={styles.toggleRow}
                  >
                    <Ionicons
                      color={
                        preBuiltInterleaveFsrs
                          ? Colors.light.success
                          : Colors.light.textSecondary
                      }
                      name={
                        preBuiltInterleaveFsrs
                          ? 'checkbox'
                          : 'square-outline'
                      }
                      size={18}
                    />
                    <View style={styles.flexOne}>
                      <ThemedText style={styles.primaryText} variant="caption">
                        Interleave FSRS Occlusion Card (Active Recall Challenge)
                      </ThemedText>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        Inserts a tap-to-reveal formula occlusion check at the midpoint
                      </ThemedText>
                    </View>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      setPreBuiltIncludeCareerPulse((prev) => !prev)
                    }
                    style={styles.toggleRow}
                  >
                    <Ionicons
                      color={
                        preBuiltIncludeCareerPulse
                          ? Colors.light.secondary
                          : Colors.light.textSecondary
                      }
                      name={
                        preBuiltIncludeCareerPulse
                          ? 'checkbox'
                          : 'square-outline'
                      }
                      size={18}
                    />
                    <View style={styles.flexOne}>
                      <ThemedText style={styles.secondaryAccentText} variant="caption">
                        Include Every-3rd-Node Career Pulse Card
                      </ThemedText>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        1-tap Engineering vs Medical vs Software real-world alignment card
                      </ThemedText>
                    </View>
                  </Pressable>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooterBar}>
              <Button
                onPress={() => setPreBuiltModalVisible(false)}
                title="Cancel"
                variant="secondary"
              />
              <Button
                onPress={handleCompilePreBuiltNode}
                title="⚡ Generate & Save to Storyboard"
                variant="primary"
              />
            </View>
          </Card>
        </View>
      </Modal>

      <CuriousGuyVivaModal
        isMandatoryDailyOpeningGate={studioVivaIsOpeningGate}
        onCloseOptionalViva={() => setStudioVivaVisible(false)}
        onCompleteSession={(summary) => {
          liveStore.actions.recordOpeningVivaSessionOutcome(
            activeStudent?.studentId ?? 'demo-student-aarav',
            summary
          );
          setStudioVivaVisible(false);
        }}
        priorFsrsMap={activeCaseFile?.fsrsMemoryMap ?? {}}
        queue={studioCustomVivaQueue}
        studentName={activeStudent?.fullName ?? 'Aarav'}
        visible={studioVivaVisible}
      />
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
  topHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  addPrimaryHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    gap: 5,
  },
  switchPortalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
  },
  workstationScroll: {
    padding: Spacing.lg,
  },
  splitWorkspaceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    alignItems: 'flex-start',
  },
  leftStoryboardCol: {
    flex: 1.4,
    minWidth: 380,
    gap: Spacing.xs,
  },
  rightSimulatorCol: {
    width: 400,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rectangleWrapper: {
    gap: Spacing.xs,
  },
  nodeRectangleCard: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  nodeRectangleCardSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  stepBadgeBox: {
    backgroundColor: Colors.light.textPrimary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  stepBadgeBoxActive: {
    backgroundColor: Colors.light.primary,
  },
  archetypeBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 4,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  statusPillReady: {
    backgroundColor: Colors.light.successBg,
  },
  statusPillDraft: {
    backgroundColor: Colors.light.warningBg,
  },
  directPasteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
  },
  rectActionIconBtn: {
    padding: 5,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  inlinePasteDrawer: {
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    gap: 6,
  },
  miniPresetBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  inlinePasteInput: {
    minHeight: 74,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontFamily: 'monospace',
    fontSize: 11,
    textAlignVertical: 'top',
  },
  rectBodySection: {
    gap: 2,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  metaChestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  insertDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.light.borderStrong,
  },
  insertBetweenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    gap: 4,
  },
  iphoneFrame: {
    width: 392,
    height: 720,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.background,
    borderWidth: 6,
    borderColor: Colors.light.textPrimary,
    overflow: 'hidden',
    ...Shadows.md,
  },
  iphoneTopBar: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: 6,
  },
  speakerNotch: {
    width: 70,
    height: 5,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.borderStrong,
    alignSelf: 'center',
  },
  phoneBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  phoneHeaderTitle: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '700',
    color: Colors.light.textPrimary,
  },
  phonePathwayScroll: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  phoneVivaGateBanner: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.primary,
    borderBottomWidth: 4,
    borderBottomColor: Colors.light.secondary,
  },
  vivaSubText: {
    color: Colors.light.primaryLight,
    fontSize: 11,
  },
  phoneStonesCanvas: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  phoneStoneItem: {
    alignItems: 'center',
    gap: 4,
  },
  phoneXpFloatTag: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  phone3DCircle: {
    width: 68,
    height: 68,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: Colors.light.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phone3DCircleDone: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.primary,
  },
  phone3DCircleSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
  },
  phoneStoneTitle: {
    fontWeight: '700',
    color: Colors.light.textPrimary,
    maxWidth: 190,
    textAlign: 'center',
  },
  phoneChestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.warning,
    gap: 4,
  },
  phoneHtmlViewport: {
    flex: 1,
    padding: Spacing.xs,
    justifyContent: 'space-between',
  },
  phoneBottomFallbackBar: {
    padding: Spacing.xs,
    backgroundColor: Colors.light.card,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  phoneFallbackCompleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.secondary,
    paddingVertical: 9,
    borderRadius: Radii.md,
    gap: 6,
  },
  telemetryTickerCard: {
    width: 392,
    padding: Spacing.sm,
    gap: 3,
    ...Shadows.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    padding: Spacing.md,
  },
  modalWindowCard: {
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  minutesCol: {
    width: 90,
  },
  textInputField: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontSize: 13,
    marginTop: 2,
  },
  optionPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
  },
  optionPillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  courseDomainBar: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.xs,
  },
  domainPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 4,
  },
  domainPillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  stealthNoticeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
    gap: 4,
  },
  nightlyModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    paddingTop: 4,
  },
  nightlyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
  },
  nightlyPillActive: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondary,
  },
  preBuiltVideoHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    gap: 5,
  },
  preBuiltMcqHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    gap: 5,
  },
  preBuiltVideoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  preBuiltMcqBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  preBuiltModalCard: {
    maxWidth: 680,
    width: '100%',
    maxHeight: '90%',
    alignSelf: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  preBuiltTabsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  preBuiltTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 6,
  },
  preBuiltTabActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  preBuiltModalScroll: {
    paddingVertical: Spacing.xs,
  },
  preBuiltFormStack: {
    gap: Spacing.sm,
  },
  sampleFillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  bulkQuestionsInput: {
    minHeight: 180,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontFamily: 'monospace',
    fontSize: 11,
    textAlignVertical: 'top',
  },
  togglesContainer: {
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  modalFooterBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccentText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  cardText: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  successText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  warningText: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
});
