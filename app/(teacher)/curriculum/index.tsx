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
  DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
  DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
  HTML_PRESET_PROCEDURE_CLOZE_OCCLUSION,
  HTML_PRESET_STUDENT_MINDMAP_BUILDER,
  HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
  inspectHtmlTelemetryHooks,
  NodeRewardChestType,
  parseSingleNodeMarkdownIntoLegoBlocks,
  SteppingStoneNodePackage,
} from '@/lib/parsers/obsidian-markdown-compiler';
import {
  buildDailyOpeningVivaQueue,
  buildPostVideoConceptVivaQueue,
  CuriousGuyVivaQuestionItem,
  ModularHtmlNodeType,
} from '@/lib/viva/curious-guy-viva-queue-engine';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';
import { SandboxedNodeHtmlViewer } from '@/components/media/SandboxedNodeHtmlViewer';
import { CuriousGuyVivaModal } from '@/components/viva/CuriousGuyVivaModal';

const MODULAR_NODE_TYPES: ReadonlyArray<{
  id: ModularHtmlNodeType;
  shortTag: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    id: 'pre_video_agenda',
    shortTag: 'PRE-VIDEO AGENDA',
    label: '1. Pre-Video Agenda & Prereqs',
    subtitle: 'Primes student with agenda & prereq check before video',
    icon: 'list-outline',
  },
  {
    id: 'video_takeaway',
    shortTag: 'VIDEO + 10-MCQ LOOP',
    label: '2. Cinema Video + 10-MCQ Loop',
    subtitle: 'Shielded video + 10 shuffled MCQs + diagnostic pop-up bar',
    icon: 'videocam-outline',
  },
  {
    id: 'swipeable_carousel',
    shortTag: 'SLIDE CAROUSEL',
    label: '3. Summary + Slide Carousel',
    subtitle: 'Post-video summary + Spot-the-Broken-Step slides',
    icon: 'images-outline',
  },
  {
    id: 'interactive_graph_lab',
    shortTag: 'GRAPH & FORMULA LAB',
    label: '4. Graph & Formula Lab',
    subtitle: 'Predict-First sliders, 2D canvas & variable isolator',
    icon: 'analytics-outline',
  },
  {
    id: 'procedure_cloze_occlusion',
    shortTag: 'PROCEDURE / CLOZE / OCCLUSION',
    label: '5. Procedure, Cloze & Occlusion',
    subtitle: 'Missing Step A➔B➔[?]➔D, Double Cloze & Image Masks',
    icon: 'extension-puzzle-outline',
  },
  {
    id: 'tap_reveal_table',
    shortTag: 'RECALL TABLE',
    label: '6. Dishonesty-Proof Table',
    subtitle: 'Micro-choice unblur & tap-matching reference matrix',
    icon: 'grid-outline',
  },
  {
    id: 'student_mindmap_builder',
    shortTag: 'MIND-MAP BUILDER',
    label: '7. Student Mind-Map Builder',
    subtitle: 'Student draws boxes & arrows ➔ auto-checked & sent to Teacher',
    icon: 'git-network-outline',
  },
  {
    id: 'irt_quiz_arena',
    shortTag: 'IRT QUIZ & CLONES',
    label: '8. 2PL IRT Quiz & Infinite Clones',
    subtitle: 'Step-fading hints + JS number randomizer clone retry',
    icon: 'help-circle-outline',
  },
  {
    id: 'optional_concept_viva',
    shortTag: 'CONCEPT VIVA',
    label: '9. Optional Concept Viva',
    subtitle: 'Curious Guy Socratic voice/text check after heavy concepts',
    icon: 'mic-outline',
  },
];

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

export default function TeacherStoryboardAndPhoneStudioScreen() {
  const { enableDemoRole, signOut } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const activeStudent =
    liveStore.studentsById['demo-student-aarav'] ??
    Object.values(liveStore.studentsById)[0];
  const activeCaseFile =
    liveStore.deepTutorCaseFilesById['demo-student-aarav'];

  // Selected Node ID for the Phone Simulator
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    liveStore.masterPathNodes[0]?.id ?? 'node-b1-skill-loop'
  );

  // True Student Phone Screen State: 'student_pathway' (Map) vs 'inside_lesson' (Opened Node)
  const [phoneScreenState, setPhoneScreenState] = useState<
    'student_pathway' | 'inside_lesson'
  >('student_pathway');

  // Popup Modal State for Creating / Editing a Rectangular Node
  const [editorModalVisible, setEditorModalVisible] = useState<boolean>(false);
  const [insertTargetIndex, setInsertTargetIndex] = useState<
    number | undefined
  >(undefined);
  const [modalDraftPkg, setModalDraftPkg] = useState<SteppingStoneNodePackage>(
    () =>
      parseSingleNodeMarkdownIntoLegoBlocks(
        DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
        'node-init',
        'New Interactive Node'
      )
  );

  // Viva Modal inside Studio for testing Mandatory 10-Min Opening Viva or Optional Viva Nodes
  const [studioVivaVisible, setStudioVivaVisible] = useState<boolean>(false);
  const [studioVivaIsOpeningGate, setStudioVivaIsOpeningGate] =
    useState<boolean>(true);
  const [studioCustomVivaQueue, setStudioCustomVivaQueue] = useState<
    CuriousGuyVivaQuestionItem[]
  >([]);

  // Live Telemetry Ticker Log under the Phone Preview
  const [telemetryTickerEvents, setTelemetryTickerEvents] = useState<string[]>([
    'Phone Simulator Ready: Click any Rectangular Card on the left to open and test it live inside the Student Phone.',
  ]);

  const appendTelemetryLog = (msg: string) => {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setTelemetryTickerEvents((prev) => [`[${timeStr}] ${msg}`, ...prev.slice(0, 4)]);
  };

  // Helper to resolve a complete SteppingStoneNodePackage for any node ID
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

  // Automatic HTML Smart Validator inside the Popup Modal
  const htmlValidationReport = useMemo(
    () =>
      inspectHtmlTelemetryHooks(
        modalDraftPkg.customHtmlDocument ??
          DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE
      ),
    [modalDraftPkg.customHtmlDocument]
  );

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

  // Open the Popup Modal to CREATE a brand-new Rectangular Node at `targetIdx`
  const handleOpenCreateModalAtIndex = (targetIdx: number) => {
    const newId = `node-rect-${Date.now()}`;
    const freshPkg: SteppingStoneNodePackage = {
      ...parseSingleNodeMarkdownIntoLegoBlocks(
        DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
        newId,
        `Step ${targetIdx + 1}: New Interactive Node`
      ),
      modularNodeType: 'interactive_graph_lab',
      xpReward: 25,
      xpMultiplierLabel: '1x',
      rewardChestAfterNode: 'none',
      customHtmlDocument: DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
      isCustomHtmlUploaded: false,
    };
    setInsertTargetIndex(targetIdx);
    setModalDraftPkg(freshPkg);
    setEditorModalVisible(true);
  };

  // Open the Popup Modal to EDIT an existing Rectangular Node
  const handleOpenEditModalForNode = (nodeId: string, fallbackTitle: string) => {
    const pkg = getPackageForNode(nodeId, fallbackTitle);
    setInsertTargetIndex(undefined);
    setModalDraftPkg(pkg);
    setEditorModalVisible(true);
  };

  // Click any Rectangular Card -> Immediately opens that Node inside the Live Student Phone Preview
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
      appendTelemetryLog(
        `Opened Optional Concept Viva "${pkg.title}" in Student Phone Simulator.`
      );
      return;
    }

    setPhoneScreenState('inside_lesson');
    appendTelemetryLog(
      `Opened "${pkg.title}" (${pkg.modularNodeType ?? 'HTML'}) inside Live Student Phone Preview.`
    );
  };

  // 1-Click Insert 3-Node Video Trilogy at `targetIdx`
  const handleInsertVideoTrilogyAt = (targetIdx: number) => {
    const createdIds = liveStore.actions.insertThreeNodeVideoTrilogyAtIndex(
      targetIdx,
      'Concept Lecture'
    );
    if (createdIds[1]) {
      setSelectedNodeId(createdIds[1]);
      setPhoneScreenState('inside_lesson');
    }
    appendTelemetryLog(
      `Inserted 3-Node Video Trilogy (1. Agenda ➔ 2. Video 10-MCQ Loop ➔ 3. Summary Slides) at position #${
        targetIdx + 1
      }!`
    );
  };

  // 1-Click Duplicate Rectangle
  const handleDuplicateRectangle = (nodeId: string) => {
    const clonedId = liveStore.actions.duplicateSteppingStoneNode(nodeId);
    if (clonedId) {
      setSelectedNodeId(clonedId);
      appendTelemetryLog(`Duplicated node into a new rectangle right below!`);
    }
  };

  // Laptop File Picker inside the Popup Modal
  const handleModalFileUpload = (event: {
    target?: { files?: FileList | null };
  }) => {
    const file = event.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (content) {
        setModalDraftPkg((prev) => ({
          ...prev,
          customHtmlDocument: content,
          isCustomHtmlUploaded: true,
        }));
      }
    };
    reader.readAsText(file);
  };

  // Save Node from Popup Modal & Open Immediately in the Student Phone Simulator
  const handleSaveModalAndPreviewInPhone = () => {
    liveStore.actions.saveSteppingStoneNodePackageAtIndex(
      modalDraftPkg,
      insertTargetIndex
    );
    setSelectedNodeId(modalDraftPkg.nodeId);
    setEditorModalVisible(false);
    setPhoneScreenState('inside_lesson');
    appendTelemetryLog(
      `Saved "${modalDraftPkg.title}" (+${modalDraftPkg.xpReward} XP) and launched it inside the Student Phone Preview!`
    );
  };

  // Summary metrics for the top studio bar
  const studioMetrics = useMemo(() => {
    let totalXp = 0;
    let customReadyCount = 0;
    for (const node of liveStore.masterPathNodes) {
      const pkg = liveStore.nodePackagesById?.[node.id];
      totalXp += pkg?.xpReward ?? 25;
      if (pkg?.isCustomHtmlUploaded) {
        customReadyCount += 1;
      }
    }
    return {
      totalNodes: liveStore.masterPathNodes.length,
      customReadyCount,
      totalXp,
    };
  }, [liveStore.masterPathNodes, liveStore.nodePackagesById]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* ================================================================= */}
      {/* 1. CLEAN TOP STUDIO BAR                                           */}
      {/* ================================================================= */}
      <View style={styles.topHeaderBar}>
        <View>
          <View style={styles.rowCenter}>
            <Ionicons color={Colors.light.primary} name="albums-outline" size={16} />
            <ThemedText style={styles.primaryText} variant="caption">
              SOLVMATE CURRICULUM STORYBOARD & PHONE STUDIO
            </ThemedText>
          </View>
          <ThemedText variant="sectionHeader">
            Click Any Rectangle to Test in Phone • Click "+ Insert" or "Edit" to
            Configure HTML
          </ThemedText>
        </View>

        {/* Quick Actions & Portal Switcher */}
        <View style={styles.rowCenter}>
          <Pressable
            onPress={() =>
              handleInsertVideoTrilogyAt(liveStore.masterPathNodes.length)
            }
            style={styles.trilogyHeaderBtn}
          >
            <Ionicons color={Colors.light.secondary} name="film-outline" size={15} />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              + Insert 3-Node Video Trilogy
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() =>
              handleOpenCreateModalAtIndex(liveStore.masterPathNodes.length)
            }
            style={styles.addPrimaryHeaderBtn}
          >
            <Ionicons color={Colors.light.card} name="add-circle-outline" size={16} />
            <ThemedText style={styles.cardText} variant="caption">
              + Add Node Rectangle
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => enableDemoRole('student')}
            style={styles.switchPortalPill}
          >
            <Ionicons
              color={Colors.light.primary}
              name="phone-portrait-outline"
              size={14}
            />
            <ThemedText style={styles.primaryText} variant="caption">
              Full Student App
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => enableDemoRole('parent')}
            style={styles.switchPortalPill}
          >
            <Ionicons
              color={Colors.light.secondary}
              name="shield-checkmark-outline"
              size={14}
            />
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
      {/* 2. MAIN WORKSPACE (LEFT: RECTANGULAR STORYBOARD | RIGHT: PHONE)   */}
      {/* ================================================================= */}
      <ScrollView contentContainerStyle={styles.workstationScroll}>
        <View style={styles.splitWorkspaceRow}>
          {/* ------------------------------------------------------------- */}
          {/* LEFT COLUMN: RECTANGULAR CURRICULUM STORYBOARD                */}
          {/* ------------------------------------------------------------- */}
          <View style={styles.leftStoryboardCol}>
            {/* Storyboard Summary Strip */}
            <Card style={styles.summaryStripCard}>
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <Ionicons color={Colors.light.primary} name="layers-outline" size={18} />
                  <ThemedText variant="bodySemiBold">
                    Chapter Pathway Storyboard ({studioMetrics.totalNodes}{' '}
                    Rectangles • +{studioMetrics.totalXp} Total XP)
                  </ThemedText>
                </View>

                <View style={styles.readyCountPill}>
                  <Ionicons color={Colors.light.success} name="checkmark-circle" size={14} />
                  <ThemedText style={styles.successText} variant="caption">
                    {studioMetrics.customReadyCount}/
                    {studioMetrics.totalNodes} Custom HTML Uploaded
                  </ThemedText>
                </View>
              </View>
            </Card>

            {/* Top Insert Divider (Position #1) */}
            <View style={styles.insertDividerRow}>
              <View style={styles.dividerLine} />
              <Pressable
                onPress={() => handleOpenCreateModalAtIndex(0)}
                style={styles.insertBetweenPill}
              >
                <Ionicons color={Colors.light.primary} name="add-circle-outline" size={14} />
                <ThemedText style={styles.primaryText} variant="caption">
                  + Insert Node at Start
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() => handleInsertVideoTrilogyAt(0)}
                style={styles.insertTrilogyMiniPill}
              >
                <Ionicons color={Colors.light.secondary} name="videocam-outline" size={13} />
                <ThemedText style={styles.secondaryAccentText} variant="caption">
                  + 3-Node Video Trilogy Here
                </ThemedText>
              </Pressable>
              <View style={styles.dividerLine} />
            </View>

            {/* RECTANGULAR NODE CARDS */}
            {liveStore.masterPathNodes.map((node, index) => {
              const pkg = getPackageForNode(node.id, node.title);
              const isSelected = node.id === selectedNodeId;
              const archetypeMeta =
                MODULAR_NODE_TYPES.find(
                  (m) => m.id === (pkg.modularNodeType ?? 'interactive_graph_lab')
                ) ?? MODULAR_NODE_TYPES[3]!;
              const chestMeta =
                CHEST_CHOICES.find(
                  (c) => c.id === pkg.rewardChestAfterNode
                ) ?? CHEST_CHOICES[0]!;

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
                    {/* TOP ROW OF RECTANGLE: STEP #, ARCHETYPE BADGE, STATUS & ACTIONS */}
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
                          <Ionicons
                            color={Colors.light.primary}
                            name={archetypeMeta.icon}
                            size={14}
                          />
                          <ThemedText style={styles.primaryText} variant="caption">
                            {archetypeMeta.shortTag}
                          </ThemedText>
                        </View>

                        {/* Readiness Badge: Custom HTML Ready vs Template Preset */}
                        <View
                          style={[
                            styles.statusPill,
                            pkg.isCustomHtmlUploaded
                              ? styles.statusPillReady
                              : styles.statusPillDraft,
                          ]}
                        >
                          <Ionicons
                            color={
                              pkg.isCustomHtmlUploaded
                                ? Colors.light.success
                                : Colors.light.warning
                            }
                            name={
                              pkg.isCustomHtmlUploaded
                                ? 'checkmark-circle'
                                : 'construct-outline'
                            }
                            size={13}
                          />
                          <ThemedText
                            style={
                              pkg.isCustomHtmlUploaded
                                ? styles.successText
                                : styles.warningText
                            }
                            variant="caption"
                          >
                            {pkg.isCustomHtmlUploaded
                              ? 'Custom HTML Ready'
                              : 'Preset HTML'}
                          </ThemedText>
                        </View>
                      </View>

                      {/* Action Buttons on the Rectangle: Move Up/Down, Duplicate, Edit, Delete */}
                      <View style={styles.rowCenter}>
                        <Pressable
                          onPress={() =>
                            liveStore.actions.moveMasterPathNode(node.id, 'up')
                          }
                          style={styles.rectActionIconBtn}
                        >
                          <Ionicons color={Colors.light.primary} name="arrow-up" size={15} />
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
                          <Ionicons color={Colors.light.primary} name="arrow-down" size={15} />
                        </Pressable>

                        <Pressable
                          onPress={() => handleDuplicateRectangle(node.id)}
                          style={styles.rectActionIconBtn}
                        >
                          <Ionicons
                            color={Colors.light.secondary}
                            name="copy-outline"
                            size={15}
                          />
                        </Pressable>

                        <Pressable
                          onPress={() =>
                            handleOpenEditModalForNode(node.id, node.title)
                          }
                          style={styles.rectEditPillBtn}
                        >
                          <Ionicons
                            color={Colors.light.card}
                            name="create-outline"
                            size={14}
                          />
                          <ThemedText style={styles.cardText} variant="caption">
                            Edit / Upload HTML
                          </ThemedText>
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
                          <Ionicons
                            color={Colors.light.error}
                            name="trash-outline"
                            size={15}
                          />
                        </Pressable>
                      </View>
                    </View>

                    {/* MIDDLE ROW: NODE TITLE & COACH POPOVER SUMMARY */}
                    <View style={styles.rectBodySection}>
                      <ThemedText variant="sectionHeader">
                        {pkg.title}
                      </ThemedText>
                      <ThemedText
                        numberOfLines={2}
                        style={styles.secondaryText}
                        variant="caption"
                      >
                        Coach Tip: "{pkg.coachPopoverTip}"
                      </ThemedText>
                    </View>

                    {/* BOTTOM METADATA ROW: DURATION, XP, CHEST & CLICK-TO-PREVIEW HINT */}
                    <View style={styles.rowBetween}>
                      <View style={styles.rowCenter}>
                        <View style={styles.metaChip}>
                          <Ionicons
                            color={Colors.light.textSecondary}
                            name="time-outline"
                            size={13}
                          />
                          <ThemedText style={styles.secondaryText} variant="caption">
                            {pkg.estimatedMinutes} mins
                          </ThemedText>
                        </View>

                        <View style={styles.metaChip}>
                          <Ionicons
                            color={Colors.light.secondary}
                            name="flash"
                            size={13}
                          />
                          <ThemedText
                            style={styles.secondaryAccentText}
                            variant="caption"
                          >
                            +{pkg.xpReward} XP ({pkg.xpMultiplierLabel})
                          </ThemedText>
                        </View>

                        {pkg.rewardChestAfterNode !== 'none' ? (
                          <View style={styles.metaChestChip}>
                            <Ionicons
                              color={Colors.light.warning}
                              name={chestMeta.icon}
                              size={13}
                            />
                            <ThemedText style={styles.warningText} variant="caption">
                              {chestMeta.label}
                            </ThemedText>
                          </View>
                        ) : null}
                      </View>

                      <View style={styles.rowCenter}>
                        <Ionicons
                          color={Colors.light.primary}
                          name="phone-portrait-outline"
                          size={14}
                        />
                        <ThemedText style={styles.primaryText} variant="caption">
                          Click Rectangle to Open in Phone ➔
                        </ThemedText>
                      </View>
                    </View>
                  </Pressable>

                  {/* INSERT-IN-BETWEEN DIVIDER BELOW EVERY RECTANGLE */}
                  <View style={styles.insertDividerRow}>
                    <View style={styles.dividerLine} />
                    <Pressable
                      onPress={() => handleOpenCreateModalAtIndex(index + 1)}
                      style={styles.insertBetweenPill}
                    >
                      <Ionicons
                        color={Colors.light.primary}
                        name="add-circle-outline"
                        size={14}
                      />
                      <ThemedText style={styles.primaryText} variant="caption">
                        + Insert Node Here (#{index + 2})
                      </ThemedText>
                    </Pressable>

                    <Pressable
                      onPress={() => handleInsertVideoTrilogyAt(index + 1)}
                      style={styles.insertTrilogyMiniPill}
                    >
                      <Ionicons
                        color={Colors.light.secondary}
                        name="videocam-outline"
                        size={13}
                      />
                      <ThemedText
                        style={styles.secondaryAccentText}
                        variant="caption"
                      >
                        + 3-Node Video Trilogy
                      </ThemedText>
                    </Pressable>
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
              {/* Phone Top Status & App Navigation Bar */}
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
                      <ThemedText
                        style={styles.secondaryAccentText}
                        variant="caption"
                      >
                        +{activeStudent?.earnedXpToday ?? 120} XP
                      </ThemedText>
                    </View>
                  </View>
                ) : (
                  /* Inside-Node Student Header with Real "<- Back to Path" Button */
                  <View style={styles.rowBetween}>
                    <Pressable
                      onPress={() => setPhoneScreenState('student_pathway')}
                      style={styles.phoneBackBtn}
                    >
                      <Ionicons
                        color={Colors.light.primary}
                        name="arrow-back"
                        size={15}
                      />
                      <ThemedText style={styles.primaryText} variant="caption">
                        Back to Path
                      </ThemedText>
                    </Pressable>

                    <ThemedText
                      numberOfLines={1}
                      style={styles.phoneHeaderTitle}
                      variant="caption"
                    >
                      {activePhoneNodePkg.title}
                    </ThemedText>

                    <Pressable
                      onPress={() =>
                        handleOpenEditModalForNode(
                          activePhoneNodePkg.nodeId,
                          activePhoneNodePkg.title
                        )
                      }
                      style={styles.phoneEditQuickBtn}
                    >
                      <Ionicons
                        color={Colors.light.secondary}
                        name="create-outline"
                        size={13}
                      />
                      <ThemedText
                        style={styles.secondaryAccentText}
                        variant="caption"
                      >
                        Edit
                      </ThemedText>
                    </Pressable>
                  </View>
                )}
              </View>

              {/* PHONE SCREEN CONTENT: STUDENT PATHWAY OR OPENED LESSON */}
              {phoneScreenState === 'student_pathway' ? (
                <ScrollView contentContainerStyle={styles.phonePathwayScroll}>
                  {/* Node 0: Mandatory 10-Min Opening Viva Gate */}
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
                        <Ionicons
                          color={Colors.light.card}
                          name="mic-circle"
                          size={22}
                        />
                        <View>
                          <ThemedText
                            style={styles.cardText}
                            variant="bodySemiBold"
                          >
                            Mandatory 10-Min Opening Viva
                          </ThemedText>
                          <ThemedText style={styles.vivaSubText} variant="caption">
                            Tap to Test 3-Tier Queue & 10m Cutoff
                          </ThemedText>
                        </View>
                      </View>
                      <Ionicons
                        color={Colors.light.card}
                        name="play-circle"
                        size={22}
                      />
                    </View>
                  </Pressable>

                  {/* Winding S-Curve Stepping Stones */}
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
                            <ThemedText
                              style={styles.secondaryAccentText}
                              variant="caption"
                            >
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
                              color={
                                isDone || isSelected
                                  ? Colors.light.card
                                  : Colors.light.primary
                              }
                              name={archMeta.icon}
                              size={24}
                            />
                          </Pressable>

                          <ThemedText
                            numberOfLines={1}
                            style={styles.phoneStoneTitle}
                            variant="caption"
                          >
                            {idx + 1}. {pkg.title}
                          </ThemedText>

                          {/* Claimable Mystery Chest on the Student Path */}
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
                                  `Claimed Mystery Chest (${pkg.rewardChestAfterNode}) after "${pkg.title}"!`
                                );
                              }}
                              style={styles.phoneChestBtn}
                            >
                              <Ionicons
                                color={Colors.light.warning}
                                name="gift"
                                size={14}
                              />
                              <ThemedText
                                style={styles.warningText}
                                variant="caption"
                              >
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
                /* INSIDE THE OPENED NODE: FULL INTERACTIVE HTML STUDENT LESSON */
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
                        `SOLVMATE_MINDMAP_SUBMISSION: ${mm.nodes.length} boxes & ${mm.edges.length} arrows saved to Teacher Audit! Forgotten Wiki-Links: ${mm.forgottenWikiLinks.length}`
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
                        `SOLVMATE_VIDEO_DIAGNOSTIC_SUMMARY: Cleared 10-MCQ Loop (${diag.totalRequeuedMistakes} re-queued, ${diag.weakConceptsOnFirstTry.length} weak concepts sent to FSRS).`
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
                        appendTelemetryLog(
                          `Completed "${activePhoneNodePkg.title}" (+${activePhoneNodePkg.xpReward} XP) & returned to Student Path.`
                        );
                        setPhoneScreenState('student_pathway');
                      }}
                      style={styles.phoneFallbackCompleteBtn}
                    >
                      <Ionicons
                        color={Colors.light.card}
                        name="checkmark-circle"
                        size={15}
                      />
                      <ThemedText style={styles.cardText} variant="caption">
                        Complete Node (+{activePhoneNodePkg.xpReward} XP) &
                        Return to Map
                      </ThemedText>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>

            {/* MINI LIVE TELEMETRY TICKER UNDER THE PHONE SIMULATOR */}
            <Card style={styles.telemetryTickerCard}>
              <View style={styles.rowCenter}>
                <Ionicons
                  color={Colors.light.secondary}
                  name="pulse-outline"
                  size={15}
                />
                <ThemedText style={styles.secondaryAccentText} variant="caption">
                  LIVE PHONE TELEMETRY BRIDGE LOG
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
      {/* 3. POPUP MODAL: NODE CREATION, ARCHETYPE & HTML UPLOAD WINDOW     */}
      {/* ================================================================= */}
      <Modal animationType="slide" transparent visible={editorModalVisible}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalWindowCard}>
            {/* Modal Header */}
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons color={Colors.light.primary} name="create-outline" size={20} />
                <View>
                  <ThemedText style={styles.primaryText} variant="caption">
                    {typeof insertTargetIndex === 'number'
                      ? `CREATING NEW RECTANGLE AT POSITION #${
                          insertTargetIndex + 1
                        }`
                      : `EDITING RECTANGLE: ${modalDraftPkg.title}`}
                  </ThemedText>
                  <ThemedText variant="sectionHeader">
                    Configure Node Archetype, Rewards & Upload HTML
                  </ThemedText>
                </View>
              </View>

              <Pressable onPress={() => setEditorModalVisible(false)}>
                <Ionicons
                  color={Colors.light.textSecondary}
                  name="close-circle"
                  size={26}
                />
              </Pressable>
            </View>

            <ScrollView style={styles.modalScrollBody}>
              <View style={styles.modalInnerStack}>
                {/* SECTION 1: TITLE, DURATION & COACH TIP */}
                <View style={styles.modalSectionBox}>
                  <ThemedText variant="bodySemiBold">
                    1. Node Title, Duration & Floating Coach Tip
                  </ThemedText>
                  <View style={styles.inputRow}>
                    <View style={styles.flexOne}>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        Node Title
                      </ThemedText>
                      <TextInput
                        onChangeText={(t) =>
                          setModalDraftPkg((prev) => ({ ...prev, title: t }))
                        }
                        style={styles.textInputField}
                        value={modalDraftPkg.title}
                      />
                    </View>
                    <View style={styles.minutesCol}>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        Minutes
                      </ThemedText>
                      <TextInput
                        keyboardType="numeric"
                        onChangeText={(t) =>
                          setModalDraftPkg((prev) => ({
                            ...prev,
                            estimatedMinutes: Number.parseInt(t, 10) || 10,
                          }))
                        }
                        style={styles.textInputField}
                        value={String(modalDraftPkg.estimatedMinutes)}
                      />
                    </View>
                  </View>

                  <ThemedText style={styles.secondaryText} variant="caption">
                    1-Sentence Coach Tip (Shown on the rectangle & student map
                    popover)
                  </ThemedText>
                  <TextInput
                    onChangeText={(t) =>
                      setModalDraftPkg((prev) => ({
                        ...prev,
                        coachPopoverTip: t,
                      }))
                    }
                    style={styles.textInputField}
                    value={modalDraftPkg.coachPopoverTip}
                  />
                </View>

                {/* SECTION 2: 9 VISUAL NODE ARCHETYPE CARDS */}
                <View style={styles.modalSectionBox}>
                  <ThemedText variant="bodySemiBold">
                    2. Select Modular Node Archetype (Sets Icon & App Wrapper)
                  </ThemedText>
                  <View style={styles.archetypeGrid}>
                    {MODULAR_NODE_TYPES.map((arch) => {
                      const active = modalDraftPkg.modularNodeType === arch.id;
                      return (
                        <Pressable
                          key={arch.id}
                          onPress={() =>
                            setModalDraftPkg((prev) => ({
                              ...prev,
                              modularNodeType: arch.id,
                            }))
                          }
                          style={[
                            styles.archetypeOptionCard,
                            active && styles.archetypeOptionCardActive,
                          ]}
                        >
                          <View style={styles.rowCenter}>
                            <Ionicons
                              color={
                                active
                                  ? Colors.light.card
                                  : Colors.light.primary
                              }
                              name={arch.icon}
                              size={16}
                            />
                            <ThemedText
                              style={
                                active ? styles.cardText : styles.primaryText
                              }
                              variant="caption"
                            >
                              {arch.label}
                            </ThemedText>
                          </View>
                          <ThemedText
                            numberOfLines={2}
                            style={
                              active
                                ? styles.vivaSubText
                                : styles.secondaryText
                            }
                            variant="caption"
                          >
                            {arch.subtitle}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* SECTION 3: XP REWARD, COMBO MULTIPLIER & MYSTERY CHEST */}
                <View style={styles.modalSectionBox}>
                  <ThemedText variant="bodySemiBold">
                    3. XP Points, Combo Multiplier & Mystery Reward Chest
                  </ThemedText>
                  <View style={styles.rowBetween}>
                    <View style={styles.rowCenter}>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        XP:
                      </ThemedText>
                      {XP_CHOICES.map((xp) => {
                        const active = modalDraftPkg.xpReward === xp;
                        return (
                          <Pressable
                            key={xp}
                            onPress={() =>
                              setModalDraftPkg((prev) => ({
                                ...prev,
                                xpReward: xp,
                              }))
                            }
                            style={[
                              styles.optionPill,
                              active && styles.optionPillActive,
                            ]}
                          >
                            <ThemedText
                              style={
                                active ? styles.cardText : styles.primaryText
                              }
                              variant="caption"
                            >
                              +{xp} XP
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>

                    <View style={styles.rowCenter}>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        Multiplier:
                      </ThemedText>
                      {MULTIPLIER_CHOICES.map((mult) => {
                        const active =
                          modalDraftPkg.xpMultiplierLabel === mult;
                        return (
                          <Pressable
                            key={mult}
                            onPress={() =>
                              setModalDraftPkg((prev) => ({
                                ...prev,
                                xpMultiplierLabel: mult,
                              }))
                            }
                            style={[
                              styles.optionPill,
                              active && styles.optionPillSecondaryActive,
                            ]}
                          >
                            <ThemedText
                              style={
                                active
                                  ? styles.cardText
                                  : styles.secondaryAccentText
                              }
                              variant="caption"
                            >
                              {mult}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <View style={styles.rowCenter}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Mystery Chest:
                    </ThemedText>
                    {CHEST_CHOICES.map((ch) => {
                      const active =
                        modalDraftPkg.rewardChestAfterNode === ch.id;
                      return (
                        <Pressable
                          key={ch.id}
                          onPress={() =>
                            setModalDraftPkg((prev) => ({
                              ...prev,
                              rewardChestAfterNode: ch.id,
                            }))
                          }
                          style={[
                            styles.optionPill,
                            active && styles.optionPillActive,
                          ]}
                        >
                          <Ionicons
                            color={
                              active
                                ? Colors.light.card
                                : Colors.light.primary
                            }
                            name={ch.icon}
                            size={13}
                          />
                          <ThemedText
                            style={
                              active ? styles.cardText : styles.primaryText
                            }
                            variant="caption"
                          >
                            {ch.label}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* SECTION 4: HTML UPLOAD, STARTER PRESETS & SMART VALIDATOR */}
                <View style={styles.modalSectionBox}>
                  <View style={styles.rowBetween}>
                    <ThemedText variant="bodySemiBold">
                      4. Upload or Paste Interactive HTML Code from Gemini
                    </ThemedText>

                    {Platform.OS === 'web' ? (
                      <View>
                        {createElement(
                          'label',
                          {
                            style: {
                              display: 'inline-flex',
                              alignItems: 'center',
                              padding: '7px 14px',
                              borderRadius: 999,
                              backgroundColor: Colors.light.secondary,
                              color: Colors.light.card,
                              fontWeight: 700,
                              fontSize: 12,
                              cursor: 'pointer',
                            },
                          },
                          'Upload .html / .md File from Laptop',
                          createElement('input', {
                            type: 'file',
                            accept: '.html,.htm,.md,.txt',
                            onChange: handleModalFileUpload,
                            style: { display: 'none' },
                          })
                        )}
                      </View>
                    ) : null}
                  </View>

                  {/* 1-Click Starter HTML Presets */}
                  <View style={styles.rowCenter}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Or Load Starter Preset:
                    </ThemedText>
                    <Pressable
                      onPress={() =>
                        setModalDraftPkg((prev) => ({
                          ...prev,
                          modularNodeType: 'video_takeaway',
                          customHtmlDocument: HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
                        }))
                      }
                      style={styles.presetChip}
                    >
                      <ThemedText style={styles.primaryText} variant="caption">
                        Video 10-MCQ Loop
                      </ThemedText>
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        setModalDraftPkg((prev) => ({
                          ...prev,
                          modularNodeType: 'student_mindmap_builder',
                          customHtmlDocument:
                            HTML_PRESET_STUDENT_MINDMAP_BUILDER,
                        }))
                      }
                      style={styles.presetChip}
                    >
                      <ThemedText style={styles.primaryText} variant="caption">
                        Student Mind-Map Builder
                      </ThemedText>
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        setModalDraftPkg((prev) => ({
                          ...prev,
                          modularNodeType: 'procedure_cloze_occlusion',
                          customHtmlDocument:
                            HTML_PRESET_PROCEDURE_CLOZE_OCCLUSION,
                        }))
                      }
                      style={styles.presetChip}
                    >
                      <ThemedText style={styles.primaryText} variant="caption">
                        Procedure / Cloze / Occlusion
                      </ThemedText>
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        setModalDraftPkg((prev) => ({
                          ...prev,
                          modularNodeType: 'interactive_graph_lab',
                          customHtmlDocument:
                            DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
                        }))
                      }
                      style={styles.presetChip}
                    >
                      <ThemedText style={styles.primaryText} variant="caption">
                        Graph & Slider Lab
                      </ThemedText>
                    </Pressable>
                  </View>

                  {/* AUTOMATIC HTML TELEMETRY SMART VALIDATOR BAR */}
                  <View style={styles.validatorStrip}>
                    <View style={styles.rowCenter}>
                      <Ionicons
                        color={
                          htmlValidationReport.isFullHtmlDocument
                            ? Colors.light.success
                            : Colors.light.warning
                        }
                        name={
                          htmlValidationReport.isFullHtmlDocument
                            ? 'checkmark-circle'
                            : 'information-circle'
                        }
                        size={14}
                      />
                      <ThemedText
                        style={
                          htmlValidationReport.isFullHtmlDocument
                            ? styles.successText
                            : styles.warningText
                        }
                        variant="caption"
                      >
                        {htmlValidationReport.isFullHtmlDocument
                          ? 'Valid HTML5 Document'
                          : 'Auto-Wrapped Snippet'}
                      </ThemedText>
                    </View>

                    <View style={styles.rowCenter}>
                      <Ionicons
                        color={
                          htmlValidationReport.hasNodeCompleteHook
                            ? Colors.light.success
                            : Colors.light.textSecondary
                        }
                        name="checkmark-circle"
                        size={14}
                      />
                      <ThemedText
                        style={
                          htmlValidationReport.hasNodeCompleteHook
                            ? styles.successText
                            : styles.secondaryText
                        }
                        variant="caption"
                      >
                        XP Completion Hook
                      </ThemedText>
                    </View>

                    <View style={styles.rowCenter}>
                      <Ionicons
                        color={
                          htmlValidationReport.hasQuizAttemptHook ||
                          htmlValidationReport.hasVideoDiagnosticHook ||
                          htmlValidationReport.hasMindMapSubmissionHook
                            ? Colors.light.success
                            : Colors.light.textSecondary
                        }
                        name="pulse"
                        size={14}
                      />
                      <ThemedText
                        style={
                          htmlValidationReport.hasQuizAttemptHook ||
                          htmlValidationReport.hasVideoDiagnosticHook ||
                          htmlValidationReport.hasMindMapSubmissionHook
                            ? styles.successText
                            : styles.secondaryText
                        }
                        variant="caption"
                      >
                        FSRS / Diagnostic / Mind-Map Bridge Active
                      </ThemedText>
                    </View>
                  </View>

                  <TextInput
                    multiline
                    onChangeText={(code) =>
                      setModalDraftPkg((prev) => ({
                        ...prev,
                        customHtmlDocument: code,
                        isCustomHtmlUploaded: true,
                      }))
                    }
                    placeholder="Paste <!DOCTYPE html>... code from Gemini here..."
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.modalHtmlCodeBox}
                    textAlignVertical="top"
                    value={
                      modalDraftPkg.customHtmlDocument ??
                      DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE
                    }
                  />
                </View>
              </View>
            </ScrollView>

            {/* Modal Footer */}
            <View style={styles.modalFooterBar}>
              <Button
                onPress={() => setEditorModalVisible(false)}
                title="Cancel"
                variant="secondary"
              />
              <Button
                onPress={handleSaveModalAndPreviewInPhone}
                title="✓ Save Node & Open in Student Phone Preview"
                variant="primary"
              />
            </View>
          </Card>
        </View>
      </Modal>

      {/* ================================================================= */}
      {/* 4. VIVA MODAL FOR TESTING OPENING VIVA & OPTIONAL VIVA IN STUDIO  */}
      {/* ================================================================= */}
      <CuriousGuyVivaModal
        isMandatoryDailyOpeningGate={studioVivaIsOpeningGate}
        onCloseOptionalViva={() => setStudioVivaVisible(false)}
        onCompleteSession={(summary) => {
          liveStore.actions.recordOpeningVivaSessionOutcome(
            activeStudent?.studentId ?? 'demo-student-aarav',
            summary
          );
          setStudioVivaVisible(false);
          appendTelemetryLog(
            `Completed Viva in Phone Simulator: Mastered=${summary.masteredQuestionIds.length}, FSRS=${summary.failedQuestionsToFsrs.length}, Rollover=${summary.unaskedTimedOutCarryoverQuestions.length}`
          );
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
  trilogyHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
    gap: 5,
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
  summaryStripCard: {
    padding: Spacing.md,
    marginBottom: Spacing.xs,
    ...Shadows.sm,
  },
  readyCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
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
  rectActionIconBtn: {
    padding: 6,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  rectEditPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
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
  insertTrilogyMiniPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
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
  phoneEditQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 3,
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
    maxWidth: 820,
    width: '100%',
    maxHeight: '94%',
    alignSelf: 'center',
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.md,
  },
  modalScrollBody: {
    maxHeight: 560,
  },
  modalInnerStack: {
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  modalSectionBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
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
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontSize: 13,
    marginTop: 2,
  },
  archetypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  archetypeOptionCard: {
    width: '31.5%',
    minWidth: 210,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 3,
  },
  archetypeOptionCardActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
  },
  optionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 4,
  },
  optionPillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  optionPillSecondaryActive: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondary,
  },
  presetChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  validatorStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
  },
  modalHtmlCodeBox: {
    minHeight: 210,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 17,
  },
  modalFooterBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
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
