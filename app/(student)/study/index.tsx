// File: app/(student)/study/index.tsx
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import { soundEngine } from '@/lib/audio/sound-engine';
import { buildDailyOpeningVivaQueue } from '@/lib/viva/curious-guy-viva-queue-engine';
import {
  SOLVMATE_COURSE_DOMAINS,
  useSolvmateLiveStore,
} from '@/lib/store/solvmate-live-store';
import { SteppingStonePath } from '@/components/curriculum/SteppingStonePath';
import { CuriousGuyVivaModal } from '@/components/viva/CuriousGuyVivaModal';

export default function StudentBrilliantPathHomeScreen() {
  const router = useRouter();
  const { signInWithDemoRole: enableDemoRole } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const activeStudentId = 'demo-student-aarav';
  const studentTelemetry =
    liveStore.studentsById[activeStudentId] ??
    Object.values(liveStore.studentsById)[0];
  const studentCaseFile = liveStore.deepTutorCaseFilesById[activeStudentId];

  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.isMuted());
  const [demoMenuOpen, setDemoMenuOpen] = useState<boolean>(false);
  const [skillLabModalOpen, setSkillLabModalOpen] = useState<boolean>(false);
  const [openingVivaVisible, setOpeningVivaVisible] = useState<boolean>(false);

  const authorizedTrackId =
    studentTelemetry?.authorizedDomainId ?? 'syllabus_plus_one';
  const allDomains = useMemo(
    () => [...SOLVMATE_COURSE_DOMAINS, ...(liveStore.customDomains ?? [])],
    [liveStore.customDomains]
  );
  const authorizedTrackMeta = useMemo(
    () =>
      allDomains.find((d) => d.domainId === authorizedTrackId) ??
      SOLVMATE_COURSE_DOMAINS[2]!,
    [allDomains, authorizedTrackId]
  );

  // Scoped nodes for this student's single authorized educational track (+ any teacher-injected repair nodes)
  const trackNodes = useMemo(() => {
    const baseNodes =
      liveStore.domainPathNodesById?.[authorizedTrackId] ??
      liveStore.masterPathNodes;
    const customNodes = studentCaseFile?.customInjectedPathNodes ?? [];
    return [...customNodes, ...baseNodes];
  }, [
    authorizedTrackId,
    liveStore.domainPathNodesById,
    liveStore.masterPathNodes,
    studentCaseFile?.customInjectedPathNodes,
  ]);

  // Unlocked "How to Learn Effectively" nodes for the header "Skill Lab" drawer
  const howToLearnSkillNodes = useMemo(
    () => liveStore.domainPathNodesById?.how_to_learn ?? [],
    [liveStore.domainPathNodesById]
  );

  const dailyOpeningVivaQueue = useMemo(
    () =>
      buildDailyOpeningVivaQueue({
        yesterdayCompletedNodeTitles:
          studentTelemetry?.yesterdayCompletedNodeTitles ?? [],
        carryoverUnaskedQuestions:
          studentTelemetry?.vivaCarryoverUnaskedQueue ?? [],
        weaknessInventory: studentCaseFile?.weaknessInventory ?? {},
        fsrsMemoryMap: studentCaseFile?.fsrsMemoryMap ?? {},
      }),
    [
      studentCaseFile?.fsrsMemoryMap,
      studentCaseFile?.weaknessInventory,
      studentTelemetry?.vivaCarryoverUnaskedQueue,
      studentTelemetry?.yesterdayCompletedNodeTitles,
    ]
  );

  // =========================================================================
  // STEALTH WAITING FOR TEACHER COURSE ACTIVATION GATE
  // =========================================================================
  if (studentTelemetry && studentTelemetry.isCourseAuthorizedByTeacher === false) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.waitingCenterWrap}>
          <Card style={styles.waitingCard}>
            <Ionicons
              name="shield-checkmark-outline"
              size={40}
              color={Colors.light.primary}
            />
            <ThemedText variant="sectionHeader">
              Welcome, {studentTelemetry.fullName}!
            </ThemedText>
            <ThemedText variant="body" style={styles.mutedText}>
              Your instructor is activating your personalized learning pathway.
              As soon as your track is authorized, your stepping-stone map will
              appear here automatically.
            </ThemedText>
            <Button
              variant="primary"
              title="Demo Bypass: Activate My Assigned Track Now"
              onPress={() =>
                liveStore.actions.authorizeStudentCourseAndTier(
                  studentTelemetry.studentId,
                  authorizedTrackId,
                  studentTelemetry.membershipTier ?? 'vip_voice',
                  true
                )
              }
            />
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  const completedCount = (studentTelemetry?.completedMasterNodeIds ?? []).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* ================================================================= */}
      {/* 1. SINGLE-ROW 48PX FLOATING GLASS HUD BAR (ZERO CLUTTER)          */}
      {/* ================================================================= */}
      <View style={styles.hudTopBar}>
        {/* Pill 1: Stealth Single-Track Identity Badge */}
        <View style={styles.hudTrackPill}>
          <Ionicons name="compass" size={15} color={Colors.light.primary} />
          <ThemedText variant="caption" style={styles.primaryBold}>
            {authorizedTrackMeta.shortBadge}
          </ThemedText>
        </View>

        <View style={styles.rowCenter}>
          {/* Pill 2: Streak & Shield Pill */}
          <View style={styles.hudMetricPill}>
            <Ionicons name="flame" size={15} color={Colors.light.warning} />
            <ThemedText variant="caption" style={styles.darkBold}>
              {studentTelemetry?.streakDays ?? 1}
            </ThemedText>
            {(studentTelemetry?.streakFreezeShieldsCount ?? 0) > 0 ? (
              <Ionicons
                name="shield-checkmark"
                size={13}
                color={Colors.light.primary}
              />
            ) : null}
          </View>

          {/* Pill 3: Live XP Pill */}
          <View style={styles.hudMetricPill}>
            <Ionicons name="flash" size={15} color={Colors.light.secondary} />
            <ThemedText variant="caption" style={styles.secondaryBold}>
              {studentTelemetry?.earnedXpToday ?? 0} XP
            </ThemedText>
          </View>

          {/* Pill 4: Procedural Audio Mute + Instant Demo Role Switcher Popover */}
          <Pressable
            onPress={() => {
              const nextMuted = soundEngine.toggleMute();
              setIsMuted(nextMuted);
            }}
            style={styles.hudIconBtn}
          >
            <Ionicons
              name={isMuted ? 'volume-mute-outline' : 'volume-high-outline'}
              size={16}
              color={Colors.light.textPrimary}
            />
          </Pressable>

          <Pressable
            onPress={() => setDemoMenuOpen((prev) => !prev)}
            style={styles.hudIconBtn}
          >
            <Ionicons
              name="swap-horizontal-outline"
              size={16}
              color={Colors.light.primary}
            />
          </Pressable>
        </View>
      </View>

      {/* Instant Demo Persona Switcher Popover */}
      {demoMenuOpen ? (
        <View style={styles.demoPopoverMenu}>
          <ThemedText variant="caption" style={styles.mutedText}>
            INSTANT DEMO ROLE SWITCHER (ZERO LOGIN)
          </ThemedText>
          <Pressable
            onPress={() => {
              setDemoMenuOpen(false);
              liveStore.actions.setWorkspacePersona('super_admin');
              enableDemoRole('teacher');
            }}
            style={styles.demoMenuItem}
          >
            <Ionicons name="grid-outline" size={15} color={Colors.light.primary} />
            <ThemedText variant="caption">
              Super-Admin (All 5+ Tracks Command Center)
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => {
              setDemoMenuOpen(false);
              liveStore.actions.setWorkspacePersona(
                'course_teacher',
                'teacher-b-plusone'
              );
              enableDemoRole('teacher');
            }}
            style={styles.demoMenuItem}
          >
            <Ionicons
              name="create-outline"
              size={15}
              color={Colors.light.secondary}
            />
            <ThemedText variant="caption">
              Assigned Teacher (+1 Syllabus Studio Only)
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => {
              setDemoMenuOpen(false);
              enableDemoRole('parent');
            }}
            style={styles.demoMenuItem}
          >
            <Ionicons
              name="people-outline"
              size={15}
              color={Colors.light.warning}
            />
            <ThemedText variant="caption">Parent Mobile Portal</ThemedText>
          </Pressable>
        </View>
      ) : null}

      {/* ================================================================= */}
      {/* 2. SLIM 52PX UNIT BANNER + "SKILL LAB" QUICK PILL                 */}
      {/* ================================================================= */}
      <View style={styles.unitBannerOuter}>
        <View style={styles.unitBannerCard}>
          <View style={styles.flexOne}>
            <ThemedText variant="caption" style={styles.primaryBold}>
              {authorizedTrackMeta.title.toUpperCase()}
            </ThemedText>
            <ThemedText variant="caption" style={styles.mutedText}>
              {completedCount}/{trackNodes.length} Nodes Mastered
            </ThemedText>
          </View>

          <Pressable
            onPress={() => {
              soundEngine.playClick();
              setSkillLabModalOpen(true);
            }}
            style={styles.skillLabPill}
          >
            <Ionicons name="bulb-outline" size={14} color={Colors.light.card} />
            <ThemedText variant="caption" style={styles.cardBold}>
              Skill Lab ({howToLearnSkillNodes.length})
            </ThemedText>
          </Pressable>
        </View>
      </View>

      {/* ================================================================= */}
      {/* 3. MATHEMATICAL CUBIC BÉZIER S-CURVE WINDING PATH                 */}
      {/* ================================================================= */}
      <ScrollView contentContainerStyle={styles.pathScrollContent}>
        <SteppingStonePath
          nodes={trackNodes}
          nodePackagesById={liveStore.nodePackagesById}
          completedNodeIds={studentTelemetry?.completedMasterNodeIds ?? []}
          claimedChestNodeIds={studentTelemetry?.claimedRewardChestNodeIds ?? []}
          openingVivaCompletedToday={Boolean(
            studentTelemetry?.openingVivaCompletedToday
          )}
          membershipTier={studentTelemetry?.membershipTier ?? 'vip_voice'}
          emptyStateMessage={`No nodes published in "${authorizedTrackMeta.title}" yet. Switch to Assigned Teacher or Super-Admin via the top-right swap icon to add your first node!`}
          onStartOpeningViva={() => setOpeningVivaVisible(true)}
          onStartNode={(node) => {
            router.push({
              pathname: '/(student)/curriculum/lesson-unit',
              params: {
                unitId: node.id,
                unitTitle: node.title,
                nodeType: node.nodeType,
              },
            });
          }}
          onClaimChest={(nodeId, chestType) => {
            liveStore.actions.claimStudentRewardChest(
              activeStudentId,
              nodeId,
              chestType
            );
          }}
        />
      </ScrollView>

      {/* ================================================================= */}
      {/* 4. SKILL LAB DRAWER (HOW TO LEARN EFFECTIVELY NODES)              */}
      {/* ================================================================= */}
      <Modal visible={skillLabModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <Card style={styles.skillLabModalCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons name="bulb" size={20} color={Colors.light.primary} />
                <ThemedText variant="sectionHeader">
                  How to Learn Effectively — Skill Lab
                </ThemedText>
              </View>
              <Pressable onPress={() => setSkillLabModalOpen(false)}>
                <Ionicons
                  name="close-circle"
                  size={24}
                  color={Colors.light.textSecondary}
                />
              </Pressable>
            </View>

            {howToLearnSkillNodes.length === 0 ? (
              <ThemedText variant="body" style={styles.mutedText}>
                No Skill Lab nodes published in the "How to Learn Effectively"
                track yet.
              </ThemedText>
            ) : (
              howToLearnSkillNodes.map((sNode, idx) => (
                <Pressable
                  key={sNode.id}
                  onPress={() => {
                    setSkillLabModalOpen(false);
                    router.push({
                      pathname: '/(student)/curriculum/lesson-unit',
                      params: {
                        unitId: sNode.id,
                        unitTitle: sNode.title,
                        nodeType: sNode.nodeType,
                      },
                    });
                  }}
                  style={styles.skillLabRow}
                >
                  <ThemedText variant="bodySemiBold">
                    {idx + 1}. {sNode.title}
                  </ThemedText>
                  <Ionicons
                    name="play-circle"
                    size={20}
                    color={Colors.light.primary}
                  />
                </Pressable>
              ))
            )}
          </Card>
        </View>
      </Modal>

      {/* ================================================================= */}
      {/* 5. NODE 0: MANDATORY 10-MIN OPENING VIVA MODAL                    */}
      {/* ================================================================= */}
      <CuriousGuyVivaModal
        visible={openingVivaVisible}
        studentName={studentTelemetry?.fullName ?? 'Aarav'}
        isMandatoryDailyOpeningGate
        membershipTier={studentTelemetry?.membershipTier ?? 'vip_voice'}
        queue={dailyOpeningVivaQueue}
        priorFsrsMap={studentCaseFile?.fsrsMemoryMap ?? {}}
        onCompleteSession={(summary) => {
          liveStore.actions.recordOpeningVivaSessionOutcome(
            activeStudentId,
            summary
          );
          setOpeningVivaVisible(false);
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
  hudTopBar: {
    height: 48,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hudTrackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 5,
  },
  hudMetricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  hudIconBtn: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoPopoverMenu: {
    position: 'absolute',
    top: 52,
    right: Spacing.md,
    width: 280,
    padding: Spacing.sm,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderColor: Colors.light.border,
    zIndex: 90,
    gap: 6,
    ...Shadows.md,
  },
  demoMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 8,
  },
  unitBannerOuter: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  unitBannerCard: {
    width: '100%',
    maxWidth: 440,
    minHeight: 52,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderColor: Colors.light.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  skillLabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    borderBottomWidth: 3,
    borderBottomColor: Colors.light.primaryBevel,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 5,
  },
  pathScrollContent: {
    paddingBottom: Spacing.xl,
  },
  waitingCenterWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  waitingCard: {
    maxWidth: 440,
    width: '100%',
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    padding: Spacing.md,
  },
  skillLabModalCard: {
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  skillLabRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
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
