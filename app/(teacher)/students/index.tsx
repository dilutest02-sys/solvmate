// File: app/(teacher)/students/index.tsx
import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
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
  DeepTutorLearningModality,
  solveTarget85ZoneDifficultyB,
} from '@/lib/deeptutor/student-case-file-engine';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';

const LEARNING_MODALITIES: readonly DeepTutorLearningModality[] = [
  'VISUAL_GEOMETRIC',
  'SYMBOLIC_FORMAL',
  'ANALOGICAL_INTUITIVE',
  'SOCRATIC_STEPWISE',
];

export default function TeacherStudentsAndWeeklyDeepTutorAuditScreen() {
  const { enableDemoRole } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    'demo-student-aarav'
  );
  const [isRunningBatchAudit, setIsRunningBatchAudit] =
    useState<boolean>(false);

  const studentsList = Object.values(liveStore.studentsById);
  const activeStudent =
    liveStore.studentsById[selectedStudentId] ??
    liveStore.studentsById['demo-student-aarav'];
  const activeCaseFile =
    liveStore.deepTutorCaseFilesById[selectedStudentId] ??
    liveStore.deepTutorCaseFilesById['demo-student-aarav'];

  const studentMindMaps =
    liveStore.mindMapSubmissionsByStudentId?.[activeStudent.studentId] ?? [];
  const studentVideoDiagnostics =
    liveStore.videoDiagnosticsByStudentId?.[activeStudent.studentId] ?? [];

  const handleRunAllStudentsWeeklyAudit = async () => {
    setIsRunningBatchAudit(true);
    try {
      for (const st of studentsList) {
        await liveStore.actions.runWeeklyDeepTutorStudentAudit(st.studentId);
      }
    } finally {
      setIsRunningBatchAudit(false);
    }
  };

  const handleWhatsappParent = (phone: string, studentName: string) => {
    const msg = encodeURIComponent(
      `Namaskaram! Here is this week's Solvmate + DeepTutor 14-Hour Cognitive Audit for ${studentName}.`
    );
    Linking.openURL(`https://wa.me/${phone}?text=${msg}`).catch(() => {});
  };

  const bStar = solveTarget85ZoneDifficultyB({
    learnerTheta: activeCaseFile?.abilityTheta ?? 0.0,
    sigmaTheta: activeCaseFile?.sigmaTheta ?? 0.35,
  });

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* TOP BAR: WEEKLY DEEPTUTOR AUDIT TRIGGER & PORTAL SWITCHER */}
      <View style={styles.topHeaderBar}>
        <View>
          <View style={styles.rowCenter}>
            <Ionicons color={Colors.light.secondary} name="pulse-outline" size={15} />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              ISOLATED PER-STUDENT DEEPTUTOR CASE FILES • 14-HOUR FLIGHT RECORDER
            </ThemedText>
          </View>
          <ThemedText variant="sectionHeader">
            Student Roster & 1-Click Weekly DeepTutor Audit
          </ThemedText>
        </View>

        <View style={styles.rowCenter}>
          <Button
            onPress={handleRunAllStudentsWeeklyAudit}
            title={
              isRunningBatchAudit
                ? 'Auditing 14h Logs...'
                : 'Run Weekly 14-Hour Audit (All Students)'
            }
            variant="primary"
          />

          <Pressable
            onPress={() => enableDemoRole('student')}
            style={styles.switchPill}
          >
            <Ionicons color={Colors.light.primary} name="phone-portrait-outline" size={14} />
            <ThemedText style={styles.primaryText} variant="caption">
              Student App
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 1. STUDENT COHORT SELECTOR PILLS */}
        <View style={styles.studentTabsRow}>
          {studentsList.map((st) => {
            const isSelected = st.studentId === activeStudent.studentId;
            return (
              <Pressable
                key={st.studentId}
                onPress={() => setSelectedStudentId(st.studentId)}
                style={[
                  styles.studentSelectorCard,
                  isSelected && styles.studentSelectorCardActive,
                  st.isFrozenBySixHourDebt && styles.studentSelectorCardFrozen,
                ]}
              >
                <View style={styles.rowBetween}>
                  <ThemedText
                    style={isSelected ? styles.primaryText : styles.defaultText}
                    variant="bodySemiBold"
                  >
                    {st.fullName}
                  </ThemedText>
                  <View style={styles.gradeChip}>
                    <ThemedText style={styles.primaryText} variant="caption">
                      Grade {st.effectivenessGrade}
                    </ThemedText>
                  </View>
                </View>

                <ThemedText style={styles.secondaryText} variant="caption">
                  {st.gradeLevel.replace('_', ' ').toUpperCase()} • Debt:{' '}
                  {st.accumulatedDebtMinutes}m / 360m
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        {/* 2. 6-HOUR (360M) HARD DEBT CEILING ADMIN UNLOCK PANEL (IF FROZEN) */}
        {activeStudent.isFrozenBySixHourDebt ? (
          <Card style={styles.debtUnlockCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons color={Colors.light.error} name="lock-closed" size={22} />
                <View>
                  <ThemedText style={styles.errorText} variant="caption">
                    6-HOUR (360-MIN) DEBT CEILING REACHED • STUDENT REQUESTED
                    UNLOCK
                  </ThemedText>
                  <ThemedText variant="sectionHeader">
                    {activeStudent.fullName} is Paused (Reason:{' '}
                    {activeStudent.debtLockReason ?? 'health_medical'})
                  </ThemedText>
                </View>
              </View>
            </View>

            <View style={styles.rowBetween}>
              <Button
                onPress={() =>
                  liveStore.actions.resolveAdminSixHourDebtUnlock(
                    activeStudent.studentId,
                    'medical_exam_reset_0m'
                  )
                }
                title="1. Medical/Exam Waiver (Reset to 0m)"
                variant="primary"
              />
              <Button
                onPress={() =>
                  liveStore.actions.resolveAdminSixHourDebtUnlock(
                    activeStudent.studentId,
                    'reduced_carryover_60m'
                  )
                }
                title="2. Cut Debt to 60m (+10m/day)"
                variant="secondary"
              />
              <Button
                onPress={() =>
                  liveStore.actions.resolveAdminSixHourDebtUnlock(
                    activeStudent.studentId,
                    'two_day_prove_it_pass'
                  )
                }
                title="3. Grant 2-Day Prove-It Pass"
                variant="outline"
              />
            </View>
          </Card>
        ) : null}

        {/* 3. ISOLATED DEEPTUTOR CASE FILE METRICS & LEARNING STYLE MODALITY LOCK */}
        <Card style={styles.caseFileCard}>
          <View style={styles.rowBetween}>
            <View>
              <ThemedText style={styles.secondaryAccentText} variant="caption">
                ISOLATED DEEPTUTOR CASE FILE • {activeStudent.studentId}
              </ThemedText>
              <ThemedText variant="sectionHeader">
                {activeStudent.fullName}’s Cognitive & Psychometric State
              </ThemedText>
            </View>

            <Pressable
              onPress={() =>
                handleWhatsappParent(
                  activeStudent.parentPhoneWhatsapp,
                  activeStudent.fullName
                )
              }
              style={styles.whatsappBtn}
            >
              <Ionicons color={Colors.light.card} name="logo-whatsapp" size={16} />
              <ThemedText style={styles.cardText} variant="caption">
                WhatsApp Parent ({activeStudent.parentName})
              </ThemedText>
            </Pressable>
          </View>

          {/* 4 Bento Metric Tiles */}
          <View style={styles.metricsGrid}>
            <View style={styles.metricTile}>
              <ThemedText style={styles.secondaryText} variant="caption">
                2PL IRT Ability (θ_u)
              </ThemedText>
              <ThemedText style={styles.primaryText} variant="sectionHeader">
                {activeCaseFile?.abilityTheta ?? 0} (±
                {activeCaseFile?.sigmaTheta ?? 0.3})
              </ThemedText>
            </View>

            <View style={styles.metricTile}>
              <ThemedText style={styles.secondaryText} variant="caption">
                85% Optimal Zone (b*)
              </ThemedText>
              <ThemedText style={styles.secondaryAccentText} variant="sectionHeader">
                b* = {bStar}
              </ThemedText>
            </View>

            <View style={styles.metricTile}>
              <ThemedText style={styles.secondaryText} variant="caption">
                Cognitive Load (CLI_t)
              </ThemedText>
              <ThemedText variant="sectionHeader">
                {activeCaseFile?.currentCognitiveLoadIndex ?? 0.35} (
                {activeCaseFile?.recommendedStepFadingMode.split('_')[0]})
              </ThemedText>
            </View>

            <View style={styles.metricTile}>
              <ThemedText style={styles.secondaryText} variant="caption">
                Anti-Cheat Tab Switches
              </ThemedText>
              <ThemedText
                style={
                  activeStudent.tabSwitchDistractionCount > 0
                    ? styles.errorText
                    : styles.successText
                }
                variant="sectionHeader"
              >
                {activeStudent.tabSwitchDistractionCount} Switches
              </ThemedText>
            </View>
          </View>

          {/* Teacher Learning-Style Modality Pinning */}
          <View style={styles.modalityBox}>
            <ThemedText variant="bodySemiBold">
              Pedagogical Self-Review Engine • Best Learning Style Modality
              (Click to Lock for Student):
            </ThemedText>
            <View style={styles.rowCenter}>
              {LEARNING_MODALITIES.map((mod) => {
                const rec = activeCaseFile?.modalityRecords[mod];
                const isPreferred = activeCaseFile?.preferredModality === mod;
                return (
                  <Pressable
                    key={mod}
                    onPress={() =>
                      liveStore.actions.lockStudentPreferredModality(
                        activeStudent.studentId,
                        mod,
                        true
                      )
                    }
                    style={[
                      styles.modalityChip,
                      isPreferred && styles.modalityChipActive,
                    ]}
                  >
                    <Ionicons
                      color={isPreferred ? Colors.light.card : Colors.light.primary}
                      name={isPreferred ? 'lock-closed' : 'sparkles-outline'}
                      size={13}
                    />
                    <ThemedText
                      style={isPreferred ? styles.cardText : styles.primaryText}
                      variant="caption"
                    >
                      {mod.replace('_', ' ')} (
                      {Math.round((rec?.bayesianSuccessRate ?? 0.5) * 100)}%)
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Card>

        {/* 4. WEEKLY 14-HOUR DEEPTUTOR AUDIT REPORT & 1-CLICK CUSTOM PATH INJECTOR */}
        <Card style={styles.caseFileCard}>
          <View style={styles.rowBetween}>
            <View>
              <ThemedText style={styles.primaryText} variant="caption">
                SUNDAY LAPTOP BATCH DIAGNOSTIC • 14 HOURS ANALYZED
              </ThemedText>
              <ThemedText variant="sectionHeader">
                Weekly DeepTutor X-Ray & Next-Week Path Prescription
              </ThemedText>
            </View>

            <Button
              onPress={() =>
                liveStore.actions.runWeeklyDeepTutorStudentAudit(
                  activeStudent.studentId
                )
              }
              title="Run Weekly Audit for This Student"
              variant="secondary"
            />
          </View>

          {activeCaseFile?.latestWeeklyAuditReport ? (
            <View style={styles.auditReportBox}>
              <ThemedText variant="bodySemiBold">
                1. Root Bug Autopsy:
              </ThemedText>
              <ThemedText variant="body">
                {activeCaseFile.latestWeeklyAuditReport.rootBugAutopsySummary}
              </ThemedText>

              <ThemedText variant="bodySemiBold">
                2. Hidden Prerequisite Blame (FIRe Engine):
              </ThemedText>
              <ThemedText style={styles.secondaryText} variant="caption">
                {
                  activeCaseFile.latestWeeklyAuditReport
                    .hiddenPrerequisiteBlameSummary
                }
              </ThemedText>

              <ThemedText variant="bodySemiBold">
                3. Cognitive Fatigue & Pacing Sweet Spot:
              </ThemedText>
              <ThemedText style={styles.secondaryText} variant="caption">
                {
                  activeCaseFile.latestWeeklyAuditReport
                    .cognitiveFatigueSweetSpotNote
                }
              </ThemedText>

              {activeCaseFile.latestWeeklyAuditReport.isAppliedToStudentPath ? (
                <View style={styles.appliedBanner}>
                  <Ionicons color={Colors.light.success} name="checkmark-circle" size={18} />
                  <ThemedText style={styles.successText} variant="bodySemiBold">
                    Custom Remediation Stepping Stones & Coach Popover Notes
                    Injected into {activeStudent.fullName}’s Duolingo Path!
                  </ThemedText>
                </View>
              ) : (
                <Button
                  onPress={() =>
                    liveStore.actions.applyWeeklyAuditPrescriptionToStudentPath(
                      activeStudent.studentId
                    )
                  }
                  title={`Approve & Inject Repair Nodes into ${activeStudent.fullName}'s Duolingo Path`}
                  variant="primary"
                />
              )}
            </View>
          ) : (
            <ThemedText style={styles.secondaryText} variant="body">
              Click "Run Weekly Audit for This Student" above to analyze their
              14-hour micro-event flight recorder and generate next week’s
              custom Duolingo remediation nodes.
            </ThemedText>
          )}
        </Card>

        {/* 5. STUDENT SUBMITTED MIND-MAPS & VIDEO 10-MCQ DIAGNOSTIC INSPECTOR CARD */}
        <Card style={styles.caseFileCard}>
          <View style={styles.rowBetween}>
            <View>
              <View style={styles.rowCenter}>
                <Ionicons
                  color={Colors.light.primary}
                  name="git-network-outline"
                  size={16}
                />
                <ThemedText style={styles.primaryText} variant="caption">
                  HYBRID ARTIFACT INSPECTOR
                </ThemedText>
              </View>
              <ThemedText variant="sectionHeader">
                Student Submitted Mind-Maps & Video 10-MCQ Diagnostics
              </ThemedText>
            </View>
            <ThemedText style={styles.secondaryText} variant="caption">
              {studentMindMaps.length} Mind-Maps •{' '}
              {studentVideoDiagnostics.length} Video Diagnostics
            </ThemedText>
          </View>

          {studentMindMaps.length === 0 &&
          studentVideoDiagnostics.length === 0 ? (
            <ThemedText style={styles.secondaryText} variant="body">
              No mind-map or video diagnostic submissions recorded yet for{' '}
              {activeStudent.fullName}.
            </ThemedText>
          ) : null}

          {/* Submitted Mind-Maps */}
          {studentMindMaps.map((mm) => (
            <View key={mm.submissionId} style={styles.mindMapItemBox}>
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <Ionicons
                    color={Colors.light.primary}
                    name="git-branch-outline"
                    size={16}
                  />
                  <ThemedText variant="bodySemiBold">
                    {mm.topicTitle} ({mm.modeUsed.replace('_', ' ')})
                  </ThemedText>
                </View>
                <ThemedText style={styles.secondaryText} variant="caption">
                  {new Date(mm.submittedAtIso).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </ThemedText>
              </View>

              {/* Drawn Arrows */}
              <View style={styles.drawnArrowsContainer}>
                <ThemedText style={styles.darkStageLabel} variant="caption">
                  STUDENT DRAWN CAUSE-AND-EFFECT ARROWS:
                </ThemedText>
                {mm.edges.length > 0 ? (
                  mm.edges.map((edge) => (
                    <ThemedText
                      key={edge.id}
                      style={styles.arrowText}
                      variant="caption"
                    >
                      [{edge.fromLabel}] ➔ [{edge.toLabel}]
                    </ThemedText>
                  ))
                ) : (
                  <ThemedText style={styles.secondaryText} variant="caption">
                    No arrows connected. Boxes placed:{' '}
                    {mm.nodes.map((n) => `[${n.label}]`).join(', ')}
                  </ThemedText>
                )}
              </View>

              {/* Matched Wiki Links */}
              <View style={styles.wikiLinkRow}>
                <ThemedText style={styles.successText} variant="caption">
                  Matched Concepts:
                </ThemedText>
                {mm.matchedWikiLinks.map((wl) => (
                  <View key={wl} style={styles.matchedConceptChip}>
                    <ThemedText style={styles.successText} variant="caption">
                      ✓ [[{wl}]]
                    </ThemedText>
                  </View>
                ))}
              </View>

              {/* Forgotten Wiki Links with 1-Click Repair Inject Button */}
              {mm.forgottenWikiLinks.length > 0 ? (
                <View style={styles.forgottenSection}>
                  <ThemedText style={styles.errorText} variant="caption">
                    Forgotten Concepts (Missing from Mind-Map):
                  </ThemedText>
                  {mm.forgottenWikiLinks.map((fwl) => (
                    <View key={fwl} style={styles.forgottenItemRow}>
                      <ThemedText
                        style={styles.errorText}
                        variant="bodySemiBold"
                      >
                        ⚠ [[{fwl}]]
                      </ThemedText>
                      <Pressable
                        onPress={() =>
                          liveStore.actions.injectCustomRepairNodeForConcept(
                            activeStudent.studentId,
                            fwl
                          )
                        }
                        style={styles.injectRepairBtn}
                      >
                        <Ionicons
                          color={Colors.light.card}
                          name="add-circle-outline"
                          size={14}
                        />
                        <ThemedText style={styles.cardText} variant="caption">
                          + Inject Next-Day Repair Node
                        </ThemedText>
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ))}

          {/* Video Diagnostics */}
          {studentVideoDiagnostics.map((vd) => (
            <View key={vd.diagnosticId} style={styles.videoDiagItemBox}>
              <View style={styles.rowBetween}>
                <View style={styles.rowCenter}>
                  <Ionicons
                    color={Colors.light.secondary}
                    name="videocam-outline"
                    size={16}
                  />
                  <ThemedText variant="bodySemiBold">
                    {vd.videoTitle} (10-MCQ Diagnostic Loop)
                  </ThemedText>
                </View>
                <ThemedText style={styles.secondaryText} variant="caption">
                  {vd.totalRequeuedMistakes} Re-queued Misses
                </ThemedText>
              </View>

              {vd.weakConceptsOnFirstTry.length > 0 ? (
                <View style={styles.forgottenSection}>
                  <ThemedText
                    style={styles.secondaryAccentText}
                    variant="caption"
                  >
                    Weak Concepts Missed on First Attempt:
                  </ThemedText>
                  {vd.weakConceptsOnFirstTry.map((wc) => (
                    <View key={wc} style={styles.forgottenItemRow}>
                      <ThemedText
                        style={styles.defaultText}
                        variant="bodySemiBold"
                      >
                        • {wc}
                      </ThemedText>
                      <Pressable
                        onPress={() =>
                          liveStore.actions.injectCustomRepairNodeForConcept(
                            activeStudent.studentId,
                            wc
                          )
                        }
                        style={styles.injectRepairBtn}
                      >
                        <Ionicons
                          color={Colors.light.card}
                          name="add-circle-outline"
                          size={14}
                        />
                        <ThemedText style={styles.cardText} variant="caption">
                          + Inject Next-Day Repair Node
                        </ThemedText>
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : (
                <ThemedText style={styles.successText} variant="caption">
                  Flawless first-try score — 100% on video diagnostic deck!
                </ThemedText>
              )}
            </View>
          ))}
        </Card>

        {/* 6. 14-HOUR MICRO-EVENT FLIGHT RECORDER TIMELINE */}
        <Card style={styles.caseFileCard}>
          <ThemedText variant="sectionHeader">
            14-Hour Micro-Event Flight Recorder Log (
            {activeCaseFile?.weeklyFlightRecorderEvents.length ?? 0} Events)
          </ThemedText>
          {activeCaseFile?.weeklyFlightRecorderEvents.map((evt) => (
            <View key={evt.eventId} style={styles.eventRow}>
              <Ionicons
                color={evt.succeeded ? Colors.light.success : Colors.light.error}
                name={evt.succeeded ? 'checkmark-circle' : 'alert-circle'}
                size={18}
              />
              <View style={styles.flexOne}>
                <ThemedText variant="bodySemiBold">
                  [{evt.dayOfWeekLabel}] {evt.conceptId} •{' '}
                  {evt.modalityUsed.replace('_', ' ')} ({evt.responseLatencySec}
                  s)
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="caption">
                  {evt.notesSummary}
                </ThemedText>
              </View>
            </View>
          ))}
        </Card>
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
  switchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    gap: 4,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 1080,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  studentTabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  studentSelectorCard: {
    flex: 1,
    minWidth: 210,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
    ...Shadows.sm,
  },
  studentSelectorCardActive: {
    borderColor: Colors.light.primary,
    borderWidth: 2,
    backgroundColor: Colors.light.primaryLight,
  },
  studentSelectorCardFrozen: {
    borderColor: Colors.light.error,
  },
  gradeChip: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  debtUnlockCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    borderWidth: 2,
    gap: Spacing.md,
  },
  caseFileCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  whatsappBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.success,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    gap: 6,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  metricTile: {
    flex: 1,
    minWidth: 180,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
  },
  modalityBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    gap: Spacing.xs,
  },
  modalityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    gap: 4,
  },
  modalityChipActive: {
    backgroundColor: Colors.light.primary,
  },
  auditReportBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    gap: Spacing.sm,
  },
  appliedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    gap: Spacing.xs,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: Spacing.sm,
  },
  mindMapItemBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.sm,
  },
  videoDiagItemBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.sm,
  },
  drawnArrowsContainer: {
    backgroundColor: Colors.light.textPrimary,
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: 4,
  },
  darkStageLabel: {
    color: Colors.light.primaryLight,
    fontWeight: '700',
    fontSize: 11,
  },
  arrowText: {
    color: Colors.light.card,
    fontSize: 12,
    fontWeight: '600',
  },
  wikiLinkRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  matchedConceptChip: {
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  forgottenSection: {
    backgroundColor: Colors.light.card,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.error,
    gap: 6,
  },
  forgottenItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  injectRepairBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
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
