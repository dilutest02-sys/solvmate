// File: lib/parsers/opus-bundle-importer.ts
import {
  KnowledgeEdgeType,
  MatchNodePairItem,
  ModelQuestionRevealStep,
  StudentGradeLevel,
  SubNoteType,
  V2QuestionFormat,
} from '@/types/database';
import { McqOptionItem } from '../evaluation/deterministic-evaluator';

export interface OpusImportedQuestion {
  tempId: string;
  v2Format: V2QuestionFormat;
  cognitiveLevel: 1 | 2 | 3 | 4 | 5;
  promptText: string;
  correctAnswer: string;
  correctOptionIds: string[];
  options: McqOptionItem[];
  assertionText: string | null;
  reasonText: string | null;
  matchPairs: MatchNodePairItem[];
  stepByStepReveal: ModelQuestionRevealStep[];
  parentModelTempId: string | null;
  explanation: string;
  hints: string[];
  interactiveHtmlPayload: string;
  timeLimitSeconds: number;
  linkedConceptTempIds: string[];
}

export interface OpusImportedPrerequisite {
  tempId: string;
  title: string;
  explanationMarkdown: string;
  interactiveHtmlPayload: string;
  carouselSlides: Array<{
    slideNumber: number;
    heading: string;
    bodyText: string;
    formulaOrVisual: string;
  }>;
  requiredPassCount: number; // Default 5 out of pool
  questionPool: OpusImportedQuestion[];
}

export interface OpusImportedSubNote {
  tempId: string;
  subNoteType: SubNoteType;
  title: string;
  youtubeUrl: string | null;
  interactiveHtmlPayload: string;
  carouselSlides: Array<{
    slideNumber: number;
    heading: string;
    bodyText: string;
    stepRevealText?: string;
  }>;
  sequenceOrder: number;
  estimatedMinutes: number;
}

export interface OpusImportedConceptUnit {
  tempId: string;
  stageType: 'concept' | 'procedure' | 'analogy' | 'evidence_reference';
  sequenceOrder: number;
  title: string;
  summary: string;
  subNotes: OpusImportedSubNote[];
  modelQuestion: OpusImportedQuestion | null;
  cloneQuestions: OpusImportedQuestion[];
}

export interface OpusImportedKnowledgeEdge {
  sourceConceptTempId: string;
  targetConceptTempId: string;
  edgeType: KnowledgeEdgeType;
  connectionExplanation: string;
  interactiveHtmlAnalogy: string;
}

export interface OpusChapterBundle {
  schemaVersion: 'SOLVMATE_OPUS_BUNDLE_V2';
  targetGrade: StudentGradeLevel;
  subjectTitle: string;
  chapterTitle: string;
  chapterDescription: string;
  scopingVideoUrl: string | null;
  scopingNotesMarkdown: string;
  prerequisites: OpusImportedPrerequisite[];
  units: OpusImportedConceptUnit[];
  cumulativeQuestions: OpusImportedQuestion[];
  knowledgeGraphEdges: OpusImportedKnowledgeEdge[];
}

export interface OpusBundleValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  bundle: OpusChapterBundle | null;
  stats: {
    prerequisiteCount: number;
    prerequisiteQuestionCount: number;
    conceptUnitCount: number;
    subNoteCount: number;
    totalCloneQuestionCount: number;
    cumulativeQuestionCount: number;
    knowledgeEdgeCount: number;
  };
}

/**
 * Ready-to-copy Master Prompt for the Founder/Teacher to paste into Claude Opus 5.5
 * so it outputs a 100% compliant JSON + Interactive HTML Chapter Bundle for Class 8, 9, and 10 students.
 */
export function buildOpusMasterPromptTemplate(params: {
  targetGrade: StudentGradeLevel;
  subjectTitle: string;
  chapterTitle: string;
  cloneCountPerConcept?: number;
  prereqPoolSize?: number;
}): string {
  const cloneCount = params.cloneCountPerConcept ?? 30;
  const prereqCount = params.prereqPoolSize ?? 50;

  return `You are the Principal Curriculum Architect for Solvmate, building a high-engagement, entrance-foundation learning module for ${params.targetGrade.replace('_', ' ').toUpperCase()} students in "${params.subjectTitle} — ${params.chapterTitle}".

CRITICAL PEDAGOGICAL RULES FOR CLASS 8, 9 & 10 STUDENTS:
1. Break every concept and procedure into bite-sized sequential Sub-Notes ("video_note", "interactive_html", "carousel_pdf", "model_question_reveal") so the student never sees a wall of text on one page.
2. For "interactive_html" sub-notes, write self-contained, mobile-responsive HTML5 + inline CSS + inline SVG/JS visuals (max width 100%, clean light theme #F8FAFC background, #1E3A8A primary blue, #0D9488 teal accents).
3. For every Concept and Procedure:
   - First provide 1 "modelQuestion" (v2Format: "model_archetype") with a clear "stepByStepReveal" array showing each logical step one by one (the student studies this without typing).
   - Then provide ${cloneCount} "cloneQuestions" with varied numerical values and scenarios across our 4 entrance formats: "single_mcq", "multi_mcq" (2 or 3 correct options), "assertion_reason", and "match_nodes".
   - NO open-ended typing questions in practice! Every MCQ option MUST include "linked_concept_id" (matching a concept tempId) and a specific "misconception_note" explaining the exact conceptual crack if chosen.
4. For Stage 1 Prerequisites, include colorful "carouselSlides" and a pool of up to ${prereqCount} fast verification questions so the app can shuffle 5 questions at a time (requiring 5/5 = 100% to pass).
5. For Stage 5 ("evidence_reference"), set "timeLimitSeconds": 60 so the student gets a full 60 seconds to read and encode the reference table before the shuffled MCQ appears.

Return ONLY valid JSON matching the exact schemaVersion "SOLVMATE_OPUS_BUNDLE_V2":
{
  "schemaVersion": "SOLVMATE_OPUS_BUNDLE_V2",
  "targetGrade": "${params.targetGrade}",
  "subjectTitle": "${params.subjectTitle}",
  "chapterTitle": "${params.chapterTitle}",
  "chapterDescription": "...",
  "scopingVideoUrl": "[https://www.youtube.com/watch?v=](https://www.youtube.com/watch?v=)...",
  "scopingNotesMarkdown": "...",
  "prerequisites": [
    {
      "tempId": "prereq-1",
      "title": "...",
      "explanationMarkdown": "...",
      "interactiveHtmlPayload": "<div style='padding:16px'>...</div>",
      "carouselSlides": [{ "slideNumber": 1, "heading": "...", "bodyText": "...", "formulaOrVisual": "..." }],
      "requiredPassCount": 5,
      "questionPool": []
    }
  ],
  "units": [
    {
      "tempId": "concept-1",
      "stageType": "concept",
      "sequenceOrder": 1,
      "title": "...",
      "summary": "...",
      "subNotes": [
        {
          "tempId": "subnote-1-1",
          "subNoteType": "interactive_html",
          "title": "...",
          "youtubeUrl": null,
          "interactiveHtmlPayload": "<!DOCTYPE html><html>...</html>",
          "carouselSlides": [],
          "sequenceOrder": 1,
          "estimatedMinutes": 5
        }
      ],
      "modelQuestion": {
        "tempId": "model-q-1",
        "v2Format": "model_archetype",
        "cognitiveLevel": 2,
        "promptText": "...",
        "correctAnswer": "...",
        "correctOptionIds": ["A"],
        "options": [],
        "assertionText": null,
        "reasonText": null,
        "matchPairs": [],
        "stepByStepReveal": [
          { "stepNumber": 1, "title": "Identify Given Values", "formulaOrText": "...", "explanation": "..." }
        ],
        "parentModelTempId": null,
        "explanation": "...",
        "hints": [],
        "interactiveHtmlPayload": "",
        "timeLimitSeconds": 60,
        "linkedConceptTempIds": ["concept-1"]
      },
      "cloneQuestions": []
    }
  ],
  "cumulativeQuestions": [],
  "knowledgeGraphEdges": [
    {
      "sourceConceptTempId": "concept-1",
      "targetConceptTempId": "concept-2",
      "edgeType": "builds_on",
      "connectionExplanation": "...",
      "interactiveHtmlAnalogy": ""
    }
  ]
}`;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Parses and validates a raw JSON string pasted from Claude Opus 5.5
 * before saving it into the Knowledge Base tables.
 */
export function parseAndValidateOpusChapterBundle(
  rawJsonInput: string
): OpusBundleValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const emptyStats = {
    prerequisiteCount: 0,
    prerequisiteQuestionCount: 0,
    conceptUnitCount: 0,
    subNoteCount: 0,
    totalCloneQuestionCount: 0,
    cumulativeQuestionCount: 0,
    knowledgeEdgeCount: 0,
  };

  const trimmed = rawJsonInput.trim();
  if (!trimmed) {
    return {
      isValid: false,
      errors: ['Paste box is empty. Paste the JSON bundle generated by Opus 5.5.'],
      warnings: [],
      bundle: null,
      stats: emptyStats,
    };
  }

  // Strip optional markdown code fences if the user copied ```json ... ```
  const cleanedJson = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleanedJson);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
    return {
      isValid: false,
      errors: [`JSON Parse Error: ${msg}`],
      warnings: [],
      bundle: null,
      stats: emptyStats,
    };
  }

  if (!isObjectRecord(parsed)) {
    return {
      isValid: false,
      errors: ['Root JSON value must be an object.'],
      warnings: [],
      bundle: null,
      stats: emptyStats,
    };
  }

  if (parsed.schemaVersion !== 'SOLVMATE_OPUS_BUNDLE_V2') {
    errors.push(
      `Expected schemaVersion "SOLVMATE_OPUS_BUNDLE_V2", got "${String(parsed.schemaVersion ?? 'missing')}".`
    );
  }

  const subjectTitle = String(parsed.subjectTitle ?? '').trim();
  const chapterTitle = String(parsed.chapterTitle ?? '').trim();
  if (!subjectTitle) errors.push('Missing required "subjectTitle".');
  if (!chapterTitle) errors.push('Missing required "chapterTitle".');

  const prerequisites = Array.isArray(parsed.prerequisites)
    ? (parsed.prerequisites as OpusImportedPrerequisite[])
    : [];
  const units = Array.isArray(parsed.units)
    ? (parsed.units as OpusImportedConceptUnit[])
    : [];
  const cumulativeQuestions = Array.isArray(parsed.cumulativeQuestions)
    ? (parsed.cumulativeQuestions as OpusImportedQuestion[])
    : [];
  const knowledgeGraphEdges = Array.isArray(parsed.knowledgeGraphEdges)
    ? (parsed.knowledgeGraphEdges as OpusImportedKnowledgeEdge[])
    : [];

  if (units.length === 0) {
    errors.push('Bundle must contain at least 1 unit in "units".');
  }

  let prerequisiteQuestionCount = 0;
  for (const prereq of prerequisites) {
    const qPool = Array.isArray(prereq.questionPool) ? prereq.questionPool : [];
    prerequisiteQuestionCount += qPool.length;
    if (qPool.length < 5) {
      warnings.push(
        `Prerequisite "${prereq.title}" has ${qPool.length} questions (recommended: 5 to 50 for shuffled 5/5 gate).`
      );
    }
  }

  let subNoteCount = 0;
  let totalCloneQuestionCount = 0;

  for (const unit of units) {
    const subNotes = Array.isArray(unit.subNotes) ? unit.subNotes : [];
    const clones = Array.isArray(unit.cloneQuestions) ? unit.cloneQuestions : [];
    subNoteCount += subNotes.length;
    totalCloneQuestionCount += clones.length;

    if (
      (unit.stageType === 'concept' || unit.stageType === 'procedure') &&
      !unit.modelQuestion
    ) {
      warnings.push(
        `Unit "${unit.title}" has no modelQuestion with step-by-step reveal.`
      );
    }

    if (unit.stageType === 'concept' && clones.length < 2) {
      warnings.push(
        `Concept "${unit.title}" has only ${clones.length} clone questions (recommended: at least 2 immediate + pool for revision).`
      );
    }
  }

  if (errors.length > 0) {
    return {
      isValid: false,
      errors,
      warnings,
      bundle: null,
      stats: emptyStats,
    };
  }

  const validBundle: OpusChapterBundle = {
    schemaVersion: 'SOLVMATE_OPUS_BUNDLE_V2',
    targetGrade: (parsed.targetGrade as StudentGradeLevel) ?? 'class_8',
    subjectTitle,
    chapterTitle,
    chapterDescription: String(parsed.chapterDescription ?? ''),
    scopingVideoUrl:
      typeof parsed.scopingVideoUrl === 'string' ? parsed.scopingVideoUrl : null,
    scopingNotesMarkdown: String(parsed.scopingNotesMarkdown ?? ''),
    prerequisites,
    units,
    cumulativeQuestions,
    knowledgeGraphEdges,
  };

  return {
    isValid: true,
    errors: [],
    warnings,
    bundle: validBundle,
    stats: {
      prerequisiteCount: prerequisites.length,
      prerequisiteQuestionCount,
      conceptUnitCount: units.length,
      subNoteCount,
      totalCloneQuestionCount,
      cumulativeQuestionCount: cumulativeQuestions.length,
      knowledgeEdgeCount: knowledgeGraphEdges.length,
    },
  };
}
