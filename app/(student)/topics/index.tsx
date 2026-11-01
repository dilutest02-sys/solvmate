// File: app/(student)/topics/index.tsx
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

type BrainViewMode =
  | 'neural_network'
  | 'post_lesson_reveal'
  | 'anki_visual_recall';

type IlluminationState =
  | 'newly_learned_today' // Bright Glowing Teal
  | 'studied_mastered'    // Lit Primary Blue
  | 'unstudied_locked';   // Dark / Dimmed Future Scope

interface SecondBrainNode {
  id: string;
  subject: 'Physics' | 'Mathematics' | 'Chemistry' | 'Biology';
  title: string;
  formulaOrCoreIdea: string;
  illumination: IlluminationState;
  connectedNodeIds: string[];
  connectionSummary: string;
}

const SECOND_BRAIN_GRAPH_NODES: readonly SecondBrainNode[] = [
  {
    id: 'sb-math-trig',
    subject: 'Mathematics',
    title: 'Trigonometric Ratios & Vector Splitting (sin θ, cos θ)',
    formulaOrCoreIdea: 'Fx = F cos θ  |  Fy = F sin θ',
    illumination: 'studied_mastered',
    connectedNodeIds: ['sb-phys-lom1', 'sb-phys-lom2', 'sb-phys-incline'],
    connectionSummary:
      'Foundation math node that powers every inclined-plane and vector force calculation in Physics.',
  },
  {
    id: 'sb-phys-lom1',
    subject: 'Physics',
    title: 'Newton’s First Law & Reference Frames (Inertia)',
    formulaOrCoreIdea: 'If F_net = 0  ⟹  Velocity v is constant (a = 0)',
    illumination: 'studied_mastered',
    connectedNodeIds: ['sb-phys-lom2'],
    connectionSummary:
      'Defines what happens when forces balance; sets the stage for what happens when forces are unbalanced.',
  },
  {
    id: 'sb-phys-lom2',
    subject: 'Physics',
    title: 'Newton’s Second Law & Momentum (F_net = Δp/Δt = ma)',
    formulaOrCoreIdea: 'a = (F_pull - f_k) / m',
    illumination: 'newly_learned_today',
    connectedNodeIds: [
      'sb-math-trig',
      'sb-phys-lom1',
      'sb-bio-bp',
      'sb-phys-incline',
    ],
    connectionSummary:
      '🌟 NEW TODAY: Links directly back to Inertia (First Law), uses Vector Splitting (Maths), and mirrors Blood Pressure flow in Biology!',
  },
  {
    id: 'sb-bio-bp',
    subject: 'Biology',
    title: 'Heart Cardiac Output & Blood Pressure Flow',
    formulaOrCoreIdea: 'Blood Flow = ΔPressure / Vascular Resistance',
    illumination: 'studied_mastered',
    connectedNodeIds: ['sb-phys-lom2'],
    connectionSummary:
      'Cross-subject analogy: Heart pressure drives blood against arterial resistance just like F_net drives mass against friction!',
  },
  {
    id: 'sb-phys-incline',
    subject: 'Physics',
    title: 'Inclined Plane Dynamics & Pulley Systems',
    formulaOrCoreIdea: 'a = g(sin θ - μk cos θ)',
    illumination: 'unstudied_locked',
    connectedNodeIds: ['sb-math-trig', 'sb-phys-lom2'],
    connectionSummary:
      '🌑 UP NEXT IN SCOPE: Combines today’s Second Law (F = ma) with Trigonometric Components (mg sin θ).',
  },
  {
    id: 'sb-phys-work',
    subject: 'Physics',
    title: 'Work-Energy Theorem & Conservation of Mechanical Energy',
    formulaOrCoreIdea: 'W_net = ΔKE = ½mv² - ½mu²',
    illumination: 'unstudied_locked',
    connectedNodeIds: ['sb-phys-lom2', 'sb-chem-thermo'],
    connectionSummary:
      '🌑 FUTURE CHAPTER SCOPE: Integrates Force over displacement and links directly to Chemical Thermodynamics.',
  },
  {
    id: 'sb-chem-thermo',
    subject: 'Chemistry',
    title: 'First Law of Thermodynamics & Internal Energy (ΔU = q + w)',
    formulaOrCoreIdea: 'Energy cannot be created or destroyed',
    illumination: 'unstudied_locked',
    connectedNodeIds: ['sb-phys-work'],
    connectionSummary:
      '🌑 FUTURE CROSS-SUBJECT SCOPE: Connects Physics Work-Energy directly to Chemical reactions.',
  },
];

interface VisualOcclusionCard {
  id: string;
  occludedNodeTitle: string;
  parentNodeTitle: string;
  childNodeTitle: string;
  clueText: string;
  options: string[];
}

const ANKI_VISUAL_OCCLUSION_CARDS: readonly VisualOcclusionCard[] = [
  {
    id: 'occ-1',
    occludedNodeTitle: 'Newton’s Second Law & Momentum (F_net = ma)',
    parentNodeTitle: 'Newton’s First Law (Inertia: F_net = 0)',
    childNodeTitle: 'Inclined Plane Acceleration (a = g sin θ)',
    clueText:
      'Which glowing Second-Brain node bridges "Inertia (F_net = 0)" to "Inclined Plane Acceleration" and mirrors Heart Blood Pressure flow?',
    options: [
      'Newton’s Second Law & Momentum (F_net = ma)',
      'Archimedes Buoyancy Principle',
      'Refraction of Light (Snell’s Law)',
      'Periodic Table Electronegativity',
    ],
  },
  {
    id: 'occ-2',
    occludedNodeTitle: 'Trigonometric Ratios & Vector Splitting (sin θ, cos θ)',
    parentNodeTitle: 'Class 9 Foundation Geometry',
    childNodeTitle: 'Inclined Plane Dynamics (mg sin θ & mg cos θ)',
    clueText:
      'Which foundational Mathematics node is wired directly into resolving tilted forces on an inclined plane?',
    options: [
      'Trigonometric Ratios & Vector Splitting (sin θ, cos θ)',
      'Quadratic Roots Formula',
      'Probability & Permutations',
      'Surface Area of a Sphere',
    ],
  },
];

export default function ObsidianSecondBrainScreen() {
  const router = useRouter();

  const [viewMode, setViewMode] = useState<BrainViewMode>('neural_network');
  const [selectedNode, setSelectedNode] = useState<SecondBrainNode>(
    SECOND_BRAIN_GRAPH_NODES[2]
  );
  const [revealStep, setRevealStep] = useState<number>(1);

  // Anki Visual Node Occlusion State
  const [occlusionIndex, setOcclusionIndex] = useState<number>(0);
  const [selectedGuess, setSelectedGuess] = useState<string | null>(null);
  const [occlusionRevealed, setOcclusionRevealed] = useState<boolean>(false);

  const activeOcclusionCard = ANKI_VISUAL_OCCLUSION_CARDS[occlusionIndex];

  const getNodeById = (id: string): SecondBrainNode | undefined =>
    SECOND_BRAIN_GRAPH_NODES.find((n) => n.id === id);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Header + 3 Second-Brain Modes */}
      <View style={styles.topHeader}>
        <View style={styles.headerTitleRow}>
          <View>
            <ThemedText style={styles.badgeText} variant="caption">
              OBSIDIAN SECOND-BRAIN • 3D KNOWLEDGE NETWORK
            </ThemedText>
            <ThemedText variant="sectionHeader">
              🧠 My Connected Brain Map
            </ThemedText>
          </View>
          <Button
            onPress={() => router.push('/(student)/curriculum/analogies')}
            title="🎨 Open 3D Canvas"
            variant="outline"
          />
        </View>

        <View style={styles.modeTabsRow}>
          <Pressable
            onPress={() => setViewMode('neural_network')}
            style={[
              styles.modeTab,
              viewMode === 'neural_network' && styles.modeTabActive,
            ]}
          >
            <ThemedText
              style={
                viewMode === 'neural_network'
                  ? styles.modeTabTextActive
                  : styles.modeTabText
              }
              variant="caption"
            >
              🕸️ Neural Graph
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => {
              setRevealStep(1);
              setViewMode('post_lesson_reveal');
            }}
            style={[
              styles.modeTab,
              viewMode === 'post_lesson_reveal' && styles.modeTabActive,
            ]}
          >
            <ThemedText
              style={
                viewMode === 'post_lesson_reveal'
                  ? styles.modeTabTextActive
                  : styles.modeTabText
              }
              variant="caption"
            >
              ✨ Today’s Wiring Reveal
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => {
              setSelectedGuess(null);
              setOcclusionRevealed(false);
              setViewMode('anki_visual_recall');
            }}
            style={[
              styles.modeTab,
              viewMode === 'anki_visual_recall' && styles.modeTabActive,
            ]}
          >
            <ThemedText
              style={
                viewMode === 'anki_visual_recall'
                  ? styles.modeTabTextActive
                  : styles.modeTabText
              }
              variant="caption"
            >
              🎯 Anki Visual Test
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ================================================================= */}
        {/* MODE 1: OBSIDIAN NEURAL GRAPH (GLOWING / LIT / DARK SCOPE NODES)  */}
        {/* ================================================================= */}
        {viewMode === 'neural_network' ? (
          <>
            {/* Legend Bar */}
            <Card style={styles.legendCard}>
              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.dotGlowingTeal]} />
                  <ThemedText variant="caption">
                    🌟 Bright Glowing = Learned Today
                  </ThemedText>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.dotLitBlue]} />
                  <ThemedText variant="caption">
                    💡 Lit Blue = Studied & Mastered
                  </ThemedText>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.dotDarkUnstudied]} />
                  <ThemedText variant="caption">
                    🌑 Dark = Future Unstudied Scope
                  </ThemedText>
                </View>
              </View>
            </Card>

            {/* Neural Graph Canvas Board */}
            <Card style={styles.neuralCanvasCard}>
              <ThemedText style={styles.secondaryText} variant="caption">
                Tap any node in your Second Brain to inspect how it wires across
                Physics, Maths, Chemistry & Biology:
              </ThemedText>

              <View style={styles.neuralNodesWrap}>
                {SECOND_BRAIN_GRAPH_NODES.map((node) => {
                  const isSelected = selectedNode.id === node.id;
                  const isConnectedToSelected =
                    selectedNode.connectedNodeIds.includes(node.id);

                  return (
                    <Pressable
                      key={node.id}
                      onPress={() => setSelectedNode(node)}
                      style={[
                        styles.neuralNodeTile,
                        node.illumination === 'newly_learned_today' &&
                          styles.nodeTileGlowingToday,
                        node.illumination === 'studied_mastered' &&
                          styles.nodeTileLitStudied,
                        node.illumination === 'unstudied_locked' &&
                          styles.nodeTileDarkUnstudied,
                        isSelected && styles.nodeTileSelectedRing,
                      ]}
                    >
                      <View style={styles.rowBetween}>
                        <ThemedText
                          style={
                            node.illumination === 'unstudied_locked'
                              ? styles.darkNodeSubText
                              : styles.primaryText
                          }
                          variant="caption"
                        >
                          {node.subject.toUpperCase()}
                        </ThemedText>
                        {isConnectedToSelected ? (
                          <View style={styles.connectedLinkPill}>
                            <ThemedText style={styles.connectedLinkText} variant="caption">
                              🔗 Linked
                            </ThemedText>
                          </View>
                        ) : null}
                      </View>

                      <ThemedText
                        style={
                          node.illumination === 'unstudied_locked'
                            ? styles.darkNodeTitleText
                            : styles.litNodeTitleText
                        }
                        variant="bodySemiBold"
                      >
                        {node.illumination === 'newly_learned_today'
                          ? '🌟 '
                          : node.illumination === 'studied_mastered'
                          ? '💡 '
                          : '🌑 '}
                        {node.title}
                      </ThemedText>

                      <ThemedText
                        style={
                          node.illumination === 'unstudied_locked'
                            ? styles.darkNodeSubText
                            : styles.secondaryText
                        }
                        variant="caption"
                      >
                        {node.formulaOrCoreIdea}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </Card>

            {/* Selected Node Synaptic Inspector */}
            <Card style={styles.inspectorCard}>
              <View style={styles.rowBetween}>
                <ThemedText style={styles.badgeText} variant="caption">
                  {selectedNode.illumination === 'newly_learned_today'
                    ? '🌟 NEWLY WIRED TODAY'
                    : selectedNode.illumination === 'studied_mastered'
                    ? '💡 STUDIED & ACTIVE IN SECOND BRAIN'
                    : '🌑 UPCOMING SYLLABUS SCOPE (NOT STUDIED YET)'}
                </ThemedText>
                <ThemedText style={styles.primaryText} variant="caption">
                  {selectedNode.connectedNodeIds.length} Synaptic Links
                </ThemedText>
              </View>

              <ThemedText variant="screenTitle">
                {selectedNode.title}
              </ThemedText>
              <ThemedText style={styles.primaryText} variant="questionPrompt">
                {selectedNode.formulaOrCoreIdea}
              </ThemedText>
              <ThemedText variant="body">
                {selectedNode.connectionSummary}
              </ThemedText>

              <View style={styles.synapseList}>
                <ThemedText variant="bodySemiBold">
                  Connected Nodes in Your Brain Network:
                </ThemedText>
                {selectedNode.connectedNodeIds.map((targetId) => {
                  const target = getNodeById(targetId);
                  if (!target) return null;
                  return (
                    <Pressable
                      key={target.id}
                      onPress={() => setSelectedNode(target)}
                      style={styles.synapseRow}
                    >
                      <Ionicons
                        color={Colors.light.secondary}
                        name="git-commit-outline"
                        size={18}
                      />
                      <ThemedText style={styles.flexOne} variant="bodySemiBold">
                        {target.title} ({target.subject})
                      </ThemedText>
                      <Ionicons
                        color={Colors.light.primary}
                        name="arrow-forward-circle-outline"
                        size={18}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          </>
        ) : null}

        {/* ================================================================= */}
        {/* MODE 2: POST-LESSON NEURAL CONNECTION REVEAL ANIMATION            */}
        {/* ================================================================= */}
        {viewMode === 'post_lesson_reveal' ? (
          <Card style={styles.inspectorCard}>
            <View style={styles.badgePill}>
              <ThemedText style={styles.badgeText} variant="caption">
                ✨ POST-LESSON MOTION GRAPHIC • NEURAL CONSOLIDATION
              </ThemedText>
            </View>

            <ThemedText variant="screenTitle">
              Watching Today’s New Node Wire Into Your Brain
            </ThemedText>
            <ThemedText style={styles.secondaryText} variant="body">
              Every time you finish a concept, watch how the new node connects
              to your old concepts AND lights the pathway to upcoming chapters:
            </ThemedText>

            <View style={styles.revealStageBox}>
              {/* Step 1: Old Foundation Nodes */}
              <View style={styles.revealStepCardLit}>
                <ThemedText style={styles.primaryText} variant="caption">
                  STEP 1 • OLD MASTERED NODES ACTIVATED
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  💡 Trigonometry (sin θ, cos θ) + 💡 Newton’s First Law
                  (Inertia)
                </ThemedText>
              </View>

              {/* Step 2: Today's Glowing Node */}
              {revealStep >= 2 ? (
                <View style={styles.revealStepCardGlowing}>
                  <ThemedText style={styles.badgeText} variant="caption">
                    STEP 2 • NEW NODE WIRES IN & GLOWS BRIGHT TEAL!
                  </ThemedText>
                  <ThemedText variant="sectionHeader">
                    🌟 Newton’s Second Law (a = F_net / m)
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="caption">
                    Wired to Heart Blood Pressure Analogy & Vector Resolution!
                  </ThemedText>
                </View>
              ) : null}

              {/* Step 3: Future Dark Nodes Illuminated on Horizon */}
              {revealStep >= 3 ? (
                <View style={styles.revealStepCardFuture}>
                  <ThemedText style={styles.darkNodeTitleText} variant="caption">
                    STEP 3 • NEXT HORIZON UNLOCKED IN SCOPE
                  </ThemedText>
                  <ThemedText style={styles.darkNodeTitleText} variant="bodySemiBold">
                    🌑 Inclined Plane Dynamics → 🌑 Work-Energy Theorem
                  </ThemedText>
                </View>
              ) : null}
            </View>

            {revealStep < 3 ? (
              <Button
                onPress={() => setRevealStep((p) => p + 1)}
                title={`▶ Animate Neural Link Step ${revealStep + 1} of 3`}
                variant="primary"
              />
            ) : (
              <Button
                onPress={() => setViewMode('anki_visual_recall')}
                title="🎯 Test This Network with Anki Visual Node Recall →"
                variant="secondary"
              />
            )}
          </Card>
        ) : null}

        {/* ================================================================= */}
        {/* MODE 3: ANKI-STYLE VISUAL MIND-MAP NODE OCCLUSION RECALL TEST     */}
        {/* ================================================================= */}
        {viewMode === 'anki_visual_recall' ? (
          <Card style={styles.inspectorCard}>
            <View style={styles.rowBetween}>
              <View style={styles.badgePill}>
                <ThemedText style={styles.badgeText} variant="caption">
                  🎯 ANKI VISUAL MIND-MAP OCCLUSION CARD {occlusionIndex + 1} OF{' '}
                  {ANKI_VISUAL_OCCLUSION_CARDS.length}
                </ThemedText>
              </View>
            </View>

            <ThemedText variant="screenTitle">
              Recall the Hidden Node in Your Brain Map
            </ThemedText>

            {/* Visual Map with 1 Occluded [ ??? ] Node */}
            <View style={styles.occlusionDiagramBox}>
              <View style={styles.occlusionKnownNode}>
                <ThemedText style={styles.secondaryText} variant="caption">
                  UPSTREAM NODE
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  💡 {activeOcclusionCard.parentNodeTitle}
                </ThemedText>
              </View>

              <Ionicons color={Colors.light.primary} name="arrow-down" size={22} />

              <View
                style={[
                  styles.occlusionTargetNode,
                  occlusionRevealed && styles.revealStepCardGlowing,
                ]}
              >
                <ThemedText style={styles.errorText} variant="sectionHeader">
                  {occlusionRevealed
                    ? `🌟 ${activeOcclusionCard.occludedNodeTitle}`
                    : '[ ❓ HIDDEN NEURAL NODE — RECALL ME ]'}
                </ThemedText>
              </View>

              <Ionicons color={Colors.light.primary} name="arrow-down" size={22} />

              <View style={styles.occlusionKnownNode}>
                <ThemedText style={styles.secondaryText} variant="caption">
                  DOWNSTREAM NODE
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  🌑 {activeOcclusionCard.childNodeTitle}
                </ThemedText>
              </View>
            </View>

            <ThemedText variant="questionPrompt">
              {activeOcclusionCard.clueText}
            </ThemedText>

            <View style={styles.synapseList}>
              {activeOcclusionCard.options.map((opt) => {
                const isSelected = selectedGuess === opt;
                const isCorrect =
                  occlusionRevealed &&
                  opt === activeOcclusionCard.occludedNodeTitle;

                return (
                  <Pressable
                    key={opt}
                    onPress={() => {
                      setSelectedGuess(opt);
                      setOcclusionRevealed(true);
                    }}
                    style={[
                      styles.synapseRow,
                      isSelected && styles.nodeTileSelectedRing,
                      isCorrect && styles.revealStepCardGlowing,
                    ]}
                  >
                    <ThemedText variant="bodySemiBold">{opt}</ThemedText>
                  </Pressable>
                );
              })}
            </View>

            {occlusionRevealed ? (
              <Button
                onPress={() => {
                  setSelectedGuess(null);
                  setOcclusionRevealed(false);
                  setOcclusionIndex(
                    (prev) => (prev + 1) % ANKI_VISUAL_OCCLUSION_CARDS.length
                  );
                }}
                title="Next Visual Occlusion Card →"
                variant="primary"
              />
            ) : null}
          </Card>
        ) : null}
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
  topHeader: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgePill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  badgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  modeTabsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  modeTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
  },
  modeTabActive: {
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  modeTabText: {
    color: Colors.light.textSubdued,
  },
  modeTabTextActive: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 740,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  legendCard: {
    padding: Spacing.md,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: Radii.pill,
  },
  dotGlowingTeal: {
    backgroundColor: Colors.light.secondary,
  },
  dotLitBlue: {
    backgroundColor: Colors.light.primary,
  },
  dotDarkUnstudied: {
    backgroundColor: Colors.light.textPrimary,
  },
  neuralCanvasCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  neuralNodesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  neuralNodeTile: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 2,
    gap: 4,
    ...Shadows.sm,
  },
  nodeTileGlowingToday: {
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.secondary,
  },
  nodeTileLitStudied: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
  },
  nodeTileDarkUnstudied: {
    backgroundColor: Colors.light.textPrimary,
    borderColor: Colors.light.borderStrong,
  },
  nodeTileSelectedRing: {
    borderWidth: 3,
    borderColor: Colors.light.warning,
  },
  litNodeTitleText: {
    color: Colors.light.textPrimary,
  },
  darkNodeTitleText: {
    color: Colors.light.card,
  },
  darkNodeSubText: {
    color: Colors.light.border,
  },
  connectedLinkPill: {
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  connectedLinkText: {
    color: Colors.light.warning,
    fontWeight: '700',
    fontSize: 10,
  },
  inspectorCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  synapseList: {
    gap: Spacing.xs,
  },
  synapseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
  },
  revealStageBox: {
    gap: Spacing.md,
  },
  revealStepCardLit: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
    gap: 4,
  },
  revealStepCardGlowing: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.secondaryLight,
    borderWidth: 2,
    borderColor: Colors.light.secondary,
    gap: 4,
  },
  revealStepCardFuture: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.textPrimary,
    gap: 4,
  },
  occlusionDiagramBox: {
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    gap: Spacing.xs,
  },
  occlusionKnownNode: {
    width: '100%',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    alignItems: 'center',
  },
  occlusionTargetNode: {
    width: '100%',
    padding: Spacing.lg,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.errorBg,
    borderWidth: 2,
    borderColor: Colors.light.error,
    alignItems: 'center',
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
