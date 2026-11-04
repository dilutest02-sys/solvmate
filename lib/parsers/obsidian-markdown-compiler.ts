// File: lib/parsers/obsidian-markdown-compiler.ts
import { StudentGradeLevel } from '@/types/database';
import {
  MasterCurriculumPathNode,
  MasterPathNodeType,
  StickyNoteVisualType,
  TeacherStickyNoteAttachment,
} from '../habit/duolingo-path-compiler';

export type SolvmateCurriculumTrack = 'how_to_learn' | 'entrance_curriculum';

export interface ObsidianCalloutBlock {
  id: string;
  calloutType: 'important' | 'tip' | 'warning' | 'shortcut' | 'example' | 'check' | 'failure';
  title: string;
  bodyText: string;
  sectionHeading: string;
}

export interface ObsidianBrainGraphNode {
  id: string;
  label: string;
  category: 'current_module' | 'prerequisite' | 'concept' | 'confusable_sibling';
}

export interface ObsidianBrainGraphEdge {
  id: string;
  sourceId: string;
  targetId: string;
  relation: 'DEPENDS_ON' | 'BUILDS_ON' | 'CONFUSABLE_WITH' | 'WIKI_LINK';
  fireWeight: number;
}

export interface DeepTutorSourcePropositionSpec {
  propositionId: string;
  targetConcept: string;
  statement: string;
  isNecessaryCondition: boolean;
  causalPolarity: 'POSITIVE' | 'NEGATIVE' | 'BI_DIRECTIONAL';
  keyTerms: string[];
  prerequisiteConcept: string | null;
  fireWeight: number;
}

export interface DeepTutorIrtDiagnosticQuestionSpec {
  questionId: string;
  targetConcept: string;
  confusableSibling: string | null;
  irtDifficultyB: number;
  discriminationA: number;
  questionStem: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctOption: 'A' | 'B' | 'C' | 'D';
  distractorTrapMap: Record<string, string>; // e.g. { A: 'wk_friction_omission', C: 'wk_trig_swap' }
}

export interface ObsidianIllusionTrapSpec {
  weaknessId: string;
  badHabit: string;
  whyItFeelsProductive: string;
  warningSign: string;
  exactCognitiveReplacement: string;
}

export interface CompiledObsidianSection {
  id: string;
  headingLevel: number;
  headingTitle: string;
  anchorSlug: string;
  rawMarkdownBody: string;
  cleanSummaryText: string;
  wikiLinks: string[];
  callouts: ObsidianCalloutBlock[];
  videoUrl: string | null;
  formulaText: string | null;
}

export interface CompiledObsidianCurriculumModule {
  moduleId: string;
  title: string;
  solvmateTrack: SolvmateCurriculumTrack;
  gradeLevel: StudentGradeLevel;
  masteryTimeLabel: string;
  timeSavedLabel: string;
  prerequisites: string[];
  confusableSiblings: string[];
  canonicalConcepts: string[];
  mermaidDiagramCode: string | null;
  sections: CompiledObsidianSection[];
  steppingStoneNodes: MasterCurriculumPathNode[];
  coachStickyNotes: TeacherStickyNoteAttachment[];
  propositions: DeepTutorSourcePropositionSpec[];
  irtQuestions: DeepTutorIrtDiagnosticQuestionSpec[];
  illusionTraps: ObsidianIllusionTrapSpec[];
  brainGraphNodes: ObsidianBrainGraphNode[];
  brainGraphEdges: ObsidianBrainGraphEdge[];
  rawMarkdownSource: string;
}

function slugifyIdentifier(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/\[\[|\]\]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'node'
  );
}

export function extractWikiLinksFromMarkdown(markdown: string): string[] {
  const matches = markdown.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g);
  const unique = new Set<string>();
  for (const match of matches) {
    const clean = match[1]?.trim();
    if (clean) {
      unique.add(clean);
    }
  }
  return Array.from(unique);
}

function parseSimpleYamlFrontmatter(markdown: string): {
  frontmatter: Record<string, string | string[]>;
  bodyWithoutYaml: string;
} {
  const trimmed = markdown.trimStart();
  if (!trimmed.startsWith('---')) {
    return { frontmatter: {}, bodyWithoutYaml: markdown };
  }

  const endIdx = trimmed.indexOf('\n---', 3);
  if (endIdx < 0) {
    return { frontmatter: {}, bodyWithoutYaml: markdown };
  }

  const yamlBlock = trimmed.slice(3, endIdx).trim();
  const bodyWithoutYaml = trimmed.slice(endIdx + 4).trim();
  const frontmatter: Record<string, string | string[]> = {};

  let currentArrayKey: string | null = null;
  for (const rawLine of yamlBlock.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    if (line.startsWith('- ') && currentArrayKey) {
      const val = line
        .slice(2)
        .trim()
        .replace(/^["']|["']$/g, '')
        .replace(/^\[\[|\]\]$/g, '');
      const existing = frontmatter[currentArrayKey];
      if (Array.isArray(existing)) {
        existing.push(val);
      } else {
        frontmatter[currentArrayKey] = [val];
      }
      continue;
    }

    const colonIdx = line.indexOf(':');
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim();
      const rawVal = line.slice(colonIdx + 1).trim();
      if (!rawVal) {
        currentArrayKey = key;
        frontmatter[key] = [];
      } else {
        currentArrayKey = null;
        frontmatter[key] = rawVal.replace(/^["']|["']$/g, '');
      }
    }
  }

  return { frontmatter, bodyWithoutYaml };
}

function parseCalloutsFromSection(
  sectionMarkdown: string,
  sectionHeading: string,
  sectionIndex: number
): ObsidianCalloutBlock[] {
  const lines = sectionMarkdown.split('\n');
  const callouts: ObsidianCalloutBlock[] = [];
  let idx = 0;

  while (idx < lines.length) {
    const line = lines[idx]?.trim() ?? '';
    const headerMatch = line.match(/^>\s*\[!([a-zA-Z]+)\]\s*(.*)$/);
    if (headerMatch) {
      const rawType = (headerMatch[1] ?? 'tip').toLowerCase();
      const calloutType: ObsidianCalloutBlock['calloutType'] =
        rawType === 'important' ||
        rawType === 'warning' ||
        rawType === 'shortcut' ||
        rawType === 'example' ||
        rawType === 'check' ||
        rawType === 'failure'
          ? rawType
          : 'tip';
      const title = (headerMatch[2] ?? '').trim() || 'Coach Insight';
      const bodyLines: string[] = [];
      idx += 1;
      while (idx < lines.length && (lines[idx]?.trim().startsWith('>') ?? false)) {
        bodyLines.push((lines[idx]?.trim() ?? '').replace(/^>\s?/, ''));
        idx += 1;
      }
      callouts.push({
        id: `callout-${sectionIndex}-${callouts.length + 1}`,
        calloutType,
        title,
        bodyText: bodyLines.join(' ').trim() || title,
        sectionHeading,
      });
    } else {
      idx += 1;
    }
  }

  return callouts;
}

function parseMarkdownPipeTable(markdownSection: string): string[][] {
  const lines = markdownSection
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|') && l.endsWith('|'));

  if (lines.length < 2) return [];

  const dataRows: string[][] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const rowText = lines[i] ?? '';
    // Skip header separator row like | :--- | :--- |
    if (/^\|[\s:|-]+\|$/.test(rowText)) continue;
    const cells = rowText
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim());
    dataRows.push(cells);
  }
  // Remove header row (index 0)
  return dataRows.slice(1);
}

function mapNodeTypeString(raw: string): {
  nodeType: MasterPathNodeType;
  vectorIconName: MasterCurriculumPathNode['vectorIconName'];
  targetRoute: string;
} {
  const clean = raw.toLowerCase().trim();
  if (clean.includes('prereq')) {
    return {
      nodeType: 'prereq_5_of_5_gate',
      vectorIconName: 'shield-checkmark-outline',
      targetRoute: '/(student)/curriculum/prereq-scoping',
    };
  }
  if (clean.includes('skill') || clean.includes('how_to_learn')) {
    return {
      nodeType: 'how_to_learn_skill',
      vectorIconName: 'bulb-outline',
      targetRoute: '/(student)/brain-lab',
    };
  }
  if (clean.includes('model')) {
    return {
      nodeType: 'model_question_reveal',
      vectorIconName: 'eye-outline',
      targetRoute: '/(student)/curriculum/lesson-unit?initialPhase=3',
    };
  }
  if (clean.includes('clone') || clean.includes('weakness')) {
    return {
      nodeType: 'weakness_chameleon',
      vectorIconName: 'fitness-outline',
      targetRoute: '/(student)/study/session?mode=weakness_fsrs',
    };
  }
  if (clean.includes('vault') || clean.includes('reference') || clean.includes('60s')) {
    return {
      nodeType: 'reference_vault_60s',
      vectorIconName: 'hourglass-outline',
      targetRoute: '/(student)/curriculum/evidence-drill',
    };
  }
  if (clean.includes('mind_map') || clean.includes('analog')) {
    return {
      nodeType: 'mind_map_3d_canvas',
      vectorIconName: 'git-network-outline',
      targetRoute: '/(student)/curriculum/analogies',
    };
  }
  if (clean.includes('viva') || clean.includes('boss')) {
    return {
      nodeType: 'socratic_viva_boss',
      vectorIconName: 'mic-outline',
      targetRoute: '/(student)/study/session?mode=ai_interviewer',
    };
  }
  return {
    nodeType: 'interactive_html_note',
    vectorIconName: 'play-circle-outline',
    targetRoute: '/(student)/curriculum/lesson-unit?initialPhase=1',
  };
}

/**
 * Compiles a 5-Part (`curriculum-builder`) or standard chapter Obsidian `.md` file
 * into a complete Solvmate Duolingo Path + DeepTutor Graph & Assessment Blueprint.
 */
export function compileObsidianMarkdownModule(
  rawMarkdown: string
): CompiledObsidianCurriculumModule {
  const { frontmatter, bodyWithoutYaml } = parseSimpleYamlFrontmatter(rawMarkdown);

  const rawTitle =
    (typeof frontmatter.title === 'string' ? frontmatter.title : '') ||
    bodyWithoutYaml.match(/^#\s+(.+)$/m)?.[1]?.trim() ||
    '01 - Laws of Motion & Cognitive Encoding';

  const moduleId = slugifyIdentifier(
    typeof frontmatter.module === 'string' ? frontmatter.module : rawTitle
  );

  const solvmateTrack: SolvmateCurriculumTrack =
    frontmatter.solvmate_track === 'how_to_learn'
      ? 'how_to_learn'
      : 'entrance_curriculum';

  const rawGrade =
    typeof frontmatter.grade_level === 'string'
      ? frontmatter.grade_level
      : typeof frontmatter.grade === 'string'
      ? frontmatter.grade
      : 'class_9';
  const gradeLevel: StudentGradeLevel =
    rawGrade === 'class_8' || rawGrade === 'class_10' ? rawGrade : 'class_9';

  const masteryTimeLabel =
    typeof frontmatter.mastery_time === 'string'
      ? frontmatter.mastery_time
      : '2 Hours (4 x 25m Blocks)';
  const timeSavedLabel =
    typeof frontmatter.time_saved === 'string'
      ? frontmatter.time_saved
      : 'Saves 4.5 hrs/week vs passive textbook re-reading';

  const prerequisites = Array.isArray(frontmatter.prerequisites)
    ? frontmatter.prerequisites
    : [];
  const confusableSiblings = Array.isArray(frontmatter.confusable_siblings)
    ? frontmatter.confusable_siblings
    : [];
  const canonicalConcepts = Array.isArray(frontmatter.canonical_concepts)
    ? frontmatter.canonical_concepts
    : [];

  const mermaidMatch = bodyWithoutYaml.match(/```mermaid\s*([\s\S]*?)```/);
  const mermaidDiagramCode = mermaidMatch?.[1]?.trim() ?? null;

  // Split sections by ## or ### headings
  const headingRegex = /^(#{2,3})\s+(.+)$/gm;
  const matches = Array.from(bodyWithoutYaml.matchAll(headingRegex));
  const sections: CompiledObsidianSection[] = [];

  for (let i = 0; i < matches.length; i += 1) {
    const currentMatch = matches[i];
    if (!currentMatch) continue;
    const hashes = currentMatch[1] ?? '##';
    const headingTitle = (currentMatch[2] ?? '').trim();
    const startIdx = (currentMatch.index ?? 0) + currentMatch[0].length;
    const endIdx =
      i + 1 < matches.length
        ? matches[i + 1]?.index ?? bodyWithoutYaml.length
        : bodyWithoutYaml.length;

    const rawSectionBody = bodyWithoutYaml.slice(startIdx, endIdx).trim();
    const callouts = parseCalloutsFromSection(rawSectionBody, headingTitle, i + 1);
    const wikiLinks = extractWikiLinksFromMarkdown(rawSectionBody);
    const videoMatch = rawSectionBody.match(/https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)\/[^\s)]+/);
    const formulaMatch = rawSectionBody.match(/^(?:formula|equation):\s*(.+)$/im);

    const cleanSummaryText =
      rawSectionBody
        .replace(/```[\s\S]*?```/g, '')
        .replace(/^>.*$/gm, '')
        .replace(/\|.*\|/g, '')
        .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
        .replace(/\[\[([^\]]+)\]\]/g, '$1')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 220) || headingTitle;

    sections.push({
      id: `sec-${i + 1}-${slugifyIdentifier(headingTitle)}`,
      headingLevel: hashes.length,
      headingTitle,
      anchorSlug: `#${slugifyIdentifier(headingTitle)}`,
      rawMarkdownBody: rawSectionBody,
      cleanSummaryText,
      wikiLinks,
      callouts,
      videoUrl: videoMatch?.[0] ?? null,
      formulaText: formulaMatch?.[1]?.trim() ?? null,
    });
  }

  // Parse Part 4.1 Illusion Traps Table if present
  const illusionTraps: ObsidianIllusionTrapSpec[] = [];
  const section41 = sections.find((s) => s.headingTitle.includes('4.1'));
  if (section41) {
    const rows = parseMarkdownPipeTable(section41.rawMarkdownBody);
    for (const row of rows) {
      if (row.length >= 5) {
        illusionTraps.push({
          weaknessId: row[0] ?? 'wk_general_trap',
          badHabit: row[1] ?? '',
          whyItFeelsProductive: row[2] ?? '',
          warningSign: row[3] ?? '',
          exactCognitiveReplacement: row[4] ?? '',
        });
      }
    }
  }

  // Parse Part 5.1 Duolingo Winding Path Stepping Stones Table
  const steppingStoneNodes: MasterCurriculumPathNode[] = [];
  const coachStickyNotes: TeacherStickyNoteAttachment[] = [];

  const section51 = sections.find((s) => s.headingTitle.includes('5.1'));
  if (section51) {
    const rows = parseMarkdownPipeTable(section51.rawMarkdownBody);
    rows.forEach((row, idx) => {
      if (row.length < 4) return;
      const stepNum = idx + 1;
      const rawBlock = Number.parseInt(row[1] ?? '1', 10);
      const blockNumber: 1 | 2 | 3 | 4 =
        rawBlock === 2 || rawBlock === 3 || rawBlock === 4 ? rawBlock : 1;
      const mappedType = mapNodeTypeString(row[2] ?? 'interactive_lab');
      const title = (row[3] ?? `Step ${stepNum}`).replace(/\[\[|\]\]/g, '');
      const sourceAnchor = row[4] ?? '#1.4';
      const coachTip = row[5] ?? '';
      const estMins = Number.parseInt(row[6] ?? '12', 10) || 12;
      const nodeId = `obs-node-${stepNum}-${slugifyIdentifier(title)}`;

      steppingStoneNodes.push({
        id: nodeId,
        gradeLevel,
        sequenceOrder: stepNum,
        blockNumber,
        nodeType: mappedType.nodeType,
        title,
        subtitle: coachTip || `Grounded in Obsidian Section ${sourceAnchor}`,
        entranceHighYieldTag: `OBSIDIAN ${sourceAnchor.toUpperCase()}`,
        estimatedMinutes: estMins,
        targetRoute: mappedType.targetRoute,
        unlockRule:
          mappedType.nodeType === 'prereq_5_of_5_gate'
            ? 'prereq_100_pct'
            : mappedType.nodeType === 'socratic_viva_boss'
            ? 'viva_verified'
            : 'prev_complete',
        vectorIconName: mappedType.vectorIconName,
        isSideQuest: false,
      });

      if (coachTip) {
        coachStickyNotes.push({
          id: `obs-tip-${nodeId}`,
          attachedToMasterNodeId: nodeId,
          targetGrade: 'all',
          targetStudentId: null,
          noteType: 'teal_shortcut',
          authorLabel: 'Obsidian Coach Popover',
          title: `${title} • Key Insight`,
          bodyText: coachTip,
          diagramFormulaOrSvgText: null,
          audioDurationSeconds: 14,
          audioTranscriptPreview: `Voice Summary: "${coachTip}"`,
          createdAt: new Date().toISOString(),
        });
      }
    });
  }

  // Fallback if the user imported a standard Obsidian .md file without a Part 5.1 table:
  // Convert top-level H2 sections directly into Duolingo Stepping Stones!
  if (steppingStoneNodes.length === 0) {
    const h2Sections = sections.filter((s) => s.headingLevel === 2);
    const sourceSections = h2Sections.length > 0 ? h2Sections : sections.slice(0, 6);

    sourceSections.forEach((sec, idx) => {
      const stepNum = idx + 1;
      const blockNum = (Math.min(4, Math.ceil((stepNum / Math.max(1, sourceSections.length)) * 4)) || 1) as 1 | 2 | 3 | 4;
      const mapped = mapNodeTypeString(sec.headingTitle);
      const nodeId = `obs-auto-${stepNum}-${slugifyIdentifier(sec.headingTitle)}`;

      steppingStoneNodes.push({
        id: nodeId,
        gradeLevel,
        sequenceOrder: stepNum,
        blockNumber: blockNum,
        nodeType: mapped.nodeType,
        title: sec.headingTitle.replace(/^\d+(\.\d+)?\s*[-•:]?\s*/, ''),
        subtitle: sec.cleanSummaryText,
        entranceHighYieldTag: `BLOCK ${blockNum} • OBSIDIAN NOTE`,
        estimatedMinutes: 15,
        targetRoute: mapped.targetRoute,
        unlockRule: 'prev_complete',
        vectorIconName: mapped.vectorIconName,
        isSideQuest: false,
      });

      sec.callouts.forEach((callout, cIdx) => {
        const noteType: StickyNoteVisualType =
          callout.calloutType === 'warning' || callout.calloutType === 'failure'
            ? 'red_trap_warning'
            : callout.calloutType === 'shortcut'
            ? 'teal_shortcut'
            : 'yellow_tip';

        coachStickyNotes.push({
          id: `obs-callout-${nodeId}-${cIdx}`,
          attachedToMasterNodeId: nodeId,
          targetGrade: 'all',
          targetStudentId: null,
          noteType,
          authorLabel: `Obsidian [!${callout.calloutType.toUpperCase()}]`,
          title: callout.title,
          bodyText: callout.bodyText,
          diagramFormulaOrSvgText: sec.formulaText,
          audioDurationSeconds: 12,
          audioTranscriptPreview: callout.bodyText,
          createdAt: new Date().toISOString(),
        });
      });
    });
  }

  // Parse Part 5.2 DeepTutor Ground-Truth Propositions Table
  const propositions: DeepTutorSourcePropositionSpec[] = [];
  const section52 = sections.find((s) => s.headingTitle.includes('5.2'));
  if (section52) {
    const rows = parseMarkdownPipeTable(section52.rawMarkdownBody);
    for (const row of rows) {
      if (row.length >= 6) {
        const rawPolarity = (row[4] ?? 'POSITIVE').toUpperCase();
        const causalPolarity: DeepTutorSourcePropositionSpec['causalPolarity'] = rawPolarity.includes('NEG')
          ? 'NEGATIVE'
          : rawPolarity.includes('BI')
          ? 'BI_DIRECTIONAL'
          : 'POSITIVE';
        const prereqCell = row[6] ?? '';
        const weightMatch = prereqCell.match(/([0-9.]+)/);
        propositions.push({
          propositionId: row[0] || `prop_${propositions.length + 1}`,
          targetConcept: (row[1] ?? '').replace(/\[\[|\]\]/g, '').trim(),
          statement: row[2] ?? '',
          isNecessaryCondition: (row[3] ?? 'true').toLowerCase() !== 'false',
          causalPolarity,
          keyTerms: (row[5] ?? '')
            .split(',')
            .map((k) => k.trim().toLowerCase())
            .filter(Boolean),
          prerequisiteConcept:
            prereqCell.replace(/\[\[|\]\]/g, '').split('(')[0]?.trim() || null,
          fireWeight: weightMatch?.[1] ? Number.parseFloat(weightMatch[1]) : 0.75,
        });
      }
    }
  }

  // Parse Part 5.3 2PL IRT Calibrated Diagnostic Questions Table
  const irtQuestions: DeepTutorIrtDiagnosticQuestionSpec[] = [];
  const section53 = sections.find((s) => s.headingTitle.includes('5.3'));
  if (section53) {
    const rows = parseMarkdownPipeTable(section53.rawMarkdownBody);
    for (const row of rows) {
      if (row.length >= 11) {
        const trapMap: Record<string, string> = {};
        const rawTraps = (row[11] ?? '').split(';');
        for (const pair of rawTraps) {
          const [optKey, wkId] = pair.split('->').map((s) => s.trim());
          if (optKey && wkId) {
            trapMap[optKey.toUpperCase()] = wkId;
          }
        }
        const rawCorrect = (row[10] ?? 'B').trim().toUpperCase();
        const correctOption: 'A' | 'B' | 'C' | 'D' =
          rawCorrect === 'A' || rawCorrect === 'B' || rawCorrect === 'C' || rawCorrect === 'D'
            ? rawCorrect
            : 'B';

        irtQuestions.push({
          questionId: row[0] || `q_irt_${irtQuestions.length + 1}`,
          targetConcept: (row[1] ?? '').replace(/\[\[|\]\]/g, '').trim(),
          confusableSibling: (row[2] ?? '').replace(/\[\[|\]\]/g, '').trim() || null,
          irtDifficultyB: Number.parseFloat(row[3] ?? '0.0') || 0.0,
          discriminationA: Number.parseFloat(row[4] ?? '1.15') || 1.15,
          questionStem: row[5] ?? '',
          options: {
            A: row[6] ?? 'Option A',
            B: row[7] ?? 'Option B',
            C: row[8] ?? 'Option C',
            D: row[9] ?? 'Option D',
          },
          correctOption,
          distractorTrapMap: trapMap,
        });
      }
    }
  }

  // Build 3D Brain Graph Nodes & Edges from YAML + [[Wiki-Links]]
  const brainNodesMap = new Map<string, ObsidianBrainGraphNode>();
  const brainEdges: ObsidianBrainGraphEdge[] = [];

  const rootNodeId = slugifyIdentifier(rawTitle);
  brainNodesMap.set(rootNodeId, {
    id: rootNodeId,
    label: rawTitle,
    category: 'current_module',
  });

  prerequisites.forEach((prereq, idx) => {
    const pid = slugifyIdentifier(prereq);
    brainNodesMap.set(pid, {
      id: pid,
      label: prereq,
      category: 'prerequisite',
    });
    brainEdges.push({
      id: `edge-prereq-${idx}`,
      sourceId: rootNodeId,
      targetId: pid,
      relation: 'DEPENDS_ON',
      fireWeight: 0.8,
    });
  });

  confusableSiblings.forEach((sib, idx) => {
    const sid = slugifyIdentifier(sib);
    brainNodesMap.set(sid, {
      id: sid,
      label: sib,
      category: 'confusable_sibling',
    });
    brainEdges.push({
      id: `edge-sib-${idx}`,
      sourceId: rootNodeId,
      targetId: sid,
      relation: 'CONFUSABLE_WITH',
      fireWeight: 0.75,
    });
  });

  const allWikiLinks = new Set<string>([
    ...canonicalConcepts,
    ...extractWikiLinksFromMarkdown(bodyWithoutYaml),
  ]);
  Array.from(allWikiLinks)
    .slice(0, 14)
    .forEach((concept, idx) => {
      const cid = slugifyIdentifier(concept);
      if (!brainNodesMap.has(cid)) {
        brainNodesMap.set(cid, {
          id: cid,
          label: concept,
          category: 'concept',
        });
        brainEdges.push({
          id: `edge-wiki-${idx}`,
          sourceId: rootNodeId,
          targetId: cid,
          relation: 'WIKI_LINK',
          fireWeight: 0.7,
        });
      }
    });

  return {
    moduleId,
    title: rawTitle,
    solvmateTrack,
    gradeLevel,
    masteryTimeLabel,
    timeSavedLabel,
    prerequisites,
    confusableSiblings,
    canonicalConcepts,
    mermaidDiagramCode,
    sections,
    steppingStoneNodes,
    coachStickyNotes,
    propositions,
    irtQuestions,
    illusionTraps,
    brainGraphNodes: Array.from(brainNodesMap.values()),
    brainGraphEdges: brainEdges,
    rawMarkdownSource: rawMarkdown,
  };
}

export const DEFAULT_SAMPLE_OBSIDIAN_MARKDOWN = `---
title: "01 - Newton's Second Law, Ramp Resolution & Active Encoding"
module: "Module 01"
solvmate_track: "entrance_curriculum"
grade_level: "class_9"
mastery_time: "2 Hours (4 x 25m Blocks)"
time_saved: "Saves 4.5 hrs/week vs passive textbook re-reading"
prerequisites:
  - "[[Trigonometric Ratios sin and cos]]"
  - "[[SI Unit Conversions]]"
confusable_siblings:
  - "[[Static vs Kinetic Friction Thresholds]]"
  - "[[Balanced Equilibrium vs Constant Acceleration]]"
canonical_concepts:
  - "[[Net Force F_net = ma]]"
  - "[[Inclined Plane Weight Resolution]]"
  - "[[Opposing Kinetic Friction]]"
  - "[[2D-to-3D Mind Mapping]]"
  - "[[Active Recall]]"
status: complete
created: 2026-11-03
---

# Part 1: Main Video Lecture - Complete Structured Breakdown

## 1.1 Context and Instructor Journey / Hook
Most Class 9 & 10 JEE/NEET aspirants fail inclined-plane problems not because [[Net Force F_net = ma]] is hard, but because they passively memorize formulas without encoding direction vectors.

\`\`\`mermaid
graph TD
  A[Inclined Ramp Problem] --> B[Resolve Weight: mg sin θ vs mg cos θ]
  B --> C[Subtract Opposing Kinetic Friction f_k]
  C --> D[Compute Acceleration: a = F_net / m]
\`\`\`

## 1.4 Core Rules, Frameworks and Techniques
video: https://youtu.be/dQw4w9WgXcQ
formula: a = (F_pull - mg sin θ - f_k) / m

> [!shortcut] Adil Sir's 2-Second Ramp Trig Shortcut
> Never guess between sin θ and cos θ! Set θ = 0° (flat ground) in your head: sliding force vanishes, and sin 0° = 0, so the down-ramp component is ALWAYS mg sin θ!

> [!warning] Top Entrance Exam Trap (82% Failure Rate)
> Never divide Applied Pull Force directly by mass! Always subtract opposing kinetic friction f_k first: a = (F_pull - f_k) / m.

# Part 4: Educator and Student Coaching Cheat Sheet (Synthesis)

## 4.1 Top "Illusion of Learning" Traps to Watch Out For
| Weakness ID | Bad Habit | Why It Feels Productive | Warning Sign | Exact Cognitive Replacement |
| :--- | :--- | :--- | :--- | :--- |
| wk_friction_omission | Dividing F_pull directly by mass | Formula F=ma looks simple | Gets higher acceleration than reality | Write F_net = F_pull - f_k before dividing by m |
| wk_ramp_trig_swap | Using mg cos θ along the ramp | Both sin and cos are ratios | Answer fails at θ = 0° flat test | Run the θ = 0° mental limit check every time |
| wk_cgs_unit_trap | Plugging grams directly into Newtons | Numbers cancel cleanly | Off by a factor of 1000 | Convert grams to kilograms (÷1000) in Step 0 |

# Part 5: Solvmate Duolingo Path & DeepTutor Engine Blueprint

## 5.1 Duolingo Winding Path Stepping Stones
| Step # | Block | Node Type | Stepping Stone Title | Source Section Anchor | Coach Popover Tip | Estimated Minutes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 1 | how_to_learn | 2D-to-3D Mind Architect Drill | #1.1 | Build a 3D cause-and-effect map before touching formulas! | 25 |
| 2 | 2 | prereq_gate | Prerequisite 5/5 Gate: Ramp Trig & SI Units | #1.4 | Set θ = 0° in your head: down-ramp sliding force is ALWAYS mg sin θ! | 8 |
| 3 | 2 | interactive_lab | Interactive Lab: Net Force & Friction Balance | #1.4 | Watch how opposing kinetic friction f_k reduces net acceleration live. | 9 |
| 4 | 2 | model_reveal | Worked Model Q + 30x Clone Arena | #1.4 | Always subtract opposing friction f_k BEFORE dividing by mass m! | 8 |
| 5 | 3 | clone_arena | 85%-Zone Optimal Difficulty & Twin Mix-Up | #4.1 | Discriminate between Static Friction threshold and Kinetic Friction! | 15 |
| 6 | 3 | reference_vault_60s | 60-Second Constants & SI Units Vault | #4.1 | Lock in g = 9.8 m/s², 1 N = 10⁵ Dynes, and μ_s > μ_k at 100% speed. | 10 |
| 7 | 4 | mind_map_3d | Eagle-Eye Analogy: Force ↔ Voltage ↔ Pressure | #1.4 | Wire Net Force (F_net) to Voltage (ΔV) and Fluid Pressure (ΔP). | 12 |
| 8 | 4 | socratic_viva | End-of-Day Socratic AI Oral Viva Boss | #5.2 | Explain Net Force and Ramp Resolution unassisted to graduate today! | 13 |

## 5.2 DeepTutor Ground-Truth Propositions & FIRe Weights
| Proposition ID | Target Concept | Authoritative Proposition Statement | Necessary Condition | Causal Polarity | Key Terms | Prerequisite Concept & FIRe Weight |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| prop_net_force_1 | [[Net Force F_net = ma]] | Net force equals applied driving force minus opposing kinetic friction before dividing by mass. | true | POSITIVE | net force, friction, subtract, mass | [[SI Unit Conversions]] (0.80) |
| prop_ramp_trig_2 | [[Inclined Plane Weight Resolution]] | Gravitational weight resolves into mg sin θ parallel to the incline and mg cos θ perpendicular to the surface. | true | POSITIVE | sin, cos, parallel, normal | [[Trigonometric Ratios sin and cos]] (0.85) |

## 5.3 2PL IRT Calibrated Diagnostic Questions & Distractor Trap Mapping
| Question ID | Target Concept | Confusable Sibling | IRT Difficulty b | Discrimination a | Question Stem | Option A | Option B | Option C | Option D | Correct Option | Distractor Trap Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| q_newton_irt_1 | [[Net Force F_net = ma]] | [[Static vs Kinetic Friction Thresholds]] | -0.85 | 1.25 | A 4 kg block is pulled across a rough horizontal floor with F_pull = 30 N against kinetic friction f_k = 6 N. What is the block's acceleration? | 7.5 m/s² | 6.0 m/s² | 9.0 m/s² | 0.006 m/s² | B | A->wk_friction_omission; C->wk_ramp_trig_swap; D->wk_cgs_unit_trap |
| q_newton_irt_2 | [[Inclined Plane Weight Resolution]] | [[Balanced Equilibrium vs Constant Acceleration]] | 0.35 | 1.35 | Why does the component of gravity pulling a block down a frictionless incline of angle θ equal mg sin θ rather than mg cos θ? | Because cos 0° = 0 on flat ground | Because as θ approaches 0° (flat ground), the sliding force must vanish and sin 0° = 0 | Because friction cancels mg cos θ | Because mass decreases on an incline | B | A->wk_ramp_trig_swap; C->wk_friction_omission |
`;
