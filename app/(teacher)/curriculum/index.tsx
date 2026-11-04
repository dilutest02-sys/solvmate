// File: app/(teacher)/curriculum/index.tsx
import React, { createElement, useMemo, useState } from 'react';
import {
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
  DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
  NodeLegoBlock,
  NodeLegoBlockType,
  NodeRewardChestType,
  parseSingleNodeMarkdownIntoLegoBlocks,
  SteppingStoneNodePackage,
} from '@/lib/parsers/obsidian-markdown-compiler';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';
import { SolvmateVideoPlayer } from '@/components/media/SolvmateVideoPlayer';
import { InteractiveHtmlAndMathRenderer } from '@/components/media/InteractiveHtmlAndMathRenderer';

type PhoneSimulatorMode = 'pathway_map' | 'inside_node_lego';

const SIM_S_CURVE_OFFSETS: readonly number[] = [0, 38, 62, 38, 0, -38, -62, -38];

const XP_OPTIONS: readonly number[] = [15, 25, 40, 50];
const MULTIPLIER_OPTIONS: ReadonlyArray<'1x' | '1.5x' | '2x'> = [
  '1x',
  '1.5x',
  '2x',
];
const REWARD_CHEST_OPTIONS: ReadonlyArray<{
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

export default function TeacherNodeByNodeLegoStudioScreen() {
  const { enableDemoRole, signOut } = useAuth();
  const liveStore = useSolvmateLiveStore();

  // Currently selected Stepping Stone Circle on the Duolingo Path
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    liveStore.masterPathNodes[1]?.id ?? liveStore.masterPathNodes[0]?.id ?? 'node-b2-prereq-gate'
  );

  // Phone Simulator Mode: 'pathway_map' (Duolingo Circles) vs 'inside_node_lego' (Student Lesson View)
  const [simulatorMode, setSimulatorMode] = useState<PhoneSimulatorMode>('inside_node_lego');

  // Toggle whether the optional raw .md paste drawer is expanded
  const [showMarkdownImportBox, setShowMarkdownImportBox] = useState<boolean>(false);

  const existingPkg = useMemo(() => {
    const stored = liveStore.nodePackagesById?.[selectedNodeId];
    if (stored) return stored;
    const matchedNode = liveStore.masterPathNodes.find(
      (n) => n.id === selectedNodeId
    );
    return parseSingleNodeMarkdownIntoLegoBlocks(
      DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
      selectedNodeId,
      matchedNode?.title ?? 'Stepping Stone Node'
    );
  }, [liveStore.masterPathNodes, liveStore.nodePackagesById, selectedNodeId]);

  // Editable Draft State for the Currently Selected Node
  const [draftPkg, setDraftPkg] = useState<SteppingStoneNodePackage>(existingPkg);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Interactive Simulator States (Carousel Slide Index, Revealed Table Cells, Selected Quiz Option)
  const [carouselIndexByBlock, setCarouselIndexByBlock] = useState<
    Record<string, number>
  >({});
  const [revealedTableCells, setRevealedTableCells] = useState<
    Record<string, boolean>
  >({});
  const [simQuizChoiceByBlock, setSimQuizChoiceByBlock] = useState<
    Record<string, 'A' | 'B' | 'C' | 'D'>
  >({});

  // Direct API Key Bar State
  const [apiKeyInput, setApiKeyInput] = useState<string>(
    liveStore.teacherAiConfig.apiKey
  );
  const [selectedProvider, setSelectedProvider] = useState<
    'gemini' | 'anthropic'
  >(liveStore.teacherAiConfig.provider);

  const handleSelectSteppingStone = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    const stored = liveStore.nodePackagesById?.[nodeId];
    const matchedNode = liveStore.masterPathNodes.find((n) => n.id === nodeId);
    if (stored) {
      setDraftPkg(stored);
    } else {
      setDraftPkg(
        parseSingleNodeMarkdownIntoLegoBlocks(
          DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
          nodeId,
          matchedNode?.title ?? 'Stepping Stone Node'
        )
      );
    }
  };

  const handleAddNewSteppingStoneCircle = () => {
    const nextOrder = liveStore.masterPathNodes.length + 1;
    const newNodeId = `node-custom-${Date.now()}`;
    const newPkg = parseSingleNodeMarkdownIntoLegoBlocks(
      DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
      newNodeId,
      `New Stepping Stone #${nextOrder}`
    );
    liveStore.actions.saveSteppingStoneNodePackage(newPkg);
    setSelectedNodeId(newNodeId);
    setDraftPkg(newPkg);
    setToastMessage(
      `Added Stepping Stone #${nextOrder} to the Duolingo pathway! Upload or paste its split Obsidian .md file below.`
    );
  };

  // Convert pasted or uploaded split Obsidian .md file into Visual Lego Blocks for THIS node
  const handleConvertNodeMarkdownToLego = (rawMd: string) => {
    const parsed = parseSingleNodeMarkdownIntoLegoBlocks(
      rawMd,
      draftPkg.nodeId,
      draftPkg.title
    );
    setDraftPkg(parsed);
    setShowMarkdownImportBox(false);
    setSimulatorMode('inside_node_lego');
    setToastMessage(
      `Converted split .md into ${parsed.legoBlocks.length} Visual Lego Blocks & extracted ${parsed.wikiLinks.length} [[Wiki-Links]]!`
    );
  };

  // Web Laptop File Picker for uploading a split Node .md file directly from disk
  const handleLaptopFileUploadChange = (event: {
    target?: { files?: FileList | null };
  }) => {
    const file = event.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (content) {
        handleConvertNodeMarkdownToLego(content);
      }
    };
    reader.readAsText(file);
  };

  // Add a new Visual Lego Block directly to the selected Node
  const handleAddLegoBlock = (blockType: NodeLegoBlockType) => {
    const newBlock: NodeLegoBlock = {
      id: `lego-${blockType}-${Date.now()}`,
      blockType,
      title:
        blockType === 'note_markdown'
          ? 'Subtopic Concept Note'
          : blockType === 'video_embed'
          ? 'Shielded Concept Video'
          : blockType === 'swipe_carousel'
          ? 'Visual Diagram & PDF Carousel'
          : blockType === 'interactive_table'
          ? 'Tap-to-Reveal Reference Table'
          : blockType === 'formula_sandbox'
          ? 'Interactive Formula Sandbox'
          : blockType === 'coach_callout'
          ? 'Coach Shortcut Callout'
          : 'Node Mastery Check Question',
      markdownOrBodyText:
        blockType === 'note_markdown'
          ? 'Write your concept explanation with [[Wiki-Links]] here...'
          : blockType === 'coach_callout'
          ? 'Key shortcut tip shown in the student popover and lesson.'
          : 'What happens to net acceleration when opposing kinetic friction increases?',
      videoUrl:
        blockType === 'video_embed'
          ? 'https://youtu.be/dQw4w9WgXcQ'
          : null,
      formulaEquation:
        blockType === 'formula_sandbox' ? 'a = (F_pull - f_k) / m' : null,
      carouselSlides:
        blockType === 'swipe_carousel'
          ? [
              {
                id: `slide-${Date.now()}-1`,
                slideTitle: 'Slide 1: Free-Body Diagram',
                mediaUriOrDiagramText: 'F_down = mg sin θ | N = mg cos θ',
                captionText:
                  'Resolve gravitational weight parallel and perpendicular to the incline.',
              },
              {
                id: `slide-${Date.now()}-2`,
                slideTitle: 'Slide 2: Subtracting Friction',
                mediaUriOrDiagramText: 'F_net = F_pull - f_k',
                captionText:
                  'Always subtract opposing kinetic friction before dividing by mass.',
              },
            ]
          : [],
      tableHeaders:
        blockType === 'interactive_table'
          ? ['Concept', 'Formula', 'Exam Trap (Tap to Reveal)']
          : [],
      tableRows:
        blockType === 'interactive_table'
          ? [
              ['Parallel Ramp Force', 'mg sin θ', 'Using mg cos θ by mistake'],
              ['SI Mass Unit', 'Kilograms (kg)', 'Forgetting to divide grams by 1000'],
            ]
          : [],
      quizOptions:
        blockType === 'quiz_question'
          ? {
              A: 'Acceleration increases',
              B: 'Net force and acceleration decrease',
              C: 'Mass decreases',
              D: 'Normal force vanishes',
            }
          : null,
      quizCorrectOption: blockType === 'quiz_question' ? 'B' : null,
      quizExplanation:
        blockType === 'quiz_question'
          ? 'Opposing friction subtracts from driving force: a = (F_pull - f_k) / m.'
          : null,
    };

    setDraftPkg((prev) => ({
      ...prev,
      legoBlocks: [...prev.legoBlocks, newBlock],
    }));
    setSimulatorMode('inside_node_lego');
  };

  const handleMoveLegoBlock = (blockId: string, dir: 'up' | 'down') => {
    setDraftPkg((prev) => {
      const idx = prev.legoBlocks.findIndex((b) => b.id === blockId);
      if (idx < 0) return prev;
      const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.legoBlocks.length) return prev;
      const copy = [...prev.legoBlocks];
      const temp = copy[idx]!;
      copy[idx] = copy[targetIdx]!;
      copy[targetIdx] = temp;
      return { ...prev, legoBlocks: copy };
    });
  };

  const handleDeleteLegoBlock = (blockId: string) => {
    setDraftPkg((prev) => ({
      ...prev,
      legoBlocks: prev.legoBlocks.filter((b) => b.id !== blockId),
    }));
  };

  const handleSaveNodeAndPublish = () => {
    liveStore.actions.saveSteppingStoneNodePackage(draftPkg);
    setToastMessage(
      `Saved "${draftPkg.title}" (+${draftPkg.xpReward} XP • ${draftPkg.xpMultiplierLabel} • ${draftPkg.legoBlocks.length} Lego Blocks) to the Student App!`
    );
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* 1. TOP BAR: TITLE + API KEY + PORTAL SWITCHER */}
      <View style={styles.topHeaderBar}>
        <View>
          <View style={styles.rowCenter}>
            <Ionicons color={Colors.light.primary} name="cube-outline" size={15} />
            <ThemedText style={styles.primaryText} variant="caption">
              SOLVMATE V4.1 • NODE-BY-NODE LEGO & PATHWAY DESIGNER
            </ThemedText>
          </View>
          <ThemedText variant="sectionHeader">
            Click a Stepping Stone ➔ Upload/Paste Node .md ➔ Arrange Lego Blocks
          </ThemedText>
        </View>

        {/* Direct API Key Box */}
        <View style={styles.apiKeyBar}>
          <Pressable
            onPress={() =>
              setSelectedProvider((p) =>
                p === 'gemini' ? 'anthropic' : 'gemini'
              )
            }
            style={styles.providerTogglePill}
          >
            <Ionicons color={Colors.light.secondary} name="sparkles-outline" size={14} />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              {selectedProvider === 'gemini' ? 'Gemini API' : 'Claude API'}
            </ThemedText>
          </Pressable>

          <TextInput
            onChangeText={setApiKeyInput}
            placeholder="Paste API Key (Optional)..."
            placeholderTextColor={Colors.light.textSubdued}
            secureTextEntry
            style={styles.apiKeyInput}
            value={apiKeyInput}
          />

          <Pressable
            onPress={() => {
              liveStore.actions.setTeacherAiProviderConfig(
                selectedProvider,
                apiKeyInput
              );
              setToastMessage('Saved API key to Laptop Studio.');
            }}
            style={styles.saveKeyBtn}
          >
            <ThemedText style={styles.cardText} variant="caption">
              Save
            </ThemedText>
          </Pressable>
        </View>

        {/* Portal Switcher */}
        <View style={styles.rowCenter}>
          <Pressable
            onPress={() => enableDemoRole('student')}
            style={styles.switchPortalPill}
          >
            <Ionicons color={Colors.light.primary} name="phone-portrait-outline" size={14} />
            <ThemedText style={styles.primaryText} variant="caption">
              Open Student App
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

      {toastMessage ? (
        <View style={styles.toastBanner}>
          <Ionicons color={Colors.light.success} name="checkmark-circle" size={18} />
          <ThemedText style={styles.successText} variant="bodySemiBold">
            {toastMessage}
          </ThemedText>
        </View>
      ) : null}

      {/* 2. HORIZONTAL STEPPING-STONE NODE SELECTOR BAR (CLICK ANY NODE CIRCLE) */}
      <View style={styles.nodeSelectorStrip}>
        <ScrollView
          contentContainerStyle={styles.nodeSelectorScroll}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {liveStore.masterPathNodes.map((node, idx) => {
            const isSelected = node.id === selectedNodeId;
            return (
              <Pressable
                key={node.id}
                onPress={() => handleSelectSteppingStone(node.id)}
                style={[
                  styles.nodePillButton,
                  isSelected && styles.nodePillButtonActive,
                ]}
              >
                <View
                  style={[
                    styles.nodeNumberCircle,
                    isSelected && styles.nodeNumberCircleActive,
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    style={isSelected ? styles.cardText : styles.primaryText}
                  >
                    {idx + 1}
                  </ThemedText>
                </View>
                <ThemedText
                  variant="caption"
                  numberOfLines={1}
                  style={isSelected ? styles.cardText : styles.defaultText}
                >
                  {node.title}
                </ThemedText>
              </Pressable>
            );
          })}

          <Pressable onPress={handleAddNewSteppingStoneCircle} style={styles.addNodeButton}>
            <Ionicons color={Colors.light.secondary} name="add-circle" size={18} />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              + Add Stepping Stone
            </ThemedText>
          </Pressable>
        </ScrollView>
      </View>

      {/* 3. MAIN SPLIT WORKSTATION (LEFT: SELECTED NODE LEGO BUILDER | RIGHT: LIVE PHONE SIMULATOR) */}
      <ScrollView contentContainerStyle={styles.workstationScroll}>
        <View style={styles.splitColumnsContainer}>
          {/* =============================================================== */}
          {/* LEFT HALF: SELECTED NODE PATHWAY REWARDS, .MD UPLOAD & LEGO     */}
          {/* =============================================================== */}
          <View style={styles.leftBuilderColumn}>
            {/* CARD A: PATHWAY, XP, REWARD CHEST & NODE SETTINGS */}
            <Card style={styles.builderCard}>
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <Ionicons color={Colors.light.primary} name="options-outline" size={18} />
                  <ThemedText variant="sectionHeader">
                    1. Node Pathway, XP & Reward Chest Settings
                  </ThemedText>
                </View>

                <View style={styles.rowCenter}>
                  <Pressable
                    onPress={() =>
                      liveStore.actions.moveMasterPathNode(selectedNodeId, 'up')
                    }
                    style={styles.iconActionBtn}
                  >
                    <Ionicons color={Colors.light.primary} name="arrow-up" size={16} />
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      liveStore.actions.moveMasterPathNode(
                        selectedNodeId,
                        'down'
                      )
                    }
                    style={styles.iconActionBtn}
                  >
                    <Ionicons color={Colors.light.primary} name="arrow-down" size={16} />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      liveStore.actions.deleteMasterPathNode(selectedNodeId);
                      const fallbackId =
                        liveStore.masterPathNodes[0]?.id ?? 'node-b1-skill-loop';
                      handleSelectSteppingStone(fallbackId);
                    }}
                    style={styles.iconActionBtn}
                  >
                    <Ionicons color={Colors.light.error} name="trash-outline" size={16} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.twoColInputsRow}>
                <View style={styles.flexOne}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Stepping Stone Title
                  </ThemedText>
                  <TextInput
                    onChangeText={(t) =>
                      setDraftPkg((prev) => ({ ...prev, title: t }))
                    }
                    style={styles.textInputField}
                    value={draftPkg.title}
                  />
                </View>

                <View style={styles.smallInputCol}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Minutes
                  </ThemedText>
                  <TextInput
                    keyboardType="numeric"
                    onChangeText={(t) =>
                      setDraftPkg((prev) => ({
                        ...prev,
                        estimatedMinutes: Number.parseInt(t, 10) || 10,
                      }))
                    }
                    style={styles.textInputField}
                    value={String(draftPkg.estimatedMinutes)}
                  />
                </View>
              </View>

              {/* XP & Multiplier Pills */}
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    XP Points:
                  </ThemedText>
                  {XP_OPTIONS.map((xp) => {
                    const active = draftPkg.xpReward === xp;
                    return (
                      <Pressable
                        key={xp}
                        onPress={() =>
                          setDraftPkg((prev) => ({ ...prev, xpReward: xp }))
                        }
                        style={[
                          styles.optionChip,
                          active && styles.optionChipActive,
                        ]}
                      >
                        <ThemedText
                          variant="caption"
                          style={active ? styles.cardText : styles.primaryText}
                        >
                          +{xp} XP
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.rowCenter}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Combo Boost:
                  </ThemedText>
                  {MULTIPLIER_OPTIONS.map((mult) => {
                    const active = draftPkg.xpMultiplierLabel === mult;
                    return (
                      <Pressable
                        key={mult}
                        onPress={() =>
                          setDraftPkg((prev) => ({
                            ...prev,
                            xpMultiplierLabel: mult,
                          }))
                        }
                        style={[
                          styles.optionChip,
                          active && styles.optionChipSecondaryActive,
                        ]}
                      >
                        <ThemedText
                          variant="caption"
                          style={active ? styles.cardText : styles.secondaryAccentText}
                        >
                          {mult}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Mystery Reward Chest Selector */}
              <View style={styles.chestRow}>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Drop Mystery Reward Chest After This Node:
                </ThemedText>
                <View style={styles.rowCenter}>
                  {REWARD_CHEST_OPTIONS.map((chest) => {
                    const active = draftPkg.rewardChestAfterNode === chest.id;
                    return (
                      <Pressable
                        key={chest.id}
                        onPress={() =>
                          setDraftPkg((prev) => ({
                            ...prev,
                            rewardChestAfterNode: chest.id,
                          }))
                        }
                        style={[
                          styles.optionChip,
                          active && styles.optionChipActive,
                        ]}
                      >
                        <Ionicons
                          color={active ? Colors.light.card : Colors.light.primary}
                          name={chest.icon}
                          size={13}
                        />
                        <ThemedText
                          variant="caption"
                          style={active ? styles.cardText : styles.primaryText}
                        >
                          {chest.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Coach Popover Tip */}
              <View>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Floating Coach Popover Tip (Shown when student taps this 3D
                  circle)
                </ThemedText>
                <TextInput
                  onChangeText={(t) =>
                    setDraftPkg((prev) => ({ ...prev, coachPopoverTip: t }))
                  }
                  style={styles.textInputField}
                  value={draftPkg.coachPopoverTip}
                />
              </View>
            </Card>

            {/* CARD B: UPLOAD OR PASTE SPLIT OBSIDIAN .MD FOR THIS NODE */}
            <Card style={styles.builderCard}>
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <Ionicons color={Colors.light.secondary} name="folder-open-outline" size={18} />
                  <ThemedText variant="sectionHeader">
                    2. Import Split Obsidian Node (.md) into This Circle
                  </ThemedText>
                </View>

                <View style={styles.rowCenter}>
                  {Platform.OS === 'web' ? (
                    <View style={styles.webFileInputWrapper}>
                      {createElement(
                        'label',
                        {
                          style: {
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '6px 12px',
                            borderRadius: 999,
                            backgroundColor: Colors.light.secondaryLight,
                            color: Colors.light.secondary,
                            fontWeight: 700,
                            fontSize: 12,
                            cursor: 'pointer',
                          },
                        },
                        'Upload Node .md from Laptop',
                        createElement('input', {
                          type: 'file',
                          accept: '.md,.txt',
                          onChange: handleLaptopFileUploadChange,
                          style: { display: 'none' },
                        })
                      )}
                    </View>
                  ) : null}

                  <Pressable
                    onPress={() =>
                      setShowMarkdownImportBox((prev) => !prev)
                    }
                    style={styles.optionChip}
                  >
                    <Ionicons color={Colors.light.primary} name="clipboard-outline" size={14} />
                    <ThemedText style={styles.primaryText} variant="caption">
                      {showMarkdownImportBox
                        ? 'Hide .md Paste Box'
                        : 'Paste Split Node .md'}
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              {/* Connected [[Wiki-Links]] Extracted from This Node */}
              {draftPkg.wikiLinks.length > 0 ? (
                <View style={styles.wikiRow}>
                  <Ionicons color={Colors.light.secondary} name="git-network-outline" size={14} />
                  <ThemedText style={styles.secondaryAccentText} variant="caption">
                    Auto-Linked in 3D Brain Graph:
                  </ThemedText>
                  {draftPkg.wikiLinks.map((w) => (
                    <View key={w} style={styles.wikiPill}>
                      <ThemedText style={styles.primaryText} variant="caption">
                        [[{w}]]
                      </ThemedText>
                    </View>
                  ))}
                </View>
              ) : null}

              {showMarkdownImportBox ? (
                <View style={styles.mdPasteContainer}>
                  <TextInput
                    multiline
                    onChangeText={(t) =>
                      setDraftPkg((prev) => ({ ...prev, rawNodeMarkdown: t }))
                    }
                    placeholder="Paste the split Node_XX.md content here..."
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.mdPasteTextArea}
                    textAlignVertical="top"
                    value={draftPkg.rawNodeMarkdown}
                  />
                  <Button
                    onPress={() =>
                      handleConvertNodeMarkdownToLego(draftPkg.rawNodeMarkdown)
                    }
                    title="Convert This Node's .md into Visual Lego Blocks"
                    variant="secondary"
                  />
                </View>
              ) : null}
            </Card>

            {/* CARD C: VISUAL LEGO BLOCK STACK BUILDER FOR THIS NODE */}
            <Card style={styles.builderCard}>
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <Ionicons color={Colors.light.primary} name="layers-outline" size={18} />
                  <ThemedText variant="sectionHeader">
                    3. Visual Lego Blocks Inside "{draftPkg.title}" (
                    {draftPkg.legoBlocks.length})
                  </ThemedText>
                </View>

                <Button
                  onPress={handleSaveNodeAndPublish}
                  title="✓ Save & Publish Node to Student App"
                  variant="primary"
                />
              </View>

              {/* + Add Lego Block Palette */}
              <View style={styles.addLegoPaletteRow}>
                <Pressable
                  onPress={() => handleAddLegoBlock('note_markdown')}
                  style={styles.addBlockChip}
                >
                  <Ionicons color={Colors.light.primary} name="document-text-outline" size={14} />
                  <ThemedText style={styles.primaryText} variant="caption">
                    + Note
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() => handleAddLegoBlock('video_embed')}
                  style={styles.addBlockChip}
                >
                  <Ionicons color={Colors.light.primary} name="videocam-outline" size={14} />
                  <ThemedText style={styles.primaryText} variant="caption">
                    + Video
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() => handleAddLegoBlock('swipe_carousel')}
                  style={styles.addBlockChip}
                >
                  <Ionicons color={Colors.light.secondary} name="images-outline" size={14} />
                  <ThemedText style={styles.secondaryAccentText} variant="caption">
                    + Image/PDF Carousel
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() => handleAddLegoBlock('interactive_table')}
                  style={styles.addBlockChip}
                >
                  <Ionicons color={Colors.light.secondary} name="grid-outline" size={14} />
                  <ThemedText style={styles.secondaryAccentText} variant="caption">
                    + Tap-to-Reveal Table
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() => handleAddLegoBlock('formula_sandbox')}
                  style={styles.addBlockChip}
                >
                  <Ionicons color={Colors.light.primary} name="calculator-outline" size={14} />
                  <ThemedText style={styles.primaryText} variant="caption">
                    + Formula Lab
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() => handleAddLegoBlock('quiz_question')}
                  style={styles.addBlockChip}
                >
                  <Ionicons color={Colors.light.secondary} name="help-circle-outline" size={14} />
                  <ThemedText style={styles.secondaryAccentText} variant="caption">
                    + Quiz Q
                  </ThemedText>
                </Pressable>
              </View>

              {/* Editable Stack of Visual Lego Blocks */}
              <View style={styles.legoStackList}>
                {draftPkg.legoBlocks.map((block, bIdx) => (
                  <View key={block.id} style={styles.legoBlockEditorCard}>
                    <View style={styles.rowBetween}>
                      <View style={styles.rowCenter}>
                        <View style={styles.legoIndexBadge}>
                          <ThemedText style={styles.cardText} variant="caption">
                            {bIdx + 1}
                          </ThemedText>
                        </View>
                        <ThemedText style={styles.primaryText} variant="caption">
                          {block.blockType.replace('_', ' ').toUpperCase()}
                        </ThemedText>
                      </View>

                      <View style={styles.rowCenter}>
                        <Pressable
                          onPress={() => handleMoveLegoBlock(block.id, 'up')}
                          style={styles.iconActionBtn}
                        >
                          <Ionicons color={Colors.light.primary} name="arrow-up" size={14} />
                        </Pressable>
                        <Pressable
                          onPress={() => handleMoveLegoBlock(block.id, 'down')}
                          style={styles.iconActionBtn}
                        >
                          <Ionicons color={Colors.light.primary} name="arrow-down" size={14} />
                        </Pressable>
                        <Pressable
                          onPress={() => handleDeleteLegoBlock(block.id)}
                          style={styles.iconActionBtn}
                        >
                          <Ionicons color={Colors.light.error} name="close" size={14} />
                        </Pressable>
                      </View>
                    </View>

                    <TextInput
                      onChangeText={(t) =>
                        setDraftPkg((prev) => ({
                          ...prev,
                          legoBlocks: prev.legoBlocks.map((b) =>
                            b.id === block.id ? { ...b, title: t } : b
                          ),
                        }))
                      }
                      placeholder="Block Title..."
                      style={styles.textInputField}
                      value={block.title}
                    />

                    {block.blockType === 'video_embed' ? (
                      <TextInput
                        onChangeText={(t) =>
                          setDraftPkg((prev) => ({
                            ...prev,
                            legoBlocks: prev.legoBlocks.map((b) =>
                              b.id === block.id ? { ...b, videoUrl: t } : b
                            ),
                          }))
                        }
                        placeholder="YouTube or Direct .mp4 Video URL..."
                        style={styles.textInputField}
                        value={block.videoUrl ?? ''}
                      />
                    ) : null}

                    {block.blockType === 'formula_sandbox' ? (
                      <TextInput
                        onChangeText={(t) =>
                          setDraftPkg((prev) => ({
                            ...prev,
                            legoBlocks: prev.legoBlocks.map((b) =>
                              b.id === block.id
                                ? { ...b, formulaEquation: t }
                                : b
                            ),
                          }))
                        }
                        placeholder="Formula (e.g., a = (F_pull - f_k) / m)..."
                        style={styles.textInputField}
                        value={block.formulaEquation ?? ''}
                      />
                    ) : null}

                    {block.blockType === 'note_markdown' ||
                    block.blockType === 'coach_callout' ||
                    block.blockType === 'quiz_question' ? (
                      <TextInput
                        multiline
                        onChangeText={(t) =>
                          setDraftPkg((prev) => ({
                            ...prev,
                            legoBlocks: prev.legoBlocks.map((b) =>
                              b.id === block.id
                                ? { ...b, markdownOrBodyText: t }
                                : b
                            ),
                          }))
                        }
                        placeholder="Content text..."
                        style={styles.smallMultilineField}
                        value={block.markdownOrBodyText}
                      />
                    ) : null}
                  </View>
                ))}
              </View>
            </Card>
          </View>

          {/* =============================================================== */}
          {/* RIGHT HALF: LIVE INTERACTIVE STUDENT PHONE SIMULATOR (390PX)    */}
          {/* =============================================================== */}
          <View style={styles.rightSimulatorColumn}>
            <View style={styles.iphoneFrameOuter}>
              <View style={styles.iphoneTopNotchBar}>
                <View style={styles.iphoneSpeakerPill} />
                <View style={styles.rowBetween}>
                  <View style={styles.rowCenter}>
                    <Ionicons color={Colors.light.secondary} name="phone-portrait-outline" size={15} />
                    <ThemedText style={styles.secondaryAccentText} variant="caption">
                      LIVE STUDENT SIMULATOR
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.primaryText} variant="caption">
                    +{draftPkg.xpReward} XP ({draftPkg.xpMultiplierLabel})
                  </ThemedText>
                </View>

                {/* Switch Between Duolingo Map & Inside-Node Lego Lesson */}
                <View style={styles.simTabsRow}>
                  <Pressable
                    onPress={() => setSimulatorMode('pathway_map')}
                    style={[
                      styles.simTabBtn,
                      simulatorMode === 'pathway_map' && styles.simTabBtnActive,
                    ]}
                  >
                    <Ionicons
                      color={simulatorMode === 'pathway_map' ? Colors.light.primary : Colors.light.textSecondary}
                      name="map-outline"
                      size={14}
                    />
                    <ThemedText
                      variant="caption"
                      style={simulatorMode === 'pathway_map' ? styles.primaryText : styles.secondaryText}
                    >
                      1. Duolingo Pathway
                    </ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => setSimulatorMode('inside_node_lego')}
                    style={[
                      styles.simTabBtn,
                      simulatorMode === 'inside_node_lego' &&
                        styles.simTabBtnActive,
                    ]}
                  >
                    <Ionicons
                      color={simulatorMode === 'inside_node_lego' ? Colors.light.primary : Colors.light.textSecondary}
                      name="cube-outline"
                      size={14}
                    />
                    <ThemedText
                      variant="caption"
                      style={simulatorMode === 'inside_node_lego' ? styles.primaryText : styles.secondaryText}
                    >
                      2. Inside Node ({draftPkg.legoBlocks.length} Blocks)
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              <ScrollView contentContainerStyle={styles.iphoneViewportScroll}>
                {/* SIMULATOR MODE 1: DUOLINGO PATHWAY WITH XP & REWARD CHESTS */}
                {simulatorMode === 'pathway_map' ? (
                  <View style={styles.simPathCanvas}>
                    {liveStore.masterPathNodes.map((node, idx) => {
                      const isSelected = node.id === selectedNodeId;
                      const pkg =
                        node.id === selectedNodeId
                          ? draftPkg
                          : liveStore.nodePackagesById?.[node.id];
                      const offsetPx =
                        SIM_S_CURVE_OFFSETS[idx % SIM_S_CURVE_OFFSETS.length] ??
                        0;

                      return (
                        <View key={node.id} style={styles.simNodeWrapper}>
                          <View
                            style={[
                              styles.simCenteredNode,
                              { transform: [{ translateX: offsetPx }] },
                            ]}
                          >
                            {/* XP & Multiplier Floating Tag */}
                            <View style={styles.simXpFloatingPill}>
                              <ThemedText style={styles.secondaryAccentText} variant="caption">
                                +{pkg?.xpReward ?? 25} XP (
                                {pkg?.xpMultiplierLabel ?? '1x'})
                              </ThemedText>
                            </View>

                            <Pressable
                              onPress={() => {
                                handleSelectSteppingStone(node.id);
                              }}
                              style={[
                                styles.sim3DCircle,
                                isSelected && styles.sim3DCircleSelected,
                              ]}
                            >
                              <Ionicons
                                color={isSelected ? Colors.light.card : Colors.light.primary}
                                name="play"
                                size={24}
                              />
                            </Pressable>

                            <ThemedText numberOfLines={1} style={styles.simCircleLabel} variant="caption">
                              {node.id === selectedNodeId
                                ? draftPkg.title
                                : node.title}
                            </ThemedText>

                            {/* Mystery Reward Chest After Node */}
                            {pkg?.rewardChestAfterNode &&
                            pkg.rewardChestAfterNode !== 'none' ? (
                              <View style={styles.simRewardChestPill}>
                                <Ionicons color={Colors.light.warning} name="gift" size={16} />
                                <ThemedText style={styles.warningText} variant="caption">
                                  Chest:{' '}
                                  {pkg.rewardChestAfterNode.replace(/_/g, ' ')}
                                </ThemedText>
                              </View>
                            ) : null}
                          </View>

                          {isSelected ? (
                            <View style={styles.simPopoverBox}>
                              <ThemedText variant="bodySemiBold">
                                {draftPkg.title}
                              </ThemedText>
                              <ThemedText style={styles.secondaryText} variant="caption">
                                {draftPkg.coachPopoverTip}
                              </ThemedText>
                              <Pressable
                                onPress={() =>
                                  setSimulatorMode('inside_node_lego')
                                }
                                style={styles.simStartButton}
                              >
                                <ThemedText style={styles.cardText} variant="caption">
                                  OPEN NODE LEGO LESSON (
                                  {draftPkg.legoBlocks.length} BLOCKS) ➔
                                </ThemedText>
                              </Pressable>
                            </View>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  /* SIMULATOR MODE 2: LIVE LEGO BLOCK PREVIEW INSIDE SELECTED NODE */
                  <View style={styles.simLessonStack}>
                    <View style={styles.simLessonHeaderBanner}>
                      <ThemedText style={styles.simUnitEyebrow} variant="caption">
                        BLOCK {draftPkg.blockNumber} •{' '}
                        {draftPkg.estimatedMinutes} MINS • +{draftPkg.xpReward}{' '}
                        XP ({draftPkg.xpMultiplierLabel})
                      </ThemedText>
                      <ThemedText style={styles.cardText} variant="bodySemiBold">
                        {draftPkg.title}
                      </ThemedText>
                    </View>

                    {draftPkg.legoBlocks.map((block) => {
                      if (block.blockType === 'note_markdown') {
                        return (
                          <View key={block.id} style={styles.simLegoCard}>
                            <ThemedText variant="bodySemiBold">
                              {block.title}
                            </ThemedText>
                            <ThemedText variant="caption">
                              {block.markdownOrBodyText}
                            </ThemedText>
                          </View>
                        );
                      }

                      if (block.blockType === 'video_embed') {
                        return (
                          <View key={block.id} style={styles.simLegoCard}>
                            <SolvmateVideoPlayer
                              title={block.title}
                              conceptTakeawayNote={block.markdownOrBodyText}
                              videoUrl={block.videoUrl || 'https://youtu.be/dQw4w9WgXcQ'}
                            />
                          </View>
                        );
                      }

                      if (block.blockType === 'swipe_carousel') {
                        const activeSlideIdx =
                          carouselIndexByBlock[block.id] ?? 0;
                        const slides = block.carouselSlides;
                        const currentSlide = slides[activeSlideIdx] ?? slides[0];

                        return (
                          <View key={block.id} style={styles.simCarouselCard}>
                            <View style={styles.rowBetween}>
                              <View style={styles.rowCenter}>
                                <Ionicons color={Colors.light.secondary} name="images-outline" size={15} />
                                <ThemedText style={styles.secondaryAccentText} variant="caption">
                                  {block.title} ({activeSlideIdx + 1}/
                                  {Math.max(1, slides.length)})
                                </ThemedText>
                              </View>
                            </View>

                            {currentSlide ? (
                              <View style={styles.carouselSlideBox}>
                                <ThemedText variant="bodySemiBold">
                                  {currentSlide.slideTitle}
                                </ThemedText>
                                <View style={styles.carouselDiagramStage}>
                                  <ThemedText style={styles.primaryText} variant="bodySemiBold">
                                    {currentSlide.mediaUriOrDiagramText}
                                  </ThemedText>
                                </View>
                                <ThemedText style={styles.secondaryText} variant="caption">
                                  {currentSlide.captionText}
                                </ThemedText>
                              </View>
                            ) : null}

                            <View style={styles.rowBetween}>
                              <Pressable
                                onPress={() =>
                                  setCarouselIndexByBlock((prev) => ({
                                    ...prev,
                                    [block.id]: Math.max(0, activeSlideIdx - 1),
                                  }))
                                }
                                style={styles.carouselNavBtn}
                              >
                                <Ionicons color={Colors.light.primary} name="chevron-back" size={14} />
                                <ThemedText style={styles.primaryText} variant="caption">
                                  Prev Slide
                                </ThemedText>
                              </Pressable>

                              <Pressable
                                onPress={() =>
                                  setCarouselIndexByBlock((prev) => ({
                                    ...prev,
                                    [block.id]: Math.min(
                                      Math.max(0, slides.length - 1),
                                      activeSlideIdx + 1
                                    ),
                                  }))
                                }
                                style={styles.carouselNavBtn}
                              >
                                <ThemedText style={styles.primaryText} variant="caption">
                                  Next Slide
                                </ThemedText>
                                <Ionicons color={Colors.light.primary} name="chevron-forward" size={14} />
                              </Pressable>
                            </View>
                          </View>
                        );
                      }

                      if (block.blockType === 'interactive_table') {
                        return (
                          <View key={block.id} style={styles.simLegoCard}>
                            <View style={styles.rowCenter}>
                              <Ionicons color={Colors.light.primary} name="grid-outline" size={15} />
                              <ThemedText variant="bodySemiBold">
                                {block.title} (Tap Last Column to Reveal)
                              </ThemedText>
                            </View>

                            {block.tableRows.map((row, rIdx) => {
                              const cellKey = `${block.id}-r-${rIdx}`;
                              const isRevealed = Boolean(
                                revealedTableCells[cellKey]
                              );
                              return (
                                <Pressable
                                  key={cellKey}
                                  onPress={() =>
                                    setRevealedTableCells((prev) => ({
                                      ...prev,
                                      [cellKey]: !prev[cellKey],
                                    }))
                                  }
                                  style={styles.simTableRow}
                                >
                                  <View style={styles.flexOne}>
                                    <ThemedText variant="bodySemiBold">
                                      {row[0]}
                                    </ThemedText>
                                    <ThemedText style={styles.secondaryText} variant="caption">
                                      {row[1]}
                                    </ThemedText>
                                  </View>
                                  <View
                                    style={[
                                      styles.tapRevealPill,
                                      isRevealed && styles.tapRevealPillOpen,
                                    ]}
                                  >
                                    <ThemedText
                                      variant="caption"
                                      style={isRevealed ? styles.primaryText : styles.secondaryAccentText}
                                    >
                                      {isRevealed ? row[2] ?? 'Verified' : 'Tap to Reveal'}
                                    </ThemedText>
                                  </View>
                                </Pressable>
                              );
                            })}
                          </View>
                        );
                      }

                      if (block.blockType === 'formula_sandbox') {
                        return (
                          <View key={block.id}>
                            <InteractiveHtmlAndMathRenderer
                              title={block.title}
                              htmlPayload={`<p>${block.markdownOrBodyText}</p>`}
                              formulaEquation={block.formulaEquation ?? undefined}
                            />
                          </View>
                        );
                      }

                      if (block.blockType === 'coach_callout') {
                        return (
                          <View key={block.id} style={styles.simCoachCalloutBox}>
                            <View style={styles.rowCenter}>
                              <Ionicons color={Colors.light.secondary} name="bulb-outline" size={15} />
                              <ThemedText style={styles.secondaryAccentText} variant="caption">
                                {block.title.toUpperCase()}
                              </ThemedText>
                            </View>
                            <ThemedText variant="caption">
                              {block.markdownOrBodyText}
                            </ThemedText>
                          </View>
                        );
                      }

                      if (
                        block.blockType === 'quiz_question' &&
                        block.quizOptions
                      ) {
                        const chosen = simQuizChoiceByBlock[block.id];
                        return (
                          <View key={block.id} style={styles.simLegoCard}>
                            <ThemedText style={styles.primaryText} variant="caption">
                              NODE MASTERY CHECK
                            </ThemedText>
                            <ThemedText variant="bodySemiBold">
                              {block.markdownOrBodyText}
                            </ThemedText>
                            {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                              const isChosen = chosen === optKey;
                              const isRight =
                                block.quizCorrectOption === optKey;
                              return (
                                <Pressable
                                  key={optKey}
                                  onPress={() =>
                                    setSimQuizChoiceByBlock((prev) => ({
                                      ...prev,
                                      [block.id]: optKey,
                                    }))
                                  }
                                  style={[
                                    styles.simOptionRow,
                                    isChosen &&
                                      (isRight
                                        ? styles.simOptionCorrect
                                        : styles.simOptionWrong),
                                  ]}
                                >
                                  <ThemedText variant="caption">
                                    {optKey}) {block.quizOptions?.[optKey]}
                                  </ThemedText>
                                </Pressable>
                              );
                            })}
                            {chosen ? (
                              <ThemedText
                                variant="caption"
                                style={chosen === block.quizCorrectOption ? styles.successText : styles.errorText}
                              >
                                {block.quizExplanation}
                              </ThemedText>
                            ) : null}
                          </View>
                        );
                      }

                      return null;
                    })}
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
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
  apiKeyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.xs,
  },
  providerTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  apiKeyInput: {
    width: 180,
    fontSize: 12,
    color: Colors.light.textPrimary,
    paddingHorizontal: Spacing.xs,
  },
  saveKeyBtn: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  switchPortalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
  },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.success,
    gap: Spacing.sm,
  },
  nodeSelectorStrip: {
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    paddingVertical: Spacing.sm,
  },
  nodeSelectorScroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  nodePillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 6,
    maxWidth: 220,
  },
  nodePillButtonActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
  },
  nodeNumberCircle: {
    width: 22,
    height: 22,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeNumberCircleActive: {
    backgroundColor: Colors.light.secondary,
  },
  addNodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
    gap: 4,
  },
  workstationScroll: {
    padding: Spacing.lg,
  },
  splitColumnsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    alignItems: 'flex-start',
  },
  leftBuilderColumn: {
    flex: 1.35,
    minWidth: 360,
    gap: Spacing.md,
  },
  rightSimulatorColumn: {
    width: 400,
    alignItems: 'center',
  },
  builderCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  twoColInputsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  smallInputCol: {
    width: 90,
  },
  textInputField: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 8,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontSize: 13,
  },
  smallMultilineField: {
    minHeight: 58,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 8,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    color: Colors.light.textPrimary,
    fontSize: 12,
  },
  optionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    gap: 4,
  },
  optionChipActive: {
    backgroundColor: Colors.light.primary,
  },
  optionChipSecondaryActive: {
    backgroundColor: Colors.light.secondary,
  },
  chestRow: {
    gap: 4,
  },
  webFileInputWrapper: {
    justifyContent: 'center',
  },
  wikiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  wikiPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  mdPasteContainer: {
    gap: Spacing.sm,
  },
  mdPasteTextArea: {
    minHeight: 160,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontFamily: 'monospace',
    fontSize: 12,
  },
  addLegoPaletteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  addBlockChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 4,
  },
  legoStackList: {
    gap: Spacing.sm,
  },
  legoBlockEditorCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 6,
  },
  legoIndexBadge: {
    width: 22,
    height: 22,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionBtn: {
    padding: 5,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.primaryLight,
  },
  iphoneFrameOuter: {
    width: 390,
    height: 750,
    borderRadius: 36,
    backgroundColor: Colors.light.background,
    borderWidth: 6,
    borderColor: Colors.light.textPrimary,
    overflow: 'hidden',
    ...Shadows.md,
  },
  iphoneTopNotchBar: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.xs,
  },
  iphoneSpeakerPill: {
    width: 72,
    height: 5,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.borderStrong,
    alignSelf: 'center',
  },
  simTabsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  simTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 4,
  },
  simTabBtnActive: {
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  iphoneViewportScroll: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  simPathCanvas: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  simNodeWrapper: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  simCenteredNode: {
    alignItems: 'center',
    gap: 4,
  },
  simXpFloatingPill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  sim3DCircle: {
    width: 70,
    height: 70,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: Colors.light.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sim3DCircleSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
  },
  simCircleLabel: {
    color: Colors.light.textPrimary,
    fontSize: 11,
    fontWeight: '700',
    maxWidth: 170,
    textAlign: 'center',
  },
  simRewardChestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  simPopoverBox: {
    width: '100%',
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: Colors.light.primary,
    gap: 6,
  },
  simStartButton: {
    alignItems: 'center',
    backgroundColor: Colors.light.secondary,
    paddingVertical: 8,
    borderRadius: Radii.md,
    borderBottomWidth: 3,
    borderBottomColor: Colors.light.primary,
  },
  simLessonStack: {
    gap: Spacing.sm,
  },
  simLessonHeaderBanner: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.primary,
    borderBottomWidth: 4,
    borderBottomColor: Colors.light.secondary,
    gap: 2,
  },
  simUnitEyebrow: {
    color: Colors.light.primaryLight,
    fontSize: 10,
    fontWeight: '700',
  },
  simLegoCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.xs,
    ...Shadows.sm,
  },
  simCarouselCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderColor: Colors.light.secondary,
    gap: Spacing.sm,
  },
  carouselSlideBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 6,
  },
  carouselDiagramStage: {
    padding: Spacing.md,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
  },
  carouselNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    gap: 4,
  },
  simTableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: Spacing.xs,
  },
  tapRevealPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  tapRevealPillOpen: {
    backgroundColor: Colors.light.secondaryLight,
  },
  simCoachCalloutBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.secondaryLight,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.secondary,
    gap: 4,
  },
  simOptionRow: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  simOptionCorrect: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  simOptionWrong: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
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
  defaultText: {
    color: Colors.light.textPrimary,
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
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
