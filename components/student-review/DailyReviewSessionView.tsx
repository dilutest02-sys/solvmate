import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { IdentityApiError } from '@/lib/identity/errors';
import {
  adjustStudentReviewRatingRequest,
  fetchStudentDailyReview,
  submitStudentReviewAnswerRequest,
} from '@/lib/review/api-client';
import {
  getCachedDailyReview,
  invalidateReviewCache,
  setCachedDailyReview,
} from '@/lib/review/client-cache';
import type {
  AdjustableReviewRating,
  StudentConceptMasteryItem,
  StudentDailyReviewResponse,
  StudentReviewCardItem,
  SubmitReviewAnswerResult,
} from '@/lib/review/contracts';
import { conceptSlugToLabel } from '@/lib/review/validation';
import {
  formatNextReviewInterval,
  getMasteryBadgeMeta,
  sortConceptMasteries,
} from './review-display';

const RATING_OPTIONS: { rating: AdjustableReviewRating; label: string }[] = [
  { rating: 2, label: 'Hard' },
  { rating: 3, label: 'Good' },
  { rating: 4, label: 'Easy' },
];

export interface DailyReviewSessionViewProps {
  initialCourseId?: string | null;
}

export function DailyReviewSessionView({ initialCourseId = null }: DailyReviewSessionViewProps) {
  const { principal } = useAuth();
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;
  const userId = principal?.userId;

  const [courseFilter, setCourseFilter] = useState<string | null>(initialCourseId);
  const initialCache = getCachedDailyReview(userId, initialCourseId);
  const [data, setData] = useState<StudentDailyReviewResponse | null>(initialCache?.data ?? null);
  const [sessionQueue, setSessionQueue] = useState<StudentReviewCardItem[]>(
    initialCache?.data.dueCards ?? []
  );
  const [loading, setLoading] = useState(!initialCache);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [cardIndex, setCardIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitReviewAnswerResult | null>(null);
  const [adjustingRating, setAdjustingRating] = useState(false);
  const [adjustError, setAdjustError] = useState<string | null>(null);

  const [reviewedCount, setReviewedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [masteryOverride, setMasteryOverride] = useState<Map<string, StudentConceptMasteryItem>>(
    () => new Map()
  );

  const requestIdRef = useRef(0);
  const cardShownAtMsRef = useRef<number>(Date.now());

  const resetCardState = useCallback(() => {
    setSelectedOptionId(null);
    setHintOpen(false);
    setUsedHint(false);
    setActionError(null);
    setResult(null);
    setAdjustError(null);
    cardShownAtMsRef.current = Date.now();
  }, []);

  const loadQueue = useCallback(
    async (filter: string | null, forceRefresh = false) => {
      const requestId = ++requestIdRef.current;
      if (forceRefresh) {
        invalidateReviewCache(userId);
      }
      const cached = forceRefresh ? null : getCachedDailyReview(userId, filter);
      if (cached) {
        setData(cached.data);
        setSessionQueue(cached.data.dueCards);
        setCardIndex(0);
        setReviewedCount(0);
        setCorrectCount(0);
        setMasteryOverride(new Map());
        resetCardState();
        setLoading(false);
      } else {
        setLoading(true);
      }
      setLoadError(null);
      try {
        const token = await getTokenRef.current();
        if (!token) throw new Error('No session');
        const response = await fetchStudentDailyReview(token, { courseId: filter });
        if (requestId !== requestIdRef.current) return;
        setCachedDailyReview(userId, response, filter);
        setData(response);
        setSessionQueue(response.dueCards);
        setCardIndex(0);
        setReviewedCount(0);
        setCorrectCount(0);
        setMasteryOverride(new Map());
        resetCardState();
      } catch (caught) {
        if (requestId !== requestIdRef.current) return;
        if (!cached) {
          setLoadError(
            caught instanceof IdentityApiError ? caught.message : 'Could not load Daily Review.'
          );
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [resetCardState, userId]
  );

  useEffect(() => {
    void loadQueue(courseFilter, false);
  }, [courseFilter, loadQueue]);

  const activeCard = cardIndex < sessionQueue.length ? sessionQueue[cardIndex] : null;
  const sessionComplete = sessionQueue.length > 0 && cardIndex >= sessionQueue.length;
  const remainingDueBeyondSession = useMemo(() => {
    if (!data) return 0;
    const filteredCourseDue = courseFilter
      ? (data.courses.find((c) => c.courseId === courseFilter)?.dueCount ?? 0)
      : data.totalDueCount;
    return Math.max(0, filteredCourseDue - reviewedCount);
  }, [courseFilter, data, reviewedCount]);

  const sortedMastery = useMemo(() => {
    const merged = new Map<string, StudentConceptMasteryItem>();
    for (const item of data?.mastery ?? []) {
      merged.set(item.conceptTagId, item);
    }
    for (const [id, item] of masteryOverride.entries()) {
      merged.set(id, item);
    }
    return sortConceptMasteries(Array.from(merged.values()));
  }, [data?.mastery, masteryOverride]);

  const handleToggleHint = () => {
    setHintOpen((open) => {
      const next = !open;
      if (next) setUsedHint(true);
      return next;
    });
  };

  const handleSubmitAnswer = async () => {
    if (!activeCard || !selectedOptionId || submitting || result) return;
    setSubmitting(true);
    setActionError(null);
    const responseTimeMs = Math.max(0, Date.now() - cardShownAtMsRef.current);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const graded = await submitStudentReviewAnswerRequest(token, {
        questionId: activeCard.questionId,
        selectedOptionId,
        usedHint,
        responseTimeMs,
      });
      setResult(graded);
      setReviewedCount((count) => count + 1);
      if (graded.isCorrect) setCorrectCount((count) => count + 1);
      if (graded.masteryUpdates.length > 0) {
        setMasteryOverride((prev) => {
          const next = new Map(prev);
          for (const item of graded.masteryUpdates) {
            next.set(item.conceptTagId, item);
          }
          return next;
        });
      }
      invalidateReviewCache(userId);
    } catch (caught) {
      setActionError(
        caught instanceof IdentityApiError ? caught.message : 'Could not check your answer.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdjustRating = async (rating: AdjustableReviewRating) => {
    if (!result || !result.canAdjustRating || adjustingRating || result.recordedRating === rating) {
      return;
    }
    setAdjustingRating(true);
    setAdjustError(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const updated = await adjustStudentReviewRatingRequest(token, {
        attemptId: result.attemptId,
        rating,
      });
      setResult((current) =>
        current && current.attemptId === updated.attemptId
          ? {
              ...current,
              recordedRating: updated.recordedRating,
              nextDueAt: updated.nextDueAt,
              scheduledDays: updated.scheduledDays,
              state: updated.state,
              inWeakReviewQueue: updated.inWeakReviewQueue,
            }
          : current
      );
      invalidateReviewCache(userId);
    } catch (caught) {
      setAdjustError(
        caught instanceof IdentityApiError
          ? caught.message
          : 'Could not adjust the recall rating.'
      );
    } finally {
      setAdjustingRating(false);
    }
  };

  const handleNextCard = () => {
    setCardIndex((idx) => idx + 1);
    resetCardState();
  };

  const sessionAccuracyPct =
    reviewedCount > 0 ? Math.round((correctCount / reviewedCount) * 100) : 0;

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Button
          title="← Back to Courses"
          variant="ghost"
          size="sm"
          onPress={() => router.push('/(v1)/student')}
        />
        <Button
          title="Refresh"
          variant="outline"
          size="sm"
          iconName="refresh-outline"
          onPress={() => void loadQueue(courseFilter, true)}
        />
      </View>

      <View style={styles.titleRow}>
        <ThemedText variant="screenTitle" style={styles.screenTitle}>
          Daily Review
        </ThemedText>
        {data ? (
          <View
            style={[
              styles.duePill,
              {
                backgroundColor:
                  data.totalDueCount > 0 ? Colors.light.secondaryLight : Colors.light.successBg,
              },
            ]}
          >
            <ThemedText
              variant="caption"
              style={{
                color: data.totalDueCount > 0 ? Colors.light.secondary : Colors.light.success,
                fontWeight: '700',
              }}
            >
              {data.totalDueCount > 0 ? `${data.totalDueCount} due` : 'All caught up'}
            </ThemedText>
          </View>
        ) : null}
      </View>

      {/* Course Filter Pills */}
      {data && data.courses.length > 0 ? (
        <View style={styles.filterRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: courseFilter === null }}
            onPress={() => setCourseFilter(null)}
            style={[styles.filterPill, courseFilter === null && styles.filterPillSelected]}
          >
            <ThemedText
              variant="caption"
              style={courseFilter === null ? styles.filterTextSelected : styles.filterText}
            >
              All Courses ({data.totalDueCount})
            </ThemedText>
          </Pressable>
          {data.courses.map((course) => {
            const selected = courseFilter === course.courseId;
            return (
              <Pressable
                key={course.courseId}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setCourseFilter(course.courseId)}
                style={[styles.filterPill, selected && styles.filterPillSelected]}
              >
                <ThemedText
                  variant="caption"
                  style={selected ? styles.filterTextSelected : styles.filterText}
                >
                  {course.courseTitle} ({course.dueCount})
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Main Queue Area */}
      {loading ? (
        <Card style={styles.centerCard}>
          <ActivityIndicator color={Colors.light.primary} />
          <ThemedText variant="caption" style={styles.subdued}>
            Loading your due cards…
          </ThemedText>
        </Card>
      ) : loadError ? (
        <Card style={styles.centerCard}>
          <Ionicons name="alert-circle-outline" size={28} color={Colors.light.error} />
          <ThemedText variant="body" style={styles.errorText}>
            {loadError}
          </ThemedText>
          <Button
            title="Try again"
            variant="outline"
            onPress={() => void loadQueue(courseFilter, true)}
          />
        </Card>
      ) : activeCard ? (
        <Card style={styles.questionCard}>
          <View style={styles.cardMetaTop}>
            <ThemedText variant="caption" style={styles.counterText}>
              Card {cardIndex + 1} of {sessionQueue.length}
            </ThemedText>
            {activeCard.inWeakReviewQueue ? (
              <View style={styles.focusBadge}>
                <Ionicons name="flame-outline" size={13} color={Colors.light.warning} />
                <ThemedText variant="caption" style={styles.focusBadgeText}>
                  Focus Queue
                </ThemedText>
              </View>
            ) : null}
          </View>

          <ThemedText variant="caption" style={styles.subdued}>
            {activeCard.courseTitle} · {activeCard.lessonTitle}
          </ThemedText>

          {activeCard.conceptTags.length > 0 ? (
            <View style={styles.tagRow}>
              {activeCard.conceptTags.map((slug) => (
                <View key={slug} style={styles.tagChip}>
                  <ThemedText variant="caption" style={styles.tagChipText}>
                    {conceptSlugToLabel(slug)}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}

          <ThemedText variant="questionPrompt" style={styles.prompt}>
            {activeCard.prompt}
          </ThemedText>

          <View style={styles.optionsList}>
            {activeCard.options.map((opt) => {
              const isSelected = selectedOptionId === opt.id;
              const isCorrectOption = Boolean(result && opt.id === result.correctOptionId);
              const isWrongSelected = Boolean(result && isSelected && !result.isCorrect);

              return (
                <Pressable
                  key={opt.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected, disabled: Boolean(result) }}
                  disabled={Boolean(result)}
                  onPress={() => setSelectedOptionId(opt.id)}
                  style={[
                    styles.optionButton,
                    !result && isSelected && styles.optionSelected,
                    isCorrectOption && styles.optionCorrect,
                    isWrongSelected && styles.optionWrong,
                  ]}
                >
                  <Ionicons
                    name={
                      isCorrectOption
                        ? 'checkmark-circle'
                        : isWrongSelected
                          ? 'close-circle'
                          : isSelected
                            ? 'radio-button-on'
                            : 'radio-button-off'
                    }
                    size={20}
                    color={
                      isCorrectOption
                        ? Colors.light.success
                        : isWrongSelected
                          ? Colors.light.error
                          : isSelected
                            ? Colors.light.primary
                            : Colors.light.textSubdued
                    }
                  />
                  <ThemedText
                    variant="body"
                    style={[
                      styles.optionLabel,
                      isCorrectOption
                        ? { color: Colors.light.success, fontWeight: '600' }
                        : isWrongSelected
                          ? { color: Colors.light.error, fontWeight: '600' }
                          : isSelected
                            ? { color: Colors.light.primary, fontWeight: '600' }
                            : null,
                    ]}
                  >
                    {opt.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          {activeCard.hint && !result ? (
            <View style={styles.hintWrap}>
              <Pressable
                accessibilityRole="button"
                onPress={handleToggleHint}
                style={styles.hintToggle}
              >
                <Ionicons name="bulb-outline" size={15} color={Colors.light.warning} />
                <ThemedText variant="caption" style={styles.hintToggleText}>
                  {hintOpen ? 'Hide Hint' : 'Show Hint'}
                </ThemedText>
              </Pressable>
              {hintOpen ? (
                <View style={styles.hintBox}>
                  <ThemedText variant="caption" style={styles.hintText}>
                    {activeCard.hint}
                  </ThemedText>
                </View>
              ) : null}
            </View>
          ) : null}

          {actionError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={Colors.light.error} />
              <ThemedText variant="caption" style={styles.errorText}>
                {actionError}
              </ThemedText>
            </View>
          ) : null}

          {!result ? (
            <Button
              title={submitting ? 'Checking…' : 'Check Answer'}
              variant="primary"
              loading={submitting}
              disabled={!selectedOptionId || submitting}
              onPress={() => void handleSubmitAnswer()}
            />
          ) : (
            <View style={styles.resultPanel}>
              <View
                style={[
                  styles.feedbackBanner,
                  {
                    backgroundColor: result.isCorrect
                      ? Colors.light.successBg
                      : Colors.light.errorBg,
                  },
                ]}
              >
                <Ionicons
                  name={result.isCorrect ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={result.isCorrect ? Colors.light.success : Colors.light.error}
                />
                <View style={styles.feedbackTextWrap}>
                  <ThemedText
                    variant="bodySemiBold"
                    style={{
                      color: result.isCorrect ? Colors.light.success : Colors.light.error,
                    }}
                  >
                    {result.isCorrect ? 'Correct!' : 'Not quite right'}
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.subdued}>
                    Next review: {formatNextReviewInterval(result.scheduledDays, result.nextDueAt)}
                  </ThemedText>
                </View>
              </View>

              {result.explanation ? (
                <View style={styles.explanationBox}>
                  <ThemedText variant="caption" style={styles.explanationText}>
                    {result.explanation}
                  </ThemedText>
                </View>
              ) : null}

              {result.canAdjustRating ? (
                <View style={styles.ratingWrap}>
                  <ThemedText variant="caption" style={styles.ratingLabel}>
                    Rated Good (default) — adjust recall effort:
                  </ThemedText>
                  <View style={styles.ratingRow}>
                    {RATING_OPTIONS.map((option) => {
                      const active = result.recordedRating === option.rating;
                      return (
                        <Pressable
                          key={option.rating}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active, disabled: adjustingRating }}
                          disabled={adjustingRating}
                          onPress={() => void handleAdjustRating(option.rating)}
                          style={[
                            styles.ratingButton,
                            active && styles.ratingButtonActive,
                            adjustingRating && styles.ratingButtonDisabled,
                          ]}
                        >
                          <ThemedText
                            variant="bodySemiBold"
                            style={active ? styles.ratingTextActive : styles.ratingText}
                          >
                            {option.label}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>
                  {adjustError ? (
                    <ThemedText variant="caption" style={styles.errorText}>
                      {adjustError}
                    </ThemedText>
                  ) : null}
                </View>
              ) : (
                <View style={styles.againNotice}>
                  <Ionicons name="refresh-outline" size={16} color={Colors.light.warning} />
                  <ThemedText variant="caption" style={styles.againNoticeText}>
                    Rated Again — added to your focus queue
                  </ThemedText>
                </View>
              )}

              {result.masteryUpdates.length > 0 ? (
                <View style={styles.masteryUpdateRow}>
                  {result.masteryUpdates.map((item) => {
                    const meta = getMasteryBadgeMeta(item.status);
                    return (
                      <View
                        key={item.conceptTagId}
                        style={[styles.masteryChip, { backgroundColor: meta.bg }]}
                      >
                        <Ionicons name={meta.icon} size={13} color={meta.fg} />
                        <ThemedText
                          variant="caption"
                          style={{ color: meta.fg, fontWeight: '600' }}
                        >
                          {item.label}: {meta.label} ({Math.round(item.recentAccuracyPct)}%)
                        </ThemedText>
                      </View>
                    );
                  })}
                </View>
              ) : null}

              <Button
                title={cardIndex + 1 < sessionQueue.length ? 'Next Card →' : 'View Summary →'}
                variant="primary"
                onPress={handleNextCard}
              />
            </View>
          )}
        </Card>
      ) : (
        <Card style={styles.centerCard}>
          <Ionicons
            name="checkmark-done-circle-outline"
            size={36}
            color={Colors.light.success}
          />
          <ThemedText variant="sectionHeader">
            {sessionComplete ? 'Review session complete!' : 'All caught up!'}
          </ThemedText>
          {sessionComplete ? (
            <View style={styles.summaryStats}>
              <View style={styles.statBox}>
                <ThemedText variant="screenTitle" style={styles.statValue}>
                  {reviewedCount}
                </ThemedText>
                <ThemedText variant="caption" style={styles.subdued}>
                  Reviewed
                </ThemedText>
              </View>
              <View style={styles.statBox}>
                <ThemedText variant="screenTitle" style={styles.statValue}>
                  {sessionAccuracyPct}%
                </ThemedText>
                <ThemedText variant="caption" style={styles.subdued}>
                  Accuracy
                </ThemedText>
              </View>
            </View>
          ) : (
            <ThemedText variant="body" style={styles.emptyBody}>
              {data && data.totalEnrolledCards === 0
                ? 'Complete any lesson check to enroll spaced-repetition cards.'
                : 'No review cards are due right now. Great work staying on schedule!'}
            </ThemedText>
          )}
          <View style={styles.summaryActions}>
            {remainingDueBeyondSession > 0 ? (
              <Button
                title={`Continue Remaining Due Cards (${remainingDueBeyondSession})`}
                variant="primary"
                onPress={() => void loadQueue(courseFilter, true)}
              />
            ) : null}
            <Button
              title="Back to Courses"
              variant={remainingDueBeyondSession > 0 ? 'outline' : 'primary'}
              onPress={() => router.push('/(v1)/student')}
            />
          </View>
        </Card>
      )}

      {/* Concept Mastery Section */}
      {data ? (
        <View style={styles.masterySection}>
          <View style={styles.sectionHeader}>
            <ThemedText variant="sectionHeader">Concept Mastery</ThemedText>
            <ThemedText variant="caption" style={styles.subdued}>
              Tracked across your lesson checks and Daily Review sessions.
            </ThemedText>
          </View>

          {sortedMastery.length === 0 ? (
            <Card style={styles.centerCard}>
              <ThemedText variant="body" style={styles.emptyBody}>
                No concept mastery records yet. Complete a tagged lesson quiz to begin tracking.
              </ThemedText>
            </Card>
          ) : (
            <Card style={styles.masteryListCard}>
              {sortedMastery.map((item, idx) => {
                const meta = getMasteryBadgeMeta(item.status);
                return (
                  <View
                    key={item.conceptTagId}
                    style={[
                      styles.masteryRow,
                      idx > 0 && styles.masteryRowBorder,
                    ]}
                  >
                    <View style={styles.masteryRowInfo}>
                      <ThemedText variant="bodySemiBold" style={styles.masteryLabel}>
                        {item.label}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.subdued}>
                        {item.courseTitle}
                      </ThemedText>
                    </View>
                    <View style={styles.masteryRowStats}>
                      <View style={[styles.masteryChip, { backgroundColor: meta.bg }]}>
                        <Ionicons name={meta.icon} size={13} color={meta.fg} />
                        <ThemedText
                          variant="caption"
                          style={{ color: meta.fg, fontWeight: '600' }}
                        >
                          {meta.label}
                        </ThemedText>
                      </View>
                      <ThemedText variant="caption" style={styles.accuracyText}>
                        {Math.round(item.recentAccuracyPct)}% · {item.correctAttempts}/
                        {item.totalAttempts}
                      </ThemedText>
                    </View>
                  </View>
                );
              })}
            </Card>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  screenTitle: { color: Colors.light.textPrimary },
  duePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  filterPill: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  filterPillSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  filterText: { color: Colors.light.textSecondary, fontWeight: '500' },
  filterTextSelected: { color: Colors.light.primary, fontWeight: '700' },
  centerCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
  },
  subdued: { color: Colors.light.textSecondary },
  emptyBody: { color: Colors.light.textSecondary, textAlign: 'center', maxWidth: 420 },
  errorText: { color: Colors.light.error, flexShrink: 1 },
  questionCard: { gap: Spacing.md },
  cardMetaTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  counterText: { color: Colors.light.primary, fontWeight: '700' },
  focusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.warningBg,
  },
  focusBadgeText: { color: Colors.light.warning, fontWeight: '700' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  tagChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  tagChipText: { color: Colors.light.textSecondary },
  prompt: { color: Colors.light.textPrimary },
  optionsList: { gap: Spacing.xs },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 48,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  optionSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  optionCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  optionWrong: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  optionLabel: { color: Colors.light.textPrimary, flex: 1 },
  hintWrap: { gap: Spacing.xs },
  hintToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 36,
    alignSelf: 'flex-start',
  },
  hintToggleText: { color: Colors.light.warning, fontWeight: '600' },
  hintBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.warningBg,
  },
  hintText: { color: Colors.light.textSecondary },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  resultPanel: { gap: Spacing.md },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radii.sm,
  },
  feedbackTextWrap: { flex: 1, gap: 2 },
  explanationBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.secondary,
  },
  explanationText: { color: Colors.light.textSecondary },
  ratingWrap: { gap: Spacing.xs },
  ratingLabel: { color: Colors.light.textSecondary, fontWeight: '600' },
  ratingRow: { flexDirection: 'row', gap: Spacing.sm },
  ratingButton: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  ratingButtonActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  ratingButtonDisabled: { opacity: 0.6 },
  ratingText: { color: Colors.light.textPrimary },
  ratingTextActive: { color: Colors.light.primary },
  againNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.warningBg,
  },
  againNoticeText: { color: Colors.light.warning, fontWeight: '600', flex: 1 },
  masteryUpdateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  masteryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  summaryStats: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginVertical: Spacing.xs,
  },
  statBox: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
  },
  statValue: { color: Colors.light.primary },
  summaryActions: { width: '100%', gap: Spacing.sm, marginTop: Spacing.xs },
  masterySection: { gap: Spacing.sm, marginTop: Spacing.xs },
  sectionHeader: { gap: 2 },
  masteryListCard: { gap: 0, paddingVertical: Spacing.xs },
  masteryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  masteryRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  masteryRowInfo: { flexShrink: 1, gap: 2, minWidth: 140 },
  masteryLabel: { color: Colors.light.textPrimary },
  masteryRowStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  accuracyText: { color: Colors.light.textSecondary, fontWeight: '600' },
});
