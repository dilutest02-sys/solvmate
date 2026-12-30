import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StudentLabAccess } from '@/components/lab/LabAccess';
import { DailyReviewBannerCard } from '@/components/student-review/DailyReviewBannerCard';
import { StudyHabitCard } from '@/components/student-habits/StudyHabitCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { fetchStudentCourses } from '@/lib/courses/api-client';
import {
  getCachedStudentCourses,
  invalidateCourseCache,
  setCachedStudentCourses,
} from '@/lib/courses/client-cache';
import type { CourseAccentColor, StudentCourseCard } from '@/lib/courses/contracts';
import {
  fetchStudentHabits,
  updateStudentDailyTargetRequest,
} from '@/lib/habits/api-client';
import {
  getCachedHabits,
  invalidateHabitsCache,
  setCachedHabits,
} from '@/lib/habits/client-cache';
import type { StudentHabitSummary } from '@/lib/habits/contracts';
import { IdentityApiError } from '@/lib/identity/errors';
import { fetchStudentDailyReview } from '@/lib/review/api-client';
import {
  getCachedDailyReview,
  invalidateReviewCache,
  setCachedDailyReview,
} from '@/lib/review/client-cache';
import type { StudentDailyReviewResponse } from '@/lib/review/contracts';

export function courseAccentTokens(color: CourseAccentColor): { fg: string; bg: string } {
  switch (color) {
    case 'secondary':
      return { fg: Colors.light.secondary, bg: Colors.light.secondaryLight };
    case 'amber':
      return { fg: Colors.light.warning, bg: Colors.light.warningBg };
    case 'emerald':
      return { fg: Colors.light.success, bg: Colors.light.successBg };
    case 'primary':
    default:
      return { fg: Colors.light.primary, bg: Colors.light.primaryLight };
  }
}

export function StudentDashboardShell() {
  const { principal, signOut } = useAuth();
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;
  const userId = principal?.userId;

  const initialCache = getCachedStudentCourses(userId);
  const initialReviewCache = getCachedDailyReview(userId);
  const initialHabitsCache = getCachedHabits(userId);
  const [courses, setCourses] = useState<StudentCourseCard[]>(initialCache?.data ?? []);
  const [loading, setLoading] = useState(!initialCache);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reviewData, setReviewData] = useState<StudentDailyReviewResponse | null>(
    initialReviewCache?.data ?? null
  );
  const [reviewLoading, setReviewLoading] = useState(!initialReviewCache);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [habitsData, setHabitsData] = useState<StudentHabitSummary | null>(
    initialHabitsCache?.data ?? null
  );
  const [habitsLoading, setHabitsLoading] = useState(!initialHabitsCache);
  const [habitsError, setHabitsError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [showResources, setShowResources] = useState(false);
  const requestIdRef = useRef(0);
  const reviewRequestIdRef = useRef(0);
  const habitsRequestIdRef = useRef(0);

  const displayName = principal?.displayName ?? 'Student';

  const loadHabits = useCallback(
    async (forceRefresh = false) => {
      const requestId = ++habitsRequestIdRef.current;
      if (forceRefresh) {
        invalidateHabitsCache(userId);
      }
      const cached = forceRefresh ? null : getCachedHabits(userId);
      if (cached) {
        setHabitsData(cached.data);
        setHabitsLoading(false);
      } else {
        setHabitsLoading(true);
      }
      setHabitsError(null);
      try {
        const token = await getTokenRef.current();
        if (!token) throw new Error('No session');
        const response = await fetchStudentHabits(token);
        if (requestId !== habitsRequestIdRef.current) return;
        setCachedHabits(userId, response);
        setHabitsData(response);
      } catch (caught) {
        if (requestId !== habitsRequestIdRef.current) return;
        if (!cached) {
          setHabitsError(
            caught instanceof IdentityApiError
              ? caught.message
              : 'Could not load your study habits.'
          );
        }
      } finally {
        if (requestId === habitsRequestIdRef.current) {
          setHabitsLoading(false);
        }
      }
    },
    [userId]
  );

  const handleUpdateTarget = useCallback(
    async (dailyTargetMinutes: number) => {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const updated = await updateStudentDailyTargetRequest(token, { dailyTargetMinutes });
      setCachedHabits(userId, updated);
      setHabitsData(updated);
    },
    [userId]
  );

  const loadReviewSummary = useCallback(
    async (forceRefresh = false) => {
      const requestId = ++reviewRequestIdRef.current;
      if (forceRefresh) {
        invalidateReviewCache(userId);
      }
      const cached = forceRefresh ? null : getCachedDailyReview(userId);
      if (cached) {
        setReviewData(cached.data);
        setReviewLoading(false);
      } else {
        setReviewLoading(true);
      }
      setReviewError(null);
      try {
        const token = await getTokenRef.current();
        if (!token) throw new Error('No session');
        const response = await fetchStudentDailyReview(token);
        if (requestId !== reviewRequestIdRef.current) return;
        setCachedDailyReview(userId, response);
        setReviewData(response);
      } catch (caught) {
        if (requestId !== reviewRequestIdRef.current) return;
        if (!cached) {
          setReviewError(
            caught instanceof IdentityApiError
              ? caught.message
              : 'Could not load your review schedule.'
          );
        }
      } finally {
        if (requestId === reviewRequestIdRef.current) {
          setReviewLoading(false);
        }
      }
    },
    [userId]
  );

  const loadCourses = useCallback(
    async (forceRefresh = false) => {
      const requestId = ++requestIdRef.current;
      if (forceRefresh) {
        invalidateCourseCache(userId);
      }
      const cached = forceRefresh ? null : getCachedStudentCourses(userId);
      if (cached) {
        setCourses(cached.data);
        setLoading(false);
      } else {
        setLoading(true);
      }
      setLoadError(null);
      try {
        const token = await getTokenRef.current();
        if (!token) throw new Error('No session');
        const response = await fetchStudentCourses(token);
        if (requestId !== requestIdRef.current) return;
        setCachedStudentCourses(userId, response.courses);
        setCourses(response.courses);
      } catch (caught) {
        if (requestId !== requestIdRef.current) return;
        if (!cached) {
          setLoadError(
            caught instanceof IdentityApiError ? caught.message : 'Could not load your courses.'
          );
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [userId]
  );

  const refreshAll = useCallback(() => {
    void loadCourses(true);
    void loadReviewSummary(true);
    void loadHabits(true);
  }, [loadCourses, loadReviewSummary, loadHabits]);

  useEffect(() => {
    void loadCourses(false);
    void loadReviewSummary(false);
    void loadHabits(false);
  }, [loadCourses, loadReviewSummary, loadHabits]);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setSignOutError(null);
    setIsSigningOut(true);
    try {
      await signOut();
    } catch {
      setSignOutError('Could not sign out right now. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.headerCard}>
        <View style={styles.headerTopRow}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Ionicons name="sparkles" size={22} color={Colors.light.primary} />
            </View>
            <View style={styles.brandTextWrap}>
              <ThemedText variant="caption" style={styles.brandLabel}>
                SOLVMATE
              </ThemedText>
              <ThemedText variant="screenTitle" style={styles.greeting} numberOfLines={1}>
                Hi, {displayName}
              </ThemedText>
            </View>
          </View>
          <View style={styles.headerActions}>
            <Button
              title="Refresh"
              variant="outline"
              size="sm"
              iconName="refresh-outline"
              onPress={refreshAll}
            />
            <Button
              title="Profile"
              variant="ghost"
              size="sm"
              onPress={() => router.push('/(v1)/home')}
            />
            <Button
              title={isSigningOut ? 'Signing out…' : 'Sign out'}
              variant="ghost"
              size="sm"
              loading={isSigningOut}
              disabled={isSigningOut}
              onPress={() => void handleSignOut()}
            />
          </View>
        </View>
        {signOutError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color={Colors.light.error} />
            <ThemedText variant="caption" style={styles.errorText}>
              {signOutError}
            </ThemedText>
          </View>
        ) : null}
      </Card>

      <StudyHabitCard
        data={habitsData}
        loading={habitsLoading}
        error={habitsError}
        onRetry={() => void loadHabits(true)}
        onUpdateTarget={handleUpdateTarget}
      />

      <DailyReviewBannerCard
        data={reviewData}
        loading={reviewLoading}
        error={reviewError}
        onRetry={() => void loadReviewSummary(true)}
        onOpenReview={() => router.push('/(v1)/review')}
      />

      <View style={styles.sectionHeader}>
        <ThemedText variant="sectionHeader">My Courses</ThemedText>
        <ThemedText variant="caption" style={styles.subdued}>
          Tap a course to open its interactive learning path.
        </ThemedText>
      </View>

      {loading ? (
        <Card style={styles.centerCard}>
          <ActivityIndicator color={Colors.light.primary} />
          <ThemedText variant="caption" style={styles.subdued}>
            Loading your courses…
          </ThemedText>
        </Card>
      ) : loadError ? (
        <Card style={styles.centerCard}>
          <ThemedText variant="body" style={styles.errorText}>
            {loadError}
          </ThemedText>
          <Button title="Try again" variant="outline" onPress={() => void loadCourses(true)} />
        </Card>
      ) : courses.length === 0 ? (
        <Card style={styles.centerCard}>
          <Ionicons name="book-outline" size={32} color={Colors.light.textSubdued} />
          <ThemedText variant="sectionHeader">No courses assigned yet</ThemedText>
          <ThemedText variant="body" style={styles.emptyText}>
            Your courses will appear here as soon as your mentor assigns them to your account.
          </ThemedText>
          <Button title="Refresh courses" variant="outline" onPress={() => void loadCourses(true)} />
        </Card>
      ) : (
        <View style={styles.courseList}>
          {courses.map((course) => {
            const accent = courseAccentTokens(course.accentColor);
            const ctaLabel =
              course.totalLessons > 0 && course.completedLessons >= course.totalLessons
                ? 'Review Course →'
                : course.completedLessons > 0
                  ? 'Continue Learning →'
                  : 'Start Course →';
            const openCourse = () => {
              router.push(`/(v1)/course/${encodeURIComponent(course.id)}`);
            };
            return (
              <Card
                key={course.id}
                onPress={openCourse}
                style={[styles.courseCard, { borderLeftColor: accent.fg }]}
              >
                <View style={styles.courseTop}>
                  <View style={[styles.courseIconBadge, { backgroundColor: accent.bg }]}>
                    <Ionicons name="rocket-outline" size={20} color={accent.fg} />
                  </View>
                  <View style={styles.courseTitleWrap}>
                    <ThemedText variant="sectionHeader">{course.title}</ThemedText>
                    {course.subtitle ? (
                      <ThemedText variant="caption" style={styles.subdued}>
                        {course.subtitle}
                      </ThemedText>
                    ) : null}
                  </View>
                </View>

                <View style={styles.progressWrap}>
                  <View style={styles.progressLabelRow}>
                    <ThemedText variant="caption" style={styles.subdued}>
                      {course.completedLessons} / {course.totalLessons}{' '}
                      {course.totalLessons === 1 ? 'lesson' : 'lessons'}
                    </ThemedText>
                    <ThemedText variant="caption" style={{ color: accent.fg, fontWeight: '700' }}>
                      {course.progressPct}%
                    </ThemedText>
                  </View>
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

                <Button
                  title={ctaLabel}
                  variant={course.progressPct >= 100 ? 'outline' : 'primary'}
                  onPress={openCourse}
                />
              </Card>
            );
          })}
        </View>
      )}

      <View style={styles.resourcesFooter}>
        <Button
          title={showResources ? 'Hide resource requests' : 'Show resource requests'}
          variant="ghost"
          size="sm"
          iconName={showResources ? 'chevron-up-outline' : 'chevron-down-outline'}
          onPress={() => setShowResources((value) => !value)}
        />
        {showResources && principal ? (
          <View style={styles.resourcesWrap}>
            <StudentLabAccess key={principal.userId} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  headerCard: { gap: Spacing.sm },
  headerTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexShrink: 1 },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primaryLight,
  },
  brandTextWrap: { flexShrink: 1 },
  brandLabel: { color: Colors.light.secondary, fontWeight: '700', letterSpacing: 0.6 },
  greeting: { color: Colors.light.textPrimary },
  headerActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.xs },
  sectionHeader: { gap: 2 },
  subdued: { color: Colors.light.textSecondary },
  emptyText: { color: Colors.light.textSecondary, textAlign: 'center', maxWidth: 380 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  errorText: { color: Colors.light.error, flexShrink: 1 },
  centerCard: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xl },
  courseList: { gap: Spacing.md },
  courseCard: { gap: Spacing.md, borderLeftWidth: 4 },
  courseTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  courseIconBadge: {
    width: 42,
    height: 42,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  courseTitleWrap: { flex: 1, gap: 2 },
  progressWrap: { gap: Spacing.xs },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressTrack: {
    height: 8,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: Radii.pill },
  resourcesFooter: { marginTop: Spacing.sm, gap: Spacing.sm, alignItems: 'flex-start' },
  resourcesWrap: { width: '100%', gap: Spacing.md },
});
