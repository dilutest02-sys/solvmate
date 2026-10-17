/**
 * Backward-Compatible V1 & V2 Pipe-Separated Question Import Parser.
 * Pure TypeScript, zero UI coupling, zero external network dependencies.
 */

export interface ParsedRubricCriterion {
  conceptTag: string | null;
  criterionText: string;
  maxPoints: number;
}

export interface ParsedQuestionRow {
  rowNumber: number;
  questionType: 'mcq' | 'one_word' | 'long_answer';
  promptText: string;
  correctAnswer: string;
  options: string[];
  explanation: string;
  hints: string[];
  thinkingLevel: 1 | 2 | 3 | 4 | 5;
  conceptTags: string[];
  rubricCriteria: ParsedRubricCriterion[];
}

export interface PipeImportRowError {
  rowNumber: number;
  rawLine: string;
  errors: string[];
}

export interface PipeImportParseResult {
  formatVersion: 'V1' | 'V2';
  validRows: ParsedQuestionRow[];
  invalidRows: PipeImportRowError[];
  isValid: boolean; // true only when invalidRows.length === 0 and validRows.length > 0
}

export type PipeImportFormatVersion = 'V1' | 'V2' | 'AUTO_HEADER';
export type PipeImportActivityType =
  | 'concept_practice'
  | 'integration_quiz'
  | 'chapter_exam'
  | 'assigned_deck';

export interface ParsePipeQuestionsOptions {
  formatVersion?: PipeImportFormatVersion;
  activityType?: PipeImportActivityType;
}

/**
 * Unescapes special sequences:
 * \| -> |
 * \; -> ;
 * \n -> newline (\n)
 * \\ -> \
 */
export function unescapeString(raw: string): string {
  let result = '';
  let escape = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (escape) {
      if (ch === 'n') {
        result += '\n';
      } else if (ch === '|' || ch === ';' || ch === '\\') {
        result += ch;
      } else {
        result += ch;
      }
      escape = false;
    } else if (ch === '\\') {
      escape = true;
    } else {
      result += ch;
    }
  }

  if (escape) {
    result += '\\';
  }

  return result;
}

/**
 * Character-aware tokenizer that splits on unescaped pipe (|) characters.
 * Honors \| (escaped pipe) and \\ (escaped backslash).
 * Empty consecutive pipes (||) yield empty strings.
 */
export function splitPipes(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let escape = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (escape) {
      if (ch === '|') {
        current += '\\|';
      } else {
        current += '\\' + ch;
      }
      escape = false;
    } else if (ch === '\\') {
      escape = true;
    } else if (ch === '|') {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }

  if (escape) {
    current += '\\';
  }

  fields.push(current);
  return fields;
}

/**
 * Character-aware tokenizer that splits on unescaped semicolon (;) characters.
 * Honors \; (escaped semicolon) and \\ (escaped backslash).
 */
export function splitSemicolons(field: string): string[] {
  if (!field.trim()) {
    return [];
  }

  const parts: string[] = [];
  let current = '';
  let escape = false;

  for (let i = 0; i < field.length; i++) {
    const ch = field[i];
    if (escape) {
      if (ch === ';') {
        current += '\\;';
      } else {
        current += '\\' + ch;
      }
      escape = false;
    } else if (ch === '\\') {
      escape = true;
    } else if (ch === ';') {
      parts.push(unescapeString(current).trim());
      current = '';
    } else {
      current += ch;
    }
  }

  if (escape) {
    current += '\\';
  }

  parts.push(unescapeString(current).trim());
  return parts;
}

/**
 * Parses a rubric criterion string into ParsedRubricCriterion.
 * Supports:
 * - "ConceptTag::Criterion text::MaxPoints"
 * - "ConceptTag::Criterion text" (default maxPoints = 1)
 * - "Criterion text" (default conceptTag = null, maxPoints = 1)
 */
export function parseRubricCriterion(
  rawItem: string
): { criterion: ParsedRubricCriterion | null; error: string | null } {
  const trimmed = rawItem.trim();
  if (!trimmed) {
    return { criterion: null, error: 'Rubric criterion cannot be empty.' };
  }

  const parts = trimmed.split('::').map((p) => p.trim());

  if (parts.length === 1) {
    if (!parts[0]) {
      return { criterion: null, error: 'Rubric criterion text cannot be empty.' };
    }
    return {
      criterion: {
        conceptTag: null,
        criterionText: parts[0],
        maxPoints: 1,
      },
      error: null,
    };
  }

  if (parts.length === 2) {
    if (!parts[1]) {
      return { criterion: null, error: `Rubric criterion text cannot be empty in '${rawItem}'.` };
    }
    return {
      criterion: {
        conceptTag: parts[0] || null,
        criterionText: parts[1],
        maxPoints: 1,
      },
      error: null,
    };
  }

  if (parts.length === 3) {
    if (!parts[1]) {
      return { criterion: null, error: `Rubric criterion text cannot be empty in '${rawItem}'.` };
    }
    const maxPoints = Number(parts[2]);
    if (isNaN(maxPoints) || maxPoints <= 0) {
      return {
        criterion: null,
        error: `Invalid maxPoints '${parts[2]}' in rubric criterion '${rawItem}'. Must be a positive number.`,
      };
    }
    return {
      criterion: {
        conceptTag: parts[0] || null,
        criterionText: parts[1],
        maxPoints,
      },
      error: null,
    };
  }

  return {
    criterion: null,
    error: `Malformed rubric criterion '${rawItem}'. Expected 'ConceptTag::Criterion text::MaxPoints' or 'Criterion text'.`,
  };
}

/**
 * Main parser function supporting V1 (6 fields) and V2 (9 fields) formats.
 */
export function parsePipeSeparatedQuestions(
  rawInput: string,
  options?: ParsePipeQuestionsOptions
): PipeImportParseResult {
  const validRows: ParsedQuestionRow[] = [];
  const invalidRows: PipeImportRowError[] = [];

  const rawLines = rawInput.split(/\r?\n/);

  // 1. Determine header and format version
  let firstNonEmptyLineIndex = -1;
  for (let i = 0; i < rawLines.length; i++) {
    if (rawLines[i].trim().length > 0) {
      firstNonEmptyLineIndex = i;
      break;
    }
  }

  if (firstNonEmptyLineIndex === -1) {
    return {
      formatVersion: options?.formatVersion === 'V1' ? 'V1' : 'V2',
      validRows: [],
      invalidRows: [],
      isValid: false,
    };
  }

  const firstLine = rawLines[firstNonEmptyLineIndex].trim();
  const isV1Header = firstLine === '#SOLVMATE_IMPORT_V1';
  const isV2Header = firstLine === '#SOLVMATE_IMPORT_V2';
  const hasHeaderMarker = isV1Header || isV2Header;

  let resolvedFormatVersion: 'V1' | 'V2' = 'V2';
  let headerLineIndex = -1;

  const mode = options?.formatVersion || 'AUTO_HEADER';

  if (mode === 'AUTO_HEADER') {
    if (isV1Header) {
      resolvedFormatVersion = 'V1';
      headerLineIndex = firstNonEmptyLineIndex;
    } else if (isV2Header) {
      resolvedFormatVersion = 'V2';
      headerLineIndex = firstNonEmptyLineIndex;
    } else {
      // AUTO_HEADER requires an explicit header marker to prevent silent guessing
      invalidRows.push({
        rowNumber: firstNonEmptyLineIndex + 1,
        rawLine: rawLines[firstNonEmptyLineIndex],
        errors: [
          'Missing format header marker (#SOLVMATE_IMPORT_V1 or #SOLVMATE_IMPORT_V2) in AUTO_HEADER mode.',
        ],
      });
      return {
        formatVersion: 'V2',
        validRows: [],
        invalidRows,
        isValid: false,
      };
    }
  } else if (mode === 'V1') {
    resolvedFormatVersion = 'V1';
    if (hasHeaderMarker) {
      if (!isV1Header) {
        invalidRows.push({
          rowNumber: firstNonEmptyLineIndex + 1,
          rawLine: rawLines[firstNonEmptyLineIndex],
          errors: [`Header marker '${firstLine}' does not match selected format version 'V1'.`],
        });
        return {
          formatVersion: 'V1',
          validRows: [],
          invalidRows,
          isValid: false,
        };
      }
      headerLineIndex = firstNonEmptyLineIndex;
    }
  } else if (mode === 'V2') {
    resolvedFormatVersion = 'V2';
    if (hasHeaderMarker) {
      if (!isV2Header) {
        invalidRows.push({
          rowNumber: firstNonEmptyLineIndex + 1,
          rawLine: rawLines[firstNonEmptyLineIndex],
          errors: [`Header marker '${firstLine}' does not match selected format version 'V2'.`],
        });
        return {
          formatVersion: 'V2',
          validRows: [],
          invalidRows,
          isValid: false,
        };
      }
      headerLineIndex = firstNonEmptyLineIndex;
    }
  }

  const expectedFieldCount = resolvedFormatVersion === 'V1' ? 6 : 9;

  // 2. Iterate each row
  for (let lineIdx = 0; lineIdx < rawLines.length; lineIdx++) {
    const rowNumber = lineIdx + 1;
    const rawLine = rawLines[lineIdx];
    const trimmed = rawLine.trim();

    // Skip empty lines
    if (!trimmed) {
      continue;
    }

    // Skip header line
    if (lineIdx === headerLineIndex) {
      continue;
    }

    // Skip comment lines (lines starting with #)
    if (trimmed.startsWith('#')) {
      continue;
    }

    const fields = splitPipes(rawLine);
    const errors: string[] = [];

    // Verify exact field count
    if (fields.length !== expectedFieldCount) {
      errors.push(
        `Expected ${expectedFieldCount} fields for ${resolvedFormatVersion} format, found ${fields.length}.`
      );
      invalidRows.push({
        rowNumber,
        rawLine,
        errors,
      });
      continue;
    }

    // Field 0: TYPE
    const rawType = unescapeString(fields[0]).trim().toUpperCase();
    let questionType: 'mcq' | 'one_word' | 'long_answer' | null = null;
    if (rawType === 'MCQ') {
      questionType = 'mcq';
    } else if (rawType === 'ONE_WORD' || rawType === 'ONEWORD') {
      questionType = 'one_word';
    } else if (rawType === 'LONG_ANSWER' || rawType === 'LONG') {
      questionType = 'long_answer';
    } else {
      errors.push(
        `Invalid question type: '${rawType}'. Expected MCQ, ONE_WORD, or LONG_ANSWER.`
      );
    }

    // Field 1: Question Prompt
    const promptText = unescapeString(fields[1]).trim();
    if (!promptText) {
      errors.push('Question prompt text cannot be empty.');
    }

    // Field 2: Correct Answer
    const correctAnswer = unescapeString(fields[2]).trim();
    if (!correctAnswer) {
      errors.push('Answer cannot be empty.');
    }

    // Field 3: Options (; separated)
    const rawOptions = splitSemicolons(fields[3]);
    let optionsList: string[] = rawOptions.filter((opt) => opt.length > 0);

    if (questionType === 'mcq') {
      if (optionsList.length < 2) {
        errors.push('MCQ questions must have at least 2 options.');
      } else if (correctAnswer) {
        // Validate answer matches one of the options or is a valid option index/letter
        const normAns = correctAnswer.toLowerCase();
        const hasTextMatch = optionsList.some((opt) => opt.toLowerCase() === normAns);

        let hasLetterMatch = false;
        if (/^[A-Za-z]$/.test(correctAnswer)) {
          const charIndex = correctAnswer.toUpperCase().charCodeAt(0) - 65;
          if (charIndex >= 0 && charIndex < optionsList.length) {
            hasLetterMatch = true;
          }
        }

        let hasNumericIndexMatch = false;
        if (/^\d+$/.test(correctAnswer)) {
          const num = parseInt(correctAnswer, 10);
          if (
            (num >= 0 && num < optionsList.length) ||
            (num >= 1 && num <= optionsList.length)
          ) {
            hasNumericIndexMatch = true;
          }
        }

        if (!hasTextMatch && !hasLetterMatch && !hasNumericIndexMatch) {
          errors.push(
            `MCQ answer '${correctAnswer}' does not match any provided options or valid option index.`
          );
        }
      }
    }

    // Field 4: Explanation
    const explanation = unescapeString(fields[4]).trim();

    // Field 5: Hints (; separated)
    const hints = splitSemicolons(fields[5]).filter((h) => h.length > 0);

    // V1 Defaults
    let thinkingLevel: 1 | 2 | 3 | 4 | 5 = 1;
    let conceptTags: string[] = [];
    let rubricCriteria: ParsedRubricCriterion[] = [];

    // V2 Extended Fields
    if (resolvedFormatVersion === 'V2') {
      // Field 6: ThinkingLevel (1..5)
      const rawThinkingLevel = fields[6].trim();
      if (rawThinkingLevel === '') {
        thinkingLevel = 1;
      } else {
        const parsedLevel = parseInt(rawThinkingLevel, 10);
        if (
          isNaN(parsedLevel) ||
          !/^[1-5]$/.test(rawThinkingLevel) ||
          parsedLevel < 1 ||
          parsedLevel > 5
        ) {
          errors.push(
            `ThinkingLevel must be an integer between 1 and 5 (received '${rawThinkingLevel}').`
          );
        } else {
          thinkingLevel = parsedLevel as 1 | 2 | 3 | 4 | 5;
        }
      }

      // Field 7: ConceptTags (; separated)
      conceptTags = splitSemicolons(fields[7]).filter((t) => t.length > 0);

      if (options?.activityType === 'concept_practice' && conceptTags.length > 1) {
        errors.push('Single-concept lesson practice questions can only have 1 ConceptTag');
      }

      if (options?.activityType === 'integration_quiz' && conceptTags.length < 2) {
        errors.push(
          'Cumulative integration quiz questions must integrate at least 2 ConceptTags'
        );
      }

      // Field 8: RubricCriteria (; separated)
      const rawRubricItems = splitSemicolons(fields[8]).filter((r) => r.length > 0);
      for (const item of rawRubricItems) {
        const { criterion, error } = parseRubricCriterion(item);
        if (error) {
          errors.push(error);
        } else if (criterion) {
          rubricCriteria.push(criterion);
        }
      }
    }

    if (errors.length > 0 || questionType === null) {
      invalidRows.push({
        rowNumber,
        rawLine,
        errors,
      });
    } else {
      validRows.push({
        rowNumber,
        questionType,
        promptText,
        correctAnswer,
        options: optionsList,
        explanation,
        hints,
        thinkingLevel,
        conceptTags,
        rubricCriteria,
      });
    }
  }

  const isValid = invalidRows.length === 0 && validRows.length > 0;

  return {
    formatVersion: resolvedFormatVersion,
    validRows,
    invalidRows,
    isValid,
  };
}

export interface ConceptDestinationItem {
  id: string;
  title: string;
  sequence_order: number;
}

export interface QuestionDestinationResolution {
  targetDeckType: 'concept_practice' | 'integration_quiz' | 'chapter_exam' | 'assigned_deck';
  conceptId: string | null;
  upToConceptOrder: number | null;
  label: string;
}

/**
 * Auto-Routing Concept Checkbox Rule helper.
 * Resolves the target deck destination based on selected concepts inside a chapter.
 *
 * Rules:
 * 1. If isChapterExam === true:
 *    targetDeckType = 'chapter_exam', conceptId = null, upToConceptOrder = null, label = 'Chapter Exam'
 * 2. If selectedConcepts.length === 1:
 *    targetDeckType = 'concept_practice', conceptId = selectedConcepts[0].id, upToConceptOrder = selectedConcepts[0].sequence_order,
 *    label = 'Lesson ' + selectedConcepts[0].sequence_order + ' Practice (' + selectedConcepts[0].title + ')'
 * 3. If selectedConcepts.length >= 2:
 *    maxOrder = Math.max(...selectedConcepts.map(c => c.sequence_order))
 *    targetDeckType = 'integration_quiz', conceptId = null, upToConceptOrder = maxOrder,
 *    label = 'Cumulative Integration Quiz (Lessons 1..' + maxOrder + ')'
 * 4. Fallback (0 concepts, not chapter exam):
 *    targetDeckType = 'assigned_deck', conceptId = null, upToConceptOrder = null, label = 'Custom Practice Pack'
 */
export function resolveQuestionDestinationFromConcepts(
  selectedConcepts: Array<{ id: string; title: string; sequence_order: number }>,
  isChapterExam?: boolean
): QuestionDestinationResolution {
  if (isChapterExam) {
    return {
      targetDeckType: 'chapter_exam',
      conceptId: null,
      upToConceptOrder: null,
      label: 'Chapter Exam',
    };
  }

  if (selectedConcepts.length === 1) {
    const single = selectedConcepts[0];
    return {
      targetDeckType: 'concept_practice',
      conceptId: single.id,
      upToConceptOrder: single.sequence_order,
      label: 'Lesson ' + single.sequence_order + ' Practice (' + single.title + ')',
    };
  }

  if (selectedConcepts.length >= 2) {
    const maxOrder = Math.max(...selectedConcepts.map((c) => c.sequence_order));
    return {
      targetDeckType: 'integration_quiz',
      conceptId: null,
      upToConceptOrder: maxOrder,
      label: 'Cumulative Integration Quiz (Lessons 1..' + maxOrder + ')',
    };
  }

  return {
    targetDeckType: 'assigned_deck',
    conceptId: null,
    upToConceptOrder: null,
    label: 'Custom Practice Pack',
  };
}

