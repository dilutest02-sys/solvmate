import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import {
  clearStudentLessonCheckpointRequest,
  fetchStudentLesson,
  saveStudentLessonCheckpointRequest,
  submitStudentLessonCheck,
} from '@/lib/courses/api-client';
import {
  getCachedStudentLesson,
  invalidateCourseProgressCache,
  patchCachedStudentLessonCheckpoint,
  setCachedStudentLesson,
} from '@/lib/courses/client-cache';
import type {
  CourseLessonKind,
  StudentLessonCheckpointDto,
  StudentLessonPayload,
  SubmitLessonCheckResult,
} from '@/lib/courses/contracts';
import { recordStudentStudyTimeRequest } from '@/lib/habits/api-client';
import { setCachedHabits } from '@/lib/habits/client-cache';
import { IdentityApiError } from '@/lib/identity/errors';
import { Html5GameStage, type BridgeCheckpointPayload } from './Html5GameStage';
import { LessonQuizCard } from './LessonQuizCard';
import { VideoEmbedBlock } from './VideoEmbedBlock';

const KIND_LABELS: Record<CourseLessonKind, string> = {
  mixed: 'Mixed',
  video: 'Video',
  interactive_html: 'Interactive Game',
  infographic: 'Infographic',
  quiz: 'Quiz',
};

function MarkdownNotesBlock({ notes }: { notes: string }) {
  const lines = notes.split(/\r?\n/);
  return (
    <Card style={styles.card}>
      <View style={styles.notesHeader}>
        <Ionicons name="document-text-outline" size={18} color={Colors.light.primary} />
        <ThemedText variant="bodySemiBold">Study notes</ThemedText>
      </View>
      <View style={styles.notesBody}>
        {lines.map((rawLine, index) => {
          const line = rawLine.trim();
          if (!line) return <View key={index} style={styles.noteSpacer} />;
          if (line.startsWith('### ')) {
            return (
              <ThemedText key={index} variant="bodySemiBold" style={styles.noteHeading}>
                {line.slice(4)}
              </ThemedText>
            );
          }
          if (line.startsWith('## ')) {
            return (
              <ThemedText key={index} variant="sectionHeader" style={styles.noteHeading}>
                {line.slice(3)}
              </ThemedText>
            );
          }
          if (line.startsWith('# ')) {
            return (
              <ThemedText key={index} variant="sectionHeader" style={styles.noteHeading}>
                {line.slice(2)}
              </ThemedText>
            );
          }
          if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
            return (
              <View key={index} style={styles.bulletRow}>
                <ThemedText variant="body" style={styles.bulletDot}>
                  •
                </ThemedText>
                <ThemedText variant="body" style={styles.noteParagraph}>
                  {line.slice(2)}
                </ThemedText>
              </View>
            );
          }
          return (
            <ThemedText key={index} variant="body" style={styles.noteParagraph}>
              {line}
            </ThemedText>
          );
        })}
      </View>
    </Card>
  );
}

export interface LessonPlayerViewProps {
  lessonId: string;
}

export function LessonPlayerView({ lessonId }: LessonPlayerViewProps) {
  const { principal } = useAuth();
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;
  const userId = principal?.userId;

  const initialCache = getCachedStudentLesson(userId, lessonId);
  const [lesson, setLesson] = useState<StudentLessonPayload | null>(initialCache?.data ?? null);
  const [loading, setLoading] = useState(!initialCache);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [bridgeNotice, setBridgeNotice] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);
  const [infographicZoomed, setInfographicZoomed] = useState(false);
  const [checkpoint, setCheckpoint] = useState<StudentLessonCheckpointDto | null>(
    initialCache?.data.checkpoint ?? null
  );
  const [checkpointStatus, setCheckpointStatus] = useState<
    'idle' | 'saving' | 'saved' | 'resumed' | 'error'
  >(initialCache?.data.checkpoint ? 'resumed' : 'idle');
  const [checkpointError, setCheckpointError] = useState<string | null>(null);
  const [stageResetKey, setStageResetKey] = useState(0);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resettingCheckpoint, setResettingCheckpoint] = useState(false);
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);
  const checkpointTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingCheckpointRef = useRef<BridgeCheckpointPayload | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (checkpointTimerRef.current !== null) {
        clearTimeout(checkpointTimerRef.current);
        checkpointTimerRef.current = null;
      }
    };
  }, []);

  const loadLesson = useCallback(
    async (forceRefresh = false) => {
      const requestId = ++requestIdRef.current;
      const cached = forceRefresh ? null : getCachedStudentLesson(userId, lessonId);
      if (cached) {
        setLesson(cached.data);
        setCheckpoint(cached.data.checkpoint ?? null);
        setCheckpointStatus(cached.data.checkpoint ? 'resumed' : 'idle');
        setLoading(false);
      } else {
        setLoading(true);
      }
      setLockedMessage(null);
      setErrorMessage(null);
      setActionError(null);
      setBridgeNotice(null);
      setCheckpointError(null);
      setInfographicZoomed(false);
      try {
        const token = await getTokenRef.current();
        if (!token) throw new Error('No session');
        const response = await fetchStudentLesson(token, lessonId);
        if (requestId !== requestIdRef.current) return;
        setCachedStudentLesson(userId, lessonId, response.lesson);
        setLesson(response.lesson);
        setCheckpoint(response.lesson.checkpoint ?? null);
        setCheckpointStatus(response.lesson.checkpoint ? 'resumed' : 'idle');
      } catch (caught) {
        if (requestId !== requestIdRef.current) return;
        if (!cached) {
          if (
            caught instanceof IdentityApiError &&
            caught.status === 403 &&
            String(caught.code) === 'lesson_locked'
          ) {
            setLockedMessage(caught.message);
          } else {
            setErrorMessage(
              caught instanceof IdentityApiError ? caught.message : 'Could not load this lesson.'
            );
          }
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [lessonId, userId]
  );

  useEffect(() => {
    void loadLesson(false);
  }, [loadLesson]);

  // Bounded 60s visibility-aware active-study heartbeat (silent on transient failures).
  useEffect(() => {
    if (!lesson || !userId) return;
    const intervalId = setInterval(() => {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        if (document.visibilityState !== 'visible') return;
      }
      void (async () => {
        try {
          const token = await getTokenRef.current();
          if (!token || !mountedRef.current) return;
          const updated = await recordStudentStudyTimeRequest(token, { deltaSeconds: 60 });
          if (mountedRef.current) {
            setCachedHabits(userId, updated);
          }
        } catch {
          // Non-fatal: never interrupt active lesson playback.
        }
      })();
    }, 60_000);
    return () => clearInterval(intervalId);
  }, [lesson?.id, userId]);

  const handleBridgeCheckpoint = useCallback(
    (payload: BridgeCheckpointPayload) => {
      if (!lesson) return;
      pendingCheckpointRef.current = payload;
      setCheckpointStatus('saving');
      setCheckpointError(null);
      if (checkpointTimerRef.current !== null) {
        clearTimeout(checkpointTimerRef.current);
      }
      const targetLessonId = lesson.id;
      checkpointTimerRef.current = setTimeout(() => {
        checkpointTimerRef.current = null;
        const latest = pendingCheckpointRef.current;
        pendingCheckpointRef.current = null;
        if (!latest || !mountedRef.current) return;
        void (async () => {
          try {
            const token = await getTokenRef.current();
            if (!token || !mountedRef.current) return;
            const res = await saveStudentLessonCheckpointRequest(token, targetLessonId, latest);
            if (!mountedRef.current) return;
            patchCachedStudentLessonCheckpoint(userId, targetLessonId, res.checkpoint);
            setCheckpoint(res.checkpoint);
            setCheckpointStatus('saved');
          } catch (caught) {
            if (!mountedRef.current) return;
            setCheckpointStatus('error');
            setCheckpointError(
              caught instanceof IdentityApiError ? caught.message : 'Could not save progress.'
            );
          }
        })();
      }, 500);
    },
    [lesson, userId]
  );

  const handleConfirmResetActivity = useCallback(async () => {
    if (!lesson || resettingCheckpoint) return;
    if (checkpointTimerRef.current !== null) {
      clearTimeout(checkpointTimerRef.current);
      checkpointTimerRef.current = null;
    }
    pendingCheckpointRef.current = null;
    setResettingCheckpoint(true);
    setCheckpointError(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      await clearStudentLessonCheckpointRequest(token, lesson.id);
      if (!mountedRef.current) return;
      patchCachedStudentLessonCheckpoint(userId, lesson.id, null);
      setCheckpoint(null);
      setCheckpointStatus('idle');
      setConfirmResetOpen(false);
      setStageResetKey((k) => k + 1);
    } catch (caught) {
      if (!mountedRef.current) return;
      setCheckpointError(
        caught instanceof IdentityApiError ? caught.message : 'Could not reset activity.'
      );
      setConfirmResetOpen(false);
    } finally {
      if (mountedRef.current) {
        setResettingCheckpoint(false);
      }
    }
  }, [lesson, resettingCheckpoint, userId]);

  const applyLessonResult = useCallback(
    (current: StudentLessonPayload, result: SubmitLessonCheckResult) => {
      const updated: StudentLessonPayload = {
        ...current,
        status: result.status,
        bestScorePct: result.bestScorePct,
        attemptsCount: result.attemptsCount,
        nextLessonId: result.nextLessonId ?? current.nextLessonId,
      };
      setCachedStudentLesson(userId, updated.id, updated);
      invalidateCourseProgressCache(userId, updated.courseId);
      setLesson(updated);
    },
    [userId]
  );

  const markComplete = useCallback(
    async (source: 'manual' | 'html_bridge', scorePct?: number) => {
      if (!lesson) return;
      if (source === 'html_bridge' && lesson.requiresQuizPass && lesson.questions.length > 0) {
        setBridgeNotice(
          'Interactive activity done! Complete the check below to finish this lesson.'
        );
        return;
      }

      setCompleting(true);
      setActionError(null);
      try {
        const token = await getTokenRef.current();
        if (!token) throw new Error('No session');
        const result = await submitStudentLessonCheck(token, lesson.id, {
          kind: 'complete',
          source,
          ...(scorePct !== undefined ? { scorePct } : {}),
        });
        applyLessonResult(lesson, result);
      } catch (caught) {
        setActionError(
          caught instanceof IdentityApiError ? caught.message : 'Could not mark lesson complete.'
        );
      } finally {
        setCompleting(false);
      }
    },
    [applyLessonResult, lesson]
  );

  const handleGraded = (result: SubmitLessonCheckResult) => {
    if (!lesson) return;
    applyLessonResult(lesson, result);
  };

  if (loading) {
    return (
      <Card style={styles.centerCard}>
        <ActivityIndicator color={Colors.light.primary} />
        <ThemedText variant="caption" style={styles.subdued}>
          Loading lesson…
        </ThemedText>
      </Card>
    );
  }

  if (lockedMessage) {
    return (
      <Card style={styles.centerCard}>
        <Ionicons name="lock-closed-outline" size={32} color={Colors.light.warning} />
        <ThemedText variant="sectionHeader">Lesson locked</ThemedText>
        <ThemedText variant="body" style={styles.centeredSubdued}>
          {lockedMessage}
        </ThemedText>
        <Button
          title="Back to My Courses"
          variant="primary"
          onPress={() => router.replace('/(v1)/student')}
        />
      </Card>
    );
  }

  if (errorMessage || !lesson) {
    return (
      <Card style={styles.centerCard}>
        <Ionicons name="alert-circle-outline" size={32} color={Colors.light.error} />
        <ThemedText variant="sectionHeader">Lesson unavailable</ThemedText>
        <ThemedText variant="body" style={styles.centeredSubdued}>
          {errorMessage ?? 'This lesson could not be found.'}
        </ThemedText>
        <View style={styles.rowWrap}>
          <Button title="Try again" variant="outline" onPress={() => void loadLesson(true)} />
          <Button
            title="Back to My Courses"
            variant="primary"
            onPress={() => router.replace('/(v1)/student')}
          />
        </View>
      </Card>
    );
  }

  const isCompleted = lesson.status === 'completed';
  const quizBlocksManualComplete = lesson.requiresQuizPass && lesson.questions.length > 0;

  return (
    <View style={styles.container}>
      {/* Focused Mini-App Top Bar */}
      <View style={styles.topNav}>
        <Button
          title={`← ${lesson.courseTitle}`}
          variant="ghost"
          size="sm"
          onPress={() => router.replace(`/(v1)/course/${encodeURIComponent(lesson.courseId)}`)}
        />
      </View>

      <Card style={styles.headerCard}>
        <View style={styles.headerBadges}>
          <View style={styles.kindPill}>
            <ThemedText variant="caption" style={styles.kindPillText}>
              {KIND_LABELS[lesson.lessonKind]}
            </ThemedText>
          </View>
          <ThemedText variant="caption" style={styles.subdued}>
            {lesson.estimatedMinutes} min
          </ThemedText>
          {isCompleted ? (
            <View style={styles.donePill}>
              <Ionicons name="checkmark-circle" size={14} color={Colors.light.success} />
              <ThemedText variant="caption" style={styles.donePillText}>
                Completed
              </ThemedText>
            </View>
          ) : null}
        </View>
        <ThemedText variant="screenTitle" style={styles.lessonTitle}>
          {lesson.title}
        </ThemedText>
        {lesson.summary ? (
          <ThemedText variant="body" style={styles.subdued}>
            {lesson.summary}
          </ThemedText>
        ) : null}
      </Card>

      {lesson.videoUrl ? <VideoEmbedBlock videoUrl={lesson.videoUrl} /> : null}

      {lesson.infographicUrl ? (
        <Card style={styles.card}>
          <View style={styles.infographicHeader}>
            <View style={styles.notesHeader}>
              <Ionicons name="image-outline" size={18} color={Colors.light.primary} />
              <ThemedText variant="bodySemiBold">Visual infographic</ThemedText>
            </View>
            <Button
              title={infographicZoomed ? 'Fit' : 'Zoom'}
              variant="ghost"
              size="sm"
              iconName={infographicZoomed ? 'contract-outline' : 'expand-outline'}
              onPress={() => setInfographicZoomed((value) => !value)}
            />
          </View>
          <Pressable onPress={() => setInfographicZoomed((value) => !value)}>
            <Image
              source={{ uri: lesson.infographicUrl }}
              accessibilityLabel={`${lesson.title} infographic`}
              resizeMode={infographicZoomed ? 'cover' : 'contain'}
              style={[
                styles.infographicImage,
                infographicZoomed && styles.infographicImageZoomed,
              ]}
            />
          </Pressable>
        </Card>
      ) : null}

      {lesson.htmlContent || lesson.htmlAssetUrl ? (
        <View style={styles.stageGroup}>
          {checkpoint || checkpointStatus === 'saving' || checkpointStatus === 'saved' || checkpointError ? (
            <View style={styles.checkpointBar}>
              <View style={styles.checkpointStatusRow}>
                {checkpointStatus === 'saving' ? (
                  <ThemedText variant="caption" style={styles.subdued}>
                    Saving progress…
                  </ThemedText>
                ) : checkpointStatus === 'saved' ? (
                  <View style={styles.checkpointBadge}>
                    <Ionicons name="cloud-done-outline" size={14} color={Colors.light.success} />
                    <ThemedText variant="caption" style={styles.checkpointBadgeText}>
                      Progress saved
                    </ThemedText>
                  </View>
                ) : checkpointStatus === 'resumed' && checkpoint ? (
                  <View style={styles.checkpointBadge}>
                    <Ionicons name="play-circle-outline" size={14} color={Colors.light.info} />
                    <ThemedText variant="caption" style={styles.infoText}>
                      {checkpoint.resumeLabel
                        ? `Resumed: ${checkpoint.resumeLabel}`
                        : 'Progress resumed'}
                    </ThemedText>
                  </View>
                ) : null}
                {checkpointError ? (
                  <ThemedText variant="caption" style={styles.errorText}>
                    {checkpointError}
                  </ThemedText>
                ) : null}
              </View>
              {checkpoint ? (
                <Button
                  title="Reset activity"
                  variant="ghost"
                  size="sm"
                  iconName="refresh-outline"
                  disabled={resettingCheckpoint}
                  onPress={() => setConfirmResetOpen(true)}
                />
              ) : null}
            </View>
          ) : null}
          <Html5GameStage
            key={`${lesson.id}-${stageResetKey}`}
            lessonId={lesson.id}
            htmlContent={lesson.htmlContent}
            htmlAssetUrl={lesson.htmlAssetUrl}
            initialCheckpoint={checkpoint}
            onBridgeCheckpoint={handleBridgeCheckpoint}
            onBridgeComplete={(scorePct) => {
              void markComplete('html_bridge', scorePct);
            }}
          />
          <ConfirmDialog
            visible={confirmResetOpen}
            title="Reset activity progress?"
            description="This clears your saved mid-lesson checkpoint so you can start the interactive activity from the beginning."
            confirmLabel="Reset"
            cancelLabel="Keep progress"
            destructive
            loading={resettingCheckpoint}
            onConfirm={() => void handleConfirmResetActivity()}
            onCancel={() => setConfirmResetOpen(false)}
          />
        </View>
      ) : null}

      {bridgeNotice ? (
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle" size={18} color={Colors.light.info} />
          <ThemedText variant="caption" style={styles.infoText}>
            {bridgeNotice}
          </ThemedText>
        </View>
      ) : null}

      {lesson.markdownNotes ? <MarkdownNotesBlock notes={lesson.markdownNotes} /> : null}

      {lesson.questions.length > 0 ? (
        <LessonQuizCard
          key={lesson.id}
          lessonId={lesson.id}
          questions={lesson.questions}
          requiresQuizPass={lesson.requiresQuizPass}
          onGraded={handleGraded}
        />
      ) : null}

      {actionError ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={16} color={Colors.light.error} />
          <ThemedText variant="caption" style={styles.errorText}>
            {actionError}
          </ThemedText>
        </View>
      ) : null}

      {/* Completion & Next Lesson Footer */}
      <Card style={styles.footerCard}>
        {isCompleted ? (
          <>
            <View style={styles.completedRow}>
              <Ionicons name="checkmark-circle" size={22} color={Colors.light.success} />
              <ThemedText variant="bodySemiBold" style={styles.completedText}>
                Lesson complete{lesson.bestScorePct !== null ? ` · Best score: ${lesson.bestScorePct}%` : ''}
              </ThemedText>
            </View>
            {lesson.nextLessonId ? (
              <Button
                title="Next Lesson →"
                variant="primary"
                size="lg"
                onPress={() =>
                  router.replace(`/(v1)/lesson/${encodeURIComponent(lesson.nextLessonId!)}`)
                }
              />
            ) : (
              <Button
                title="Finish & Return to Course"
                variant="secondary"
                size="lg"
                onPress={() =>
                  router.replace(`/(v1)/course/${encodeURIComponent(lesson.courseId)}`)
                }
              />
            )}
          </>
        ) : !quizBlocksManualComplete ? (
          <Button
            title={completing ? 'Saving progress…' : 'Mark Lesson Complete'}
            variant="primary"
            size="lg"
            loading={completing}
            disabled={completing}
            onPress={() => void markComplete('manual')}
          />
        ) : (
          <ThemedText variant="caption" style={styles.centeredSubdued}>
            Pass the quick check above (70%+) to complete this lesson and unlock the next one.
          </ThemedText>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  topNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' },
  centerCard: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xl },
  card: { gap: Spacing.sm },
  headerCard: { gap: Spacing.sm },
  headerBadges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.sm },
  kindPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  kindPillText: { color: Colors.light.primary, fontWeight: '700' },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.successBg,
  },
  donePillText: { color: Colors.light.success, fontWeight: '700' },
  lessonTitle: { color: Colors.light.textPrimary },
  subdued: { color: Colors.light.textSecondary },
  centeredSubdued: { color: Colors.light.textSecondary, textAlign: 'center' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  infographicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infographicImage: {
    width: '100%',
    height: 300,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
  },
  infographicImageZoomed: { height: 520 },
  notesHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  notesBody: { gap: Spacing.xs },
  noteSpacer: { height: Spacing.xs },
  noteHeading: { color: Colors.light.textPrimary, marginTop: Spacing.xs },
  noteParagraph: { color: Colors.light.textPrimary, flex: 1 },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  bulletDot: { color: Colors.light.primary, fontWeight: '700' },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.infoBg,
  },
  infoText: { color: Colors.light.info, flex: 1 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  errorText: { color: Colors.light.error, flex: 1 },
  footerCard: { gap: Spacing.md },
  completedRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  completedText: { color: Colors.light.success, flex: 1 },
  stageGroup: { gap: Spacing.xs },
  checkpointBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.xs,
  },
  checkpointStatusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.sm,
    flexShrink: 1,
  },
  checkpointBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
  },
  checkpointBadgeText: { color: Colors.light.success, fontWeight: '600' },
});
