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
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
import { createOwnerCourse, fetchOwnerCourses } from '@/lib/courses/api-client';
import {
  COURSE_ACCENT_COLORS,
  type CourseAccentColor,
  type OwnerCourseSummary,
} from '@/lib/courses/contracts';
import { validateCreateCourseInput } from '@/lib/courses/validation';
import { IdentityApiError } from '@/lib/identity/errors';

export function accentTokens(color: CourseAccentColor): { fg: string; bg: string; label: string } {
  switch (color) {
    case 'secondary':
      return { fg: Colors.light.secondary, bg: Colors.light.secondaryLight, label: 'Teal' };
    case 'amber':
      return { fg: Colors.light.warning, bg: Colors.light.warningBg, label: 'Amber' };
    case 'emerald':
      return { fg: Colors.light.success, bg: Colors.light.successBg, label: 'Emerald' };
    case 'primary':
    default:
      return { fg: Colors.light.primary, bg: Colors.light.primaryLight, label: 'Blue' };
  }
}

export interface CourseListViewProps {
  onSelectCourse: (courseId: string) => void;
}

export function CourseListView({ onSelectCourse }: CourseListViewProps) {
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const [courses, setCourses] = useState<OwnerCourseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [courseIdInput, setCourseIdInput] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState<CourseAccentColor>('primary');
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const response = await fetchOwnerCourses(token);
      setCourses(response.courses);
    } catch (caught) {
      setLoadError(
        caught instanceof IdentityApiError ? caught.message : 'Could not load courses. Try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  const handleCreate = async () => {
    setFormError(null);
    const parsed = validateCreateCourseInput({
      title,
      ...(courseIdInput.trim() ? { id: courseIdInput.trim() } : {}),
      subtitle,
      description,
      accentColor,
    });
    if (!parsed.ok) {
      setFormError(parsed.message);
      return;
    }

    setIsCreating(true);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const { course } = await createOwnerCourse(token, parsed.value);
      setCourses((prev) => [...prev, course]);
      setTitle('');
      setCourseIdInput('');
      setSubtitle('');
      setDescription('');
      setAccentColor('primary');
      setShowCreateForm(false);
      onSelectCourse(course.id);
    } catch (caught) {
      setFormError(
        caught instanceof IdentityApiError ? caught.message : 'Could not create the course.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleWrap}>
          <ThemedText variant="sectionHeader">Courses</ThemedText>
          <ThemedText variant="caption" style={styles.subdued}>
            Manage multi-course content, HTML5 mini-apps, and publication status.
          </ThemedText>
        </View>
        <Button
          title={showCreateForm ? 'Close' : '+ New Course'}
          variant={showCreateForm ? 'outline' : 'primary'}
          size="sm"
          onPress={() => {
            setFormError(null);
            setShowCreateForm((value) => !value);
          }}
        />
      </View>

      {showCreateForm ? (
        <Card style={styles.formCard}>
          <ThemedText variant="bodySemiBold">Create a new course</ThemedText>

          <View style={styles.field}>
            <ThemedText variant="caption" style={styles.label}>
              Title *
            </ThemedText>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Physics Mini-App: Mechanics"
              placeholderTextColor={Colors.light.textSubdued}
              maxLength={160}
            />
          </View>

          <View style={styles.field}>
            <ThemedText variant="caption" style={styles.label}>
              Course ID / slug (optional)
            </ThemedText>
            <TextInput
              style={styles.input}
              value={courseIdInput}
              onChangeText={setCourseIdInput}
              placeholder="e.g., physics_mechanics_v1"
              placeholderTextColor={Colors.light.textSubdued}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={64}
            />
          </View>

          <View style={styles.field}>
            <ThemedText variant="caption" style={styles.label}>
              Subtitle
            </ThemedText>
            <TextInput
              style={styles.input}
              value={subtitle}
              onChangeText={setSubtitle}
              placeholder="Short tagline shown on course cards"
              placeholderTextColor={Colors.light.textSubdued}
              maxLength={240}
            />
          </View>

          <View style={styles.field}>
            <ThemedText variant="caption" style={styles.label}>
              Description
            </ThemedText>
            <TextInput
              style={[styles.input, styles.multiline]}
              value={description}
              onChangeText={setDescription}
              placeholder="What students will master in this course"
              placeholderTextColor={Colors.light.textSubdued}
              multiline
              maxLength={2000}
            />
          </View>

          <View style={styles.field}>
            <ThemedText variant="caption" style={styles.label}>
              Accent color
            </ThemedText>
            <View style={styles.pillsRow}>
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

          {formError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={Colors.light.error} />
              <ThemedText variant="caption" style={styles.errorText}>
                {formError}
              </ThemedText>
            </View>
          ) : null}

          <View style={styles.formActions}>
            <Button
              title="Cancel"
              variant="outline"
              disabled={isCreating}
              onPress={() => setShowCreateForm(false)}
            />
            <Button
              title={isCreating ? 'Creating…' : 'Create Course'}
              variant="primary"
              loading={isCreating}
              disabled={!title.trim() || isCreating}
              onPress={() => void handleCreate()}
            />
          </View>
        </Card>
      ) : null}

      {loading ? (
        <Card style={styles.centerCard}>
          <ActivityIndicator color={Colors.light.primary} />
          <ThemedText variant="caption" style={styles.subdued}>
            Loading courses…
          </ThemedText>
        </Card>
      ) : loadError ? (
        <Card style={styles.centerCard}>
          <ThemedText variant="body" style={styles.errorText}>
            {loadError}
          </ThemedText>
          <Button title="Try again" variant="outline" onPress={() => void loadCourses()} />
        </Card>
      ) : courses.length === 0 ? (
        <Card style={styles.centerCard}>
          <Ionicons name="book-outline" size={28} color={Colors.light.textSubdued} />
          <ThemedText variant="bodySemiBold">No courses yet</ThemedText>
          <ThemedText variant="caption" style={styles.subdued}>
            Create your first course to add modules, HTML5 lessons, and server-graded checks.
          </ThemedText>
        </Card>
      ) : (
        <View style={styles.list}>
          {courses.map((course) => {
            const token = accentTokens(course.accentColor);
            const published = Boolean(course.publishedAt);
            return (
              <Card
                key={course.id}
                onPress={() => onSelectCourse(course.id)}
                style={[styles.courseCard, { borderLeftColor: token.fg }]}
              >
                <View style={styles.courseTopRow}>
                  <View style={styles.courseTitleWrap}>
                    <ThemedText variant="sectionHeader">{course.title}</ThemedText>
                    <ThemedText variant="caption" style={styles.slugText}>
                      {course.id}
                    </ThemedText>
                  </View>
                  <View
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor: published
                          ? Colors.light.successBg
                          : Colors.light.surfaceMuted,
                      },
                    ]}
                  >
                    <Ionicons
                      name={published ? 'checkmark-circle' : 'document-text-outline'}
                      size={14}
                      color={published ? Colors.light.success : Colors.light.textSecondary}
                    />
                    <ThemedText
                      variant="caption"
                      style={{
                        color: published ? Colors.light.success : Colors.light.textSecondary,
                        fontWeight: '700',
                      }}
                    >
                      {published ? 'Published' : 'Draft'}
                    </ThemedText>
                  </View>
                </View>

                {course.subtitle ? (
                  <ThemedText variant="body" style={styles.subdued}>
                    {course.subtitle}
                  </ThemedText>
                ) : null}

                <View style={styles.metaRow}>
                  <View style={[styles.accentTag, { backgroundColor: token.bg }]}>
                    <View style={[styles.colorDot, { backgroundColor: token.fg }]} />
                    <ThemedText variant="caption" style={{ color: token.fg }}>
                      {token.label}
                    </ThemedText>
                  </View>
                  <ThemedText variant="caption" style={styles.subdued}>
                    {course.moduleCount} {course.moduleCount === 1 ? 'module' : 'modules'} ·{' '}
                    {course.lessonCount} {course.lessonCount === 1 ? 'lesson' : 'lessons'} ·{' '}
                    {course.assignedStudentCount}{' '}
                    {course.assignedStudentCount === 1 ? 'student' : 'students'}
                  </ThemedText>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={Colors.light.textSubdued}
                    style={styles.chevron}
                  />
                </View>
              </Card>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  sectionHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  sectionTitleWrap: { gap: 2, flexShrink: 1 },
  subdued: { color: Colors.light.textSecondary },
  formCard: { gap: Spacing.md },
  field: { gap: Spacing.xs },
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
  pillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  errorText: { color: Colors.light.error, flexShrink: 1 },
  formActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.sm },
  centerCard: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xl },
  list: { gap: Spacing.sm },
  courseCard: { gap: Spacing.sm, borderLeftWidth: 4 },
  courseTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  courseTitleWrap: { flex: 1, gap: 2 },
  slugText: { color: Colors.light.textSubdued, fontFamily: 'monospace' },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.sm,
  },
  accentTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  chevron: { marginLeft: 'auto' },
});
