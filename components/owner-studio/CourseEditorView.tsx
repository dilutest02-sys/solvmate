import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
import {
  archiveOwnerLesson,
  archiveOwnerModule,
  fetchOwnerCourseDetail,
  setStudentCourseAssignment,
  updateOwnerCourse,
  upsertOwnerModule,
} from '@/lib/courses/api-client';
import {
  COURSE_ACCENT_COLORS,
  type CourseAccentColor,
  type CourseLessonKind,
  type OwnerCourseDetail,
  type OwnerLessonDetail,
  type OwnerModuleDetail,
} from '@/lib/courses/contracts';
import { validateUpdateCourseInput, validateUpsertModuleInput } from '@/lib/courses/validation';
import { IdentityApiError } from '@/lib/identity/errors';
import { fetchPilotAssignmentOptions } from '@/lib/pilot/api-client';
import type { PilotAssignmentOptions } from '@/lib/pilot/contracts';

type PilotStudentOption = PilotAssignmentOptions['students'][number];
import { accentTokens } from './CourseListView';
import { LessonEditorView } from './LessonEditorView';

const LESSON_KIND_LABELS: Record<CourseLessonKind, string> = {
  mixed: 'Mixed',
  video: 'Video',
  interactive_html: 'HTML5 Game',
  infographic: 'Infographic',
  quiz: 'Quiz',
};

type EditingLessonState = {
  moduleId: string;
  lesson?: OwnerLessonDetail;
};

type ConfirmTarget =
  | { kind: 'unpublish' }
  | { kind: 'archive_module'; module: OwnerModuleDetail }
  | { kind: 'archive_lesson'; lesson: OwnerLessonDetail };

export interface CourseEditorViewProps {
  courseId: string;
  onBack: () => void;
}

export function CourseEditorView({ courseId, onBack }: CourseEditorViewProps) {
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const [detail, setDetail] = useState<OwnerCourseDetail | null>(null);
  const [activeStudents, setActiveStudents] = useState<PilotStudentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Course settings form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState<CourseAccentColor>('primary');
  const [sortOrderInput, setSortOrderInput] = useState('0');
  const [savingSettings, setSavingSettings] = useState(false);

  // Module add/edit form state
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleDescription, setModuleDescription] = useState('');
  const [moduleSortOrder, setModuleSortOrder] = useState('0');
  const [savingModule, setSavingModule] = useState(false);

  // Lesson editor & confirmations
  const [editingLesson, setEditingLesson] = useState<EditingLessonState | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [togglingStudentId, setTogglingStudentId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const [courseDetail, options] = await Promise.all([
        fetchOwnerCourseDetail(token, courseId),
        fetchPilotAssignmentOptions(token),
      ]);
      setDetail(courseDetail);
      setActiveStudents(options.students);
      setTitle(courseDetail.course.title);
      setSubtitle(courseDetail.course.subtitle ?? '');
      setDescription(courseDetail.course.description ?? '');
      setAccentColor(courseDetail.course.accentColor);
      setSortOrderInput(String(courseDetail.course.sortOrder));
    } catch (caught) {
      setLoadError(
        caught instanceof IdentityApiError ? caught.message : 'Could not load course details.'
      );
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveSettings = async () => {
    setBanner(null);
    const parsedSort = Number(sortOrderInput.trim() || '0');
    const parsed = validateUpdateCourseInput({
      title,
      subtitle,
      description,
      accentColor,
      sortOrder: parsedSort,
    });
    if (!parsed.ok) {
      setBanner({ kind: 'error', text: parsed.message });
      return;
    }

    setSavingSettings(true);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      await updateOwnerCourse(token, courseId, parsed.value);
      setBanner({ kind: 'success', text: 'Course details saved.' });
      await loadAll();
    } catch (caught) {
      setBanner({
        kind: 'error',
        text: caught instanceof IdentityApiError ? caught.message : 'Could not save course details.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTogglePublished = async (published: boolean) => {
    setBanner(null);
    setSavingSettings(true);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      await updateOwnerCourse(token, courseId, { published });
      setBanner({
        kind: 'success',
        text: published ? 'Course published to assigned students.' : 'Course moved back to draft.',
      });
      await loadAll();
    } catch (caught) {
      setBanner({
        kind: 'error',
        text: caught instanceof IdentityApiError ? caught.message : 'Could not update publish state.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const openNewModuleForm = () => {
    setEditingModuleId(null);
    setModuleTitle('');
    setModuleDescription('');
    setModuleSortOrder(String(detail?.modules.length ?? 0));
    setShowModuleForm(true);
    setBanner(null);
  };

  const openEditModuleForm = (mod: OwnerModuleDetail) => {
    setEditingModuleId(mod.id);
    setModuleTitle(mod.title);
    setModuleDescription(mod.description ?? '');
    setModuleSortOrder(String(mod.sortOrder));
    setShowModuleForm(true);
    setBanner(null);
  };

  const handleSaveModule = async () => {
    setBanner(null);
    const parsed = validateUpsertModuleInput({
      ...(editingModuleId ? { id: editingModuleId } : {}),
      title: moduleTitle,
      description: moduleDescription,
      sortOrder: Number(moduleSortOrder.trim() || '0'),
    });
    if (!parsed.ok) {
      setBanner({ kind: 'error', text: parsed.message });
      return;
    }

    setSavingModule(true);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      await upsertOwnerModule(token, courseId, parsed.value);
      setShowModuleForm(false);
      setEditingModuleId(null);
      setBanner({ kind: 'success', text: editingModuleId ? 'Module updated.' : 'Module added.' });
      await loadAll();
    } catch (caught) {
      setBanner({
        kind: 'error',
        text: caught instanceof IdentityApiError ? caught.message : 'Could not save module.',
      });
    } finally {
      setSavingModule(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmTarget) return;
    setConfirmBusy(true);
    setBanner(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      if (confirmTarget.kind === 'unpublish') {
        await updateOwnerCourse(token, courseId, { published: false });
        setBanner({ kind: 'success', text: 'Course moved back to draft.' });
      } else if (confirmTarget.kind === 'archive_module') {
        await archiveOwnerModule(token, courseId, confirmTarget.module.id);
        setBanner({ kind: 'success', text: `Archived "${confirmTarget.module.title}".` });
      } else {
        await archiveOwnerLesson(token, courseId, confirmTarget.lesson.id);
        setBanner({ kind: 'success', text: `Archived "${confirmTarget.lesson.title}".` });
      }
      setConfirmTarget(null);
      await loadAll();
    } catch (caught) {
      setConfirmTarget(null);
      setBanner({
        kind: 'error',
        text: caught instanceof IdentityApiError ? caught.message : 'Action failed. Try again.',
      });
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleToggleStudent = async (studentId: string, assigned: boolean) => {
    setTogglingStudentId(studentId);
    setBanner(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      await setStudentCourseAssignment(token, courseId, { studentId, assigned });
      await loadAll();
    } catch (caught) {
      setBanner({
        kind: 'error',
        text: caught instanceof IdentityApiError ? caught.message : 'Could not update enrollment.',
      });
    } finally {
      setTogglingStudentId(null);
    }
  };

  if (editingLesson) {
    return (
      <LessonEditorView
        courseId={courseId}
        moduleId={editingLesson.moduleId}
        lesson={editingLesson.lesson}
        onCancel={() => setEditingLesson(null)}
        onSaved={async () => {
          setEditingLesson(null);
          setBanner({ kind: 'success', text: 'Lesson saved.' });
          await loadAll();
        }}
      />
    );
  }

  if (loading) {
    return (
      <Card style={styles.centerCard}>
        <ActivityIndicator color={Colors.light.primary} />
        <ThemedText variant="caption" style={styles.subdued}>
          Loading course…
        </ThemedText>
      </Card>
    );
  }

  if (loadError || !detail) {
    return (
      <View style={styles.container}>
        <Button title="← Back to courses" variant="ghost" size="sm" onPress={onBack} style={styles.backBtn} />
        <Card style={styles.centerCard}>
          <ThemedText variant="body" style={styles.errorText}>
            {loadError ?? 'Course not found.'}
          </ThemedText>
          <Button title="Try again" variant="outline" onPress={() => void loadAll()} />
        </Card>
      </View>
    );
  }

  const published = Boolean(detail.course.publishedAt);
  const assignedSet = new Set(detail.course.assignedStudentIds);

  return (
    <View style={styles.container}>
      <View style={styles.topNav}>
        <Button title="← Back to courses" variant="ghost" size="sm" onPress={onBack} />
        <View
          style={[
            styles.statusPill,
            { backgroundColor: published ? Colors.light.successBg : Colors.light.surfaceMuted },
          ]}
        >
          <ThemedText
            variant="caption"
            style={{
              color: published ? Colors.light.success : Colors.light.textSecondary,
              fontWeight: '700',
            }}
          >
            {published ? 'PUBLISHED' : 'DRAFT'}
          </ThemedText>
        </View>
      </View>

      {banner ? (
        <View
          style={[
            styles.banner,
            { backgroundColor: banner.kind === 'success' ? Colors.light.successBg : Colors.light.errorBg },
          ]}
        >
          <Ionicons
            name={banner.kind === 'success' ? 'checkmark-circle' : 'alert-circle'}
            size={18}
            color={banner.kind === 'success' ? Colors.light.success : Colors.light.error}
          />
          <ThemedText
            variant="caption"
            style={{
              color: banner.kind === 'success' ? Colors.light.success : Colors.light.error,
              flex: 1,
            }}
          >
            {banner.text}
          </ThemedText>
        </View>
      ) : null}

      {/* Course Settings Card */}
      <Card style={styles.card}>
        <View style={styles.rowBetween}>
          <ThemedText variant="sectionHeader">Course settings</ThemedText>
          <ThemedText variant="caption" style={styles.slugText}>
            {detail.course.id}
          </ThemedText>
        </View>

        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>Title</ThemedText>
          <TextInput style={styles.input} value={title} onChangeText={setTitle} maxLength={160} />
        </View>
        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>Subtitle</ThemedText>
          <TextInput style={styles.input} value={subtitle} onChangeText={setSubtitle} maxLength={240} />
        </View>
        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>Description</ThemedText>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={description}
            onChangeText={setDescription}
            multiline
            maxLength={2000}
          />
        </View>
        <View style={styles.rowWrap}>
          <View style={[styles.field, styles.flexField]}>
            <ThemedText variant="caption" style={styles.label}>Accent color</ThemedText>
            <View style={styles.rowWrap}>
              {COURSE_ACCENT_COLORS.map((color) => {
                const token = accentTokens(color);
                const selected = accentColor === color;
                return (
                  <Pressable
                    key={color}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => setAccentColor(color)}
                    style={[
                      styles.colorPill,
                      {
                        borderColor: selected ? token.fg : Colors.light.borderStrong,
                        backgroundColor: selected ? token.bg : Colors.light.card,
                      },
                    ]}
                  >
                    <View style={[styles.colorDot, { backgroundColor: token.fg }]} />
                    <ThemedText
                      variant="caption"
                      style={{ color: selected ? token.fg : Colors.light.textSecondary }}
                    >
                      {token.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View style={styles.sortField}>
            <ThemedText variant="caption" style={styles.label}>Sort order</ThemedText>
            <TextInput
              style={styles.input}
              value={sortOrderInput}
              onChangeText={setSortOrderInput}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.rowWrap}>
          <Button
            title={savingSettings ? 'Saving…' : 'Save Details'}
            variant="primary"
            loading={savingSettings}
            disabled={savingSettings}
            onPress={() => void handleSaveSettings()}
          />
          {published ? (
            <Button
              title="Unpublish to Draft"
              variant="outline"
              disabled={savingSettings}
              onPress={() => setConfirmTarget({ kind: 'unpublish' })}
            />
          ) : (
            <Button
              title="Publish Course"
              variant="secondary"
              disabled={savingSettings}
              onPress={() => void handleTogglePublished(true)}
            />
          )}
        </View>
      </Card>

      {/* Modules & Lessons */}
      <View style={styles.rowBetween}>
        <ThemedText variant="sectionHeader">Modules & lessons</ThemedText>
        <Button title="+ Add Module" variant="outline" size="sm" onPress={openNewModuleForm} />
      </View>

      {showModuleForm ? (
        <Card style={styles.card}>
          <ThemedText variant="bodySemiBold">
            {editingModuleId ? 'Edit module' : 'Add module'}
          </ThemedText>
          <TextInput
            style={styles.input}
            value={moduleTitle}
            onChangeText={setModuleTitle}
            placeholder="Module title"
            placeholderTextColor={Colors.light.textSubdued}
            maxLength={160}
          />
          <TextInput
            style={styles.input}
            value={moduleDescription}
            onChangeText={setModuleDescription}
            placeholder="Description (optional)"
            placeholderTextColor={Colors.light.textSubdued}
            maxLength={2000}
          />
          <TextInput
            style={styles.input}
            value={moduleSortOrder}
            onChangeText={setModuleSortOrder}
            placeholder="Sort order (0, 1, 2…)"
            placeholderTextColor={Colors.light.textSubdued}
            keyboardType="numeric"
          />
          <View style={styles.rowWrap}>
            <Button
              title={savingModule ? 'Saving…' : 'Save Module'}
              loading={savingModule}
              disabled={!moduleTitle.trim() || savingModule}
              onPress={() => void handleSaveModule()}
            />
            <Button
              title="Cancel"
              variant="outline"
              disabled={savingModule}
              onPress={() => {
                setShowModuleForm(false);
                setEditingModuleId(null);
              }}
            />
          </View>
        </Card>
      ) : null}

      {detail.modules.length === 0 ? (
        <Card style={styles.centerCard}>
          <ThemedText variant="bodySemiBold">No modules yet</ThemedText>
          <ThemedText variant="caption" style={styles.subdued}>
            Add your first module to start adding video, HTML5 game, or quiz lessons.
          </ThemedText>
        </Card>
      ) : (
        detail.modules.map((mod) => (
          <Card key={mod.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={styles.flexField}>
                <ThemedText variant="sectionHeader">{mod.title}</ThemedText>
                <ThemedText variant="caption" style={styles.subdued}>
                  Order {mod.sortOrder} · {mod.lessons.length}{' '}
                  {mod.lessons.length === 1 ? 'lesson' : 'lessons'}
                </ThemedText>
                {mod.description ? (
                  <ThemedText variant="caption" style={styles.subdued}>
                    {mod.description}
                  </ThemedText>
                ) : null}
              </View>
              <View style={styles.rowWrap}>
                <Button title="Edit" variant="outline" size="sm" onPress={() => openEditModuleForm(mod)} />
                <Button
                  title="Archive"
                  variant="ghost"
                  size="sm"
                  onPress={() => setConfirmTarget({ kind: 'archive_module', module: mod })}
                />
              </View>
            </View>

            {mod.lessons.length === 0 ? (
              <ThemedText variant="caption" style={styles.subdued}>
                No lessons in this module yet.
              </ThemedText>
            ) : (
              mod.lessons.map((lesson) => {
                const lessonPublished = Boolean(lesson.publishedAt);
                return (
                  <View key={lesson.id} style={styles.lessonRow}>
                    <View style={styles.flexField}>
                      <ThemedText variant="bodySemiBold">{lesson.title}</ThemedText>
                      <View style={styles.rowWrap}>
                        <View style={styles.kindBadge}>
                          <ThemedText variant="caption" style={styles.kindBadgeText}>
                            {LESSON_KIND_LABELS[lesson.lessonKind]}
                          </ThemedText>
                        </View>
                        <ThemedText variant="caption" style={styles.subdued}>
                          {lesson.estimatedMinutes} min
                        </ThemedText>
                        <ThemedText variant="caption" style={styles.subdued}>
                          {lesson.questionCount} MCQ
                        </ThemedText>
                        <ThemedText
                          variant="caption"
                          style={{
                            color: lessonPublished ? Colors.light.success : Colors.light.textSubdued,
                            fontWeight: '600',
                          }}
                        >
                          {lessonPublished ? 'Published' : 'Draft'}
                        </ThemedText>
                      </View>
                    </View>
                    <View style={styles.rowWrap}>
                      <Button
                        title="Edit"
                        variant="outline"
                        size="sm"
                        onPress={() => setEditingLesson({ moduleId: mod.id, lesson })}
                      />
                      <Button
                        title="Archive"
                        variant="ghost"
                        size="sm"
                        onPress={() => setConfirmTarget({ kind: 'archive_lesson', lesson })}
                      />
                    </View>
                  </View>
                );
              })
            )}

            <Button
              title="+ Add Lesson"
              variant="outline"
              size="sm"
              onPress={() => setEditingLesson({ moduleId: mod.id })}
            />
          </Card>
        ))
      )}

      {/* Quick Enrollment Card */}
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Quick enrollment</ThemedText>
        <ThemedText variant="caption" style={styles.subdued}>
          Toggle which active students can access this course.
          {!published ? ' Note: this course is still a Draft and hidden from students until published.' : ''}
        </ThemedText>
        {activeStudents.length === 0 ? (
          <ThemedText variant="caption" style={styles.subdued}>
            No active students yet. Activate pending students in the Students & Access tab.
          </ThemedText>
        ) : (
          activeStudents.map((student) => {
            const assigned = assignedSet.has(student.id);
            const busy = togglingStudentId === student.id;
            return (
              <View key={student.id} style={styles.studentRow}>
                <View style={styles.flexField}>
                  <ThemedText variant="bodySemiBold">{student.displayName}</ThemedText>
                  <ThemedText variant="caption" style={styles.subdued}>
                    {student.email}
                  </ThemedText>
                </View>
                <Button
                  title={assigned ? 'Assigned' : 'Assign'}
                  variant={assigned ? 'secondary' : 'outline'}
                  size="sm"
                  loading={busy}
                  disabled={busy}
                  onPress={() => void handleToggleStudent(student.id, !assigned)}
                />
              </View>
            );
          })
        )}
      </Card>

      <ConfirmDialog
        visible={confirmTarget !== null}
        title={
          confirmTarget?.kind === 'unpublish'
            ? 'Unpublish course?'
            : confirmTarget?.kind === 'archive_module'
              ? `Archive "${confirmTarget.module.title}"?`
              : confirmTarget?.kind === 'archive_lesson'
                ? `Archive "${confirmTarget.lesson.title}"?`
                : ''
        }
        description={
          confirmTarget?.kind === 'unpublish'
            ? 'Assigned students will no longer see this course until you publish it again. Progress is preserved.'
            : confirmTarget?.kind === 'archive_module'
              ? 'This hides the module and its lessons from students while preserving historical progress.'
              : 'This hides the lesson from students while preserving historical progress.'
        }
        confirmLabel={confirmTarget?.kind === 'unpublish' ? 'Unpublish' : 'Archive'}
        destructive={confirmTarget?.kind !== 'unpublish'}
        loading={confirmBusy}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void handleConfirmAction()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  topNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { alignSelf: 'flex-start' },
  card: { gap: Spacing.md },
  centerCard: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xl },
  subdued: { color: Colors.light.textSecondary },
  errorText: { color: Colors.light.error },
  slugText: { color: Colors.light.textSubdued, fontFamily: 'monospace' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  statusPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
  },
  field: { gap: Spacing.xs },
  flexField: { flex: 1, minWidth: 160, gap: 2 },
  sortField: { width: 110, gap: Spacing.xs },
  label: { color: Colors.light.textSecondary, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 44,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.card,
    ...Typography.body,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  rowBetween: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.sm },
  colorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    minHeight: 36,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  colorDot: { width: 10, height: 10, borderRadius: 5 },
  lessonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.sm,
  },
  kindBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  kindBadgeText: { color: Colors.light.primary, fontWeight: '600' },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.sm,
  },
});
