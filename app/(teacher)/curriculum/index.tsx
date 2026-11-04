// File: app/(teacher)/curriculum/index.tsx
import React, { useMemo, useState } from 'react';
import {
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
  compileObsidianMarkdownModule,
  DEFAULT_SAMPLE_OBSIDIAN_MARKDOWN,
} from '@/lib/parsers/obsidian-markdown-compiler';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';

type SimulatorTabMode = 'duolingo_path' | 'lesson_and_irt_quiz' | 'brain_graph_3d';

const SIMULATOR_S_CURVE_OFFSETS: readonly number[] = [0, 38, 62, 38, 0, -38, -62, -38];

export default function TeacherObsidianStudioAndSimulatorScreen() {
  const { enableDemoRole, signOut } = useAuth();
  const liveStore = useSolvmateLiveStore();

  // Obsidian Markdown Editor State (Live-compiled in real time)
  const [markdownDraft, setMarkdownDraft] = useState<string>(
    liveStore.compiledObsidianModule.rawMarkdownSource ||
      DEFAULT_SAMPLE_OBSIDIAN_MARKDOWN
  );
  const [publishBannerMessage, setPublishBannerMessage] = useState<
    string | null
  >(null);

  // Direct API Key Bar State
  const [apiKeyInput, setApiKeyInput] = useState<string>(
    liveStore.teacherAiConfig.apiKey
  );
  const [selectedProvider, setSelectedProvider] = useState<
    'gemini' | 'anthropic'
  >(liveStore.teacherAiConfig.provider);

  // Right-Pane Interactive Student Phone Simulator State
  const [simulatorTab, setSimulatorTab] =
    useState<SimulatorTabMode>('duolingo_path');
  const [simActivePopoverNodeId, setSimActivePopoverNodeId] = useState<
    string | null
  >(null);
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<
    Record<string, 'A' | 'B' | 'C' | 'D'>
  >({});

  // Live 1ms In-Memory Compilation of the Obsidian Markdown Draft
  const livePreviewModule = useMemo(() => {
    return compileObsidianMarkdownModule(markdownDraft);
  }, [markdownDraft]);

  const activePopoverNodeId =
    simActivePopoverNodeId ??
    livePreviewModule.steppingStoneNodes[0]?.id ??
    null;

  const handleSaveApiConfig = () => {
    liveStore.actions.setTeacherAiProviderConfig(selectedProvider, apiKeyInput);
    setPublishBannerMessage(
      `Saved ${selectedProvider.toUpperCase()} API configuration to Laptop Studio.`
    );
  };

  const handlePublishObsidianToStudents = () => {
    const compiled = liveStore.actions.importObsidianMarkdownToLivePath(
      markdownDraft,
      true
    );
    setPublishBannerMessage(
      `Published "${compiled.title}" (${compiled.steppingStoneNodes.length} Duolingo Stepping Stones, ${compiled.propositions.length} DeepTutor Propositions, ${compiled.irtQuestions.length} IRT Diagnostic Qs) live to the Student App!`
    );
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* 1. TOP LAPTOP STUDIO HEADER + DIRECT API KEY BAR + PORTAL SWITCHER */}
      <View style={styles.topHeaderBar}>
        <View style={styles.headerTitleBlock}>
          <View style={styles.studioBadge}>
            <Ionicons color={Colors.light.primary} name="desktop-outline" size={14} />
            <ThemedText style={styles.primaryText} variant="caption">
              SOLVMATE V4.0 • OBSIDIAN-TO-DUOLINGO COMPILER STUDIO
            </ThemedText>
          </View>
          <ThemedText variant="sectionHeader">
            1-File-Per-Chapter Obsidian Studio & Live Student Simulator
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
            placeholder="Paste Gemini or Claude API Key (Optional)..."
            placeholderTextColor={Colors.light.textSubdued}
            secureTextEntry
            style={styles.apiKeyInput}
            value={apiKeyInput}
          />

          <Pressable onPress={handleSaveApiConfig} style={styles.saveKeyBtn}>
            <ThemedText style={styles.cardText} variant="caption">
              Save Key
            </ThemedText>
          </Pressable>
        </View>

        {/* Quick Portal Switcher */}
        <View style={styles.portalSwitchRow}>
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

      {publishBannerMessage ? (
        <View style={styles.publishToastBanner}>
          <Ionicons color={Colors.light.success} name="checkmark-circle" size={18} />
          <ThemedText style={styles.successText} variant="bodySemiBold">
            {publishBannerMessage}
          </ThemedText>
        </View>
      ) : null}

      {/* 2. MAIN SPLIT-SCREEN WORKSTATION (LEFT: OBSIDIAN EDITOR | RIGHT: LIVE PHONE SIMULATOR) */}
      <ScrollView contentContainerStyle={styles.workstationScroll}>
        <View style={styles.splitColumnsContainer}>
          {/* =============================================================== */}
          {/* LEFT HALF: OBSIDIAN .MD COMPILER & PATH ORDER CONTROLLER        */}
          {/* =============================================================== */}
          <View style={styles.leftEditorColumn}>
            <Card style={styles.editorCard}>
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <Ionicons color={Colors.light.primary} name="document-text-outline" size={18} />
                  <ThemedText variant="sectionHeader">
                    Obsidian Chapter Markdown (.md) Source
                  </ThemedText>
                </View>

                <View style={styles.rowCenter}>
                  <Pressable
                    onPress={() =>
                      setMarkdownDraft(DEFAULT_SAMPLE_OBSIDIAN_MARKDOWN)
                    }
                    style={styles.secondaryPillBtn}
                  >
                    <Ionicons color={Colors.light.secondary} name="refresh-outline" size={14} />
                    <ThemedText style={styles.secondaryAccentText} variant="caption">
                      Load Sample 5-Part .md
                    </ThemedText>
                  </Pressable>

                  <Button onPress={handlePublishObsidianToStudents} title="Publish Unit to Student App" variant="primary" />
                </View>
              </View>

              <ThemedText style={styles.secondaryText} variant="caption">
                Paste any 5-Part Obsidian file generated by your
                `curriculum-builder` skill (or any standard `# Chapter` / `##
                Concept` `.md` file). The Live Student Simulator on the right
                updates as you type!
              </ThemedText>

              {/* Parsed Metadata Summary Pills */}
              <View style={styles.statsBadgeRow}>
                <View style={styles.statBadge}>
                  <Ionicons color={Colors.light.primary} name="footsteps-outline" size={14} />
                  <ThemedText style={styles.primaryText} variant="caption">
                    {livePreviewModule.steppingStoneNodes.length} Stepping Stones
                  </ThemedText>
                </View>

                <View style={styles.statBadge}>
                  <Ionicons color={Colors.light.secondary} name="git-network-outline" size={14} />
                  <ThemedText style={styles.secondaryAccentText} variant="caption">
                    {livePreviewModule.brainGraphNodes.length} [[Wiki-Links]]
                  </ThemedText>
                </View>

                <View style={styles.statBadge}>
                  <Ionicons color={Colors.light.primary} name="checkmark-done-outline" size={14} />
                  <ThemedText style={styles.primaryText} variant="caption">
                    {livePreviewModule.propositions.length} DeepTutor Propositions
                  </ThemedText>
                </View>

                <View style={styles.statBadge}>
                  <Ionicons color={Colors.light.secondary} name="help-circle-outline" size={14} />
                  <ThemedText style={styles.secondaryAccentText} variant="caption">
                    {livePreviewModule.irtQuestions.length} 2PL IRT Diagnostic Qs
                  </ThemedText>
                </View>
              </View>

              <TextInput
                multiline
                onChangeText={setMarkdownDraft}
                placeholder="Paste your Obsidian .md chapter here..."
                placeholderTextColor={Colors.light.textSubdued}
                style={styles.markdownTextArea}
                textAlignVertical="top"
                value={markdownDraft}
              />
            </Card>

            {/* Quick Stepping-Stone Order & Global Banner Controller */}
            <Card style={styles.editorCard}>
              <ThemedText variant="sectionHeader">
                Published Student Path Order (Click ↑ / ↓ to Reorder Live)
              </ThemedText>

              <View style={styles.nodeReorderList}>
                {liveStore.masterPathNodes.map((node, index) => (
                  <View key={node.id} style={styles.nodeReorderRow}>
                    <View style={styles.stepCircleBadge}>
                      <ThemedText style={styles.cardText} variant="caption">
                        {index + 1}
                      </ThemedText>
                    </View>
                    <View style={styles.flexOne}>
                      <ThemedText variant="bodySemiBold">
                        {node.title}
                      </ThemedText>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        Block {node.blockNumber} • {node.estimatedMinutes}m •{' '}
                        {node.entranceHighYieldTag}
                      </ThemedText>
                    </View>
                    <View style={styles.rowCenter}>
                      <Pressable
                        onPress={() =>
                          liveStore.actions.moveMasterPathNode(node.id, 'up')
                        }
                        style={styles.arrowIconBtn}
                      >
                        <Ionicons color={Colors.light.primary} name="arrow-up" size={16} />
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          liveStore.actions.moveMasterPathNode(node.id, 'down')
                        }
                        style={styles.arrowIconBtn}
                      >
                        <Ionicons color={Colors.light.primary} name="arrow-down" size={16} />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            </Card>
          </View>

          {/* =============================================================== */}
          {/* RIGHT HALF: LIVE INTERACTIVE STUDENT IPHONE SIMULATOR (390PX)   */}
          {/* =============================================================== */}
          <View style={styles.rightSimulatorColumn}>
            <View style={styles.iphoneFrameOuter}>
              {/* Phone Speaker Notch & Simulator Header */}
              <View style={styles.iphoneTopNotchBar}>
                <View style={styles.iphoneSpeakerPill} />
                <View style={styles.rowBetween}>
                  <View style={styles.rowCenter}>
                    <Ionicons color={Colors.light.secondary} name="phone-portrait-outline" size={15} />
                    <ThemedText style={styles.secondaryAccentText} variant="caption">
                      LIVE STUDENT PHONE SIMULATOR
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Real-Time .md Preview
                  </ThemedText>
                </View>

                {/* 3 Simulator Preview Mode Tabs */}
                <View style={styles.simTabsRow}>
                  <Pressable
                    onPress={() => setSimulatorTab('duolingo_path')}
                    style={[
                      styles.simTabBtn,
                      simulatorTab === 'duolingo_path' && styles.simTabBtnActive,
                    ]}
                  >
                    <Ionicons
                      color={
                        simulatorTab === 'duolingo_path'
                          ? Colors.light.primary
                          : Colors.light.textSecondary
                      }
                      name="map-outline"
                      size={14}
                    />
                    <ThemedText
                      style={
                        simulatorTab === 'duolingo_path'
                          ? styles.primaryText
                          : styles.secondaryText
                      }
                      variant="caption"
                    >
                      Duolingo Path
                    </ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => setSimulatorTab('lesson_and_irt_quiz')}
                    style={[
                      styles.simTabBtn,
                      simulatorTab === 'lesson_and_irt_quiz' &&
                        styles.simTabBtnActive,
                    ]}
                  >
                    <Ionicons
                      color={
                        simulatorTab === 'lesson_and_irt_quiz'
                          ? Colors.light.primary
                          : Colors.light.textSecondary
                      }
                      name="school-outline"
                      size={14}
                    />
                    <ThemedText
                      style={
                        simulatorTab === 'lesson_and_irt_quiz'
                          ? styles.primaryText
                          : styles.secondaryText
                      }
                      variant="caption"
                    >
                      Lesson & IRT Quiz
                    </ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => setSimulatorTab('brain_graph_3d')}
                    style={[
                      styles.simTabBtn,
                      simulatorTab === 'brain_graph_3d' &&
                        styles.simTabBtnActive,
                    ]}
                  >
                    <Ionicons
                      color={
                        simulatorTab === 'brain_graph_3d'
                          ? Colors.light.primary
                          : Colors.light.textSecondary
                      }
                      name="git-network-outline"
                      size={14}
                    />
                    <ThemedText
                      style={
                        simulatorTab === 'brain_graph_3d'
                          ? styles.primaryText
                          : styles.secondaryText
                      }
                      variant="caption"
                    >
                      3D Brain Links
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              {/* SIMULATOR SCREEN VIEWPORT */}
              <ScrollView contentContainerStyle={styles.iphoneViewportScroll}>
                {/* MODE 1: TRUE DUOLINGO 3D CIRCULAR PATH + FLOATING POPOVER */}
                {simulatorTab === 'duolingo_path' ? (
                  <View style={styles.simPathCanvas}>
                    {/* Colored Unit Header Banner */}
                    <View style={styles.simUnitBanner}>
                      <ThemedText style={styles.simUnitEyebrow} variant="caption">
                        {livePreviewModule.solvmateTrack.toUpperCase()} •{' '}
                        {livePreviewModule.masteryTimeLabel}
                      </ThemedText>
                      <ThemedText style={styles.cardText} variant="bodySemiBold">
                        {livePreviewModule.title}
                      </ThemedText>
                    </View>

                    {/* Pure 3D Circular Stepping Stones on S-Curve */}
                    {livePreviewModule.steppingStoneNodes.map((stone, idx) => {
                      const isCurrent = idx === 0;
                      const isSelected = activePopoverNodeId === stone.id;
                      const offsetPx =
                        SIMULATOR_S_CURVE_OFFSETS[
                          idx % SIMULATOR_S_CURVE_OFFSETS.length
                        ] ?? 0;

                      const matchingCoachNotes =
                        livePreviewModule.coachStickyNotes.filter(
                          (n) => n.attachedToMasterNodeId === stone.id
                        );

                      return (
                        <View key={stone.id} style={styles.simNodeWrapper}>
                          <View
                            style={[
                              styles.simCenteredNode,
                              { transform: [{ translateX: offsetPx }] },
                            ]}
                          >
                            <Pressable
                              onPress={() =>
                                setSimActivePopoverNodeId((prev) =>
                                  prev === stone.id ? null : stone.id
                                )
                              }
                              style={[
                                styles.sim3DCircle,
                                isCurrent && styles.sim3DCircleCurrent,
                                isSelected && styles.sim3DCircleSelected,
                              ]}
                            >
                              <Ionicons
                                color={
                                  isCurrent || isSelected
                                    ? Colors.light.card
                                    : Colors.light.textSecondary
                                }
                                name="play"
                                size={24}
                              />
                            </Pressable>
                            <ThemedText numberOfLines={1} style={styles.simCircleLabel} variant="caption">
                              {stone.title}
                            </ThemedText>
                          </View>

                          {/* Tap-to-Open Floating Speech-Bubble Popover */}
                          {isSelected ? (
                            <View style={styles.simPopoverBox}>
                              <ThemedText style={styles.primaryText} variant="caption">
                                STEP {idx + 1} • {stone.estimatedMinutes} MINS •{' '}
                                {stone.entranceHighYieldTag}
                              </ThemedText>
                              <ThemedText variant="bodySemiBold">
                                {stone.title}
                              </ThemedText>
                              <ThemedText style={styles.secondaryText} variant="caption">
                                {stone.subtitle}
                              </ThemedText>

                              {matchingCoachNotes.map((note) => (
                                <View key={note.id} style={styles.simCoachCalloutBox}>
                                  <ThemedText style={styles.secondaryAccentText} variant="caption">
                                    {note.authorLabel}
                                  </ThemedText>
                                  <ThemedText style={styles.defaultText} variant="caption">
                                    {note.bodyText}
                                  </ThemedText>
                                </View>
                              ))}

                              <Pressable
                                onPress={() =>
                                  setSimulatorTab('lesson_and_irt_quiz')
                                }
                                style={styles.simStartButton}
                              >
                                <ThemedText style={styles.cardText} variant="caption">
                                  PREVIEW LESSON & QUIZ →
                                </ThemedText>
                              </Pressable>
                            </View>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ) : null}

                {/* MODE 2: PARSED OBSIDIAN LESSON & 2PL IRT DIAGNOSTIC QUIZ */}
                {simulatorTab === 'lesson_and_irt_quiz' ? (
                  <View style={styles.simLessonStack}>
                    <ThemedText variant="sectionHeader">
                      {livePreviewModule.title}
                    </ThemedText>

                    {/* Obsidian Callouts Preview */}
                    {livePreviewModule.sections
                      .flatMap((s) => s.callouts)
                      .map((callout) => (
                        <View key={callout.id} style={styles.simCalloutPreviewCard}>
                          <ThemedText style={styles.primaryText} variant="caption">
                            OBSIDIAN [!{callout.calloutType.toUpperCase()}] •{' '}
                            {callout.title}
                          </ThemedText>
                          <ThemedText variant="caption">
                            {callout.bodyText}
                          </ThemedText>
                        </View>
                      ))}

                    {/* DeepTutor Ground-Truth Propositions (Part 5.2) */}
                    <View style={styles.simSectionCard}>
                      <ThemedText variant="bodySemiBold">
                        Part 5.2 • DeepTutor Ground-Truth Propositions
                      </ThemedText>
                      {livePreviewModule.propositions.map((prop) => (
                        <View key={prop.propositionId} style={styles.simPropItem}>
                          <ThemedText style={styles.secondaryAccentText} variant="caption">
                            {prop.targetConcept} (FIRe w = {prop.fireWeight})
                          </ThemedText>
                          <ThemedText variant="caption">
                            {prop.statement}
                          </ThemedText>
                        </View>
                      ))}
                    </View>

                    {/* 2PL IRT Diagnostic Questions (Part 5.3) */}
                    <View style={styles.simSectionCard}>
                      <ThemedText variant="bodySemiBold">
                        Part 5.3 • 2PL IRT Calibrated Diagnostic Questions
                      </ThemedText>
                      {livePreviewModule.irtQuestions.map((q) => {
                        const chosen = selectedQuizAnswers[q.questionId];
                        const triggeredTrap = chosen
                          ? q.distractorTrapMap[chosen]
                          : null;

                        return (
                          <View key={q.questionId} style={styles.simQuizCard}>
                            <ThemedText style={styles.primaryText} variant="caption">
                              IRT b = {q.irtDifficultyB} | a ={' '}
                              {q.discriminationA} | Target: {q.targetConcept}
                            </ThemedText>
                            <ThemedText variant="bodySemiBold">
                              {q.questionStem}
                            </ThemedText>

                            {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                              const isChosen = chosen === optKey;
                              const isRight = q.correctOption === optKey;
                              return (
                                <Pressable
                                  key={optKey}
                                  onPress={() =>
                                    setSelectedQuizAnswers((prev) => ({
                                      ...prev,
                                      [q.questionId]: optKey,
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
                                    {optKey}) {q.options[optKey]}
                                  </ThemedText>
                                </Pressable>
                              );
                            })}

                            {chosen ? (
                              <ThemedText
                                style={
                                  chosen === q.correctOption
                                    ? styles.successText
                                    : styles.errorText
                                }
                                variant="caption"
                              >
                                {chosen === q.correctOption
                                  ? 'Correct! 2PL IRT Ability Theta incremented.'
                                  : `Triggered Diagnostic Trap: ${
                                      triggeredTrap ?? 'Misconception logged'
                                    }`}
                              </ThemedText>
                            ) : null}
                          </View>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                {/* MODE 3: 3D BRAIN GRAPH (EXTRACTED [[WIKI-LINKS]] & PREREQUISITES) */}
                {simulatorTab === 'brain_graph_3d' ? (
                  <View style={styles.simLessonStack}>
                    <ThemedText variant="bodySemiBold">
                      Auto-Extracted Obsidian [[Wiki-Link]] Neural Graph
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Every [[Wiki-Link]], prerequisite, and confusable sibling
                      in your .md file automatically wires the student’s 3D
                      Brain Vault and DeepTutor FIRe graph:
                    </ThemedText>

                    {livePreviewModule.brainGraphEdges.map((edge) => (
                      <View key={edge.id} style={styles.simGraphEdgeRow}>
                        <Ionicons color={Colors.light.secondary} name="git-pull-request-outline" size={16} />
                        <View style={styles.flexOne}>
                          <ThemedText variant="bodySemiBold">
                            {edge.relation} (FIRe Weight: {edge.fireWeight})
                          </ThemedText>
                          <ThemedText style={styles.secondaryText} variant="caption">
                            {edge.sourceId} ➔ {edge.targetId}
                          </ThemedText>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : null}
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
  headerTitleBlock: {
    gap: 2,
  },
  studioBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
    width: 220,
    fontSize: 12,
    color: Colors.light.textPrimary,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
  },
  saveKeyBtn: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  portalSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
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
  publishToastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.success,
    gap: Spacing.sm,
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
  leftEditorColumn: {
    flex: 1.35,
    minWidth: 360,
    gap: Spacing.md,
  },
  rightSimulatorColumn: {
    width: 400,
    alignItems: 'center',
  },
  editorCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  statsBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
  },
  markdownTextArea: {
    minHeight: 360,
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
  nodeReorderList: {
    gap: Spacing.xs,
  },
  nodeReorderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
  },
  stepCircleBadge: {
    width: 28,
    height: 28,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowIconBtn: {
    padding: 6,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.primaryLight,
  },
  secondaryPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
  },
  iphoneFrameOuter: {
    width: 390,
    height: 740,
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
    marginBottom: 2,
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
  simUnitBanner: {
    width: '100%',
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
  simNodeWrapper: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  simCenteredNode: {
    alignItems: 'center',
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
  sim3DCircleCurrent: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
  },
  sim3DCircleSelected: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.primary,
  },
  simCircleLabel: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    marginTop: 3,
    maxWidth: 160,
    textAlign: 'center',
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
    ...Shadows.sm,
  },
  simCoachCalloutBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.secondaryLight,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.secondary,
    gap: 2,
  },
  simStartButton: {
    alignItems: 'center',
    backgroundColor: Colors.light.secondary,
    paddingVertical: 8,
    borderRadius: Radii.md,
    borderBottomWidth: 3,
    borderBottomColor: Colors.light.primary,
    marginTop: 2,
  },
  simLessonStack: {
    gap: Spacing.sm,
  },
  simCalloutPreviewCard: {
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
    gap: 2,
  },
  simSectionCard: {
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.xs,
  },
  simPropItem: {
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  simQuizCard: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 6,
  },
  simOptionRow: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.card,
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
  simGraphEdgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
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
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
