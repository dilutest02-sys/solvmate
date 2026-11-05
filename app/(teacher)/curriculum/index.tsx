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
  DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
  DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
  HTML_PRESET_PROCEDURE_CLOZE_OCCLUSION,
  HTML_PRESET_STUDENT_MINDMAP_BUILDER,
  HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
  NodeRewardChestType,
  parseSingleNodeMarkdownIntoLegoBlocks,
  SteppingStoneNodePackage,
} from '@/lib/parsers/obsidian-markdown-compiler';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';
import { SandboxedNodeHtmlViewer } from '@/components/media/SandboxedNodeHtmlViewer';
import { ModularHtmlNodeType } from '@/lib/viva/curious-guy-viva-queue-engine';

const XP_CHOICES: readonly number[] = [15, 25, 40, 50];
const CHEST_CHOICES: ReadonlyArray<{
  id: NodeRewardChestType;
  label: string;
}> = [
  { id: 'none', label: 'No Chest' },
  { id: 'shortcut_card', label: 'Shortcut Card Chest' },
  { id: 'streak_freeze_shield', label: 'Streak Freeze Chest' },
  { id: 'debt_waiver_15m', label: '-15m Debt Waiver Chest' },
];

const MODULAR_NODE_TYPES: ReadonlyArray<{
  id: ModularHtmlNodeType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    id: 'pre_video_agenda',
    label: '1. Pre-Video Agenda & Prereqs',
    icon: 'list-outline',
  },
  {
    id: 'video_takeaway',
    label: '2. Cinema Video + 10-MCQ Loop',
    icon: 'videocam-outline',
  },
  {
    id: 'swipeable_carousel',
    label: '3. Summary + Slide Carousel',
    icon: 'images-outline',
  },
  {
    id: 'interactive_graph_lab',
    label: '4. Graph & Formula Lab',
    icon: 'analytics-outline',
  },
  {
    id: 'procedure_cloze_occlusion',
    label: '5. Procedure / Cloze / Occlusion',
    icon: 'extension-puzzle-outline',
  },
  {
    id: 'tap_reveal_table',
    label: '6. Dishonesty-Proof Table',
    icon: 'grid-outline',
  },
  {
    id: 'student_mindmap_builder',
    label: '7. Student Mind-Map Builder',
    icon: 'git-network-outline',
  },
  {
    id: 'irt_quiz_arena',
    label: '8. 2PL IRT Quiz & Clones',
    icon: 'help-circle-outline',
  },
  {
    id: 'optional_concept_viva',
    label: '9. Optional Concept Viva',
    icon: 'mic-outline',
  },
];

export default function TeacherSimpleHtmlNodeStudioScreen() {
  const { enableDemoRole, signOut } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    liveStore.masterPathNodes[1]?.id ??
      liveStore.masterPathNodes[0]?.id ??
      'node-b2-prereq-gate'
  );

  const existingPkg = useMemo(() => {
    const stored = liveStore.nodePackagesById?.[selectedNodeId];
    if (stored) {
      return {
        ...stored,
        customHtmlDocument:
          stored.customHtmlDocument || DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
      };
    }
    const matchedNode = liveStore.masterPathNodes.find(
      (n) => n.id === selectedNodeId
    );
    return parseSingleNodeMarkdownIntoLegoBlocks(
      DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
      selectedNodeId,
      matchedNode?.title ?? 'Stepping Stone Node'
    );
  }, [liveStore.masterPathNodes, liveStore.nodePackagesById, selectedNodeId]);

  const [draftPkg, setDraftPkg] =
    useState<SteppingStoneNodePackage>(existingPkg);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'html_page' | 'duolingo_map'>(
    'html_page'
  );

  const handleSelectCircle = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    const stored = liveStore.nodePackagesById?.[nodeId];
    const matchedNode = liveStore.masterPathNodes.find((n) => n.id === nodeId);
    if (stored) {
      setDraftPkg({
        ...stored,
        customHtmlDocument:
          stored.customHtmlDocument || DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
      });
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

  const handleAddNewCircle = () => {
    const nextOrder = liveStore.masterPathNodes.length + 1;
    const newNodeId = `node-html-${Date.now()}`;
    const newPkg: SteppingStoneNodePackage = {
      ...parseSingleNodeMarkdownIntoLegoBlocks(
        DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
        newNodeId,
        `Step ${nextOrder}: New Interactive Node`
      ),
      customHtmlDocument: DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
    };
    liveStore.actions.saveSteppingStoneNodePackage(newPkg);
    setSelectedNodeId(newNodeId);
    setDraftPkg(newPkg);
    setToastMessage(
      `Added Circle #${nextOrder}! Paste its HTML code from Gemini below and click Save.`
    );
  };

  const handleInsertOptionalVivaNext = () => {
    const currentIdx = liveStore.masterPathNodes.findIndex(
      (n) => n.id === selectedNodeId
    );
    const vivaNodeId = `node-viva-${Date.now()}`;
    const vivaPkg: SteppingStoneNodePackage = {
      ...parseSingleNodeMarkdownIntoLegoBlocks(
        DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
        vivaNodeId,
        `Concept Viva: ${draftPkg.title}`
      ),
      modularNodeType: 'optional_concept_viva',
      coachPopoverTip: `Optional Socratic Viva: test your deep understanding of ${draftPkg.title} with the Curious AI Interviewer!`,
      estimatedMinutes: 5,
      xpReward: 30,
      customHtmlDocument: DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
    };

    liveStore.actions.saveSteppingStoneNodePackage(vivaPkg);
    if (currentIdx >= 0 && currentIdx < liveStore.masterPathNodes.length - 1) {
      const allNodes = [...liveStore.masterPathNodes];
      const newlyAddedIdx = allNodes.findIndex((n) => n.id === vivaNodeId);
      if (newlyAddedIdx >= 0) {
        const [removed] = allNodes.splice(newlyAddedIdx, 1);
        if (removed) {
          allNodes.splice(currentIdx + 1, 0, removed);
          allNodes.forEach((n, idx) => {
            n.sequenceOrder = idx + 1;
          });
        }
      }
    }
    setSelectedNodeId(vivaNodeId);
    setDraftPkg(vivaPkg);
    setToastMessage(
      `Inserted Optional Concept Viva for "${draftPkg.title}" right after this node on the Duolingo Path!`
    );
  };

  const handleLaptopHtmlFileUpload = (event: {
    target?: { files?: FileList | null };
  }) => {
    const file = event.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (content) {
        setDraftPkg((prev) => ({
          ...prev,
          customHtmlDocument: content,
        }));
        setPreviewMode('html_page');
        setToastMessage(
          `Loaded "${file.name}" into "${draftPkg.title}"! Check the live phone preview on the right.`
        );
      }
    };
    reader.readAsText(file);
  };

  const handleSaveNodeToStudentApp = () => {
    liveStore.actions.saveSteppingStoneNodePackage(draftPkg);
    setToastMessage(
      `Saved "${draftPkg.title}" (+${draftPkg.xpReward} XP) live to the Student Duolingo Path!`
    );
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* 1. CLEAN TOP HEADER */}
      <View style={styles.topHeaderBar}>
        <View>
          <View style={styles.rowCenter}>
            <Ionicons
              color={Colors.light.primary}
              name="code-slash-outline"
              size={16}
            />
            <ThemedText style={styles.primaryText} variant="caption">
              SIMPLE 3-STEP HTML NODE STUDIO
            </ThemedText>
          </View>
          <ThemedText variant="sectionHeader">
            Step 1: Click Circle ➔ Step 2: Paste HTML from Gemini ➔ Step 3: Save
          </ThemedText>
        </View>

        <View style={styles.rowCenter}>
          <Pressable
            onPress={() => enableDemoRole('student')}
            style={styles.switchPortalPill}
          >
            <Ionicons
              color={Colors.light.primary}
              name="phone-portrait-outline"
              size={15}
            />
            <ThemedText style={styles.primaryText} variant="caption">
              Test in Student App
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => enableDemoRole('parent')}
            style={styles.switchPortalPill}
          >
            <Ionicons
              color={Colors.light.secondary}
              name="shield-checkmark-outline"
              size={15}
            />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              Parent View
            </ThemedText>
          </Pressable>

          <Pressable onPress={signOut} style={styles.switchPortalPill}>
            <Ionicons
              color={Colors.light.error}
              name="log-out-outline"
              size={15}
            />
          </Pressable>
        </View>
      </View>

      {toastMessage ? (
        <View style={styles.toastBanner}>
          <Ionicons
            color={Colors.light.success}
            name="checkmark-circle"
            size={18}
          />
          <ThemedText style={styles.successText} variant="bodySemiBold">
            {toastMessage}
          </ThemedText>
        </View>
      ) : null}

      {/* 2. STEP 1 BAR: CLICK ANY DUOLINGO CIRCLE TO EDIT */}
      <View style={styles.circleStripBar}>
        <ScrollView
          contentContainerStyle={styles.circleStripScroll}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {liveStore.masterPathNodes.map((node, index) => {
            const isSelected = node.id === selectedNodeId;
            return (
              <Pressable
                key={node.id}
                onPress={() => handleSelectCircle(node.id)}
                style={[
                  styles.circleSelectorPill,
                  isSelected && styles.circleSelectorPillActive,
                ]}
              >
                <View
                  style={[
                    styles.circleNumberBadge,
                    isSelected && styles.circleNumberBadgeActive,
                  ]}
                >
                  <ThemedText
                    style={isSelected ? styles.cardText : styles.primaryText}
                    variant="caption"
                  >
                    {index + 1}
                  </ThemedText>
                </View>
                <ThemedText
                  numberOfLines={1}
                  style={isSelected ? styles.cardText : styles.defaultText}
                  variant="caption"
                >
                  {node.id === selectedNodeId ? draftPkg.title : node.title}
                </ThemedText>
              </Pressable>
            );
          })}

          <Pressable onPress={handleAddNewCircle} style={styles.addCircleBtn}>
            <Ionicons
              color={Colors.light.secondary}
              name="add-circle"
              size={18}
            />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              + Add Circle
            </ThemedText>
          </Pressable>
        </ScrollView>
      </View>

      {/* 3. MAIN SPLIT WORKSPACE (LEFT: 2 SIMPLE BOXES | RIGHT: LIVE PHONE PREVIEW) */}
      <ScrollView contentContainerStyle={styles.workstationScroll}>
        <View style={styles.splitRow}>
          {/* =============================================================== */}
          {/* LEFT HALF: ONLY 2 CLEAN CARDS (SETTINGS + HTML PASTE/UPLOAD)    */}
          {/* =============================================================== */}
          <View style={styles.leftColumn}>
            {/* BOX 1: NODE TITLE, XP & REWARD CHEST */}
            <Card style={styles.cleanCard}>
              <View style={styles.rowBetween}>
                <ThemedText variant="sectionHeader">
                  Box 1: Circle Title, XP & Coach Tip
                </ThemedText>

                <View style={styles.rowCenter}>
                  <Pressable
                    onPress={() =>
                      liveStore.actions.moveMasterPathNode(selectedNodeId, 'up')
                    }
                    style={styles.iconBtn}
                  >
                    <Ionicons
                      color={Colors.light.primary}
                      name="arrow-up"
                      size={15}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      liveStore.actions.moveMasterPathNode(
                        selectedNodeId,
                        'down'
                      )
                    }
                    style={styles.iconBtn}
                  >
                    <Ionicons
                      color={Colors.light.primary}
                      name="arrow-down"
                      size={15}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      liveStore.actions.deleteMasterPathNode(selectedNodeId);
                      const firstId =
                        liveStore.masterPathNodes[0]?.id ?? 'node-b1-skill-loop';
                      handleSelectCircle(firstId);
                    }}
                    style={styles.iconBtn}
                  >
                    <Ionicons
                      color={Colors.light.error}
                      name="trash-outline"
                      size={15}
                    />
                  </Pressable>
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={styles.flexOne}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Circle Name on Duolingo Map
                  </ThemedText>
                  <TextInput
                    onChangeText={(t) =>
                      setDraftPkg((prev) => ({ ...prev, title: t }))
                    }
                    style={styles.inputBox}
                    value={draftPkg.title}
                  />
                </View>

                <View style={styles.minutesCol}>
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
                    style={styles.inputBox}
                    value={String(draftPkg.estimatedMinutes)}
                  />
                </View>
              </View>

              <View>
                <ThemedText style={styles.secondaryText} variant="caption">
                  1-Sentence Coach Tip (Pops up when student taps this circle)
                </ThemedText>
                <TextInput
                  onChangeText={(t) =>
                    setDraftPkg((prev) => ({ ...prev, coachPopoverTip: t }))
                  }
                  style={styles.inputBox}
                  value={draftPkg.coachPopoverTip}
                />
              </View>

              {/* XP & Reward Chest Row */}
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    XP Reward:
                  </ThemedText>
                  {XP_CHOICES.map((xp) => {
                    const active = draftPkg.xpReward === xp;
                    return (
                      <Pressable
                        key={xp}
                        onPress={() =>
                          setDraftPkg((prev) => ({ ...prev, xpReward: xp }))
                        }
                        style={[styles.chip, active && styles.chipActive]}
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
                    Reward Chest:
                  </ThemedText>
                  {CHEST_CHOICES.map((ch) => {
                    const active = draftPkg.rewardChestAfterNode === ch.id;
                    return (
                      <Pressable
                        key={ch.id}
                        onPress={() =>
                          setDraftPkg((prev) => ({
                            ...prev,
                            rewardChestAfterNode: ch.id,
                          }))
                        }
                        style={[styles.chip, active && styles.chipActive]}
                      >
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

              {/* Modular Node Archetype Selector */}
              <View>
                <ThemedText style={styles.secondaryText} variant="caption">
                  Modular Node Archetype:
                </ThemedText>
                <View style={styles.modularTypeRow}>
                  {MODULAR_NODE_TYPES.map((typeItem) => {
                    const active =
                      (draftPkg.modularNodeType ?? 'interactive_graph_lab') ===
                      typeItem.id;
                    return (
                      <Pressable
                        key={typeItem.id}
                        onPress={() =>
                          setDraftPkg((prev) => ({
                            ...prev,
                            modularNodeType: typeItem.id,
                          }))
                        }
                        style={[
                          styles.modularTypePill,
                          active && styles.modularTypePillActive,
                        ]}
                      >
                        <Ionicons
                          color={
                            active ? Colors.light.card : Colors.light.primary
                          }
                          name={typeItem.icon}
                          size={14}
                        />
                        <ThemedText
                          style={active ? styles.cardText : styles.primaryText}
                          variant="caption"
                        >
                          {typeItem.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <Pressable
                onPress={handleInsertOptionalVivaNext}
                style={styles.insertVivaBtn}
              >
                <Ionicons
                  color={Colors.light.secondary}
                  name="mic-outline"
                  size={16}
                />
                <ThemedText
                  style={styles.secondaryAccentText}
                  variant="caption"
                >
                  + Insert Optional Concept Viva After This Node
                </ThemedText>
              </Pressable>
            </Card>

            {/* BOX 2: PASTE OR UPLOAD INTERACTIVE HTML PAGE FOR THIS CIRCLE */}
            <Card style={styles.cleanCard}>
              <View style={styles.rowBetween}>
                <View>
                  <ThemedText variant="sectionHeader">
                    Box 2: Interactive HTML Code for "{draftPkg.title}"
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Paste the HTML code generated by your `html-node-designer`
                    Gemini skill (or upload an `.html` / `.md` file from your
                    laptop).
                  </ThemedText>
                </View>

                <View style={styles.rowCenter}>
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
                            backgroundColor: Colors.light.secondaryLight,
                            color: Colors.light.secondary,
                            fontWeight: 700,
                            fontSize: 12,
                            cursor: 'pointer',
                          },
                        },
                        'Upload .html / .md File',
                        createElement('input', {
                          type: 'file',
                          accept: '.html,.htm,.md,.txt',
                          onChange: handleLaptopHtmlFileUpload,
                          style: { display: 'none' },
                        })
                      )}
                    </View>
                  ) : null}

                  <Pressable
                    onPress={() =>
                      setDraftPkg((prev) => ({
                        ...prev,
                        customHtmlDocument:
                          DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
                      }))
                    }
                    style={styles.chip}
                  >
                    <Ionicons
                      color={Colors.light.primary}
                      name="refresh-outline"
                      size={14}
                    />
                    <ThemedText style={styles.primaryText} variant="caption">
                      Load Sample Interactive HTML
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              {/* 1-CLICK HTML PRESET SELECTOR BUTTONS */}
              <View style={styles.presetButtonsRow}>
                <Pressable
                  onPress={() =>
                    setDraftPkg((prev) => ({
                      ...prev,
                      customHtmlDocument: HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
                      modularNodeType: 'video_takeaway',
                    }))
                  }
                  style={styles.presetBtn}
                >
                  <Ionicons
                    color={Colors.light.primary}
                    name="videocam-outline"
                    size={14}
                  />
                  <ThemedText style={styles.primaryText} variant="caption">
                    Load Video 10-MCQ Loop HTML
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() =>
                    setDraftPkg((prev) => ({
                      ...prev,
                      customHtmlDocument: HTML_PRESET_STUDENT_MINDMAP_BUILDER,
                      modularNodeType: 'student_mindmap_builder',
                    }))
                  }
                  style={styles.presetBtn}
                >
                  <Ionicons
                    color={Colors.light.primary}
                    name="git-network-outline"
                    size={14}
                  />
                  <ThemedText style={styles.primaryText} variant="caption">
                    Load Student Mind-Map Builder HTML
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() =>
                    setDraftPkg((prev) => ({
                      ...prev,
                      customHtmlDocument: HTML_PRESET_PROCEDURE_CLOZE_OCCLUSION,
                      modularNodeType: 'procedure_cloze_occlusion',
                    }))
                  }
                  style={styles.presetBtn}
                >
                  <Ionicons
                    color={Colors.light.primary}
                    name="extension-puzzle-outline"
                    size={14}
                  />
                  <ThemedText style={styles.primaryText} variant="caption">
                    Load Procedure/Cloze/Occlusion HTML
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() =>
                    setDraftPkg((prev) => ({
                      ...prev,
                      customHtmlDocument:
                        DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
                      modularNodeType: 'interactive_graph_lab',
                    }))
                  }
                  style={styles.presetBtn}
                >
                  <Ionicons
                    color={Colors.light.primary}
                    name="analytics-outline"
                    size={14}
                  />
                  <ThemedText style={styles.primaryText} variant="caption">
                    Load Predict-Then-Drag Graph HTML
                  </ThemedText>
                </Pressable>
              </View>

              <TextInput
                multiline
                onChangeText={(code) =>
                  setDraftPkg((prev) => ({
                    ...prev,
                    customHtmlDocument: code,
                  }))
                }
                placeholder="Paste <!DOCTYPE html>... code from Gemini here..."
                placeholderTextColor={Colors.light.textSubdued}
                style={styles.htmlCodeBox}
                textAlignVertical="top"
                value={
                  draftPkg.customHtmlDocument ??
                  DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE
                }
              />

              <Button
                onPress={handleSaveNodeToStudentApp}
                title={`✓ Save & Publish "${draftPkg.title}" to Student Path`}
                variant="primary"
              />
            </Card>
          </View>

          {/* =============================================================== */}
          {/* RIGHT HALF: BOX 3 — LIVE INTERACTIVE PHONE SIMULATOR            */}
          {/* =============================================================== */}
          <View style={styles.rightSimulatorColumn}>
            <View style={styles.iphoneFrame}>
              <View style={styles.iphoneTopBar}>
                <View style={styles.speakerNotch} />
                <View style={styles.rowBetween}>
                  <ThemedText
                    style={styles.secondaryAccentText}
                    variant="caption"
                  >
                    BOX 3: LIVE STUDENT PHONE PREVIEW
                  </ThemedText>
                  <ThemedText style={styles.primaryText} variant="caption">
                    +{draftPkg.xpReward} XP
                  </ThemedText>
                </View>

                <View style={styles.simModeRow}>
                  <Pressable
                    onPress={() => setPreviewMode('html_page')}
                    style={[
                      styles.simModeBtn,
                      previewMode === 'html_page' && styles.simModeBtnActive,
                    ]}
                  >
                    <Ionicons
                      color={
                        previewMode === 'html_page'
                          ? Colors.light.primary
                          : Colors.light.textSecondary
                      }
                      name="code-working-outline"
                      size={14}
                    />
                    <ThemedText
                      style={
                        previewMode === 'html_page'
                          ? styles.primaryText
                          : styles.secondaryText
                      }
                      variant="caption"
                    >
                      Interactive HTML View
                    </ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => setPreviewMode('duolingo_map')}
                    style={[
                      styles.simModeBtn,
                      previewMode === 'duolingo_map' && styles.simModeBtnActive,
                    ]}
                  >
                    <Ionicons
                      color={
                        previewMode === 'duolingo_map'
                          ? Colors.light.primary
                          : Colors.light.textSecondary
                      }
                      name="map-outline"
                      size={14}
                    />
                    <ThemedText
                      style={
                        previewMode === 'duolingo_map'
                          ? styles.primaryText
                          : styles.secondaryText
                      }
                      variant="caption"
                    >
                      Duolingo Map Circle
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              {previewMode === 'html_page' ? (
                <View style={styles.simHtmlViewport}>
                  <SandboxedNodeHtmlViewer
                    height={610}
                    nodeTitle={draftPkg.title}
                    rawHtmlOrMarkdown={
                      draftPkg.customHtmlDocument ||
                      DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE
                    }
                    onCompleteNodeFromHtml={(xp) =>
                      setToastMessage(
                        `Simulator Test: HTML Node triggered Complete (+${xp} XP)!`
                      )
                    }
                    onQuizAttemptFromHtml={(payload) =>
                      setToastMessage(
                        `Simulator Test: Quiz Attempt (${payload.selectedOption}) -> ${
                          payload.succeeded
                            ? 'PASS'
                            : 'TRAP: ' + payload.triggeredWeaknessId
                        }`
                      )
                    }
                  />
                </View>
              ) : (
                <ScrollView contentContainerStyle={styles.simMapViewport}>
                  {liveStore.masterPathNodes.map((node, idx) => {
                    const isSelected = node.id === selectedNodeId;
                    return (
                      <Pressable
                        key={node.id}
                        onPress={() => {
                          handleSelectCircle(node.id);
                          setPreviewMode('html_page');
                        }}
                        style={styles.simMapNodeItem}
                      >
                        <View
                          style={[
                            styles.sim3DCircle,
                            isSelected && styles.sim3DCircleActive,
                          ]}
                        >
                          <Ionicons
                            color={
                              isSelected
                                ? Colors.light.card
                                : Colors.light.primary
                            }
                            name="play"
                            size={22}
                          />
                        </View>
                        <ThemedText variant="bodySemiBold">
                          {idx + 1}.{' '}
                          {node.id === selectedNodeId
                            ? draftPkg.title
                            : node.title}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}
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
  switchPortalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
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
  circleStripBar: {
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    paddingVertical: Spacing.sm,
  },
  circleStripScroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  circleSelectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 6,
    maxWidth: 230,
  },
  circleSelectorPillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
  },
  circleNumberBadge: {
    width: 22,
    height: 22,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleNumberBadgeActive: {
    backgroundColor: Colors.light.secondary,
  },
  addCircleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
    gap: 4,
  },
  workstationScroll: {
    padding: Spacing.lg,
  },
  splitRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    alignItems: 'flex-start',
  },
  leftColumn: {
    flex: 1.35,
    minWidth: 360,
    gap: Spacing.md,
  },
  rightSimulatorColumn: {
    width: 400,
    alignItems: 'center',
  },
  cleanCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  minutesCol: {
    width: 90,
  },
  inputBox: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontSize: 13,
    marginTop: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    gap: 4,
  },
  chipActive: {
    backgroundColor: Colors.light.primary,
  },
  presetButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 4,
  },
  presetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 5,
  },
  modularTypeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  modularTypePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
  },
  modularTypePillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
  },
  insertVivaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
    gap: 6,
    marginTop: 4,
  },
  iconBtn: {
    padding: 6,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.primaryLight,
  },
  htmlCodeBox: {
    minHeight: 310,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 18,
  },
  iphoneFrame: {
    width: 392,
    height: 730,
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
    paddingBottom: Spacing.xs,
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
  simModeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  simModeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 4,
  },
  simModeBtnActive: {
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  simHtmlViewport: {
    flex: 1,
    padding: Spacing.xs,
  },
  simMapViewport: {
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md,
  },
  simMapNodeItem: {
    alignItems: 'center',
    gap: 4,
  },
  sim3DCircle: {
    width: 68,
    height: 68,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: Colors.light.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sim3DCircleActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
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
});
