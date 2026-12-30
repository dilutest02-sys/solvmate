import React, { useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
import { upsertOwnerLesson } from '@/lib/courses/api-client';
import {
  COURSE_LESSON_KINDS,
  MAX_HTML_CONTENT_BYTES,
  type CourseLessonKind,
  type OwnerLessonDetail,
  type OwnerQuestionInput,
} from '@/lib/courses/contracts';
import { validateUpsertLessonInput } from '@/lib/courses/validation';
import { IdentityApiError } from '@/lib/identity/errors';
import { formatConceptTagsInput, parseConceptTagsInput } from '@/lib/review/validation';

const KIND_LABELS: Record<CourseLessonKind, string> = {
  mixed: 'Mixed',
  video: 'Video',
  interactive_html: 'HTML5 Game',
  infographic: 'Infographic',
  quiz: 'Quiz',
};

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

interface EditableQuestion extends OwnerQuestionInput {
  conceptTagsText: string;
}

function emptyQuestion(): EditableQuestion {
  const optA = makeId('opt');
  const optB = makeId('opt');
  return {
    prompt: '',
    options: [
      { id: optA, label: '' },
      { id: optB, label: '' },
    ],
    correctOptionId: optA,
    hint: '',
    explanation: '',
    conceptTagsText: '',
  };
}

export interface LessonEditorViewProps {
  courseId: string;
  moduleId: string;
  lesson?: OwnerLessonDetail;
  onSaved: () => Promise<void> | void;
  onCancel: () => void;
}

export function LessonEditorView({
  courseId,
  moduleId,
  lesson,
  onSaved,
  onCancel,
}: LessonEditorViewProps) {
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const [title, setTitle] = useState(lesson?.title ?? '');
  const [summary, setSummary] = useState(lesson?.summary ?? '');
  const [lessonKind, setLessonKind] = useState<CourseLessonKind>(lesson?.lessonKind ?? 'mixed');
  const [estimatedMinutes, setEstimatedMinutes] = useState(String(lesson?.estimatedMinutes ?? 5));
  const [sortOrder, setSortOrder] = useState(String(lesson?.sortOrder ?? 0));
  const [published, setPublished] = useState(Boolean(lesson?.publishedAt));
  const [requiresQuizPass, setRequiresQuizPass] = useState(lesson?.requiresQuizPass ?? false);
  const [conceptTagsText, setConceptTagsText] = useState(
    formatConceptTagsInput(lesson?.conceptTags ?? [])
  );

  const [videoUrl, setVideoUrl] = useState(lesson?.videoUrl ?? '');
  const [infographicUrl, setInfographicUrl] = useState(lesson?.infographicUrl ?? '');
  const [htmlContent, setHtmlContent] = useState(lesson?.htmlContent ?? '');
  const [htmlAssetUrl, setHtmlAssetUrl] = useState(lesson?.htmlAssetUrl ?? '');
  const [markdownNotes, setMarkdownNotes] = useState(lesson?.markdownNotes ?? '');
  const [showPreview, setShowPreview] = useState(false);

  const [questions, setQuestions] = useState<EditableQuestion[]>(
    lesson?.questions.map((q) => ({
      id: q.id,
      sortOrder: q.sortOrder,
      prompt: q.prompt,
      options: q.options.map((opt) => ({ ...opt })),
      correctOptionId: q.correctOptionId,
      hint: q.hint ?? '',
      explanation: q.explanation ?? '',
      conceptTagsText: formatConceptTagsInput(q.conceptTags ?? []),
    })) ?? []
  );

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const htmlBytes = htmlContent.length;
  const htmlOverLimit = htmlBytes > MAX_HTML_CONTENT_BYTES;
  const htmlKbLabel = `${(htmlBytes / 1024).toFixed(1)} KB / 512 KB`;

  const handleUploadHtmlFile = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    setErrorMessage(null);
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.html,.htm,text/html';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > MAX_HTML_CONTENT_BYTES) {
        setErrorMessage('HTML file must be 512 KB or smaller.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        if (text.length > MAX_HTML_CONTENT_BYTES) {
          setErrorMessage('HTML content must be 512 KB or smaller.');
          return;
        }
        setHtmlContent(text);
      };
      reader.onerror = () => {
        setErrorMessage('Could not read the selected HTML file.');
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const updateQuestion = (index: number, patch: Partial<EditableQuestion>) => {
    setQuestions((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const updateOptionLabel = (qIndex: number, optIndex: number, label: string) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i !== qIndex
          ? q
          : {
              ...q,
              options: q.options.map((opt, j) => (j === optIndex ? { ...opt, label } : opt)),
            }
      )
    );
  };

  const addOption = (qIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i !== qIndex || q.options.length >= 6
          ? q
          : { ...q, options: [...q.options, { id: makeId('opt'), label: '' }] }
      )
    );
  };

  const removeOption = (qIndex: number, optIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex || q.options.length <= 2) return q;
        const removed = q.options[optIndex];
        const nextOptions = q.options.filter((_, j) => j !== optIndex);
        return {
          ...q,
          options: nextOptions,
          correctOptionId:
            q.correctOptionId === removed.id ? nextOptions[0].id : q.correctOptionId,
        };
      })
    );
  };

  const handleSave = async () => {
    setErrorMessage(null);
    let lessonConceptTags: string[];
    let normalizedQuestions: OwnerQuestionInput[];
    try {
      lessonConceptTags = parseConceptTagsInput(conceptTagsText, 'Lesson concept tags');
      normalizedQuestions = questions.map(({ conceptTagsText: rawTags, ...rest }, index) => ({
        ...rest,
        sortOrder: index,
        conceptTags: parseConceptTagsInput(rawTags, `Question ${index + 1} concept tags`),
      }));
    } catch (caught) {
      setErrorMessage(caught instanceof Error ? caught.message : 'Invalid concept tags.');
      return;
    }

    const parsed = validateUpsertLessonInput({
      ...(lesson ? { id: lesson.id } : {}),
      moduleId,
      title,
      summary,
      lessonKind,
      estimatedMinutes: Number(estimatedMinutes.trim()),
      sortOrder: Number(sortOrder.trim() || '0'),
      videoUrl,
      infographicUrl,
      htmlContent,
      htmlAssetUrl,
      markdownNotes,
      requiresQuizPass,
      conceptTags: lessonConceptTags,
      published,
      questions: normalizedQuestions,
    });
    if (!parsed.ok) {
      setErrorMessage(parsed.message);
      return;
    }

    setSaving(true);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      await upsertOwnerLesson(token, courseId, parsed.value);
      await onSaved();
    } catch (caught) {
      setErrorMessage(
        caught instanceof IdentityApiError ? caught.message : 'Could not save the lesson.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Button title="← Cancel" variant="ghost" size="sm" onPress={onCancel} />
        <ThemedText variant="sectionHeader">
          {lesson ? 'Edit lesson' : 'New lesson'}
        </ThemedText>
      </View>

      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color={Colors.light.error} />
          <ThemedText variant="caption" style={styles.errorText}>
            {errorMessage}
          </ThemedText>
        </View>
      ) : null}

      {/* Basics */}
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Basics</ThemedText>
        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>Title *</ThemedText>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Lesson title"
            placeholderTextColor={Colors.light.textSubdued}
            maxLength={160}
          />
        </View>
        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>Summary</ThemedText>
          <TextInput
            style={[styles.input, styles.multilineShort]}
            value={summary}
            onChangeText={setSummary}
            placeholder="One-sentence takeaway"
            placeholderTextColor={Colors.light.textSubdued}
            multiline
            maxLength={2000}
          />
        </View>
        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>Lesson kind</ThemedText>
          <View style={styles.rowWrap}>
            {COURSE_LESSON_KINDS.map((kind) => {
              const selected = lessonKind === kind;
              return (
                <Pressable
                  key={kind}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => setLessonKind(kind)}
                  style={[styles.pill, selected && styles.pillSelected]}
                >
                  <ThemedText
                    variant="caption"
                    style={selected ? styles.pillTextSelected : styles.pillText}
                  >
                    {KIND_LABELS[kind]}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={styles.rowWrap}>
          <View style={styles.smallField}>
            <ThemedText variant="caption" style={styles.label}>Minutes (1–120)</ThemedText>
            <TextInput
              style={styles.input}
              value={estimatedMinutes}
              onChangeText={setEstimatedMinutes}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.smallField}>
            <ThemedText variant="caption" style={styles.label}>Sort order</ThemedText>
            <TextInput
              style={styles.input}
              value={sortOrder}
              onChangeText={setSortOrder}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.switchRow}>
          <ThemedText variant="body">Published (visible in assigned course path)</ThemedText>
          <Switch value={published} onValueChange={setPublished} />
        </View>
        <View style={styles.switchRow}>
          <ThemedText variant="body">Require quiz pass (70%+) to unlock next lesson</ThemedText>
          <Switch value={requiresQuizPass} onValueChange={setRequiresQuizPass} />
        </View>
        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>
            Concept tags (optional, comma-separated, max 8)
          </ThemedText>
          <TextInput
            style={styles.input}
            value={conceptTagsText}
            onChangeText={setConceptTagsText}
            placeholder="active-recall, retrieval-practice"
            placeholderTextColor={Colors.light.textSubdued}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <ThemedText variant="caption" style={styles.subdued}>
            Used to track student concept mastery. Automatically normalized to kebab-case slugs.
          </ThemedText>
        </View>
      </Card>

      {/* Media & Interactive Content */}
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Media & HTML5 mini-app</ThemedText>

        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>Video URL (HTTPS)</ThemedText>
          <TextInput
            style={styles.input}
            value={videoUrl}
            onChangeText={setVideoUrl}
            placeholder="https://youtube.com/... or Bunny Stream / direct MP4"
            placeholderTextColor={Colors.light.textSubdued}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>Infographic image URL (HTTPS)</ThemedText>
          <TextInput
            style={styles.input}
            value={infographicUrl}
            onChangeText={setInfographicUrl}
            placeholder="https://..."
            placeholderTextColor={Colors.light.textSubdued}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.rowBetween}>
            <ThemedText variant="caption" style={styles.label}>
              Interactive HTML5 code
            </ThemedText>
            <ThemedText
              variant="caption"
              style={{ color: htmlOverLimit ? Colors.light.error : Colors.light.textSubdued }}
            >
              {htmlKbLabel}
            </ThemedText>
          </View>
          {Platform.OS === 'web' ? (
            <View style={styles.rowWrap}>
              <Button
                title="Upload .html file"
                variant="outline"
                size="sm"
                iconName="cloud-upload-outline"
                onPress={handleUploadHtmlFile}
              />
              <Button
                title={showPreview ? 'Hide preview' : 'Preview HTML5'}
                variant="outline"
                size="sm"
                iconName={showPreview ? 'eye-off-outline' : 'eye-outline'}
                disabled={!htmlContent.trim()}
                onPress={() => setShowPreview((value) => !value)}
              />
            </View>
          ) : null}
          <TextInput
            style={[styles.input, styles.codeInput]}
            value={htmlContent}
            onChangeText={setHtmlContent}
            placeholder="Paste self-contained HTML5 lesson or mini-game..."
            placeholderTextColor={Colors.light.textSubdued}
            multiline
            autoCapitalize="none"
            autoCorrect={false}
          />
          {Platform.OS === 'web' && showPreview && htmlContent.trim() ? (
            <View style={styles.previewWrap}>
              <ThemedText variant="caption" style={styles.subdued}>
                Sandboxed preview (scripts enabled, no parent origin access)
              </ThemedText>
              {React.createElement('iframe', {
                sandbox: 'allow-scripts',
                srcDoc: htmlContent,
                title: 'HTML5 lesson preview',
                style: {
                  width: '100%',
                  height: 360,
                  border: `1px solid ${Colors.light.border}`,
                  borderRadius: Radii.sm,
                  backgroundColor: Colors.light.card,
                },
              })}
            </View>
          ) : null}
        </View>

        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>
            External HTML asset URL (optional, HTTPS)
          </ThemedText>
          <TextInput
            style={styles.input}
            value={htmlAssetUrl}
            onChangeText={setHtmlAssetUrl}
            placeholder="https://... (for future Blob / R2 hosted bundles)"
            placeholderTextColor={Colors.light.textSubdued}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.field}>
          <ThemedText variant="caption" style={styles.label}>Study notes (Markdown)</ThemedText>
          <TextInput
            style={[styles.input, styles.notesInput]}
            value={markdownNotes}
            onChangeText={setMarkdownNotes}
            placeholder="Optional summary notes or key formulas"
            placeholderTextColor={Colors.light.textSubdued}
            multiline
          />
        </View>
      </Card>

      {/* Server-Graded MCQ Builder */}
      <Card style={styles.card}>
        <View style={styles.rowBetween}>
          <View>
            <ThemedText variant="sectionHeader">Server-graded checks (MCQ)</ThemedText>
            <ThemedText variant="caption" style={styles.subdued}>
              Answer keys stay strictly on the server and never enter student payloads.
            </ThemedText>
          </View>
          <Button
            title="+ Add Question"
            variant="outline"
            size="sm"
            onPress={() => setQuestions((prev) => [...prev, emptyQuestion()])}
          />
        </View>

        {questions.length === 0 ? (
          <ThemedText variant="caption" style={styles.subdued}>
            No questions yet. Add MCQs if this lesson needs server-graded checks.
          </ThemedText>
        ) : (
          questions.map((question, qIndex) => (
            <View key={question.id ?? `new_${qIndex}`} style={styles.questionBox}>
              <View style={styles.rowBetween}>
                <ThemedText variant="bodySemiBold">Question {qIndex + 1}</ThemedText>
                <Button
                  title="Remove"
                  variant="ghost"
                  size="sm"
                  onPress={() => setQuestions((prev) => prev.filter((_, i) => i !== qIndex))}
                />
              </View>
              <TextInput
                style={[styles.input, styles.multilineShort]}
                value={question.prompt}
                onChangeText={(text) => updateQuestion(qIndex, { prompt: text })}
                placeholder="Question prompt"
                placeholderTextColor={Colors.light.textSubdued}
                multiline
              />
              {question.options.map((opt, optIndex) => {
                const isCorrect = question.correctOptionId === opt.id;
                return (
                  <View key={opt.id} style={styles.optionRow}>
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isCorrect }}
                      onPress={() => updateQuestion(qIndex, { correctOptionId: opt.id })}
                      style={[styles.correctPill, isCorrect && styles.correctPillActive]}
                    >
                      <Ionicons
                        name={isCorrect ? 'checkmark-circle' : 'ellipse-outline'}
                        size={16}
                        color={isCorrect ? Colors.light.success : Colors.light.textSubdued}
                      />
                      <ThemedText
                        variant="caption"
                        style={{
                          color: isCorrect ? Colors.light.success : Colors.light.textSecondary,
                          fontWeight: isCorrect ? '700' : '500',
                        }}
                      >
                        {isCorrect ? 'Correct' : 'Mark'}
                      </ThemedText>
                    </Pressable>
                    <TextInput
                      style={[styles.input, styles.optionInput]}
                      value={opt.label}
                      onChangeText={(text) => updateOptionLabel(qIndex, optIndex, text)}
                      placeholder={`Option ${optIndex + 1}`}
                      placeholderTextColor={Colors.light.textSubdued}
                    />
                    {question.options.length > 2 ? (
                      <Button
                        title="×"
                        variant="ghost"
                        size="sm"
                        onPress={() => removeOption(qIndex, optIndex)}
                      />
                    ) : null}
                  </View>
                );
              })}
              {question.options.length < 6 ? (
                <Button
                  title="+ Add Option"
                  variant="ghost"
                  size="sm"
                  onPress={() => addOption(qIndex)}
                  style={styles.selfStart}
                />
              ) : null}
              <TextInput
                style={styles.input}
                value={question.hint ?? ''}
                onChangeText={(text) => updateQuestion(qIndex, { hint: text })}
                placeholder="Hint (optional)"
                placeholderTextColor={Colors.light.textSubdued}
              />
              <TextInput
                style={styles.input}
                value={question.explanation ?? ''}
                onChangeText={(text) => updateQuestion(qIndex, { explanation: text })}
                placeholder="Explanation shown after grading (optional)"
                placeholderTextColor={Colors.light.textSubdued}
              />
              <View style={styles.field}>
                <ThemedText variant="caption" style={styles.label}>
                  Concept tags (optional)
                </ThemedText>
                <TextInput
                  style={styles.input}
                  value={question.conceptTagsText}
                  onChangeText={(text) => updateQuestion(qIndex, { conceptTagsText: text })}
                  placeholder="Inherits lesson tags if blank"
                  placeholderTextColor={Colors.light.textSubdued}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>
          ))
        )}
      </Card>

      <View style={styles.footerActions}>
        <Button title="Cancel" variant="outline" disabled={saving} onPress={onCancel} />
        <Button
          title={saving ? 'Saving lesson…' : 'Save Lesson'}
          variant="primary"
          size="lg"
          loading={saving}
          disabled={saving || htmlOverLimit}
          onPress={() => void handleSave()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: { gap: Spacing.md },
  subdued: { color: Colors.light.textSecondary },
  field: { gap: Spacing.xs },
  smallField: { width: 150, gap: Spacing.xs },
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
  multilineShort: { minHeight: 72, textAlignVertical: 'top' },
  codeInput: {
    minHeight: 160,
    textAlignVertical: 'top',
    fontFamily: 'monospace',
    fontSize: 13,
    lineHeight: 19,
  },
  notesInput: { minHeight: 110, textAlignVertical: 'top' },
  rowBetween: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.sm },
  pill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    minHeight: 36,
    justifyContent: 'center',
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  pillSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  pillText: { color: Colors.light.textSecondary },
  pillTextSelected: { color: Colors.light.primary, fontWeight: '700' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  previewWrap: { gap: Spacing.xs },
  questionBox: {
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.surfaceMuted,
  },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  optionInput: { flex: 1 },
  correctPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    minHeight: 40,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  correctPillActive: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  selfStart: { alignSelf: 'flex-start' },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  errorText: { color: Colors.light.error, flex: 1 },
  footerActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.sm },
});
