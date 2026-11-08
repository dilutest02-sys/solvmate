// File: app/(teacher)/students/index.tsx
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
import { soundEngine } from '@/lib/audio/sound-engine';
import {
  SOLVMATE_COURSE_DOMAINS,
  useSolvmateLiveStore,
} from '@/lib/store/solvmate-live-store';

export default function CourseScopedStudentRosterAndAuditScreen() {
  const liveStore = useSolvmateLiveStore();

  const personaRole = liveStore.activePersonaRole ?? 'super_admin';
  const activeTeacher =
    liveStore.teachersById?.[liveStore.activeTeacherId ?? 'teacher-b-plusone'];

  const scopedTrackId =
    personaRole === 'course_teacher'
      ? activeTeacher?.assignedDomainId ?? 'syllabus_plus_one'
      : liveStore.adminSelectedDomainId ??
        liveStore.activeStudioDomainId ??
        'syllabus_plus_one';

  const allTracks = useMemo(
    () => [...SOLVMATE_COURSE_DOMAINS, ...(liveStore.customDomains ?? [])],
    [liveStore.customDomains]
  );
  const trackMeta =
    allTracks.find((t) => t.domainId === scopedTrackId) ??
    SOLVMATE_COURSE_DOMAINS[2]!;

  const scopedStudents = useMemo(
    () =>
      Object.values(liveStore.studentsById).filter(
        (s) =>
          personaRole === 'super_admin' ||
          s.authorizedDomainId === scopedTrackId
      ),
    [liveStore.studentsById, personaRole, scopedTrackId]
  );

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    scopedStudents[0]?.studentId ?? 'demo-student-aarav'
  );
  const [newStudentName, setNewStudentName] = useState<string>('');

  const activeStudent =
    liveStore.studentsById[selectedStudentId] ?? scopedStudents[0];
  const mindMapRecords =
    liveStore.mindMapSubmissionsByStudentId?.[
      activeStudent?.studentId ?? 'demo-student-aarav'
    ] ?? [];
  const videoDiagnostics =
    liveStore.videoDiagnosticsByStudentId?.[
      activeStudent?.studentId ?? 'demo-student-aarav'
    ] ?? [];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top Track Scope Banner */}
        <Card style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <View>
              <ThemedText variant="caption" style={styles.primaryBold}>
                {personaRole === 'course_teacher'
                  ? `LOCKED TEACHER ROSTER • ${trackMeta.shortBadge}`
                  : `SUPER-ADMIN STUDENT AUDIT • ${trackMeta.shortBadge}`}
              </ThemedText>
              <ThemedText variant="sectionHeader">
                Enrolled Students & Diagnostic Inspector
              </ThemedText>
            </View>

            <View style={styles.rowCenter}>
              <TextInput
                style={styles.inputField}
                placeholder="New Student Name..."
                placeholderTextColor={Colors.light.textSubdued}
                value={newStudentName}
                onChangeText={setNewStudentName}
              />
              <Button
                variant="primary"
                title="+ Enroll in Track"
                onPress={() => {
                  if (!newStudentName.trim()) return;
                  const newId = liveStore.actions.enrollNewStudentInTrack(
                    newStudentName.trim(),
                    scopedTrackId,
                    'vip_voice'
                  );
                  setSelectedStudentId(newId);
                  setNewStudentName('');
                }}
              />
            </View>
          </View>

          {/* Student Selector Pills */}
          <View style={styles.rowCenter}>
            {scopedStudents.map((st) => {
              const active = st.studentId === activeStudent?.studentId;
              return (
                <Pressable
                  key={st.studentId}
                  onPress={() => {
                    soundEngine.playClick();
                    setSelectedStudentId(st.studentId);
                  }}
                  style={[styles.studentPill, active && styles.studentPillActive]}
                >
                  <ThemedText
                    variant="caption"
                    style={active ? styles.cardBold : styles.primaryBold}
                  >
                    {st.fullName} ({st.authorizedDomainId})
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {activeStudent ? (
          <>
            {/* Track Authorization & VIP / Regular Tier Controls */}
            <Card style={styles.sectionCard}>
              <ThemedText variant="sectionHeader">
                1. Stealth Track Authorization & Membership Tier (
                {activeStudent.fullName})
              </ThemedText>

              {personaRole === 'super_admin' ? (
                <View style={styles.rowCenter}>
                  {allTracks.map((trk) => {
                    const isAssigned =
                      activeStudent.authorizedDomainId === trk.domainId;
                    return (
                      <Pressable
                        key={trk.domainId}
                        onPress={() =>
                          liveStore.actions.authorizeStudentCourseAndTier(
                            activeStudent.studentId,
                            trk.domainId,
                            activeStudent.membershipTier ?? 'vip_voice',
                            true
                          )
                        }
                        style={[
                          styles.studentPill,
                          isAssigned && styles.studentPillActive,
                        ]}
                      >
                        <ThemedText
                          variant="caption"
                          style={
                            isAssigned ? styles.cardBold : styles.primaryBold
                          }
                        >
                          {trk.shortBadge}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              <View style={styles.rowCenter}>
                <Button
                  variant={
                    activeStudent.membershipTier === 'vip_voice'
                      ? 'primary'
                      : 'secondary'
                  }
                  title="VIP Tier (Live Vapi Voice Call Viva)"
                  onPress={() =>
                    liveStore.actions.authorizeStudentCourseAndTier(
                      activeStudent.studentId,
                      activeStudent.authorizedDomainId ?? scopedTrackId,
                      'vip_voice',
                      true
                    )
                  }
                />
                <Button
                  variant={
                    activeStudent.membershipTier === 'regular_mcq'
                      ? 'primary'
                      : 'secondary'
                  }
                  title="Regular Tier ($0 Shuffled MCQ Gate)"
                  onPress={() =>
                    liveStore.actions.authorizeStudentCourseAndTier(
                      activeStudent.studentId,
                      activeStudent.authorizedDomainId ?? scopedTrackId,
                      'regular_mcq',
                      true
                    )
                  }
                />
                <Button
                  variant="secondary"
                  title={
                    activeStudent.isCourseAuthorizedByTeacher
                      ? 'Hold on Waiting Screen'
                      : 'Activate Track Now'
                  }
                  onPress={() =>
                    liveStore.actions.authorizeStudentCourseAndTier(
                      activeStudent.studentId,
                      activeStudent.authorizedDomainId ?? scopedTrackId,
                      activeStudent.membershipTier ?? 'vip_voice',
                      !activeStudent.isCourseAuthorizedByTeacher
                    )
                  }
                />
              </View>
            </Card>

            {/* Cross-Track "How to Learn Effectively" Teacher Approval Card */}
            {activeStudent.pendingCrossCategoryRecommendation ? (
              <Card style={styles.sectionCard}>
                <ThemedText variant="sectionHeader">
                  2. Cross-Track "How to Learn Effectively" Recommendation
                </ThemedText>
                <ThemedText variant="body">
                  {activeStudent.fullName} showed weakness in:{' '}
                  {
                    activeStudent.pendingCrossCategoryRecommendation
                      .weakAreaDetected
                  }
                  . Approve injecting "
                  {
                    activeStudent.pendingCrossCategoryRecommendation
                      .recommendedNodeTitle
                  }
                  "?
                </ThemedText>
                <View style={styles.rowCenter}>
                  <Button
                    variant="secondary"
                    title="Approve & Inject into Student Path"
                    onPress={() =>
                      liveStore.actions.approveCrossCategoryICanStudyInjection(
                        activeStudent.studentId
                      )
                    }
                  />
                  <Button
                    variant="primary"
                    title="Dismiss"
                    onPress={() =>
                      liveStore.actions.dismissCrossCategoryRecommendation(
                        activeStudent.studentId
                      )
                    }
                  />
                </View>
              </Card>
            ) : null}

            {/* Submitted Mind Maps & Video 10-MCQ Diagnostic Inspector */}
            <Card style={styles.sectionCard}>
              <ThemedText variant="sectionHeader">
                3. Submitted Student Mind Maps ({mindMapRecords.length}) & Video
                Diagnostics ({videoDiagnostics.length})
              </ThemedText>

              {mindMapRecords.length === 0 && videoDiagnostics.length === 0 ? (
                <ThemedText variant="caption" style={styles.mutedText}>
                  Fresh Start: No mind maps or video diagnostics submitted yet.
                </ThemedText>
              ) : null}

              {mindMapRecords.map((mm) => (
                <View key={mm.submissionId} style={styles.auditBox}>
                  <ThemedText variant="bodySemiBold">
                    Mind Map: {mm.topicTitle}
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.mutedText}>
                    Connections:{' '}
                    {mm.edges
                      .map((e) => `[${e.fromLabel}] → [${e.toLabel}]`)
                      .join(' • ')}
                  </ThemedText>
                  {mm.forgottenWikiLinks.map((fw) => (
                    <View key={fw} style={styles.rowBetween}>
                      <ThemedText variant="caption" style={styles.errorBold}>
                        Forgotten Concept: [[{fw}]]
                      </ThemedText>
                      <Button
                        variant="primary"
                        title="+ Inject Repair Step"
                        onPress={() =>
                          liveStore.actions.injectCustomRepairNodeForConcept(
                            activeStudent.studentId,
                            fw
                          )
                        }
                      />
                    </View>
                  ))}
                </View>
              ))}
            </Card>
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
  scrollContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  sectionCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  inputField: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    minWidth: 200,
  },
  studentPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  studentPillActive: {
    backgroundColor: Colors.light.primary,
  },
  auditBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 6,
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
    gap: 8,
  },
  primaryBold: {
    color: Colors.light.primary,
    fontWeight: '800',
  },
  errorBold: {
    color: Colors.light.error,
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
