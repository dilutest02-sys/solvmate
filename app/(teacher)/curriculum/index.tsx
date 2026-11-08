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
import { soundEngine } from '@/lib/audio/sound-engine';
import {
  autoConfigureNodePackageFromHtml,
  compilePreBuiltStandardizedNodeHtml,
  DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
  DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
  DEFAULT_SMART_BULK_QUESTIONS_TEXT,
  HTML_PRESET_PROCEDURE_CLOZE_OCCLUSION,
  HTML_PRESET_STUDENT_MINDMAP_BUILDER,
  HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
  parseSingleNodeMarkdownIntoLegoBlocks,
  SolvmateCourseDomainId,
  SteppingStoneNodePackage,
} from '@/lib/parsers/obsidian-markdown-compiler';
import { buildDailyOpeningVivaQueue } from '@/lib/viva/curious-guy-viva-queue-engine';
import {
  SOLVMATE_COURSE_DOMAINS,
  useSolvmateLiveStore,
} from '@/lib/store/solvmate-live-store';
import { SteppingStonePath } from '@/components/curriculum/SteppingStonePath';
import { SandboxedNodeHtmlViewer } from '@/components/media/SandboxedNodeHtmlViewer';
import { CuriousGuyVivaModal } from '@/components/viva/CuriousGuyVivaModal';

type InspectorTabMode =
  | 'paste_html'
  | 'prebuilt_video_mcq'
  | 'prebuilt_mcq_arena'
  | 'concept_viva';

export default function SuperAdminHubAndThreeColumnTeacherStudioScreen() {
  const { enableDemoRole } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const personaRole = liveStore.activePersonaRole ?? 'super_admin';
  const activeTeacher =
    liveStore.teachersById?.[liveStore.activeTeacherId ?? 'teacher-b-plusone'];

  // All 5 foundational tracks + any custom tracks created by Super-Admin
  const allTracks = useMemo(
    () => [...SOLVMATE_COURSE_DOMAINS, ...(liveStore.customDomains ?? [])],
    [liveStore.customDomains]
  );

  // Scoped Track ID: For Assigned Teacher, strictly locked to their assignedDomainId!
  const scopedTrackId: SolvmateCourseDomainId | null =
    personaRole === 'course_teacher'
      ? activeTeacher?.assignedDomainId ?? 'syllabus_plus_one'
      : liveStore.adminSelectedDomainId ?? null;

  const scopedTrackMeta = useMemo(
    () => allTracks.find((t) => t.domainId === scopedTrackId) ?? null,
    [allTracks, scopedTrackId]
  );

  // Super-Admin Level 2 Sub-Tab ('teachers' | 'students' | 'curriculum')
  const [adminTrackSubTab, setAdminTrackSubTab] = useState<
    'teachers' | 'students' | 'curriculum'
  >('teachers');

  // New Track Creator Form State (Super-Admin Level 1)
  const [newTrackTitle, setNewTrackTitle] = useState<string>('');
  const [newTrackBadge, setNewTrackBadge] = useState<string>('');
  const [newTrackDesc, setNewTrackDesc] = useState<string>('');

  // New Teacher & Student Quick Forms (Super-Admin Level 2)
  const [newTeacherName, setNewTeacherName] = useState<string>('');
  const [newTeacherEmail, setNewTeacherEmail] = useState<string>('');
  const [newStudentName, setNewStudentName] = useState<string>('');
  const [newStudentTier, setNewStudentTier] = useState<
    'vip_voice' | 'regular_mcq'
  >('vip_voice');

  // 3-Column Studio State
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] =
    useState<InspectorTabMode>('paste_html');
  const [htmlPasteInput, setHtmlPasteInput] = useState<string>('');
  const [prebuiltTitle, setPrebuiltTitle] = useState<string>(
    'New Standardized Lesson'
  );
  const [prebuiltYoutubeUrl, setPrebuiltYoutubeUrl] = useState<string>(
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  );
  const [prebuiltCoachTip, setPrebuiltCoachTip] = useState<string>(
    'Check limiting boundary cases first before calculating.'
  );
  const [prebuiltQuestionsText, setPrebuiltQuestionsText] = useState<string>(
    DEFAULT_SMART_BULK_QUESTIONS_TEXT
  );

  // Right-Column Phone Simulator State ('path' vs 'lesson')
  const [phoneScreen, setPhoneScreen] = useState<'path' | 'lesson'>('path');
  const [phoneBlockIdx, setPhoneBlockIdx] = useState<number>(0);
  const [phoneTotalBlocks, setPhoneTotalBlocks] = useState<number>(4);
  const [studioVivaOpen, setStudioVivaOpen] = useState<boolean>(false);
  const [studioStatusMsg, setStudioStatusMsg] = useState<string>(
    'Fresh Start Ready: Select or add a step in Column 1, configure in Column 2, and test live in Column 3.'
  );

  const activeStudent =
    liveStore.studentsById['demo-student-aarav'] ??
    Object.values(liveStore.studentsById)[0];
  const activeCaseFile =
    liveStore.deepTutorCaseFilesById['demo-student-aarav'];

  const currentTrackNodes = useMemo(() => {
    if (!scopedTrackId) return [];
    return (
      liveStore.domainPathNodesById?.[scopedTrackId] ??
      liveStore.masterPathNodes
    );
  }, [liveStore.domainPathNodesById, liveStore.masterPathNodes, scopedTrackId]);

  const activeSelectedNodePkg = useMemo<SteppingStoneNodePackage | null>(() => {
    const targetId = selectedNodeId ?? currentTrackNodes[0]?.id;
    if (!targetId) return null;
    const stored = liveStore.nodePackagesById?.[targetId];
    if (stored) return stored;
    const matched = currentTrackNodes.find((n) => n.id === targetId);
    if (!matched) return null;
    return parseSingleNodeMarkdownIntoLegoBlocks(
      DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
      matched.id,
      matched.title
    );
  }, [currentTrackNodes, liveStore.nodePackagesById, selectedNodeId]);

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

  // Add or Auto-Configure a Node in the Currently Scoped Track
  const handleAutoSaveHtmlToStep = (
    rawHtml: string,
    targetNodeId?: string,
    insertAtIdx?: number
  ) => {
    if (!scopedTrackId) return;
    liveStore.actions.setStudioActiveDomain(scopedTrackId);
    const idToUse = targetNodeId ?? `node-${Date.now()}`;
    const pkg = autoConfigureNodePackageFromHtml(
      rawHtml,
      idToUse,
      `Step ${currentTrackNodes.length + 1}`
    );
    liveStore.actions.saveSteppingStoneNodePackageAtIndex(pkg, insertAtIdx);
    setSelectedNodeId(idToUse);
    setPhoneScreen('lesson');
    setStudioStatusMsg(
      `Auto-Configured "${pkg.title}" (${pkg.modularNodeType} • +${pkg.xpReward} XP • Chest: ${pkg.rewardChestAfterNode})!`
    );
  };

  // Single or Multi-File `.html` Upload in Column 2
  const handleFileUploadInStudio = (event: {
    target?: { files?: FileList | null };
  }) => {
    const files = event.target?.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        const content = typeof reader.result === 'string' ? reader.result : '';
        if (content) {
          const targetId =
            files.length === 1 && selectedNodeId
              ? selectedNodeId
              : `node-file-${Date.now()}-${idx}`;
          handleAutoSaveHtmlToStep(content, targetId);
        }
      };
      reader.readAsText(file);
    });
  };

  // Whether the user is currently inside the 3-Column Designer Studio
  const isInsideThreeColumnDesigner =
    personaRole === 'course_teacher' ||
    (personaRole === 'super_admin' &&
      Boolean(scopedTrackId) &&
      Boolean(liveStore.adminDesignerOverrideEnabled));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* ================================================================= */}
      {/* 1. UNIFIED 56PX TOP MULTI-TENANT WORKSPACE HEADER                 */}
      {/* ================================================================= */}
      <View style={styles.topBar56}>
        <View style={styles.rowCenter}>
          {personaRole === 'super_admin' && scopedTrackId ? (
            <Pressable
              onPress={() => {
                soundEngine.playClick();
                liveStore.actions.setAdminSelectedDomain(null, false);
              }}
              style={styles.backAllTracksBtn}
            >
              <Ionicons
                name="arrow-back"
                size={15}
                color={Colors.light.primary}
              />
              <ThemedText variant="caption" style={styles.primaryBold}>
                All Educational Tracks
              </ThemedText>
            </Pressable>
          ) : null}

          <View style={styles.roleBadgePill}>
            <Ionicons
              name={
                personaRole === 'super_admin'
                  ? 'shield-checkmark'
                  : 'school-outline'
              }
              size={14}
              color={Colors.light.card}
            />
            <ThemedText variant="caption" style={styles.cardBold}>
              {personaRole === 'super_admin'
                ? 'SUPER-ADMIN COMMAND'
                : `LOCKED TRACK TEACHER: ${scopedTrackMeta?.shortBadge ?? ''}`}
            </ThemedText>
          </View>

          {scopedTrackMeta ? (
            <ThemedText variant="bodySemiBold">
              {scopedTrackMeta.title}
            </ThemedText>
          ) : (
            <ThemedText variant="bodySemiBold">
              Select an Educational Track to Manage Teachers, Students &
              Curriculum
            </ThemedText>
          )}
        </View>

        {/* Right Utility Group: Admin Designer Override + Demo Persona Switcher + Reset */}
        <View style={styles.rowCenter}>
          {personaRole === 'super_admin' && scopedTrackId ? (
            <Pressable
              onPress={() => {
                soundEngine.playSwitch();
                liveStore.actions.setAdminSelectedDomain(
                  scopedTrackId,
                  !liveStore.adminDesignerOverrideEnabled
                );
              }}
              style={[
                styles.designerToggleBtn,
                liveStore.adminDesignerOverrideEnabled &&
                  styles.designerToggleBtnActive,
              ]}
            >
              <Ionicons
                name="construct-outline"
                size={14}
                color={
                  liveStore.adminDesignerOverrideEnabled
                    ? Colors.light.card
                    : Colors.light.primary
                }
              />
              <ThemedText
                variant="caption"
                style={
                  liveStore.adminDesignerOverrideEnabled
                    ? styles.cardBold
                    : styles.primaryBold
                }
              >
                {liveStore.adminDesignerOverrideEnabled
                  ? 'Exit Designer Mode (Back to Admin)'
                  : 'Switch to Course Designer Mode'}
              </ThemedText>
            </Pressable>
          ) : null}

          {/* Instant Persona Switcher Pills (Zero Login Required) */}
          <Pressable
            onPress={() => {
              soundEngine.playClick();
              liveStore.actions.setWorkspacePersona('super_admin');
            }}
            style={[
              styles.personaSwitchPill,
              personaRole === 'super_admin' && styles.personaSwitchPillActive,
            ]}
          >
            <ThemedText
              variant="caption"
              style={
                personaRole === 'super_admin'
                  ? styles.cardBold
                  : styles.primaryBold
              }
            >
              Super-Admin
            </ThemedText>
          </Pressable>

          {Object.values(liveStore.teachersById ?? {}).map((t) => {
            const isThisTeacher =
              personaRole === 'course_teacher' &&
              liveStore.activeTeacherId === t.teacherId;
            return (
              <Pressable
                key={t.teacherId}
                onPress={() => {
                  soundEngine.playClick();
                  liveStore.actions.setWorkspacePersona(
                    'course_teacher',
                    t.teacherId
                  );
                }}
                style={[
                  styles.personaSwitchPill,
                  isThisTeacher && styles.personaSwitchPillActive,
                ]}
              >
                <ThemedText
                  variant="caption"
                  style={isThisTeacher ? styles.cardBold : styles.primaryBold}
                >
                  {t.fullName.split('(')[0]?.trim()}
                </ThemedText>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => enableDemoRole('student')}
            style={styles.personaSwitchPill}
          >
            <Ionicons
              name="phone-portrait-outline"
              size={13}
              color={Colors.light.secondary}
            />
            <ThemedText variant="caption" style={styles.secondaryBold}>
              Student App
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => {
              soundEngine.playClick();
              liveStore.actions.resetToFreshCleanSlate();
              setSelectedNodeId(null);
            }}
            style={styles.resetCleanSlateBtn}
          >
            <Ionicons
              name="refresh-outline"
              size={14}
              color={Colors.light.error}
            />
            <ThemedText variant="caption" style={styles.errorBold}>
              Fresh Reset
            </ThemedText>
          </Pressable>
        </View>
      </View>

      {/* ================================================================= */}
      {/* 2A. SUPER-ADMIN LEVEL 1: GLOBAL EDUCATIONAL TRACKS GRID           */}
      {/* ================================================================= */}
      {personaRole === 'super_admin' && !scopedTrackId ? (
        <ScrollView contentContainerStyle={styles.adminGridScroll}>
          <View style={styles.tracksGrid}>
            {allTracks.map((trk) => {
              const trkNodes =
                liveStore.domainPathNodesById?.[trk.domainId] ?? [];
              const trkTeachers = Object.values(
                liveStore.teachersById ?? {}
              ).filter((t) => t.assignedDomainId === trk.domainId);
              const trkStudents = Object.values(liveStore.studentsById).filter(
                (s) => s.authorizedDomainId === trk.domainId
              );

              return (
                <Pressable
                  key={trk.domainId}
                  onPress={() => {
                    soundEngine.playClick();
                    liveStore.actions.setAdminSelectedDomain(
                      trk.domainId,
                      false
                    );
                  }}
                  style={styles.trackCommandCard}
                >
                  <View style={styles.rowBetween}>
                    <View style={styles.trackBadgePill}>
                      <ThemedText variant="caption" style={styles.primaryBold}>
                        {trk.shortBadge}
                      </ThemedText>
                    </View>
                    <Ionicons
                      name="arrow-forward-circle"
                      size={22}
                      color={Colors.light.primary}
                    />
                  </View>

                  <ThemedText variant="sectionHeader">{trk.title}</ThemedText>
                  <ThemedText
                    variant="caption"
                    numberOfLines={2}
                    style={styles.mutedText}
                  >
                    {trk.description}
                  </ThemedText>

                  <View style={styles.trackMetricsRow}>
                    <View style={styles.metricMiniPill}>
                      <ThemedText variant="caption" style={styles.darkBold}>
                        {trkTeachers.length} Teachers
                      </ThemedText>
                    </View>
                    <View style={styles.metricMiniPill}>
                      <ThemedText variant="caption" style={styles.darkBold}>
                        {trkStudents.length} Students
                      </ThemedText>
                    </View>
                    <View style={styles.metricMiniPill}>
                      <ThemedText
                        variant="caption"
                        style={styles.secondaryBold}
                      >
                        {trkNodes.length} Nodes
                      </ThemedText>
                    </View>
                  </View>
                </Pressable>
              );
            })}

            {/* + Create New Educational Track Card */}
            <Card style={styles.createTrackCard}>
              <View style={styles.rowCenter}>
                <Ionicons
                  name="add-circle"
                  size={20}
                  color={Colors.light.primary}
                />
                <ThemedText variant="bodySemiBold">
                  + Create New Educational Track
                </ThemedText>
              </View>
              <TextInput
                style={styles.inputField}
                placeholder="Track Name (e.g., Mental Math Mastery)"
                placeholderTextColor={Colors.light.textSubdued}
                value={newTrackTitle}
                onChangeText={setNewTrackTitle}
              />
              <TextInput
                style={styles.inputField}
                placeholder="Short Badge (e.g., MENTAL MATH)"
                placeholderTextColor={Colors.light.textSubdued}
                value={newTrackBadge}
                onChangeText={setNewTrackBadge}
              />
              <TextInput
                style={styles.inputField}
                placeholder="1-sentence description..."
                placeholderTextColor={Colors.light.textSubdued}
                value={newTrackDesc}
                onChangeText={setNewTrackDesc}
              />
              <Button
                variant="primary"
                title="Create Educational Track"
                onPress={() => {
                  if (!newTrackTitle.trim()) return;
                  liveStore.actions.createEducationalTrack(
                    newTrackTitle.trim(),
                    (newTrackBadge.trim() || newTrackTitle.trim()).toUpperCase(),
                    newTrackDesc.trim() || 'Custom educational track'
                  );
                  setNewTrackTitle('');
                  setNewTrackBadge('');
                  setNewTrackDesc('');
                }}
              />
            </Card>
          </View>
        </ScrollView>
      ) : null}

      {/* ================================================================= */}
      {/* 2B. SUPER-ADMIN LEVEL 2: ISOLATED SINGLE-TRACK ADMIN WORKSPACE    */}
      {/* ================================================================= */}
      {personaRole === 'super_admin' &&
      scopedTrackId &&
      !isInsideThreeColumnDesigner ? (
        <ScrollView contentContainerStyle={styles.adminGridScroll}>
          {/* Level 2 Sub-Navigation Pills */}
          <View style={styles.rowCenter}>
            {(
              [
                {
                  id: 'teachers',
                  label: '1. Assigned Track Teachers',
                  icon: 'school-outline',
                },
                {
                  id: 'students',
                  label: '2. Enrolled Track Students',
                  icon: 'people-outline',
                },
                {
                  id: 'curriculum',
                  label: '3. Curriculum Overview (Read-Only)',
                  icon: 'list-outline',
                },
              ] as const
            ).map((tab) => (
              <Pressable
                key={tab.id}
                onPress={() => {
                  soundEngine.playSwitch();
                  setAdminTrackSubTab(tab.id);
                }}
                style={[
                  styles.subTabPill,
                  adminTrackSubTab === tab.id && styles.subTabPillActive,
                ]}
              >
                <Ionicons
                  name={tab.icon as keyof typeof Ionicons.glyphMap}
                  size={15}
                  color={
                    adminTrackSubTab === tab.id
                      ? Colors.light.card
                      : Colors.light.primary
                  }
                />
                <ThemedText
                  variant="caption"
                  style={
                    adminTrackSubTab === tab.id
                      ? styles.cardBold
                      : styles.primaryBold
                  }
                >
                  {tab.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>

          {adminTrackSubTab === 'teachers' ? (
            <Card style={styles.adminPanelCard}>
              <ThemedText variant="sectionHeader">
                Teachers Authorized for "{scopedTrackMeta?.title}"
              </ThemedText>
              <ThemedText variant="caption" style={styles.mutedText}>
                Teachers assigned here can ONLY see and design "{scopedTrackMeta?.title}"
                — all other tracks remain 100% invisible to them.
              </ThemedText>

              {Object.values(liveStore.teachersById ?? {})
                .filter((t) => t.assignedDomainId === scopedTrackId)
                .map((t) => (
                  <View key={t.teacherId} style={styles.entityRow}>
                    <View>
                      <ThemedText variant="bodySemiBold">
                        {t.fullName}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.mutedText}>
                        {t.email}
                      </ThemedText>
                    </View>
                    <View style={styles.rowCenter}>
                      <Button
                        variant="secondary"
                        title="Open Studio as This Teacher →"
                        onPress={() =>
                          liveStore.actions.setWorkspacePersona(
                            'course_teacher',
                            t.teacherId
                          )
                        }
                      />
                      <Pressable
                        onPress={() =>
                          liveStore.actions.removeCourseTeacher(t.teacherId)
                        }
                        style={styles.iconDeleteBtn}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={16}
                          color={Colors.light.error}
                        />
                      </Pressable>
                    </View>
                  </View>
                ))}

              <View style={styles.inlineAddBox}>
                <TextInput
                  style={[styles.inputField, styles.flexOne]}
                  placeholder="Teacher Full Name..."
                  placeholderTextColor={Colors.light.textSubdued}
                  value={newTeacherName}
                  onChangeText={setNewTeacherName}
                />
                <TextInput
                  style={[styles.inputField, styles.flexOne]}
                  placeholder="Teacher Email..."
                  placeholderTextColor={Colors.light.textSubdued}
                  value={newTeacherEmail}
                  onChangeText={setNewTeacherEmail}
                />
                <Button
                  variant="primary"
                  title="+ Assign Teacher to Track"
                  onPress={() => {
                    if (!newTeacherName.trim()) return;
                    liveStore.actions.assignOrCreateCourseTeacher(
                      newTeacherName.trim(),
                      newTeacherEmail.trim() || 'teacher@solvmate.app',
                      scopedTrackId
                    );
                    setNewTeacherName('');
                    setNewTeacherEmail('');
                  }}
                />
              </View>
            </Card>
          ) : adminTrackSubTab === 'students' ? (
            <Card style={styles.adminPanelCard}>
              <ThemedText variant="sectionHeader">
                Students Enrolled in "{scopedTrackMeta?.title}"
              </ThemedText>
              <ThemedText variant="caption" style={styles.mutedText}>
                Each student thinks Solvmate is exclusively built for this
                single track.
              </ThemedText>

              {Object.values(liveStore.studentsById)
                .filter((s) => s.authorizedDomainId === scopedTrackId)
                .map((s) => (
                  <View key={s.studentId} style={styles.entityRow}>
                    <View>
                      <ThemedText variant="bodySemiBold">
                        {s.fullName}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.mutedText}>
                        Daily Setting: {s.dailyTargetMinutes}m • Tier:{' '}
                        {s.membershipTier === 'vip_voice'
                          ? 'VIP Vapi Voice'
                          : 'Regular Shuffled MCQ'}
                      </ThemedText>
                    </View>
                    <View style={styles.rowCenter}>
                      <Pressable
                        onPress={() =>
                          liveStore.actions.authorizeStudentCourseAndTier(
                            s.studentId,
                            scopedTrackId,
                            s.membershipTier === 'vip_voice'
                              ? 'regular_mcq'
                              : 'vip_voice',
                            true
                          )
                        }
                        style={styles.subTabPill}
                      >
                        <ThemedText variant="caption" style={styles.primaryBold}>
                          Switch Tier ({s.membershipTier})
                        </ThemedText>
                      </Pressable>
                    </View>
                  </View>
                ))}

              <View style={styles.inlineAddBox}>
                <TextInput
                  style={[styles.inputField, styles.flexOne]}
                  placeholder="New Student Full Name..."
                  placeholderTextColor={Colors.light.textSubdued}
                  value={newStudentName}
                  onChangeText={setNewStudentName}
                />
                <Pressable
                  onPress={() =>
                    setNewStudentTier((prev) =>
                      prev === 'vip_voice' ? 'regular_mcq' : 'vip_voice'
                    )
                  }
                  style={styles.subTabPill}
                >
                  <ThemedText variant="caption" style={styles.primaryBold}>
                    Tier: {newStudentTier}
                  </ThemedText>
                </Pressable>
                <Button
                  variant="primary"
                  title="+ Enroll Student"
                  onPress={() => {
                    if (!newStudentName.trim()) return;
                    liveStore.actions.enrollNewStudentInTrack(
                      newStudentName.trim(),
                      scopedTrackId,
                      newStudentTier
                    );
                    setNewStudentName('');
                  }}
                />
              </View>
            </Card>
          ) : (
            <Card style={styles.adminPanelCard}>
              <View style={styles.rowBetween}>
                <View>
                  <ThemedText variant="sectionHeader">
                    Read-Only Curriculum Overview ({currentTrackNodes.length}{' '}
                    Nodes)
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.mutedText}>
                    Curriculum authoring is delegated to this track's assigned
                    teacher—or click "Switch to Course Designer Mode" to edit
                    directly.
                  </ThemedText>
                </View>
                <Button
                  variant="primary"
                  title="Switch to Course Designer Mode →"
                  onPress={() =>
                    liveStore.actions.setAdminSelectedDomain(
                      scopedTrackId,
                      true
                    )
                  }
                />
              </View>

              {currentTrackNodes.map((n, idx) => (
                <View key={n.id} style={styles.entityRow}>
                  <ThemedText variant="bodySemiBold">
                    Step {idx + 1}: {n.title}
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.secondaryBold}>
                    {n.entranceHighYieldTag}
                  </ThemedText>
                </View>
              ))}
            </Card>
          )}
        </ScrollView>
      ) : null}

      {/* ================================================================= */}
      {/* 2C. BRILLIANT 3-COLUMN ZERO-MODAL COURSE AUTHORING STUDIO         */}
      {/* ================================================================= */}
      {isInsideThreeColumnDesigner && scopedTrackId ? (
        <View style={styles.threeColumnStudioWrap}>
          {/* ------------------------------------------------------------- */}
          {/* COLUMN 1: COMPACT STORYBOARD RAIL (260PX)                     */}
          {/* ------------------------------------------------------------- */}
          <View style={styles.col1StoryboardRail}>
            <View style={styles.railHeader}>
              <ThemedText variant="caption" style={styles.primaryBold}>
                1. STORYBOARD ({currentTrackNodes.length} STEPS)
              </ThemedText>
              <Pressable
                onPress={() => {
                  handleAutoSaveHtmlToStep(
                    DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE
                  );
                }}
                style={styles.railAddBtn}
              >
                <Ionicons name="add" size={14} color={Colors.light.card} />
                <ThemedText variant="caption" style={styles.cardBold}>
                  New Step
                </ThemedText>
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.railListScroll}>
              {currentTrackNodes.length === 0 ? (
                <View style={styles.railEmptyBox}>
                  <ThemedText variant="caption" style={styles.mutedText}>
                    0 Steps in "{scopedTrackMeta?.shortBadge}". Click "+ New
                    Step" or paste HTML in Column 2!
                  </ThemedText>
                </View>
              ) : (
                currentTrackNodes.map((node, idx) => {
                  const isSel =
                    (selectedNodeId ?? currentTrackNodes[0]?.id) === node.id;
                  const pkg = liveStore.nodePackagesById?.[node.id];
                  return (
                    <Pressable
                      key={node.id}
                      onPress={() => {
                        soundEngine.playClick();
                        setSelectedNodeId(node.id);
                        setPhoneScreen('lesson');
                      }}
                      style={[
                        styles.railStepItem,
                        isSel && styles.railStepItemActive,
                      ]}
                    >
                      <View style={styles.rowBetween}>
                        <ThemedText
                          variant="caption"
                          style={isSel ? styles.primaryBold : styles.darkBold}
                        >
                          [{idx + 1}] {pkg?.modularNodeType ?? 'step'}
                        </ThemedText>
                        <View style={styles.rowCenter}>
                          <Pressable
                            onPress={() =>
                              liveStore.actions.moveMasterPathNode(
                                node.id,
                                'up'
                              )
                            }
                          >
                            <Ionicons
                              name="chevron-up"
                              size={14}
                              color={Colors.light.textSecondary}
                            />
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              liveStore.actions.moveMasterPathNode(
                                node.id,
                                'down'
                              )
                            }
                          >
                            <Ionicons
                              name="chevron-down"
                              size={14}
                              color={Colors.light.textSecondary}
                            />
                          </Pressable>
                          <Pressable
                            onPress={() => {
                              liveStore.actions.deleteMasterPathNode(node.id);
                              setSelectedNodeId(null);
                            }}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={13}
                              color={Colors.light.error}
                            />
                          </Pressable>
                        </View>
                      </View>
                      <ThemedText variant="bodySemiBold" numberOfLines={1}>
                        {node.title}
                      </ThemedText>
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
          </View>

          {/* ------------------------------------------------------------- */}
          {/* COLUMN 2: BLOCK INSPECTOR & ZERO-MODAL BUILDER (460PX)        */}
          {/* ------------------------------------------------------------- */}
          <View style={styles.col2InspectorPane}>
            <View style={styles.inspectorModeBar}>
              {(
                [
                  { id: 'paste_html', label: '1. Paste / Upload HTML' },
                  { id: 'prebuilt_video_mcq', label: '2. Pre-Built Video+MCQ' },
                  { id: 'prebuilt_mcq_arena', label: '3. Pre-Built MCQ Arena' },
                ] as const
              ).map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    soundEngine.playSwitch();
                    setInspectorTab(m.id);
                  }}
                  style={[
                    styles.inspectorTabBtn,
                    inspectorTab === m.id && styles.inspectorTabBtnActive,
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    style={
                      inspectorTab === m.id
                        ? styles.cardBold
                        : styles.primaryBold
                    }
                  >
                    {m.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            <ScrollView contentContainerStyle={styles.inspectorScroll}>
              {inspectorTab === 'paste_html' ? (
                <View style={styles.inspectorStack}>
                  <View style={styles.rowBetween}>
                    <ThemedText variant="bodySemiBold">
                      Zero-Modal Auto-Configuring HTML Dropzone
                    </ThemedText>
                    {Platform.OS === 'web' ? (
                      <View>
                        {createElement(
                          'label',
                          {
                            style: {
                              display: 'inline-flex',
                              alignItems: 'center',
                              padding: '6px 12px',
                              borderRadius: 999,
                              backgroundColor: Colors.light.secondary,
                              color: Colors.light.card,
                              fontWeight: 800,
                              fontSize: 11,
                              cursor: 'pointer',
                            },
                          },
                          'Upload .html File(s)',
                          createElement('input', {
                            type: 'file',
                            accept: '.html,.htm,.md,.txt',
                            multiple: true,
                            onChange: handleFileUploadInStudio,
                            style: { display: 'none' },
                          })
                        )}
                      </View>
                    ) : null}
                  </View>

                  <ThemedText variant="caption" style={styles.mutedText}>
                    Paste your Gemini HTML below — Title, Archetype, XP, Timer,
                    and Reward Chest configure automatically on paste!
                  </ThemedText>

                  <View style={styles.rowCenter}>
                    <Pressable
                      onPress={() =>
                        handleAutoSaveHtmlToStep(
                          HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
                          activeSelectedNodePkg?.nodeId
                        )
                      }
                      style={styles.presetMiniChip}
                    >
                      <ThemedText variant="caption" style={styles.primaryBold}>
                        Load Video 10-MCQ Preset
                      </ThemedText>
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        handleAutoSaveHtmlToStep(
                          HTML_PRESET_STUDENT_MINDMAP_BUILDER,
                          activeSelectedNodePkg?.nodeId
                        )
                      }
                      style={styles.presetMiniChip}
                    >
                      <ThemedText variant="caption" style={styles.primaryBold}>
                        Load Mind-Map Builder
                      </ThemedText>
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        handleAutoSaveHtmlToStep(
                          HTML_PRESET_PROCEDURE_CLOZE_OCCLUSION,
                          activeSelectedNodePkg?.nodeId
                        )
                      }
                      style={styles.presetMiniChip}
                    >
                      <ThemedText variant="caption" style={styles.primaryBold}>
                        Load Procedure/Occlusion
                      </ThemedText>
                    </Pressable>
                  </View>

                  <TextInput
                    multiline
                    onChangeText={(txt) => {
                      setHtmlPasteInput(txt);
                      if (
                        txt.trim().length > 40 &&
                        (txt.includes('<html') ||
                          txt.includes('<!DOCTYPE') ||
                          txt.includes('solvmate-node-manifest'))
                      ) {
                        handleAutoSaveHtmlToStep(
                          txt,
                          activeSelectedNodePkg?.nodeId
                        );
                        setHtmlPasteInput('');
                      }
                    }}
                    placeholder="Press Ctrl+V / Cmd+V here to paste HTML from Gemini (auto-saves & opens in Column 3 immediately)..."
                    placeholderTextColor={Colors.light.textSubdued}
                    style={styles.codePasteBox}
                    value={htmlPasteInput}
                  />

                  <Button
                    variant="primary"
                    title="+ Save Pasted HTML as Brand-New Step"
                    onPress={() => {
                      if (!htmlPasteInput.trim()) return;
                      handleAutoSaveHtmlToStep(
                        htmlPasteInput,
                        undefined,
                        currentTrackNodes.length
                      );
                      setHtmlPasteInput('');
                    }}
                  />
                </View>
              ) : (
                /* PRE-BUILT VIDEO + MCQ OR PRE-BUILT MCQ ARENA BUILDER */
                <View style={styles.inspectorStack}>
                  <ThemedText variant="bodySemiBold">
                    {inspectorTab === 'prebuilt_video_mcq'
                      ? 'Pre-Built Shielded Video + 10-MCQ Loop Builder'
                      : 'Pre-Built Standardized MCQ & Clone Arena Builder'}
                  </ThemedText>

                  <TextInput
                    style={styles.inputField}
                    placeholder="Lesson Title..."
                    placeholderTextColor={Colors.light.textSubdued}
                    value={prebuiltTitle}
                    onChangeText={setPrebuiltTitle}
                  />

                  {inspectorTab === 'prebuilt_video_mcq' ? (
                    <TextInput
                      style={styles.inputField}
                      placeholder="Paste YouTube Video URL..."
                      placeholderTextColor={Colors.light.textSubdued}
                      value={prebuiltYoutubeUrl}
                      onChangeText={setPrebuiltYoutubeUrl}
                    />
                  ) : null}

                  <TextInput
                    style={styles.inputField}
                    placeholder="1-Sentence Coach Tip..."
                    placeholderTextColor={Colors.light.textSubdued}
                    value={prebuiltCoachTip}
                    onChangeText={setPrebuiltCoachTip}
                  />

                  <ThemedText variant="caption" style={styles.mutedText}>
                    Smart Bulk Question Paste (Stem | Opt A | Opt B | Opt C |
                    Opt D | Correct | Concept | SpeedTag | Timestamp):
                  </ThemedText>
                  <TextInput
                    multiline
                    style={styles.codePasteBox}
                    value={prebuiltQuestionsText}
                    onChangeText={setPrebuiltQuestionsText}
                  />

                  <Button
                    variant="secondary"
                    title="Compile Pre-Built Step & Launch in Phone Preview →"
                    onPress={() => {
                      const nextIdx = currentTrackNodes.length + 1;
                      const compiledHtml = compilePreBuiltStandardizedNodeHtml({
                        templateMode:
                          inspectorTab === 'prebuilt_video_mcq'
                            ? 'prebuilt_video_mcq'
                            : 'prebuilt_mcq_arena',
                        nodeTitle: prebuiltTitle,
                        youtubeUrl: prebuiltYoutubeUrl,
                        coachTip: prebuiltCoachTip,
                        rawQuestionsText: prebuiltQuestionsText,
                        interleaveFsrsAndOcclusion: true,
                        includeCareerPulseCard: nextIdx % 3 === 0,
                      });
                      handleAutoSaveHtmlToStep(compiledHtml);
                    }}
                  />
                </View>
              )}

              {/* Auto-Extracted Manifest Inspector Summary */}
              {activeSelectedNodePkg ? (
                <Card style={styles.manifestSummaryBox}>
                  <ThemedText variant="caption" style={styles.primaryBold}>
                    ACTIVE STEP AUTO-CONFIG MANIFEST
                  </ThemedText>
                  <ThemedText variant="bodySemiBold">
                    {activeSelectedNodePkg.title}
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.mutedText}>
                    Archetype: {activeSelectedNodePkg.modularNodeType} •{' '}
                    {activeSelectedNodePkg.estimatedMinutes}m • +
                    {activeSelectedNodePkg.xpReward} XP (
                    {activeSelectedNodePkg.xpMultiplierLabel}) • Chest:{' '}
                    {activeSelectedNodePkg.rewardChestAfterNode}
                  </ThemedText>
                </Card>
              ) : null}

              <ThemedText variant="caption" style={styles.secondaryBold}>
                {studioStatusMsg}
              </ThemedText>
            </ScrollView>
          </View>

          {/* ------------------------------------------------------------- */}
          {/* COLUMN 3: LIVE STUDENT PREVIEW (FLEX-1)                       */}
          {/* ------------------------------------------------------------- */}
          <View style={styles.col3PhonePreviewPane}>
            <View style={styles.phoneDeviceShell}>
              {/* Phone Top Bar: Switch between Student S-Curve Path & Active Lesson Runner */}
              <View style={styles.phoneHeaderBar}>
                <Pressable
                  onPress={() => {
                    soundEngine.playClick();
                    setPhoneScreen('path');
                  }}
                  style={[
                    styles.phoneModeBtn,
                    phoneScreen === 'path' && styles.phoneModeBtnActive,
                  ]}
                >
                  <Ionicons
                    name="git-commit-outline"
                    size={13}
                    color={
                      phoneScreen === 'path'
                        ? Colors.light.card
                        : Colors.light.primary
                    }
                  />
                  <ThemedText
                    variant="caption"
                    style={
                      phoneScreen === 'path'
                        ? styles.cardBold
                        : styles.primaryBold
                    }
                  >
                    S-Curve Path
                  </ThemedText>
                </Pressable>

                {phoneScreen === 'lesson' ? (
                  <View style={styles.phoneMiniSegments}>
                    {Array.from(
                      { length: Math.max(1, phoneTotalBlocks) },
                      (_, i) => (
                        <View
                          key={i}
                          style={[
                            styles.phoneMiniSegPill,
                            i < phoneBlockIdx
                              ? styles.segDone
                              : i === phoneBlockIdx
                              ? styles.segCur
                              : styles.segFuture,
                          ]}
                        />
                      )
                    )}
                  </View>
                ) : (
                  <ThemedText variant="caption" style={styles.darkBold}>
                    {scopedTrackMeta?.shortBadge}
                  </ThemedText>
                )}

                <Pressable
                  onPress={() => {
                    soundEngine.playClick();
                    setPhoneScreen('lesson');
                  }}
                  style={[
                    styles.phoneModeBtn,
                    phoneScreen === 'lesson' && styles.phoneModeBtnActive,
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    style={
                      phoneScreen === 'lesson'
                        ? styles.cardBold
                        : styles.primaryBold
                    }
                  >
                    Lesson View
                  </ThemedText>
                </Pressable>
              </View>

              {phoneScreen === 'path' ? (
                <ScrollView>
                  <SteppingStonePath
                    nodes={currentTrackNodes}
                    nodePackagesById={liveStore.nodePackagesById}
                    completedNodeIds={
                      activeStudent?.completedMasterNodeIds ?? []
                    }
                    claimedChestNodeIds={
                      activeStudent?.claimedRewardChestNodeIds ?? []
                    }
                    openingVivaCompletedToday={Boolean(
                      activeStudent?.openingVivaCompletedToday
                    )}
                    membershipTier={
                      activeStudent?.membershipTier ?? 'vip_voice'
                    }
                    onStartOpeningViva={() => setStudioVivaOpen(true)}
                    onStartNode={(n) => {
                      setSelectedNodeId(n.id);
                      setPhoneScreen('lesson');
                    }}
                  />
                </ScrollView>
              ) : activeSelectedNodePkg ? (
                <View style={styles.flexOne}>
                  <SandboxedNodeHtmlViewer
                    height={610}
                    nodeTitle={activeSelectedNodePkg.title}
                    currentBlockIndex={phoneBlockIdx}
                    onBlockIndexChangedFromHtml={({
                      currentBlockIndex: cIdx,
                      totalBlocks: tot,
                    }: {
                      currentBlockIndex: number;
                      totalBlocks: number;
                    }) => {
                      setPhoneBlockIdx(cIdx);
                      setPhoneTotalBlocks(tot);
                    }}
                    onCompleteNodeFromHtml={(xp) => {
                      liveStore.actions.markSteppingStoneCompleted(
                        activeStudent?.studentId ?? 'demo-student-aarav',
                        activeSelectedNodePkg.nodeId
                      );
                      setStudioStatusMsg(
                        `Student Phone Completed "${activeSelectedNodePkg.title}" (+${xp} XP)!`
                      );
                      setPhoneScreen('path');
                    }}
                    rawHtmlOrMarkdown={
                      activeSelectedNodePkg.customHtmlDocument ??
                      DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE
                    }
                  />
                </View>
              ) : (
                <View style={styles.railEmptyBox}>
                  <ThemedText variant="caption" style={styles.mutedText}>
                    Add or select a step in Column 1 to preview it here.
                  </ThemedText>
                </View>
              )}
            </View>
          </View>
        </View>
      ) : null}

      <CuriousGuyVivaModal
        visible={studioVivaOpen}
        studentName={activeStudent?.fullName ?? 'Aarav'}
        isMandatoryDailyOpeningGate
        membershipTier={activeStudent?.membershipTier ?? 'vip_voice'}
        queue={dailyOpeningVivaQueue}
        priorFsrsMap={activeCaseFile?.fsrsMemoryMap ?? {}}
        onCompleteSession={(summary) => {
          liveStore.actions.recordOpeningVivaSessionOutcome(
            activeStudent?.studentId ?? 'demo-student-aarav',
            summary
          );
          setStudioVivaOpen(false);
        }}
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
  topBar56: {
    minHeight: 56,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  backAllTracksBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
  },
  roleBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  designerToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
  },
  designerToggleBtnActive: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondaryBevel,
  },
  personaSwitchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
  },
  personaSwitchPillActive: {
    backgroundColor: Colors.light.textPrimary,
  },
  resetCleanSlateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.errorBg,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
  },
  adminGridScroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  tracksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  trackCommandCard: {
    width: 340,
    padding: Spacing.lg,
    borderRadius: Radii.xl,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  trackBadgePill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  trackMetricsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  metricMiniPill: {
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  createTrackCard: {
    width: 340,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  subTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    gap: 5,
  },
  subTabPillActive: {
    backgroundColor: Colors.light.primary,
  },
  adminPanelCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  entityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
  },
  inlineAddBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconDeleteBtn: {
    padding: 8,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  /* BRILLIANT 3-COLUMN STUDIO LAYOUT */
  threeColumnStudioWrap: {
    flex: 1,
    flexDirection: 'row',
  },
  col1StoryboardRail: {
    width: 260,
    backgroundColor: Colors.light.card,
    borderRightWidth: 1,
    borderRightColor: Colors.light.border,
  },
  railHeader: {
    padding: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  railAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 3,
  },
  railListScroll: {
    padding: Spacing.xs,
    gap: 6,
  },
  railEmptyBox: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  railStepItem: {
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 2,
    borderColor: Colors.light.border,
    gap: 2,
  },
  railStepItemActive: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
  },
  col2InspectorPane: {
    width: 460,
    backgroundColor: Colors.light.card,
    borderRightWidth: 1,
    borderRightColor: Colors.light.border,
  },
  inspectorModeBar: {
    flexDirection: 'row',
    padding: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: 4,
  },
  inspectorTabBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    alignItems: 'center',
  },
  inspectorTabBtnActive: {
    backgroundColor: Colors.light.primary,
  },
  inspectorScroll: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  inspectorStack: {
    gap: Spacing.sm,
  },
  inputField: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontSize: 13,
  },
  presetMiniChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  codePasteBox: {
    minHeight: 155,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontFamily: 'monospace',
    fontSize: 11,
    textAlignVertical: 'top',
  },
  manifestSummaryBox: {
    padding: Spacing.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 2,
  },
  col3PhonePreviewPane: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.sm,
    backgroundColor: Colors.light.background,
  },
  phoneDeviceShell: {
    width: 448,
    maxWidth: '100%',
    height: 690,
    borderRadius: Radii.xl,
    backgroundColor: Colors.light.background,
    borderWidth: 5,
    borderColor: Colors.light.textPrimary,
    overflow: 'hidden',
    ...Shadows.md,
  },
  phoneHeaderBar: {
    height: 48,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  phoneModeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  phoneModeBtnActive: {
    backgroundColor: Colors.light.primary,
  },
  phoneMiniSegments: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  phoneMiniSegPill: {
    flex: 1,
    height: 6,
    borderRadius: Radii.pill,
  },
  segDone: {
    backgroundColor: Colors.light.secondary,
  },
  segCur: {
    backgroundColor: Colors.light.warning,
  },
  segFuture: {
    backgroundColor: Colors.light.border,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  primaryBold: {
    color: Colors.light.primary,
    fontWeight: '800',
  },
  secondaryBold: {
    color: Colors.light.secondary,
    fontWeight: '800',
  },
  errorBold: {
    color: Colors.light.error,
    fontWeight: '800',
  },
  darkBold: {
    color: Colors.light.textPrimary,
    fontWeight: '800',
  },
  cardBold: {
    color: Colors.light.card,
    fontWeight: '800',
  },
  mutedText: {
    color: Colors.light.textSecondary,
  },
});
