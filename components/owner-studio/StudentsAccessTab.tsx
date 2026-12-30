import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { fetchOwnerCourses, setStudentCourseAssignment } from '@/lib/courses/api-client';
import type { OwnerCourseSummary } from '@/lib/courses/contracts';
import { activateStudent } from '@/lib/identity/api-client';
import { IdentityApiError } from '@/lib/identity/errors';
import { fetchPilotAssignmentOptions } from '@/lib/pilot/api-client';
import type { PilotAssignmentOptions } from '@/lib/pilot/contracts';

type PilotStudentOption = PilotAssignmentOptions['students'][number];

export function StudentsAccessTab() {
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const [pendingStudents, setPendingStudents] = useState<PilotStudentOption[]>([]);
  const [activeStudents, setActiveStudents] = useState<PilotStudentOption[]>([]);
  const [courses, setCourses] = useState<OwnerCourseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const [options, courseList] = await Promise.all([
        fetchPilotAssignmentOptions(token),
        fetchOwnerCourses(token),
      ]);
      setPendingStudents(options.pendingStudents);
      setActiveStudents(options.students);
      setCourses(courseList.courses);
    } catch (caught) {
      setErrorMessage(
        caught instanceof IdentityApiError ? caught.message : 'Could not load students and courses.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleActivate = async (student: PilotStudentOption) => {
    setActivatingId(student.id);
    setErrorMessage(null);
    setNotice(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      await activateStudent(token, student.id);
      setNotice(`Activated ${student.displayName}.`);
      await loadData();
    } catch (caught) {
      setErrorMessage(
        caught instanceof IdentityApiError ? caught.message : 'Could not activate student.'
      );
    } finally {
      setActivatingId(null);
    }
  };

  const handleToggleAssignment = async (
    student: PilotStudentOption,
    course: OwnerCourseSummary,
    nextAssigned: boolean
  ) => {
    const key = `${student.id}:${course.id}`;
    setTogglingKey(key);
    setErrorMessage(null);
    setNotice(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      await setStudentCourseAssignment(token, course.id, {
        studentId: student.id,
        assigned: nextAssigned,
      });
      setCourses((prev) =>
        prev.map((item) => {
          if (item.id !== course.id) return item;
          const ids = new Set(item.assignedStudentIds);
          if (nextAssigned) ids.add(student.id);
          else ids.delete(student.id);
          return {
            ...item,
            assignedStudentIds: [...ids],
            assignedStudentCount: ids.size,
          };
        })
      );
      setNotice(
        nextAssigned
          ? `Assigned "${course.title}" to ${student.displayName}.`
          : `Unassigned "${course.title}" from ${student.displayName}.`
      );
    } catch (caught) {
      setErrorMessage(
        caught instanceof IdentityApiError ? caught.message : 'Could not update course access.'
      );
    } finally {
      setTogglingKey(null);
    }
  };

  if (loading) {
    return (
      <Card style={styles.centerCard}>
        <ActivityIndicator color={Colors.light.primary} />
        <ThemedText variant="caption" style={styles.subdued}>
          Loading students and access…
        </ThemedText>
      </Card>
    );
  }

  return (
    <View style={styles.container}>
      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color={Colors.light.error} />
          <ThemedText variant="caption" style={styles.errorText}>
            {errorMessage}
          </ThemedText>
        </View>
      ) : null}

      {notice ? (
        <View style={styles.successBanner}>
          <Ionicons name="checkmark-circle" size={18} color={Colors.light.success} />
          <ThemedText variant="caption" style={styles.successText}>
            {notice}
          </ThemedText>
        </View>
      ) : null}

      {/* Section 1: Pending Student Approvals */}
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Pending student approvals</ThemedText>
        <ThemedText variant="caption" style={styles.subdued}>
          Students appear here once they finish their 15-second onboarding.
        </ThemedText>
        {pendingStudents.length === 0 ? (
          <ThemedText variant="caption" style={styles.subdued}>
            No students are waiting for activation.
          </ThemedText>
        ) : (
          pendingStudents.map((student) => {
            const busy = activatingId === student.id;
            return (
              <View key={student.id} style={styles.row}>
                <View style={styles.rowText}>
                  <ThemedText variant="bodySemiBold">{student.displayName}</ThemedText>
                  <ThemedText variant="caption" style={styles.subdued}>
                    {student.email}
                  </ThemedText>
                </View>
                <Button
                  title={busy ? 'Activating…' : 'Activate Student'}
                  variant="primary"
                  size="sm"
                  loading={busy}
                  disabled={busy}
                  onPress={() => void handleActivate(student)}
                />
              </View>
            );
          })
        )}
      </Card>

      {/* Section 2: Active Students & Course Access */}
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Active students & course access</ThemedText>
        <ThemedText variant="caption" style={styles.subdued}>
          Tap a course pill to assign or unassign access. Draft courses remain hidden from students
          until published.
        </ThemedText>
        {activeStudents.length === 0 ? (
          <ThemedText variant="caption" style={styles.subdued}>
            No active students yet.
          </ThemedText>
        ) : (
          activeStudents.map((student) => (
            <View key={student.id} style={styles.studentBlock}>
              <View style={styles.rowText}>
                <ThemedText variant="bodySemiBold">{student.displayName}</ThemedText>
                <ThemedText variant="caption" style={styles.subdued}>
                  {student.email}
                </ThemedText>
              </View>
              {courses.length === 0 ? (
                <ThemedText variant="caption" style={styles.subdued}>
                  No courses created yet.
                </ThemedText>
              ) : (
                <View style={styles.pillsRow}>
                  {courses.map((course) => {
                    const assigned = course.assignedStudentIds.includes(student.id);
                    const isDraft = !course.publishedAt;
                    const busy = togglingKey === `${student.id}:${course.id}`;
                    return (
                      <Pressable
                        key={course.id}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: assigned, disabled: busy }}
                        disabled={busy}
                        onPress={() => void handleToggleAssignment(student, course, !assigned)}
                        style={[
                          styles.coursePill,
                          assigned ? styles.coursePillAssigned : styles.coursePillUnassigned,
                          busy && styles.coursePillBusy,
                        ]}
                      >
                        <Ionicons
                          name={assigned ? 'checkmark-circle' : 'add-circle-outline'}
                          size={15}
                          color={assigned ? Colors.light.secondary : Colors.light.textSecondary}
                        />
                        <ThemedText
                          variant="caption"
                          style={assigned ? styles.pillTextAssigned : styles.pillTextUnassigned}
                        >
                          {course.title}
                          {isDraft ? ' (Draft)' : ''}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          ))
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  centerCard: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xl },
  card: { gap: Spacing.md },
  subdued: { color: Colors.light.textSecondary },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  errorText: { color: Colors.light.error, flex: 1 },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.successBg,
  },
  successText: { color: Colors.light.success, flex: 1 },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.sm,
  },
  rowText: { flex: 1, minWidth: 160, gap: 2 },
  studentBlock: {
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.md,
  },
  pillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  coursePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    minHeight: 36,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  coursePillAssigned: {
    borderColor: Colors.light.secondary,
    backgroundColor: Colors.light.secondaryLight,
  },
  coursePillUnassigned: {
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  coursePillBusy: { opacity: 0.55 },
  pillTextAssigned: { color: Colors.light.secondary, fontWeight: '700' },
  pillTextUnassigned: { color: Colors.light.textSecondary },
});
