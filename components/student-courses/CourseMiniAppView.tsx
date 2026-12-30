import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { fetchStudentCoursePath } from '@/lib/courses/api-client';
import {
  getCachedCoursePath,
  invalidateCourseProgressCache,
  setCachedCoursePath,
} from '@/lib/courses/client-cache';
import type { CourseLessonKind, StudentCoursePath } from '@/lib/courses/contracts';
import { IdentityApiError } from '@/lib/identity/errors';
import { courseAccentTokens } from './StudentDashboardShell';

const KIND_LABELS: Record<CourseLessonKind, string> = {
  mixed: 'Mixed',
  video: 'Video',
  interactive_html: 'Interactive Game',
  infographic: 'Infographic',
  quiz: 'Quiz',
};

const KIND_ICONS: Record<CourseLessonKind, keyof typeof Ionicons.glyphMap> = {
  mixed: 'layers-outline',
  video: 'play-circle-outline',
  interactive_html: 'game-controller-outline',
  infographic: 'image-outline',
  quiz: 'help-circle-outline',
};

export interface CourseMiniAppViewProps {
  courseId: string;
}

export function CourseMiniAppView({ courseId }: CourseMiniAppViewProps) {
  const { principal } = useAuth();
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;
  const userId = principal?.userId;

  const initialCache = getCachedCoursePath(userId, courseId);
  const [pathData, setPathData] = useState<StudentCoursePath | null>(initialCache?.data ?? null);
  const [loading, setLoading] = useState(!initialCache);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const loadPath = useCallback(
    async (forceRefresh = false) => {
      const requestId = ++requestIdRef.current;
      if (forceRefresh) {
        invalidateCourseProgressCache(userId, courseId);
      }
      const cached = forceRefresh ? null : getCachedCoursePath(userId, courseId);
      if (cached) {
        setPathData(cached.data);
        setLoading(false);
      } else {
        setLoading(true);
      }
      setErrorMessage(null);
      try {
        const token = await getTokenRef.current();
        if (!token) throw new Error('No session');
        const response = await fetchStudentCoursePath(token, courseId);
        if (requestId !== requestIdRef.current) return;
        setCachedCoursePath(userId, courseId, response);
        setPathData(response);
      } catch (caught) {
        if (requestId !== requestIdRef.current) return;
        if (!cached) {
          if (caught instanceof IdentityApiError && (caught.status === 403 || caught.status === 404)) {
            setErrorMessage('This course is unavailable or not assigned to your account.');
          } else {
            setErrorMessage(
              caught instanceof IdentityApiError ? caught.message : 'Could not load course path.'
            );
          }
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [courseId, userId]
  );

  useEffect(() => {
    void loadPath(false);
  }, [loadPath]);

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

  if (errorMessage || !pathData) {
    return (
      <Card style={styles.centerCard}>
        <Ionicons name="lock-closed-outline" size={32} color={Colors.light.textSubdued} />
        <ThemedText variant="sectionHeader">Course unavailable</ThemedText>
        <ThemedText variant="body" style={styles.centeredSubdued}>
          {errorMessage ?? 'This course could not be found.'}
        </ThemedText>
        <Button
          title="Back to My Courses"
          variant="primary"
          onPress={() => router.replace('/(v1)/student')}
        />
      </Card>
    );
  }

  const { course, modules } = pathData;
  const accent = courseAccentTokens(course.accentColor);
  const allLessons = modules.flatMap((m) => m.lessons);
  const nextLesson = allLessons.find((l) => l.id === course.nextLessonId && l.isUnlocked) ?? null;

  return (
    <View style={styles.container}>
      <View style={styles.topNav}>
        <Button
          title="← My Courses"
          variant="ghost"
          size="sm"
          onPress={() => router.replace('/(v1)/student')}
        />
        <Button
          title="Refresh"
          variant="outline"
          size="sm"
          iconName="refresh-outline"
          onPress={() => void loadPath(true)}
        />
      </View>

      {/* Course Hero Banner */}
      <Card style={[styles.heroCard, { backgroundColor: accent.bg, borderColor: accent.fg }]}>
        <View style={styles.heroHeader}>
          <View style={[styles.heroBadge, { backgroundColor: Colors.light.card }]}>
            <Ionicons name="compass-outline" size={16} color={accent.fg} />
            <ThemedText variant="caption" style={{ color: accent.fg, fontWeight: '700' }}>
              COURSE MINI-APP
            </ThemedText>
          </View>
          <ThemedText variant="caption" style={{ color: accent.fg, fontWeight: '700' }}>
            {course.progressPct}% complete
          </ThemedText>
        </View>
        <ThemedText variant="screenTitle" style={styles.heroTitle}>
          {course.title}
        </ThemedText>
        {course.subtitle ? (
          <ThemedText variant="bodySemiBold" style={styles.subdued}>
            {course.subtitle}
          </ThemedText>
        ) : null}
        {course.description ? (
          <ThemedText variant="body" style={styles.subdued}>
            {course.description}
          </ThemedText>
        ) : null}

        <View style={styles.progressWrap}>
          <ThemedText variant="caption" style={styles.subdued}>
            {course.completedLessons} of {course.totalLessons}{' '}
            {course.totalLessons === 1 ? 'lesson' : 'lessons'} complete
          </ThemedText>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(100, Math.max(0, course.progressPct))}%`,
                  backgroundColor: accent.fg,
                },
              ]}
            />
          </View>
        </View>

        {nextLesson ? (
          <Button
            title={
              course.completedLessons === 0
                ? 'Start First Lesson →'
                : `Continue: ${nextLesson.title} →`
            }
            variant="primary"
            onPress={() => router.push(`/(v1)/lesson/${encodeURIComponent(nextLesson.id)}`)}
          />
        ) : course.totalLessons > 0 ? (
          <View style={styles.completedBanner}>
            <Ionicons name="trophy-outline" size={18} color={Colors.light.success} />
            <ThemedText variant="bodySemiBold" style={{ color: Colors.light.success }}>
              Course complete! Tap any lesson below to review.
            </ThemedText>
          </View>
        ) : null}
      </Card>

      {/* Stepping-Stone Learning Path */}
      {modules.length === 0 ? (
        <Card style={styles.centerCard}>
          <ThemedText variant="bodySemiBold">Lessons coming soon</ThemedText>
          <ThemedText variant="caption" style={styles.centeredSubdued}>
            Your mentor has not published lessons in this course yet.
          </ThemedText>
        </Card>
      ) : (
        modules.map((mod, modIndex) => {
          const completedInModule = mod.lessons.filter((l) => l.status === 'completed').length;
          return (
            <View key={mod.id} style={styles.moduleSection}>
              <View style={styles.moduleHeader}>
                <View style={styles.moduleTitleWrap}>
                  <ThemedText variant="sectionHeader">
                    Module {modIndex + 1}: {mod.title}
                  </ThemedText>
                  {mod.description ? (
                    <ThemedText variant="caption" style={styles.subdued}>
                      {mod.description}
                    </ThemedText>
                  ) : null}
                </View>
                <ThemedText variant="caption" style={styles.moduleCount}>
                  {completedInModule}/{mod.lessons.length}
                </ThemedText>
              </View>

              <View style={styles.stepsList}>
                {mod.lessons.map((lesson, lessonIndex) => {
                  const isCompleted = lesson.status === 'completed';
                  const isUpNext = !isCompleted && lesson.isUnlocked && lesson.id === course.nextLessonId;
                  const isLocked = !lesson.isUnlocked;
                  const isLast = lessonIndex === mod.lessons.length - 1;

                  return (
                    <View key={lesson.id} style={styles.stepItem}>
                      <View style={styles.railColumn}>
                        <View
                          style={[
                            styles.stepNode,
                            isCompleted
                              ? styles.stepNodeCompleted
                              : isUpNext
                                ? { backgroundColor: accent.bg, borderColor: accent.fg }
                                : isLocked
                                  ? styles.stepNodeLocked
                                  : styles.stepNodeUnlocked,
                          ]}
                        >
                          <Ionicons
                            name={
                              isCompleted
                                ? 'checkmark'
                                : isLocked
                                  ? 'lock-closed'
                                  : KIND_ICONS[lesson.lessonKind]
                            }
                            size={16}
                            color={
                              isCompleted
                                ? Colors.light.textInverse
                                : isUpNext
                                  ? accent.fg
                                  : isLocked
                                    ? Colors.light.textSubdued
                                    : Colors.light.primary
                            }
                          />
                        </View>
                        {!isLast ? (
                          <View
                            style={[
                              styles.stepConnector,
                              isCompleted && styles.stepConnectorCompleted,
                            ]}
                          />
                        ) : null}
                      </View>

                      <Pressable
                        disabled={isLocked}
                        accessibilityRole={isLocked ? 'text' : 'button'}
                        accessibilityState={{ disabled: isLocked }}
                        accessibilityHint={
                          isLocked ? 'Complete previous lesson to unlock' : undefined
                        }
                        onPress={() => {
                          if (!isLocked) {
                            router.push(`/(v1)/lesson/${encodeURIComponent(lesson.id)}`);
                          }
                        }}
                        style={[
                          styles.lessonCard,
                          isUpNext && { borderColor: accent.fg, borderWidth: 2 },
                          isLocked && styles.lessonCardLocked,
                        ]}
                      >
                        <View style={styles.lessonTopRow}>
                          <ThemedText
                            variant="bodySemiBold"
                            style={isLocked ? styles.lockedText : undefined}
                          >
                            {lesson.title}
                          </ThemedText>
                          {isUpNext ? (
                            <View style={[styles.upNextPill, { backgroundColor: accent.bg }]}>
                              <ThemedText
                                variant="caption"
                                style={{ color: accent.fg, fontWeight: '700' }}
                              >
                                Up Next
                              </ThemedText>
                            </View>
                          ) : isCompleted ? (
                            <View style={styles.donePill}>
                              <ThemedText variant="caption" style={styles.donePillText}>
                                Done
                              </ThemedText>
                            </View>
                          ) : null}
                        </View>

                        <View style={styles.metaRow}>
                          <View style={styles.kindPill}>
                            <ThemedText variant="caption" style={styles.kindPillText}>
                              {KIND_LABELS[lesson.lessonKind]}
                            </ThemedText>
                          </View>
                          <ThemedText variant="caption" style={styles.subdued}>
                            {lesson.estimatedMinutes} min
                          </ThemedText>
                          {lesson.bestScorePct !== null ? (
                            <ThemedText variant="caption" style={styles.scoreText}>
                              Best: {lesson.bestScorePct}%
                            </ThemedText>
                          ) : null}
                        </View>

                        {isLocked ? (
                          <ThemedText variant="caption" style={styles.lockedHint}>
                            Complete previous lesson to unlock
                          </ThemedText>
                        ) : null}
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  topNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  centerCard: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xl },
  subdued: { color: Colors.light.textSecondary },
  centeredSubdued: { color: Colors.light.textSecondary, textAlign: 'center' },
  heroCard: { gap: Spacing.sm, borderWidth: 1 },
  heroHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  heroTitle: { color: Colors.light.textPrimary },
  progressWrap: { gap: Spacing.xs },
  progressTrack: {
    height: 10,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.card,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: Radii.pill },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.successBg,
  },
  moduleSection: { gap: Spacing.sm, marginTop: Spacing.xs },
  moduleHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  moduleTitleWrap: { flex: 1, gap: 2 },
  moduleCount: { color: Colors.light.textSubdued, fontWeight: '700' },
  stepsList: { gap: 0 },
  stepItem: { flexDirection: 'row', alignItems: 'stretch', gap: Spacing.sm },
  railColumn: { width: 32, alignItems: 'center' },
  stepNode: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.card,
    borderColor: Colors.light.borderStrong,
    marginTop: Spacing.md,
  },
  stepNodeCompleted: {
    backgroundColor: Colors.light.success,
    borderColor: Colors.light.success,
  },
  stepNodeUnlocked: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
  },
  stepNodeLocked: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.border,
  },
  stepConnector: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.light.border,
    marginVertical: 2,
  },
  stepConnectorCompleted: { backgroundColor: Colors.light.success },
  lessonCard: {
    flex: 1,
    gap: Spacing.xs,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  lessonCardLocked: {
    backgroundColor: Colors.light.surfaceMuted,
    opacity: 0.78,
  },
  lessonTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  upNextPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  donePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.successBg,
  },
  donePillText: { color: Colors.light.success, fontWeight: '700' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.sm },
  kindPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
  },
  kindPillText: { color: Colors.light.textSecondary, fontWeight: '600' },
  scoreText: { color: Colors.light.secondary, fontWeight: '700' },
  lockedText: { color: Colors.light.textSubdued },
  lockedHint: { color: Colors.light.textSubdued, fontStyle: 'italic' },
});
