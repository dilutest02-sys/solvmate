// File: app/(student)/curriculum/analogies.tsx
import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const STUDENT_CANVAS_STORAGE_KEY = '@solvmate:v2_student_canvas_submission';

type Stage4TabMode = 'eagle_analogies' | 'student_3d_canvas' | 'ten_min_exam';

interface AnalogyBridgeSlide {
  id: string;
  tag: string;
  title: string;
  newConceptSide: {
    domain: string;
    actor: string;
    drivingCause: string;
    opposition: string;
    resultingFlow: string;
  };
  familiarAnalogySide: {
    domain: string;
    actor: string;
    drivingCause: string;
    opposition: string;
    resultingFlow: string;
  };
  coreThreeDInsight: string;
}

interface CanvasNodeItem {
  id: string;
  label: string;
  layer: 'core_cause' | 'mechanism' | 'effect_transfer';
}

interface CanvasEdgeLink {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  relationLabel: 'Causes →' | 'Divided By →' | 'Opposes →' | 'Analogy To ↔';
}

const ANALOGY_BRIDGE_SLIDES: readonly AnalogyBridgeSlide[] = [
  {
    id: 'analogy-1',
    tag: 'BRIDGE 1 OF 3 • MECHANICS ↔ FLUID DYNAMICS',
    title: 'How Pushing a Block Mirrors Water Flowing Through a Pipe',
    newConceptSide: {
      domain: 'Mechanics (Laws of Motion)',
      actor: 'Moving Mass (m)',
      drivingCause: 'Net Unbalanced Force (F_net)',
      opposition: 'Friction & Inertia (f_k, m)',
      resultingFlow: 'Acceleration (a = F_net / m)',
    },
    familiarAnalogySide: {
      domain: 'Fluid Flow (Water Pipes)',
      actor: 'Water Column in Pipe',
      drivingCause: 'Pressure Difference (ΔP)',
      opposition: 'Pipe Narrowing & Viscosity (R)',
      resultingFlow: 'Water Flow Rate (Q = ΔP / R)',
    },
    coreThreeDInsight:
      'In every physical system in nature, Flow or Change = (Driving Push) ÷ (Opposition). Once you see this 3D pattern, one formula unlocks three chapters!',
  },
  {
    id: 'analogy-2',
    tag: 'BRIDGE 2 OF 3 • MECHANICS ↔ ELECTRICITY',
    title: 'How Newton’s Second Law Mirrors Ohm’s Law in Circuits',
    newConceptSide: {
      domain: 'Newtonian Mechanics',
      actor: 'Rigid Body on Track',
      drivingCause: 'Net Force (F_net in Newtons)',
      opposition: 'Mass / Inertia (m in kg)',
      resultingFlow: 'Acceleration (a = F_net / m)',
    },
    familiarAnalogySide: {
      domain: 'Electric Circuits',
      actor: 'Electrons in a Wire',
      drivingCause: 'Voltage Push (V in Volts)',
      opposition: 'Electrical Resistance (R in Ohms)',
      resultingFlow: 'Electric Current (I = V / R)',
    },
    coreThreeDInsight:
      'Voltage is simply "electrical force push", Resistance is "electrical friction/inertia", and Current is the resulting motion!',
  },
  {
    id: 'analogy-3',
    tag: 'BRIDGE 3 OF 3 • PHYSICS ↔ HUMAN BIOLOGY',
    title: 'How Heart Blood Circulation Uses the Same Force-Resistance Law',
    newConceptSide: {
      domain: 'Physics Force Law',
      actor: 'Accelerating Object',
      drivingCause: 'Net Driving Force (F_pull - f)',
      opposition: 'System Mass (m)',
      resultingFlow: 'Acceleration (a)',
    },
    familiarAnalogySide: {
      domain: 'Human Cardiovascular System',
      actor: 'Oxygenated Blood',
      drivingCause: 'Heart Ventricle Contraction (BP)',
      opposition: 'Artery Wall Resistance',
      resultingFlow: 'Cardiac Blood Output (Liters/min)',
    },
    coreThreeDInsight:
      'Whether you study Engineering or Medicine after 10th Standard, your brain uses the exact same 3D cause-and-effect skeleton!',
  },
];

const STARTER_CANVAS_NODES: readonly CanvasNodeItem[] = [
  { id: 'n-pull', label: 'Applied Pull Force (F_pull)', layer: 'core_cause' },
  { id: 'n-friction', label: 'Opposing Friction (f_k)', layer: 'core_cause' },
  { id: 'n-fnet', label: 'Net Unbalanced Force (F_net)', layer: 'mechanism' },
  { id: 'n-mass', label: 'Mass / Inertia (m)', layer: 'mechanism' },
  { id: 'n-accel', label: 'Acceleration (a = F_net / m)', layer: 'effect_transfer' },
  { id: 'n-voltage', label: 'Circuit Analogy: I = V / R', layer: 'effect_transfer' },
];

const REQUIRED_IDEAL_CONNECTIONS: ReadonlyArray<{
  fromId: string;
  toId: string;
  hint: string;
}> = [
  {
    fromId: 'n-pull',
    toId: 'n-fnet',
    hint: 'Connect "Applied Pull Force (F_pull)" → "Net Unbalanced Force (F_net)"',
  },
  {
    fromId: 'n-friction',
    toId: 'n-fnet',
    hint: 'Connect "Opposing Friction (f_k)" → "Net Unbalanced Force (F_net)" (opposes pull)',
  },
  {
    fromId: 'n-fnet',
    toId: 'n-accel',
    hint: 'Connect "Net Unbalanced Force (F_net)" → "Acceleration (a = F_net / m)"',
  },
  {
    fromId: 'n-mass',
    toId: 'n-accel',
    hint: 'Connect "Mass / Inertia (m)" → "Acceleration (a = F_net / m)"',
  },
  {
    fromId: 'n-accel',
    toId: 'n-voltage',
    hint: 'Connect "Acceleration (a = F_net / m)" ↔ "Circuit Analogy: I = V / R"',
  },
];

const RELATION_TYPES: ReadonlyArray<CanvasEdgeLink['relationLabel']> = [
  'Causes →',
  'Opposes →',
  'Divided By →',
  'Analogy To ↔',
];

export default function Stage4AnalogiesAndStudentCanvasScreen() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Stage4TabMode>('eagle_analogies');
  const [slideIdx, setSlideIdx] = useState<number>(0);

  // Student 2D-to-3D Mind-Map Canvas State
  const [nodes, setNodes] = useState<CanvasNodeItem[]>([
    ...STARTER_CANVAS_NODES,
  ]);
  const [edges, setEdges] = useState<CanvasEdgeLink[]>([
    {
      id: 'edge-init-1',
      fromNodeId: 'n-pull',
      toNodeId: 'n-fnet',
      relationLabel: 'Causes →',
    },
  ]);
  const [selectedSourceNodeId, setSelectedSourceNodeId] = useState<
    string | null
  >(null);
  const [selectedRelation, setSelectedRelation] =
    useState<CanvasEdgeLink['relationLabel']>('Causes →');
  const [customNodeTitle, setCustomNodeTitle] = useState<string>('');
  const [evaluationReport, setEvaluationReport] = useState<{
    scorePct: number;
    matchedCount: number;
    totalRequired: number;
    missingHints: string[];
    teacherAiPointer: string;
  } | null>(null);

  // 10-Minute Timed Mind-Map Exam State (600 seconds)
  const [examRunning, setExamRunning] = useState<boolean>(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState<number>(600);

  useEffect(() => {
    if (!examRunning) return;
    const timer = setInterval(() => {
      setExamSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setExamRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examRunning]);

  const currentSlide = ANALOGY_BRIDGE_SLIDES[slideIdx];

  const handleNodeTapOnCanvas = (nodeId: string) => {
    if (!selectedSourceNodeId) {
      setSelectedSourceNodeId(nodeId);
      return;
    }
    if (selectedSourceNodeId === nodeId) {
      setSelectedSourceNodeId(null);
      return;
    }

    const exists = edges.some(
      (e) =>
        (e.fromNodeId === selectedSourceNodeId && e.toNodeId === nodeId) ||
        (e.fromNodeId === nodeId && e.toNodeId === selectedSourceNodeId)
    );

    if (!exists) {
      const nextEdge: CanvasEdgeLink = {
        id: `edge-${Date.now()}`,
        fromNodeId: selectedSourceNodeId,
        toNodeId: nodeId,
        relationLabel: selectedRelation,
      };
      setEdges((prev) => [...prev, nextEdge]);
    }
    setSelectedSourceNodeId(null);
    setEvaluationReport(null);
  };

  const handleAddCustomNode = () => {
    const trimmed = customNodeTitle.trim();
    if (!trimmed) return;
    const newNode: CanvasNodeItem = {
      id: `n-custom-${Date.now()}`,
      label: trimmed,
      layer: 'effect_transfer',
    };
    setNodes((prev) => [...prev, newNode]);
    setCustomNodeTitle('');
  };

  const handleRemoveEdge = (edgeId: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
    setEvaluationReport(null);
  };

  const handleEvaluate3DMindMap = async () => {
    const missingHints: string[] = [];
    let matchedCount = 0;

    for (const req of REQUIRED_IDEAL_CONNECTIONS) {
      const found = edges.some(
        (e) =>
          (e.fromNodeId === req.fromId && e.toNodeId === req.toId) ||
          (e.fromNodeId === req.toId && e.toNodeId === req.fromId)
      );
      if (found) {
        matchedCount += 1;
      } else {
        missingHints.push(req.hint);
      }
    }

    const totalRequired = REQUIRED_IDEAL_CONNECTIONS.length;
    const scorePct = Math.round((matchedCount / totalRequired) * 100);

    const teacherAiPointer =
      scorePct === 100
        ? '🌟 Perfect 3D Network! You successfully converted the 2D textbook sequence into a complete cause-effect-analogy web!'
        : `🔍 Loophole Detected: Your 3D Mind Map has ${matchedCount}/${totalRequired} core causal links. Add the missing connection(s) below so your brain links Friction, Net Force, Mass, and the Circuit Analogy together!`;

    const report = {
      scorePct,
      matchedCount,
      totalRequired,
      missingHints,
      teacherAiPointer,
    };

    setEvaluationReport(report);
    if (examRunning) {
      setExamRunning(false);
    }

    try {
      await AsyncStorage.setItem(
        STUDENT_CANVAS_STORAGE_KEY,
        JSON.stringify({
          savedAt: new Date().toISOString(),
          isTimedExam: activeTab === 'ten_min_exam',
          nodes,
          edges,
          scorePct,
        })
      );
    } catch {
      // Ignore demo storage error
    }
  };

  const handleStartTenMinExam = () => {
    setActiveTab('ten_min_exam');
    setEdges([]);
    setSelectedSourceNodeId(null);
    setEvaluationReport(null);
    setExamSecondsLeft(600);
    setExamRunning(true);
  };

  const formatTimer = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getNodeLabel = (id: string): string =>
    nodes.find((n) => n.id === id)?.label ?? id;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Header + 3-Tab Switcher */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons color={Colors.light.textPrimary} name="arrow-back" size={22} />
        </Pressable>

        <View style={styles.tabsRow}>
          <Pressable
            onPress={() => setActiveTab('eagle_analogies')}
            style={[
              styles.tabPill,
              activeTab === 'eagle_analogies' && styles.tabPillActive,
            ]}
          >
            <ThemedText
              style={
                activeTab === 'eagle_analogies'
                  ? styles.tabTextActive
                  : styles.tabText
              }
              variant="caption"
            >
              1. Eagle-Eye Analogies
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('student_3d_canvas')}
            style={[
              styles.tabPill,
              activeTab === 'student_3d_canvas' && styles.tabPillActive,
            ]}
          >
            <ThemedText
              style={
                activeTab === 'student_3d_canvas'
                  ? styles.tabTextActive
                  : styles.tabText
              }
              variant="caption"
            >
              2. 3D Mind-Map Canvas
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={handleStartTenMinExam}
            style={[
              styles.tabPill,
              activeTab === 'ten_min_exam' && styles.tabPillActive,
            ]}
          >
            <ThemedText
              style={
                activeTab === 'ten_min_exam'
                  ? styles.tabTextActive
                  : styles.tabText
              }
              variant="caption"
            >
              3. ⏱️ 10m Map Exam
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ================================================================= */}
        {/* TAB 1: EAGLE-EYE CROSS-CHAPTER ANALOGY SLIDES                     */}
        {/* ================================================================= */}
        {activeTab === 'eagle_analogies' ? (
          <>
            <Card style={styles.whyBanner}>
              <View style={styles.rowStart}>
                <Ionicons color={Colors.light.secondary} name="git-compare-outline" size={24} />
                <View style={styles.flexOne}>
                  <ThemedText style={styles.secondaryAccent} variant="caption">
                    STAGE 4 • CONVERTING 2D TEXTBOOKS INTO A 3D BRAIN NETWORK
                  </ThemedText>
                  <ThemedText style={styles.secondaryText} variant="body">
                    A textbook flattens the author’s 3D network of ideas into 2D
                    pages. First explore these Eagle-Eye Analogies, then open
                    Tab 2 to build your own 3D Mind Map!
                  </ThemedText>
                </View>
              </View>
            </Card>

            {/* Slide Selector Pills */}
            <View style={styles.slideDotsRow}>
              {ANALOGY_BRIDGE_SLIDES.map((s, idx) => (
                <Pressable
                  key={s.id}
                  onPress={() => setSlideIdx(idx)}
                  style={[
                    styles.slideDotBtn,
                    idx === slideIdx && styles.slideDotBtnActive,
                  ]}
                >
                  <ThemedText
                    style={
                      idx === slideIdx
                        ? styles.slideDotTextActive
                        : styles.secondaryText
                    }
                    variant="caption"
                  >
                    Bridge #{idx + 1}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            {/* Visual Side-by-Side Comparison Card */}
            <Card style={styles.mainCard}>
              <View style={styles.badgePill}>
                <ThemedText style={styles.badgePillText} variant="caption">
                  {currentSlide.tag}
                </ThemedText>
              </View>

              <ThemedText variant="screenTitle">
                {currentSlide.title}
              </ThemedText>

              <View style={styles.comparisonGrid}>
                {/* Left Column: Today's New Concept */}
                <View style={styles.compareColumnPrimary}>
                  <ThemedText style={styles.primaryText} variant="caption">
                    NEW CONCEPT LEARNED TODAY
                  </ThemedText>
                  <ThemedText variant="sectionHeader">
                    {currentSlide.newConceptSide.domain}
                  </ThemedText>

                  <View style={styles.compareItem}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Driving Cause:
                    </ThemedText>
                    <ThemedText variant="bodySemiBold">
                      {currentSlide.newConceptSide.drivingCause}
                    </ThemedText>
                  </View>

                  <View style={styles.compareItem}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Opposition:
                    </ThemedText>
                    <ThemedText variant="bodySemiBold">
                      {currentSlide.newConceptSide.opposition}
                    </ThemedText>
                  </View>

                  <View style={styles.compareItem}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Resulting Effect:
                    </ThemedText>
                    <ThemedText style={styles.primaryText} variant="bodySemiBold">
                      {currentSlide.newConceptSide.resultingFlow}
                    </ThemedText>
                  </View>
                </View>

                {/* Right Column: Connected Pathway Analogy */}
                <View style={styles.compareColumnSecondary}>
                  <ThemedText style={styles.secondaryAccent} variant="caption">
                    CONNECTED ANALOGY PATHWAY
                  </ThemedText>
                  <ThemedText variant="sectionHeader">
                    {currentSlide.familiarAnalogySide.domain}
                  </ThemedText>

                  <View style={styles.compareItem}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Driving Cause:
                    </ThemedText>
                    <ThemedText variant="bodySemiBold">
                      {currentSlide.familiarAnalogySide.drivingCause}
                    </ThemedText>
                  </View>

                  <View style={styles.compareItem}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Opposition:
                    </ThemedText>
                    <ThemedText variant="bodySemiBold">
                      {currentSlide.familiarAnalogySide.opposition}
                    </ThemedText>
                  </View>

                  <View style={styles.compareItem}>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Resulting Effect:
                    </ThemedText>
                    <ThemedText style={styles.secondaryAccent} variant="bodySemiBold">
                      {currentSlide.familiarAnalogySide.resultingFlow}
                    </ThemedText>
                  </View>
                </View>
              </View>

              <View style={styles.insightBox}>
                <ThemedText style={styles.primaryText} variant="caption">
                  🧠 3D SECOND-BRAIN INSIGHT
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  {currentSlide.coreThreeDInsight}
                </ThemedText>
              </View>

              <View style={styles.rowBetween}>
                <Button
                  disabled={slideIdx === 0}
                  onPress={() => setSlideIdx((p) => Math.max(0, p - 1))}
                  title="← Prev Bridge"
                  variant="outline"
                />
                {slideIdx < ANALOGY_BRIDGE_SLIDES.length - 1 ? (
                  <Button
                    onPress={() => setSlideIdx((p) => p + 1)}
                    title="Next Analogy Bridge →"
                    variant="primary"
                  />
                ) : (
                  <Button
                    onPress={() => setActiveTab('student_3d_canvas')}
                    title="🎨 Open My 3D Mind-Map Canvas →"
                    variant="secondary"
                  />
                )}
              </View>
            </Card>
          </>
        ) : null}

        {/* ================================================================= */}
        {/* TAB 2 & TAB 3: STUDENT 2D-TO-3D MIND-MAP CANVAS & 10-MIN EXAM     */}
        {/* ================================================================= */}
        {activeTab === 'student_3d_canvas' || activeTab === 'ten_min_exam' ? (
          <>
            <Card style={styles.mainCard}>
              <View style={styles.rowBetween}>
                <View style={styles.badgePill}>
                  <ThemedText style={styles.badgePillText} variant="caption">
                    {activeTab === 'ten_min_exam'
                      ? '⏱️ 10-MINUTE TIMED MIND-MAP EXAM • BUILD FROM MEMORY'
                      : '🎨 STUDENT 2D-TO-3D MIND-MAP ARCHITECT CANVAS'}
                  </ThemedText>
                </View>

                {activeTab === 'ten_min_exam' ? (
                  <View style={styles.examTimerBadge}>
                    <Ionicons color={Colors.light.error} name="timer-outline" size={16} />
                    <ThemedText style={styles.errorText} variant="bodySemiBold">
                      {formatTimer(examSecondsLeft)} left
                    </ThemedText>
                  </View>
                ) : null}
              </View>

              <ThemedText variant="screenTitle">
                {activeTab === 'ten_min_exam'
                  ? '10-Minute Challenge: Wire the Force & Analogy Network'
                  : 'Build Your Own 3D Concept Network'}
              </ThemedText>
              <ThemedText style={styles.secondaryText} variant="body">
                Step 1: Pick an arrow relation below. Step 2: Tap a Source Node,
                then tap a Target Node to wire them into your 3D network!
              </ThemedText>

              {/* Arrow Relation Selector */}
              <View style={styles.relationsRow}>
                {RELATION_TYPES.map((rel) => {
                  const active = rel === selectedRelation;
                  return (
                    <Pressable
                      key={rel}
                      onPress={() => setSelectedRelation(rel)}
                      style={[
                        styles.relationChip,
                        active && styles.relationChipActive,
                      ]}
                    >
                      <ThemedText
                        style={
                          active
                            ? styles.slideDotTextActive
                            : styles.secondaryText
                        }
                        variant="caption"
                      >
                        {rel}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>

              {/* Interactive 3-Layer Node Canvas */}
              <View style={styles.canvasBoard}>
                <ThemedText style={styles.secondaryText} variant="caption">
                  {selectedSourceNodeId
                    ? `🔗 Wiring from "${getNodeLabel(
                        selectedSourceNodeId
                      )}" (${selectedRelation}) — Now tap any target node below:`
                    : '👆 Tap any node below to start a connection arrow:'}
                </ThemedText>

                <View style={styles.nodesGrid}>
                  {nodes.map((node) => {
                    const isSelectedSource = selectedSourceNodeId === node.id;
                    const connectedCount = edges.filter(
                      (e) => e.fromNodeId === node.id || e.toNodeId === node.id
                    ).length;

                    return (
                      <Pressable
                        key={node.id}
                        onPress={() => handleNodeTapOnCanvas(node.id)}
                        style={[
                          styles.canvasNodeCard,
                          isSelectedSource && styles.canvasNodeSelected,
                          connectedCount > 0 &&
                            !isSelectedSource &&
                            styles.canvasNodeWired,
                        ]}
                      >
                        <View style={styles.rowBetween}>
                          <ThemedText style={styles.secondaryAccent} variant="caption">
                            {node.layer === 'core_cause'
                              ? 'LAYER 1: CAUSE'
                              : node.layer === 'mechanism'
                              ? 'LAYER 2: MECHANISM'
                              : 'LAYER 3: EFFECT / ANALOGY'}
                          </ThemedText>
                          <ThemedText style={styles.primaryText} variant="caption">
                            {connectedCount} link(s)
                          </ThemedText>
                        </View>
                        <ThemedText variant="bodySemiBold">
                          {node.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Add Custom Student Idea Node */}
              <View style={styles.addCustomRow}>
                <TextInput
                  onChangeText={setCustomNodeTitle}
                  placeholder="Add your own connected idea node (e.g., Rocket Thrust)..."
                  placeholderTextColor={Colors.light.textSubdued}
                  style={styles.customInput}
                  value={customNodeTitle}
                />
                <Button
                  onPress={handleAddCustomNode}
                  title="+ Add Node"
                  variant="outline"
                />
              </View>

              {/* Active Wired Connections List */}
              <View style={styles.edgesSection}>
                <ThemedText variant="sectionHeader">
                  🔗 Your Wired 3D Connections ({edges.length})
                </ThemedText>
                {edges.length === 0 ? (
                  <ThemedText style={styles.secondaryText} variant="caption">
                    No connections wired yet. Tap two nodes above to connect
                    them!
                  </ThemedText>
                ) : (
                  edges.map((edge) => (
                    <View key={edge.id} style={styles.edgeItemRow}>
                      <View style={styles.flexOne}>
                        <ThemedText variant="bodySemiBold">
                          {getNodeLabel(edge.fromNodeId)}{' '}
                          <ThemedText style={styles.secondaryAccent} variant="bodySemiBold">
                            [{edge.relationLabel}]
                          </ThemedText>{' '}
                          {getNodeLabel(edge.toNodeId)}
                        </ThemedText>
                      </View>
                      <Pressable onPress={() => handleRemoveEdge(edge.id)}>
                        <Ionicons
                          color={Colors.light.error}
                          name="trash-outline"
                          size={18}
                        />
                      </Pressable>
                    </View>
                  ))
                )}
              </View>

              <Button
                onPress={handleEvaluate3DMindMap}
                title="🧠 Evaluate My 3D Mind Map & Check for Loopholes"
                variant="primary"
              />
            </Card>

            {/* AI / Teacher Evaluation & Loophole Pointers Card */}
            {evaluationReport ? (
              <Card
                style={[
                  styles.mainCard,
                  evaluationReport.scorePct >= 80
                    ? styles.evalPassCard
                    : styles.evalWarnCard,
                ]}
              >
                <View style={styles.rowBetween}>
                  <ThemedText variant="screenTitle">
                    3D Mind-Map Score: {evaluationReport.scorePct}%
                  </ThemedText>
                  <ThemedText style={styles.primaryText} variant="bodySemiBold">
                    {evaluationReport.matchedCount}/
                    {evaluationReport.totalRequired} Core Links
                  </ThemedText>
                </View>

                <ThemedText variant="body">
                  {evaluationReport.teacherAiPointer}
                </ThemedText>

                {evaluationReport.missingHints.length > 0 ? (
                  <View style={styles.missingHintsList}>
                    <ThemedText style={styles.errorText} variant="bodySemiBold">
                      Pointers to Make Your Mind Map 100% Complete:
                    </ThemedText>
                    {evaluationReport.missingHints.map((hint, idx) => (
                      <ThemedText key={idx} variant="caption">
                        • {hint}
                      </ThemedText>
                    ))}
                  </View>
                ) : null}

                <View style={styles.rowBetween}>
                  <Button
                    onPress={() =>
                      router.push('/(student)/curriculum/evidence-drill')
                    }
                    title="Next: Stage 5 (60s Evidence Vault) →"
                    variant="primary"
                  />
                  <Button
                    onPress={() => router.push('/(student)/topics')}
                    title="View in Obsidian Second Brain →"
                    variant="secondary"
                  />
                </View>
              </Card>
            ) : null}
          </>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.xs,
  },
  backBtn: {
    padding: Spacing.xs,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  tabPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
  },
  tabPillActive: {
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  tabText: {
    color: Colors.light.textSubdued,
    fontSize: 11,
  },
  tabTextActive: {
    color: Colors.light.primary,
    fontWeight: '700',
    fontSize: 11,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 740,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  whyBanner: {
    padding: Spacing.md,
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.secondary,
  },
  rowStart: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  slideDotsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  slideDotBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  slideDotBtnActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  slideDotTextActive: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  mainCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  badgePill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  badgePillText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  comparisonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  compareColumnPrimary: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    gap: Spacing.sm,
  },
  compareColumnSecondary: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.secondaryLight,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
    gap: Spacing.sm,
  },
  compareItem: {
    gap: 2,
  },
  insightBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
    gap: 4,
  },
  examTimerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.errorBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  relationsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  relationChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  relationChipActive: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondary,
  },
  canvasBoard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.sm,
  },
  nodesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  canvasNodeCard: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: 4,
    ...Shadows.sm,
  },
  canvasNodeSelected: {
    borderColor: Colors.light.primary,
    borderWidth: 2,
    backgroundColor: Colors.light.primaryLight,
  },
  canvasNodeWired: {
    borderColor: Colors.light.secondary,
    backgroundColor: Colors.light.secondaryLight,
  },
  addCustomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  customInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    ...Typography.body,
  },
  edgesSection: {
    gap: Spacing.xs,
  },
  edgeItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  evalPassCard: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  evalWarnCard: {
    backgroundColor: Colors.light.warningBg,
    borderColor: Colors.light.warning,
  },
  missingHintsList: {
    backgroundColor: Colors.light.card,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    gap: 4,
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
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
