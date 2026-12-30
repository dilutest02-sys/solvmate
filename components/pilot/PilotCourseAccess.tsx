import { useAuth as useClerkAuth } from '@clerk/expo';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Spacing } from '@/constants/theme';
import { activateStudent } from '@/lib/identity/api-client';
import { IdentityApiError } from '@/lib/identity/errors';
import {
  fetchPilotAssignmentOptions,
  fetchPilotCourses,
  submitPilotAssignment,
} from '@/lib/pilot/api-client';
import type { PilotAssignmentOptions, PilotCourseSummary } from '@/lib/pilot/contracts';

function usePilotQuery<T>(load: (token: string, signal: AbortSignal) => Promise<T>) {
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;
  const [result, setResult] = useState<T>();
  const [error, setError] = useState<string>();
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let current = true;
    setResult(undefined);
    setError(undefined);

    void (async () => {
      try {
        const token = await getTokenRef.current();
        if (!token) throw new Error('No Clerk session');
        const data = await load(token, controller.signal);
        if (current) setResult(data);
      } catch {
        if (current) setError('Could not load courses. Try again.');
      } finally {
        clearTimeout(timer);
      }
    })();

    return () => {
      current = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [load, revision]);

  return { result, error, reload: () => setRevision(value => value + 1) };
}

function CourseLoadState({ error, reload }: { error?: string; reload: () => void }) {
  return (
    <>
      <ThemedText accessibilityLiveRegion="polite">{error ?? 'Loading courses…'}</ThemedText>
      {error ? <Button title="Try again" variant="outline" onPress={reload} /> : null}
    </>
  );
}

export function StudentPilotCourses() {
  const { result, error, reload } = usePilotQuery(fetchPilotCourses);
  return (
    <Card style={styles.group}>
      <ThemedText variant="sectionHeader">My courses</ThemedText>
      {!result ? <CourseLoadState error={error} reload={reload} /> : (
        <>
          {result.courses.length === 0 ? (
            <ThemedText>No courses have been assigned to you yet.</ThemedText>
          ) : result.courses.map(course => (
            <ThemedText key={course.id} variant="bodySemiBold">{course.title}</ThemedText>
          ))}
          <Button title="Refresh courses" variant="outline" onPress={reload} />
        </>
      )}
    </Card>
  );
}

export function OwnerPilotAssignments() {
  const { result, error, reload } = usePilotQuery(fetchPilotAssignmentOptions);
  return (
    <Card style={styles.group}>
      <ThemedText variant="sectionHeader">Course access</ThemedText>
      {result ? <AssignmentForm options={result} reload={reload} /> : (
        <CourseLoadState error={error} reload={reload} />
      )}
    </Card>
  );
}

function AssignmentForm({ options, reload }: { options: PilotAssignmentOptions; reload: () => void }) {
  const { getToken } = useClerkAuth();
  const [studentId, setStudentId] = useState('');
  const [trackId, setTrackId] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const student = options.students.find(item => item.id === studentId);
  const course = options.courses.find(item => item.id === trackId);

  async function run(action: (token: string, signal: AbortSignal) => Promise<void>) {
    setBusy(true);
    setNotice('');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const token = await getToken();
      if (!token) {
        setNotice('Sign in again to continue.');
        return;
      }
      await action(token, controller.signal);
    } catch (error) {
      setNotice(error instanceof IdentityApiError ? error.message : 'Could not make the change. Try again.');
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }

  function assign(selected: PilotCourseSummary, target: NonNullable<typeof student>) {
    void run(async (token, signal) => {
      await submitPilotAssignment(token, { studentId: target.id, trackId: selected.id }, signal);
      setNotice(`${selected.title} is assigned to ${target.displayName}.`);
    });
  }

  return (
    <>
      <View style={styles.group}>
        <ThemedText variant="bodySemiBold">Ready for activation</ThemedText>
        {options.pendingStudents.length === 0 ? (
          <ThemedText>No students are waiting for activation. Students appear here after completing onboarding.</ThemedText>
        ) : options.pendingStudents.map(item => (
          <Button
            key={item.id}
            title={`Activate ${item.email}`}
            variant="outline"
            disabled={busy}
            onPress={() => void run(async (token, signal) => {
              await activateStudent(token, item.id, signal);
              reload();
            })}
          />
        ))}
      </View>
      <ThemedText>Verify payment before assigning a course.</ThemedText>
      <ThemedText variant="bodySemiBold">1. Choose an active student</ThemedText>
      {options.students.length === 0 ? <ThemedText>No active students yet.</ThemedText> : null}
      {options.students.map(item => (
        <Button key={item.id} title={item.email} disabled={busy}
          variant={item.id === studentId ? 'primary' : 'outline'} onPress={() => setStudentId(item.id)} />
      ))}
      <ThemedText variant="bodySemiBold">2. Choose a course</ThemedText>
      {options.courses.length === 0 ? <ThemedText>No courses are available for assignment.</ThemedText> : null}
      {options.courses.map(item => (
        <Button key={item.id} title={item.title} disabled={busy}
          variant={item.id === trackId ? 'primary' : 'outline'} onPress={() => setTrackId(item.id)} />
      ))}
      {student && course ? <ThemedText>{`Assign ${course.title} to ${student.email}.`}</ThemedText> : null}
      <Button
        title="Assign course after payment"
        disabled={!student || !course}
        loading={busy}
        onPress={() => { if (student && course) assign(course, student); }}
      />
      {notice ? <ThemedText accessibilityLiveRegion="polite">{notice}</ThemedText> : null}
      <Button title="Refresh students and courses" variant="outline" disabled={busy} onPress={reload} />
    </>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.sm, borderColor: Colors.light.border },
});
