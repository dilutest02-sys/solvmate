/** Client-safe DTOs and input contracts for the multi-course LMS. Zero server imports. */

export const COURSE_ACCENT_COLORS = ['primary', 'secondary', 'amber', 'emerald'] as const;
export type CourseAccentColor = (typeof COURSE_ACCENT_COLORS)[number];

export const COURSE_LESSON_KINDS = [
  'mixed',
  'video',
  'interactive_html',
  'infographic',
  'quiz',
] as const;
export type CourseLessonKind = (typeof COURSE_LESSON_KINDS)[number];

export const LESSON_PROGRESS_STATUSES = ['not_started', 'in_progress', 'completed'] as const;
export type LessonProgressStatus = (typeof LESSON_PROGRESS_STATUSES)[number];

export const MAX_HTML_CONTENT_BYTES = 524_288; // 512 KB
export const MAX_OWNER_LESSON_BODY_BYTES = 768 * 1024; // 768 KB
export const MAX_CHECKPOINT_JSON_BYTES = 16_384; // 16 KB
export const QUIZ_PASS_THRESHOLD_PCT = 70;

export interface StudentLessonCheckpointDto {
  lessonId: string;
  state: Record<string, unknown>;
  schemaVersion: number;
  progressPct: number | null;
  resumeLabel: string | null;
  savedAt: string;
  updatedAt: string;
}

export interface SaveLessonCheckpointInput {
  state: Record<string, unknown>;
  schemaVersion?: number;
  progressPct?: number | null;
  resumeLabel?: string | null;
}

export interface CourseQuestionOption {
  id: string;
  label: string;
}

export interface OwnerQuestionInput {
  id?: string;
  sortOrder?: number;
  prompt: string;
  options: CourseQuestionOption[];
  correctOptionId: string;
  hint?: string | null;
  explanation?: string | null;
  conceptTags?: string[];
}

export interface OwnerQuestionDetail {
  id: string;
  sortOrder: number;
  prompt: string;
  options: CourseQuestionOption[];
  correctOptionId: string;
  hint: string | null;
  explanation: string | null;
  conceptTags: string[];
}

export interface OwnerLessonSummary {
  id: string;
  moduleId: string;
  title: string;
  summary: string | null;
  lessonKind: CourseLessonKind;
  estimatedMinutes: number;
  sortOrder: number;
  requiresQuizPass: boolean;
  conceptTags: string[];
  questionCount: number;
  publishedAt: string | null;
  archivedAt: string | null;
}

export interface OwnerLessonDetail extends OwnerLessonSummary {
  videoUrl: string | null;
  infographicUrl: string | null;
  htmlContent: string | null;
  htmlAssetUrl: string | null;
  markdownNotes: string | null;
  questions: OwnerQuestionDetail[];
  createdAt: string;
  updatedAt: string;
}

export interface OwnerModuleDetail {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  sortOrder: number;
  archivedAt: string | null;
  lessons: OwnerLessonDetail[];
}

export interface OwnerCourseSummary {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  accentColor: CourseAccentColor;
  sortOrder: number;
  publishedAt: string | null;
  archivedAt: string | null;
  moduleCount: number;
  lessonCount: number;
  assignedStudentCount: number;
  assignedStudentIds: string[];
}

export interface OwnerAssignedStudentSummary {
  id: string;
  displayName: string;
  email: string;
  assignedAt: string;
}

export interface OwnerCourseDetail {
  course: OwnerCourseSummary;
  modules: OwnerModuleDetail[];
  assignedStudents: OwnerAssignedStudentSummary[];
}

export interface CreateOwnerCourseInput {
  id?: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  accentColor?: CourseAccentColor;
  sortOrder?: number;
}

export interface UpdateOwnerCourseInput {
  title?: string;
  subtitle?: string | null;
  description?: string | null;
  accentColor?: CourseAccentColor;
  sortOrder?: number;
  published?: boolean;
  archived?: boolean;
}

export interface UpsertOwnerModuleInput {
  id?: string;
  title: string;
  description?: string | null;
  sortOrder?: number;
}

export interface UpsertOwnerLessonInput {
  id?: string;
  moduleId: string;
  title: string;
  summary?: string | null;
  lessonKind?: CourseLessonKind;
  estimatedMinutes?: number;
  sortOrder?: number;
  videoUrl?: string | null;
  infographicUrl?: string | null;
  htmlContent?: string | null;
  htmlAssetUrl?: string | null;
  markdownNotes?: string | null;
  requiresQuizPass?: boolean;
  conceptTags?: string[];
  published?: boolean;
  questions?: OwnerQuestionInput[];
}

export interface SetCourseAssignmentInput {
  studentId: string;
  assigned: boolean;
}

export interface StudentCourseCard {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  accentColor: CourseAccentColor;
  totalLessons: number;
  completedLessons: number;
  progressPct: number;
  nextLessonId: string | null;
}

export interface StudentLessonNode {
  id: string;
  moduleId: string;
  title: string;
  summary: string | null;
  lessonKind: CourseLessonKind;
  estimatedMinutes: number;
  sortOrder: number;
  requiresQuizPass: boolean;
  questionCount: number;
  status: LessonProgressStatus;
  bestScorePct: number | null;
  attemptsCount: number;
  isUnlocked: boolean;
}

export interface StudentCourseModule {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  lessons: StudentLessonNode[];
}

export interface StudentCoursePath {
  course: StudentCourseCard;
  modules: StudentCourseModule[];
}

/** Public student question prompt — strictly omits `correctOptionId` and `explanation`. */
export interface StudentQuestionPrompt {
  id: string;
  sortOrder: number;
  prompt: string;
  options: CourseQuestionOption[];
  hint: string | null;
  conceptTags: string[];
}

export interface StudentLessonPayload {
  id: string;
  courseId: string;
  courseTitle: string;
  moduleId: string;
  moduleTitle: string;
  title: string;
  summary: string | null;
  lessonKind: CourseLessonKind;
  estimatedMinutes: number;
  videoUrl: string | null;
  infographicUrl: string | null;
  htmlContent: string | null;
  htmlAssetUrl: string | null;
  markdownNotes: string | null;
  requiresQuizPass: boolean;
  conceptTags: string[];
  status: LessonProgressStatus;
  bestScorePct: number | null;
  attemptsCount: number;
  nextLessonId: string | null;
  checkpoint?: StudentLessonCheckpointDto | null;
  questions: StudentQuestionPrompt[];
}

export interface StudentQuizAnswerInput {
  questionId: string;
  selectedOptionId: string;
}

export type SubmitLessonCheckInput =
  | {
      kind: 'quiz_submit';
      answers: StudentQuizAnswerInput[];
    }
  | {
      kind: 'complete';
      source: 'manual' | 'html_bridge';
      scorePct?: number;
    };

export interface StudentQuestionGradeResult {
  questionId: string;
  isCorrect: boolean;
  explanation: string | null;
}

export interface SubmitLessonCheckResult {
  lessonId: string;
  status: LessonProgressStatus;
  scorePct: number | null;
  passed: boolean | null;
  bestScorePct: number | null;
  attemptsCount: number;
  nextLessonId: string | null;
  courseProgressPct: number;
  results?: StudentQuestionGradeResult[];
}
