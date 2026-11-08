// File: lib/parsers/obsidian-markdown-compiler.ts
import { StudentGradeLevel } from '@/types/database';
import {
  MasterCurriculumPathNode,
  MasterPathNodeType,
  StickyNoteVisualType,
  TeacherStickyNoteAttachment,
} from '../habit/duolingo-path-compiler';
import { ModularHtmlNodeType } from '../viva/curious-guy-viva-queue-engine';

export type { MasterCurriculumPathNode };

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

// ============================================================================
// SINGLE-NODE (.MD) TO VISUAL LEGO BLOCKS & REWARD PATHWAY PARSER (V4.1)
// ============================================================================

export type NodeLegoBlockType =
  | 'note_markdown'
  | 'video_embed'
  | 'swipe_carousel'
  | 'interactive_table'
  | 'mermaid_diagram'
  | 'formula_sandbox'
  | 'coach_callout'
  | 'quiz_question';

export type NodeRewardChestType =
  | 'none'
  | 'streak_freeze_shield'
  | 'debt_waiver_15m'
  | 'shortcut_card';

export interface CarouselSlideItem {
  id: string;
  slideTitle: string;
  mediaUriOrDiagramText: string;
  captionText: string;
}

export interface NodeLegoBlock {
  id: string;
  blockType: NodeLegoBlockType;
  title: string;
  markdownOrBodyText: string;
  videoUrl: string | null;
  formulaEquation: string | null;
  carouselSlides: CarouselSlideItem[];
  tableHeaders: string[];
  tableRows: string[][];
  quizOptions: {
    A: string;
    B: string;
    C: string;
    D: string;
  } | null;
  quizCorrectOption: 'A' | 'B' | 'C' | 'D' | null;
  quizExplanation: string | null;
}

export interface SteppingStoneNodePackage {
  nodeId: string;
  title: string;
  subtitle: string;
  blockNumber: 1 | 2 | 3 | 4;
  nodeType: MasterPathNodeType;
  estimatedMinutes: number;
  xpReward: number;
  xpMultiplierLabel: '1x' | '1.5x' | '2x';
  rewardChestAfterNode: NodeRewardChestType;
  isSideQuest: boolean;
  coachPopoverTip: string;
  wikiLinks: string[];
  rawNodeMarkdown: string;
  legoBlocks: NodeLegoBlock[];
  customHtmlDocument?: string;
  modularNodeType?: ModularHtmlNodeType;
  isCustomHtmlUploaded?: boolean;
}

export const DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN = `---
node_id: "node-b2-prereq-gate"
node_number: 2
title: "Ramp Trigonometry & Opposing Friction"
block_number: 2
node_type: "prereq_5_of_5_gate"
estimated_minutes: 10
xp_reward: 25
xp_multiplier: "2x"
reward_chest: "shortcut_card"
source_chapter: "[[01 - Laws of Motion]]"
prerequisites:
  - "[[Trigonometric Ratios sin and cos]]"
  - "[[SI Unit Conversions]]"
canonical_concepts:
  - "[[Inclined Plane Weight Resolution]]"
  - "[[Opposing Kinetic Friction]]"
---

# Ramp Trigonometry & Opposing Friction

## [LEGO:NOTE] Core Concept & Sub-Note
When a block of mass $m$ rests on an incline of angle $\\theta$, gravity pulls straight down with force $mg$. To solve entrance problems fast, resolve weight into two perpendicular components using [[Inclined Plane Weight Resolution]] and always subtract [[Opposing Kinetic Friction]] before dividing by mass.

## [LEGO:VIDEO] Shielded Lecture Video
video_url: https://youtu.be/dQw4w9WgXcQ
caption: Watch how the normal reaction N tilts as the ramp angle θ increases from 0° to 45°.

## [LEGO:CAROUSEL] Swipeable Visual Slides & PDF Diagrams
- Slide 1 | Flat Ground Mental Test (θ = 0°) | F_down = mg sin(0°) = 0 N | At 0° flat ground, nothing slides—proving parallel force is ALWAYS mg sin θ!
- Slide 2 | Perpendicular Normal Balance | N = mg cos(θ) | Normal force balances the perpendicular component mg cos θ.
- Slide 3 | Opposing Kinetic Friction Vector | F_net = F_pull - mg sin(θ) - f_k | Always subtract opposing friction f_k before dividing by mass m.

## [LEGO:TABLE] Interactive Tap-to-Reveal Reference Table
| Physical Quantity | Ramp Formula | Common Exam Trap (Tap to Reveal) |
| :--- | :--- | :--- |
| Sliding Force Down Ramp | mg sin θ | Swapping sin θ with cos θ |
| Normal Reaction Force | mg cos θ | Assuming N = mg on an inclined ramp |
| Net Acceleration | (F_pull - f_k) / m | Dividing F_pull by m without subtracting f_k |

## [LEGO:FORMULA_LAB] Interactive Cause-and-Effect Formula
formula: a = (F_pull - f_k) / m
explanation: Adjust Applied Pull Force, Opposing Friction, and Mass below to see real-time acceleration changes.

> [!shortcut] Adil Sir's 2-Second Ramp Rule
> Set θ = 0° in your head: sliding force vanishes and sin 0° = 0, so down-ramp is ALWAYS mg sin θ!

## [LEGO:QUIZ] Node Mastery Check Question
question: A 4 kg block is pulled with 30 N across a surface with 6 N opposing kinetic friction. What is the net acceleration?
option_A: 7.5 m/s²
option_B: 6.0 m/s²
option_C: 9.0 m/s²
option_D: 4.5 m/s²
correct_option: B
explanation: Subtract opposing kinetic friction first: F_net = 30 N - 6 N = 24 N, then divide by 4 kg to get 6.0 m/s².
`;

export function parseSingleNodeMarkdownIntoLegoBlocks(
  rawMarkdown: string,
  fallbackNodeId: string = 'node-b2-prereq-gate',
  fallbackTitle: string = 'Stepping Stone Lesson'
): SteppingStoneNodePackage {
  const { frontmatter, bodyWithoutYaml } = parseSimpleYamlFrontmatter(rawMarkdown);

  const title =
    (typeof frontmatter.title === 'string' ? frontmatter.title : '') ||
    bodyWithoutYaml.match(/^#\s+(.+)$/m)?.[1]?.trim() ||
    fallbackTitle;

  const nodeId =
    (typeof frontmatter.node_id === 'string' ? frontmatter.node_id : '') ||
    fallbackNodeId;

  const rawBlockNum = Number.parseInt(
    typeof frontmatter.block_number === 'string'
      ? frontmatter.block_number
      : '2',
    10
  );
  const blockNumber: 1 | 2 | 3 | 4 =
    rawBlockNum === 1 || rawBlockNum === 2 || rawBlockNum === 3 || rawBlockNum === 4
      ? rawBlockNum
      : 2;

  const mappedType = mapNodeTypeString(
    typeof frontmatter.node_type === 'string'
      ? frontmatter.node_type
      : title
  );

  const estimatedMinutes =
    Number.parseInt(
      typeof frontmatter.estimated_minutes === 'string'
        ? frontmatter.estimated_minutes
        : '12',
      10
    ) || 12;

  const xpReward =
    Number.parseInt(
      typeof frontmatter.xp_reward === 'string' ? frontmatter.xp_reward : '25',
      10
    ) || 25;

  const rawMult =
    typeof frontmatter.xp_multiplier === 'string'
      ? frontmatter.xp_multiplier
      : '1x';
  const xpMultiplierLabel: '1x' | '1.5x' | '2x' =
    rawMult === '2x' || rawMult === '1.5x' ? rawMult : '1x';

  const rawChest =
    typeof frontmatter.reward_chest === 'string'
      ? frontmatter.reward_chest
      : 'none';
  const rewardChestAfterNode: NodeRewardChestType =
    rawChest === 'streak_freeze_shield' ||
    rawChest === 'debt_waiver_15m' ||
    rawChest === 'shortcut_card'
      ? rawChest
      : 'none';

  const isSideQuest = frontmatter.is_side_quest === 'true';

  const wikiLinks = extractWikiLinksFromMarkdown(rawMarkdown);
  const legoBlocks: NodeLegoBlock[] = [];
  let coachPopoverTip = `Master ${title} to earn +${xpReward} XP!`;

  // Split by ## headings
  const headingRegex = /^##\s+(.+)$/gm;
  const matches = Array.from(bodyWithoutYaml.matchAll(headingRegex));

  if (matches.length === 0) {
    // Entire body is a single note block
    legoBlocks.push({
      id: `lego-note-${Date.now()}-1`,
      blockType: 'note_markdown',
      title,
      markdownOrBodyText: bodyWithoutYaml.trim(),
      videoUrl: null,
      formulaEquation: null,
      carouselSlides: [],
      tableHeaders: [],
      tableRows: [],
      quizOptions: null,
      quizCorrectOption: null,
      quizExplanation: null,
    });
  }

  for (let i = 0; i < matches.length; i += 1) {
    const match = matches[i];
    if (!match) continue;
    const rawHeading = (match[1] ?? '').trim();
    const cleanHeading = rawHeading.replace(/^\[LEGO:[A-Z_]+\]\s*/i, '').trim();
    const startIdx = (match.index ?? 0) + match[0].length;
    const endIdx =
      i + 1 < matches.length
        ? matches[i + 1]?.index ?? bodyWithoutYaml.length
        : bodyWithoutYaml.length;
    const sectionBody = bodyWithoutYaml.slice(startIdx, endIdx).trim();

    // Extract any callout inside this section as a Coach Tip block
    const callouts = parseCalloutsFromSection(sectionBody, cleanHeading, i + 1);
    for (const c of callouts) {
      coachPopoverTip = c.bodyText;
      legoBlocks.push({
        id: `lego-callout-${i}-${c.id}`,
        blockType: 'coach_callout',
        title: c.title,
        markdownOrBodyText: c.bodyText,
        videoUrl: null,
        formulaEquation: null,
        carouselSlides: [],
        tableHeaders: [],
        tableRows: [],
        quizOptions: null,
        quizCorrectOption: null,
        quizExplanation: null,
      });
    }

    const bodyWithoutCallouts = sectionBody
      .replace(/^>.*$/gm, '')
      .trim();

    const upperHeading = rawHeading.toUpperCase();

    if (
      upperHeading.includes('[LEGO:VIDEO]') ||
      /video_url:\s*https?:\/\//i.test(bodyWithoutCallouts)
    ) {
      const urlMatch = bodyWithoutCallouts.match(
        /https?:\/\/[^\s)]+/
      );
      const captionMatch = bodyWithoutCallouts.match(/^caption:\s*(.+)$/im);
      legoBlocks.push({
        id: `lego-video-${i}`,
        blockType: 'video_embed',
        title: cleanHeading || 'Concept Video Lecture',
        markdownOrBodyText:
          captionMatch?.[1]?.trim() ??
          'Watch the key mechanism and cause-and-effect flow.',
        videoUrl:
          urlMatch?.[0] ?? 'https://youtu.be/dQw4w9WgXcQ',
        formulaEquation: null,
        carouselSlides: [],
        tableHeaders: [],
        tableRows: [],
        quizOptions: null,
        quizCorrectOption: null,
        quizExplanation: null,
      });
    } else if (upperHeading.includes('[LEGO:CAROUSEL]')) {
      const bulletLines = bodyWithoutCallouts
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.startsWith('- '));
      const slides: CarouselSlideItem[] = bulletLines.map((line, sIdx) => {
        const parts = line
          .slice(2)
          .split('|')
          .map((p) => p.trim());
        return {
          id: `slide-${i}-${sIdx + 1}`,
          slideTitle: parts[0] || `Slide ${sIdx + 1}`,
          mediaUriOrDiagramText: parts[1] || parts[0] || '',
          captionText: parts[2] || parts[1] || '',
        };
      });
      legoBlocks.push({
        id: `lego-carousel-${i}`,
        blockType: 'swipe_carousel',
        title: cleanHeading || 'Visual Slide Carousel',
        markdownOrBodyText: '',
        videoUrl: null,
        formulaEquation: null,
        carouselSlides:
          slides.length > 0
            ? slides
            : [
                {
                  id: 'slide-default-1',
                  slideTitle: 'Slide 1',
                  mediaUriOrDiagramText: 'F_net = F_pull - f_k',
                  captionText: bodyWithoutCallouts,
                },
              ],
        tableHeaders: [],
        tableRows: [],
        quizOptions: null,
        quizCorrectOption: null,
        quizExplanation: null,
      });
    } else if (
      upperHeading.includes('[LEGO:TABLE]') ||
      bodyWithoutCallouts.includes('| :---')
    ) {
      const pipeLines = bodyWithoutCallouts
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.startsWith('|') && l.endsWith('|'));
      const headers =
        pipeLines[0]
          ?.slice(1, -1)
          .split('|')
          .map((c) => c.trim()) ?? ['Concept', 'Formula', 'Key Rule'];
      const rows = parseMarkdownPipeTable(bodyWithoutCallouts);
      legoBlocks.push({
        id: `lego-table-${i}`,
        blockType: 'interactive_table',
        title: cleanHeading || 'Interactive Reference Table',
        markdownOrBodyText: '',
        videoUrl: null,
        formulaEquation: null,
        carouselSlides: [],
        tableHeaders: headers,
        tableRows: rows,
        quizOptions: null,
        quizCorrectOption: null,
        quizExplanation: null,
      });
    } else if (
      upperHeading.includes('[LEGO:FORMULA_LAB]') ||
      /^formula:/im.test(bodyWithoutCallouts)
    ) {
      const formMatch = bodyWithoutCallouts.match(/^formula:\s*(.+)$/im);
      const expMatch = bodyWithoutCallouts.match(/^explanation:\s*(.+)$/im);
      legoBlocks.push({
        id: `lego-formula-${i}`,
        blockType: 'formula_sandbox',
        title: cleanHeading || 'Interactive Formula Sandbox',
        markdownOrBodyText: expMatch?.[1]?.trim() ?? bodyWithoutCallouts,
        videoUrl: null,
        formulaEquation: formMatch?.[1]?.trim() ?? 'a = (F_pull - f_k) / m',
        carouselSlides: [],
        tableHeaders: [],
        tableRows: [],
        quizOptions: null,
        quizCorrectOption: null,
        quizExplanation: null,
      });
    } else if (upperHeading.includes('[LEGO:QUIZ]')) {
      const qMatch = bodyWithoutCallouts.match(/^question:\s*(.+)$/im);
      const optA =
        bodyWithoutCallouts.match(/^option_A:\s*(.+)$/im)?.[1]?.trim() ??
        'Option A';
      const optB =
        bodyWithoutCallouts.match(/^option_B:\s*(.+)$/im)?.[1]?.trim() ??
        'Option B';
      const optC =
        bodyWithoutCallouts.match(/^option_C:\s*(.+)$/im)?.[1]?.trim() ??
        'Option C';
      const optD =
        bodyWithoutCallouts.match(/^option_D:\s*(.+)$/im)?.[1]?.trim() ??
        'Option D';
      const rawCorr =
        bodyWithoutCallouts.match(/^correct_option:\s*([A-D])/im)?.[1]?.toUpperCase() ??
        'B';
      const corr: 'A' | 'B' | 'C' | 'D' =
        rawCorr === 'A' || rawCorr === 'B' || rawCorr === 'C' || rawCorr === 'D'
          ? rawCorr
          : 'B';
      const exp =
        bodyWithoutCallouts.match(/^explanation:\s*(.+)$/im)?.[1]?.trim() ??
        'Verified against ground-truth proposition.';

      legoBlocks.push({
        id: `lego-quiz-${i}`,
        blockType: 'quiz_question',
        title: cleanHeading || 'Mastery Check Question',
        markdownOrBodyText: qMatch?.[1]?.trim() ?? cleanHeading,
        videoUrl: null,
        formulaEquation: null,
        carouselSlides: [],
        tableHeaders: [],
        tableRows: [],
        quizOptions: { A: optA, B: optB, C: optC, D: optD },
        quizCorrectOption: corr,
        quizExplanation: exp,
      });
    } else if (bodyWithoutCallouts.length > 0) {
      legoBlocks.push({
        id: `lego-note-${i}`,
        blockType: 'note_markdown',
        title: cleanHeading || 'Concept Sub-Note',
        markdownOrBodyText: bodyWithoutCallouts,
        videoUrl: null,
        formulaEquation: null,
        carouselSlides: [],
        tableHeaders: [],
        tableRows: [],
        quizOptions: null,
        quizCorrectOption: null,
        quizExplanation: null,
      });
    }
  }

  return {
    nodeId,
    title,
    subtitle: coachPopoverTip,
    blockNumber,
    nodeType: mappedType.nodeType,
    estimatedMinutes,
    xpReward,
    xpMultiplierLabel,
    rewardChestAfterNode,
    isSideQuest,
    coachPopoverTip,
    wikiLinks,
    rawNodeMarkdown: rawMarkdown,
    legoBlocks,
    modularNodeType: 'interactive_graph_lab',
    customHtmlDocument:
      rawMarkdown.trim().toLowerCase().startsWith('<!doctype html') ||
      rawMarkdown.trim().toLowerCase().startsWith('<html')
        ? rawMarkdown
        : DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
  };
}

export const DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 14px;
      background-color: whitesmoke;
      color: darkslategray;
      line-height: 1.5;
    }
    .card {
      background-color: white;
      border-radius: 14px;
      padding: 14px;
      margin-bottom: 12px;
      border: 1px solid lightgray;
      border-bottom: 4px solid lightsteelblue;
    }
    .badge {
      display: inline-block;
      background-color: aliceblue;
      color: navy;
      font-weight: 700;
      font-size: 11px;
      padding: 3px 10px;
      border-radius: 999px;
      margin-bottom: 6px;
    }
    h3 { margin: 4px 0 8px 0; color: navy; }
    .wiki-pill {
      display: inline-block;
      background-color: mintcream;
      color: teal;
      border: 1px solid teal;
      border-radius: 999px;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 700;
      margin-right: 4px;
    }
    .video-box {
      width: 100%;
      height: 185px;
      border-radius: 10px;
      overflow: hidden;
      background-color: midnightblue;
      margin-bottom: 8px;
    }
    .slider-row {
      margin: 8px 0;
    }
    input[type="range"] {
      width: 100%;
    }
    .result-banner {
      background-color: aliceblue;
      color: navy;
      padding: 10px;
      border-radius: 10px;
      font-weight: 700;
      text-align: center;
      margin-top: 8px;
    }
    .opt-btn {
      display: block;
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      margin-top: 6px;
      border-radius: 10px;
      border: 2px solid lightgray;
      background-color: white;
      font-weight: 600;
      cursor: pointer;
    }
    .complete-btn {
      width: 100%;
      padding: 14px;
      border: none;
      border-bottom: 4px solid navy;
      border-radius: 12px;
      background-color: teal;
      color: white;
      font-weight: 700;
      font-size: 15px;
      cursor: pointer;
      margin-top: 6px;
    }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">INTERACTIVE HTML5 MICRO-NODE</span>
    <h3>Ramp Trigonometry & Net Force Lab</h3>
    <div>
      <span class="wiki-pill">[[Inclined Plane Weight Resolution]]</span>
      <span class="wiki-pill">[[Opposing Kinetic Friction]]</span>
    </div>
    <p>Set <b>θ = 0°</b> (flat ground) in your head: sliding force vanishes and sin(0°) = 0, so the down-ramp component is ALWAYS <b>mg sin θ</b>!</p>
  </div>

  <div class="card">
    <span class="badge">1. SHIELDED VIDEO LECTURE</span>
    <div class="video-box">
      <iframe
        width="100%"
        height="100%"
        src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1"
        frameborder="0"
        allow="encrypted-media; picture-in-picture"
        allowfullscreen
      ></iframe>
    </div>
  </div>

  <div class="card">
    <span class="badge">2. INTERACTIVE CAUSE & EFFECT SLIDER</span>
    <h3>Live Force & Friction Simulator</h3>
    <div class="slider-row">
      <label>Applied Pull Force (F_pull): <b id="pullVal">30</b> N</label>
      <input type="range" id="pullSlider" min="10" max="60" step="2" value="30" oninput="updateSim()" />
    </div>
    <div class="slider-row">
      <label>Opposing Friction (f_k): <b id="fricVal">6</b> N</label>
      <input type="range" id="fricSlider" min="0" max="20" step="2" value="6" oninput="updateSim()" />
    </div>
    <div class="result-banner" id="accResult">
      Net Force = 24 N  |  Acceleration (m = 4 kg) = 6.00 m/s²
    </div>
  </div>

  <div class="card">
    <span class="badge">3. DIAGNOSTIC CHECK (LINKED TO DEEPTUTOR)</span>
    <h3>A 4 kg block is pulled with 30 N against 6 N friction. What is a?</h3>
    <button class="opt-btn" onclick="gradeQuiz(this, 'A', false, 'wk_friction_omission')">
      A) 7.5 m/s² (Dividing 30 N directly by 4 kg)
    </button>
    <button class="opt-btn" onclick="gradeQuiz(this, 'B', true, null)">
      B) 6.0 m/s² (Subtracting 6 N friction first: 24 N / 4 kg)
    </button>
    <p id="quizFeedback" style="font-weight:700; margin-top:8px;"></p>
  </div>

  <button class="complete-btn" onclick="finishNode()">
    ✓ Complete Node & Claim +25 XP
  </button>

  <script>
    function updateSim() {
      var pull = Number(document.getElementById('pullSlider').value);
      var fric = Number(document.getElementById('fricSlider').value);
      document.getElementById('pullVal').innerText = pull;
      document.getElementById('fricVal').innerText = fric;
      var net = Math.max(0, pull - fric);
      var acc = (net / 4).toFixed(2);
      document.getElementById('accResult').innerText =
        'Net Force = ' + net + ' N  |  Acceleration (m = 4 kg) = ' + acc + ' m/s²';
    }

    function gradeQuiz(btn, opt, isCorrect, weaknessId) {
      var fb = document.getElementById('quizFeedback');
      if (isCorrect) {
        btn.style.borderColor = 'seagreen';
        btn.style.backgroundColor = 'mintcream';
        fb.style.color = 'seagreen';
        fb.innerText = 'Spot on! Logged PASS to your 14-Hour DeepTutor Flight Recorder.';
      } else {
        btn.style.borderColor = 'crimson';
        btn.style.backgroundColor = 'mistyrose';
        fb.style.color = 'crimson';
        fb.innerText = 'Trap Alert: Always subtract opposing friction f_k first!';
      }
      if (window.parent) {
        window.parent.postMessage({
          type: 'SOLVMATE_QUIZ_ATTEMPT',
          questionTitle: 'Net Force & Friction Check',
          selectedOption: opt,
          succeeded: isCorrect,
          latencySeconds: 11,
          triggeredWeaknessId: weaknessId
        }, '*');
      }
    }

    function finishNode() {
      if (window.parent) {
        window.parent.postMessage({
          type: 'SOLVMATE_NODE_COMPLETE',
          earnedXp: 25
        }, '*');
      }
    }
  </script>
</body>
</html>`;

export const HTML_PRESET_VIDEO_SHUFFLED_10_MCQ = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 14px;
      background-color: rgb(250, 249, 246);
      color: rgb(17, 24, 39);
      line-height: 1.5;
    }
    .stage-dark {
      background-color: rgb(15, 23, 42);
      color: white;
      border-radius: 14px;
      padding: 12px;
      margin-bottom: 12px;
    }
    .card {
      background-color: white;
      border-radius: 14px;
      padding: 14px;
      margin-bottom: 12px;
      border: 1px solid lightgray;
      border-bottom: 4px solid rgb(37, 99, 235);
    }
    .speed-row {
      display: flex;
      gap: 6px;
      margin-top: 8px;
      align-items: center;
      justify-content: space-between;
    }
    .pill-btn {
      background-color: rgb(37, 99, 235);
      color: white;
      border: none;
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .opt-btn {
      display: block;
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      margin-top: 6px;
      border-radius: 10px;
      border: 2px solid lightgray;
      background-color: white;
      font-weight: 600;
      cursor: pointer;
    }
    .popup-bar {
      display: none;
      background-color: rgb(15, 23, 42);
      color: white;
      padding: 16px;
      border-radius: 14px;
      border: 2px solid darkorange;
      margin-top: 10px;
    }
    .ok-btn {
      width: 100%;
      padding: 12px;
      margin-top: 10px;
      border: none;
      border-bottom: 4px solid midnightblue;
      border-radius: 10px;
      background-color: rgb(37, 99, 235);
      color: white;
      font-weight: 700;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="stage-dark">
    <div style="font-size:11px; color:skyblue; font-weight:700;">NODE 2 OF 3 • PURE CINEMA VIDEO + SHUFFLED MASTERY DECK</div>
    <h3 style="margin:4px 0 8px 0;">Inclined Plane & Friction Resolution</h3>
    <div style="height:175px; border-radius:10px; overflow:hidden; background:black;">
      <iframe id="vidFrame" width="100%" height="100%" src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1" frameborder="0" allowfullscreen></iframe>
    </div>
    <div class="speed-row">
      <span style="font-size:12px;">Shielded Player • Watch to Unlock Deck</span>
      <button class="pill-btn" onclick="unlockMcqDeck()">I Watched Video ➔ Unlock Shuffled MCQs</button>
    </div>
  </div>

  <div class="card" id="quizBox" style="opacity:0.45; pointer-events:none;">
    <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700; color:rgb(37, 99, 235);">
      <span id="qCounter">Queue: 3 Questions Remaining</span>
      <span id="speedTag">Tag: analytical_step</span>
    </div>
    <h3 id="qStem" style="margin:8px 0;">Loading shuffled question...</h3>
    <div id="optsContainer"></div>
    <p id="qFeedback" style="font-size:12px; font-weight:700; margin-top:8px;"></p>
    <button class="pill-btn" id="rewindBtn" style="display:none; background:darkorange;" onclick="rewindToClip()">Rewind Video to Timestamp (01:45)</button>
  </div>

  <div class="popup-bar" id="diagnosticPopup">
    <h3 style="margin:0 0 6px 0; color:gold;">Video Mastery Diagnostic Summary</h3>
    <p id="diagText" style="font-size:13px; margin:0;"></p>
    <button class="ok-btn" onclick="confirmDiagnosticAndReturn()">OK — Save Weak Concepts to FSRS & Return to Path</button>
  </div>

  <script>
    var deck = [
      {
        id: 'q1',
        concept: 'Opposing Kinetic Friction Subtraction',
        speedCategory: 'analytical_step',
        timestamp: '01:15',
        stem: 'A 4 kg block is pulled with 30 N against 6 N friction. What is the acceleration?',
        opts: { A: '7.5 m/s²', B: '6.0 m/s²', C: '9.0 m/s²', D: '4.0 m/s²' },
        ans: 'B',
        wk: 'wk_friction_omission'
      },
      {
        id: 'q2',
        concept: 'Ramp Parallel Component mg sin θ',
        speedCategory: 'instant_recall',
        timestamp: '02:30',
        stem: '[1-Word / Rapid Check]: Which trig component acts parallel down an incline of angle θ?',
        opts: { A: 'mg cos θ', B: 'mg sin θ', C: 'mg tan θ', D: 'N cos θ' },
        ans: 'B',
        wk: 'wk_ramp_trig_swap'
      },
      {
        id: 'q3',
        concept: 'SI Mass Conversion (Grams to kg)',
        speedCategory: 'instant_recall',
        timestamp: '03:10',
        stem: 'Before substituting 500 g into F = ma, what must you convert it to?',
        opts: { A: '500 kg', B: '0.5 kg', C: '50 kg', D: '5.0 kg' },
        ans: 'B',
        wk: 'wk_cgs_unit_trap'
      }
    ];
    var missedConcepts = [];
    var requeueCount = 0;
    var questionShownAt = Date.now();

    function unlockMcqDeck() {
      var box = document.getElementById('quizBox');
      box.style.opacity = '1';
      box.style.pointerEvents = 'auto';
      renderCurrentCard();
    }

    function renderCurrentCard() {
      if (deck.length === 0) {
        showDiagnosticPopup();
        return;
      }
      var cur = deck[0];
      questionShownAt = Date.now();
      document.getElementById('qCounter').innerText = 'Remaining in Queue: ' + deck.length;
      document.getElementById('speedTag').innerText = 'Mode: ' + cur.speedCategory;
      document.getElementById('qStem').innerText = cur.stem;
      document.getElementById('qFeedback').innerText = '';
      document.getElementById('rewindBtn').style.display = 'none';

      var html = '';
      ['A', 'B', 'C', 'D'].forEach(function(k) {
        html += '<button class="opt-btn" onclick="submitAns(\\'' + k + '\\')">' + k + ') ' + cur.opts[k] + '</button>';
      });
      document.getElementById('optsContainer').innerHTML = html;
    }

    function submitAns(choice) {
      var cur = deck[0];
      var elapsedSec = (Date.now() - questionShownAt) / 1000;
      var minTime = cur.speedCategory === 'instant_recall' ? 0.6 : 2.5;
      var fb = document.getElementById('qFeedback');

      if (choice === cur.ans) {
        fb.style.color = 'seagreen';
        fb.innerText = 'Correct! Card cleared from deck.';
        deck.shift();
        setTimeout(renderCurrentCard, 550);
      } else {
        if (elapsedSec < minTime) {
          fb.style.color = 'crimson';
          fb.innerText = 'Anti-Guess Freeze (3s): Slow down! Card moved to back of queue.';
        } else {
          fb.style.color = 'crimson';
          fb.innerText = 'Missed! Re-queued to the end of the deck until you master all cards.';
        }
        if (missedConcepts.indexOf(cur.concept) === -1) {
          missedConcepts.push(cur.concept);
        }
        requeueCount += 1;
        document.getElementById('rewindBtn').style.display = 'inline-block';
        document.getElementById('rewindBtn').innerText = 'Rewind Video to ' + cur.timestamp;
        var missedCard = deck.shift();
        deck.push(missedCard);
        setTimeout(renderCurrentCard, 1200);
      }
    }

    function rewindToClip() {
      document.getElementById('qFeedback').innerText = 'Jumped video player to explanation segment!';
    }

    function showDiagnosticPopup() {
      document.getElementById('quizBox').style.display = 'none';
      var pop = document.getElementById('diagnosticPopup');
      pop.style.display = 'block';
      if (missedConcepts.length > 0) {
        document.getElementById('diagText').innerText =
          'You finished the deck, but you did not grasp these concepts carefully on your first try: ' +
          missedConcepts.join(', ') + '. They have been queued into FSRS for tomorrow.';
      } else {
        document.getElementById('diagText').innerText =
          'Flawless 100% First-Try Mastery! Zero concepts needed re-queuing.';
      }
    }

    function confirmDiagnosticAndReturn() {
      if (window.parent) {
        window.parent.postMessage({
          type: 'SOLVMATE_VIDEO_DIAGNOSTIC_SUMMARY',
          videoTitle: 'Inclined Plane & Friction Video',
          totalQuestionsCompleted: 3,
          totalRequeuedMistakes: requeueCount,
          weakConceptsOnFirstTry: missedConcepts
        }, '*');
        window.parent.postMessage({
          type: 'SOLVMATE_NODE_COMPLETE',
          earnedXp: 35
        }, '*');
      }
    }
  </script>
</body>
</html>`;

export const HTML_PRESET_STUDENT_MINDMAP_BUILDER = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 14px;
      background-color: rgb(250, 249, 246);
      color: rgb(17, 24, 39);
    }
    .card {
      background-color: white;
      border-radius: 14px;
      padding: 14px;
      margin-bottom: 12px;
      border: 1px solid lightgray;
      border-bottom: 4px solid rgb(37, 99, 235);
    }
    .bank-chip {
      display: inline-block;
      background-color: aliceblue;
      color: rgb(37, 99, 235);
      border: 1px solid rgb(37, 99, 235);
      border-radius: 999px;
      padding: 5px 10px;
      font-size: 12px;
      font-weight: 700;
      margin: 3px;
      cursor: pointer;
    }
    .canvas-stage {
      background-color: rgb(15, 23, 42);
      color: white;
      border-radius: 14px;
      padding: 12px;
      min-height: 220px;
      margin-bottom: 12px;
    }
    .node-box {
      display: inline-block;
      background-color: rgb(37, 99, 235);
      color: white;
      padding: 8px 12px;
      border-radius: 10px;
      margin: 5px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      border: 2px solid transparent;
    }
    .node-selected {
      border-color: gold;
    }
    .edge-item {
      font-size: 12px;
      color: paleturquoise;
      margin: 4px 0;
    }
    .submit-btn {
      width: 100%;
      padding: 13px;
      border: none;
      border-bottom: 4px solid midnightblue;
      border-radius: 12px;
      background-color: teal;
      color: white;
      font-weight: 700;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <div style="font-size:11px; font-weight:700; color:rgb(37, 99, 235);">STUDENT MIND-MAP BUILDER • HYBRID CANVAS</div>
    <h3 style="margin:4px 0;">Build the Cause-and-Effect Map for Ramp Motion</h3>
    <p style="font-size:12px; margin:4px 0;">Tap concepts below (or type your own) to add boxes onto the dark canvas, then tap any 2 boxes to auto-draw a connected arrow (➔)!</p>
    <div>
      <span class="bank-chip" onclick="addNode('Inclined Plane Weight Resolution')">+ [[Inclined Plane Weight Resolution]]</span>
      <span class="bank-chip" onclick="addNode('mg sin θ Sliding Force')">+ [[mg sin θ Sliding Force]]</span>
      <span class="bank-chip" onclick="addNode('Opposing Kinetic Friction')">+ [[Opposing Kinetic Friction]]</span>
      <span class="bank-chip" onclick="addNode('Net Force F_net = ma')">+ [[Net Force F_net = ma]]</span>
    </div>
    <div style="display:flex; gap:6px; margin-top:8px;">
      <input id="customBoxInput" placeholder="Or type custom concept box..." style="flex:1; padding:7px; border-radius:8px; border:1px solid gray;" />
      <button class="bank-chip" onclick="addCustomNode()">+ Add Box</button>
    </div>
  </div>

  <div class="canvas-stage">
    <div style="font-size:11px; color:skyblue; margin-bottom:6px;">TAP 2 BOXES TO CONNECT AN ARROW (➔):</div>
    <div id="nodesArea"></div>
    <hr style="border-color:darkslategray; margin:10px 0;" />
    <div style="font-size:11px; color:gold;">AUTO-DRAWN ARROWS:</div>
    <div id="edgesArea"></div>
  </div>

  <div class="card" id="autoCheckResult" style="display:none;"></div>

  <button class="submit-btn" onclick="submitMindMap()">✓ Submit Mind Map for Instant Check & Teacher Review</button>

  <script>
    var expectedWiki = [
      'Inclined Plane Weight Resolution',
      'mg sin θ Sliding Force',
      'Opposing Kinetic Friction',
      'Net Force F_net = ma'
    ];
    var nodes = [];
    var edges = [];
    var firstSelected = null;

    function addNode(label) {
      if (nodes.some(function(n) { return n.label === label; })) return;
      nodes.push({ id: 'n_' + (nodes.length + 1), label: label });
      renderCanvas();
    }

    function addCustomNode() {
      var inp = document.getElementById('customBoxInput');
      if (inp.value.trim()) {
        addNode(inp.value.trim());
        inp.value = '';
      }
    }

    function tapNode(label) {
      if (!firstSelected) {
        firstSelected = label;
      } else if (firstSelected !== label) {
        edges.push({
          id: 'e_' + (edges.length + 1),
          fromLabel: firstSelected,
          toLabel: label,
          relationLabel: 'causes / connects to'
        });
        firstSelected = null;
      } else {
        firstSelected = null;
      }
      renderCanvas();
    }

    function renderCanvas() {
      var nHtml = '';
      nodes.forEach(function(n) {
        var cls = firstSelected === n.label ? 'node-box node-selected' : 'node-box';
        nHtml += '<span class="' + cls + '" onclick="tapNode(\\'' + n.label + '\\')">[' + n.label + ']</span>';
      });
      document.getElementById('nodesArea').innerHTML = nHtml || '<span style="font-size:12px; color:lightgray;">No boxes placed yet. Tap a chip above!</span>';

      var eHtml = '';
      edges.forEach(function(e) {
        eHtml += '<div class="edge-item">[' + e.fromLabel + '] ➔ [' + e.toLabel + ']</div>';
      });
      document.getElementById('edgesArea').innerHTML = eHtml || '<span style="font-size:12px; color:lightgray;">Tap two boxes above to link them with an arrow.</span>';
    }

    function submitMindMap() {
      var matched = [];
      var forgotten = [];
      expectedWiki.forEach(function(w) {
        if (nodes.some(function(n) { return n.label.toLowerCase().indexOf(w.toLowerCase()) !== -1; })) {
          matched.push(w);
        } else {
          forgotten.push(w);
        }
      });

      var res = document.getElementById('autoCheckResult');
      res.style.display = 'block';
      res.innerHTML =
        '<b>Instant [[Wiki-Link]] Check:</b> Included ' + matched.length + '/' + expectedWiki.length +
        ' core concepts.<br/>' +
        (forgotten.length > 0
          ? '<span style="color:crimson;">Forgotten Concepts (Sent to Teacher & FSRS): ' + forgotten.join(', ') + '</span>'
          : '<span style="color:seagreen;">All [[Wiki-Links]] connected! Sent to Teacher Studio.</span>');

      if (window.parent) {
        window.parent.postMessage({
          type: 'SOLVMATE_MINDMAP_SUBMISSION',
          topicTitle: 'Ramp Motion & Friction Mind Map',
          modeUsed: 'word_bank',
          nodes: nodes,
          edges: edges,
          matchedWikiLinks: matched,
          forgottenWikiLinks: forgotten
        }, '*');
      }
    }
  </script>
</body>
</html>`;

export const HTML_PRESET_PROCEDURE_CLOZE_OCCLUSION = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 14px;
      background-color: rgb(250, 249, 246);
      color: rgb(17, 24, 39);
    }
    .card {
      background-color: white;
      border-radius: 14px;
      padding: 14px;
      margin-bottom: 12px;
      border: 1px solid lightgray;
      border-bottom: 4px solid rgb(37, 99, 235);
    }
    .proc-chain {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      margin: 10px 0;
    }
    .proc-step {
      background-color: aliceblue;
      color: navy;
      padding: 8px 10px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 700;
    }
    .proc-blank {
      background-color: mistyrose;
      color: crimson;
      border: 2px dashed crimson;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 700;
    }
    .choice-btn {
      margin: 4px 4px 0 0;
      padding: 7px 11px;
      border-radius: 8px;
      border: 1px solid rgb(37, 99, 235);
      background-color: white;
      color: rgb(37, 99, 235);
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    .diagram-stage {
      position: relative;
      background-color: rgb(15, 23, 42);
      color: white;
      border-radius: 12px;
      padding: 18px;
      text-align: center;
    }
    .occlusion-mask {
      display: inline-block;
      background-color: darkorange;
      color: white;
      padding: 6px 12px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
      margin: 6px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div style="font-size:11px; font-weight:700; color:rgb(37, 99, 235);">1. MISSING PROCEDURE STEP (A ➔ B ➔ [ ? ] ➔ D)</div>
    <div class="proc-chain">
      <span class="proc-step">A: Draw Free-Body Diagram</span> ➔
      <span class="proc-step">B: Resolve mg sin θ & mg cos θ</span> ➔
      <span class="proc-blank" id="stepCBox">[ Step C: ? ]</span> ➔
      <span class="proc-step">D: Divide F_net by Mass m</span>
    </div>
    <div>
      <button class="choice-btn" onclick="checkProc(false)">Pick C1: Multiply mass by g</button>
      <button class="choice-btn" onclick="checkProc(true)">Pick C2: Subtract opposing kinetic friction f_k</button>
    </div>
  </div>

  <div class="card">
    <div style="font-size:11px; font-weight:700; color:rgb(37, 99, 235);">2. DOUBLE LINKED CLOZE DELETION</div>
    <p style="font-size:13px; font-weight:600;">
      "As incline angle θ approaches <span id="cloze1" style="color:crimson; text-decoration:underline;">[ __1__ ]</span>, the parallel sliding force <span id="cloze2" style="color:crimson; text-decoration:underline;">[ __2__ ]</span> vanishes to zero."
    </p>
    <button class="choice-btn" onclick="checkCloze(true)">1 = 0° (flat) & 2 = mg sin θ</button>
    <button class="choice-btn" onclick="checkCloze(false)">1 = 90° & 2 = mg cos θ</button>
  </div>

  <div class="card">
    <div style="font-size:11px; font-weight:700; color:rgb(37, 99, 235);">3. INTERACTIVE IMAGE OCCLUSION HOTSPOT</div>
    <div class="diagram-stage">
      <div>[ Inclined Plane Free-Body Vector Diagram ]</div>
      <span class="occlusion-mask" id="occ1" onclick="unmaskHotspot()">[ #1 Masked Vector Down Ramp — Tap to Identify ]</span>
    </div>
  </div>

  <script>
    function checkProc(ok) {
      var box = document.getElementById('stepCBox');
      if (ok) {
        box.style.backgroundColor = 'mintcream';
        box.style.color = 'seagreen';
        box.style.borderColor = 'seagreen';
        box.innerText = 'C: Subtract opposing f_k ✓';
      } else {
        window.parent.postMessage({
          type: 'SOLVMATE_QUIZ_ATTEMPT',
          questionTitle: 'Procedure Step C Check',
          selectedOption: 'A',
          succeeded: false,
          latencySeconds: 6,
          speedCategory: 'procedure_step',
          triggeredWeaknessId: 'wk_friction_omission'
        }, '*');
      }
    }

    function checkCloze(ok) {
      if (ok) {
        document.getElementById('cloze1').innerText = '0° (flat)';
        document.getElementById('cloze1').style.color = 'seagreen';
        document.getElementById('cloze2').innerText = 'mg sin θ';
        document.getElementById('cloze2').style.color = 'seagreen';
      }
    }

    function unmaskHotspot() {
      var m = document.getElementById('occ1');
      m.style.backgroundColor = 'seagreen';
      m.innerText = 'Unmasked: F_parallel = mg sin θ ✓';
    }
  </script>
</body>
</html>`;

export interface HtmlTelemetryValidationReport {
  isFullHtmlDocument: boolean;
  hasNodeCompleteHook: boolean;
  hasQuizAttemptHook: boolean;
  hasVideoDiagnosticHook: boolean;
  hasMindMapSubmissionHook: boolean;
  detectedWikiLinksCount: number;
}

export function inspectHtmlTelemetryHooks(
  rawHtmlOrMd: string
): HtmlTelemetryValidationReport {
  const trimmed = rawHtmlOrMd.trim();
  const lower = trimmed.toLowerCase();
  const isFullHtmlDocument =
    lower.startsWith('<!doctype html') || lower.startsWith('<html');

  return {
    isFullHtmlDocument,
    hasNodeCompleteHook: rawHtmlOrMd.includes('SOLVMATE_NODE_COMPLETE'),
    hasQuizAttemptHook: rawHtmlOrMd.includes('SOLVMATE_QUIZ_ATTEMPT'),
    hasVideoDiagnosticHook: rawHtmlOrMd.includes(
      'SOLVMATE_VIDEO_DIAGNOSTIC_SUMMARY'
    ),
    hasMindMapSubmissionHook: rawHtmlOrMd.includes(
      'SOLVMATE_MINDMAP_SUBMISSION'
    ),
    detectedWikiLinksCount: extractWikiLinksFromMarkdown(rawHtmlOrMd).length,
  };
}

// ============================================================================
// REAL-TIME HTML MANIFEST & HEURISTIC AUTO-CONFIGURATION ENGINE (V4.2-STEP-5)
// ============================================================================

export interface DeterministicArchetypeProfile {
  modularNodeType: ModularHtmlNodeType;
  nodeType: MasterPathNodeType;
  estimatedMinutes: number;
  xpReward: number;
  xpMultiplierLabel: '1x' | '1.5x' | '2x';
  rewardChestAfterNode: NodeRewardChestType;
}

const ARCHETYPE_AUTO_PROFILES: Record<
  ModularHtmlNodeType,
  DeterministicArchetypeProfile
> = {
  pre_video_agenda: {
    modularNodeType: 'pre_video_agenda',
    nodeType: 'prereq_5_of_5_gate',
    estimatedMinutes: 6,
    xpReward: 15,
    xpMultiplierLabel: '1x',
    rewardChestAfterNode: 'none',
  },
  video_takeaway: {
    modularNodeType: 'video_takeaway',
    nodeType: 'concept_video_bite',
    estimatedMinutes: 15,
    xpReward: 40,
    xpMultiplierLabel: '2x',
    rewardChestAfterNode: 'shortcut_card',
  },
  swipeable_carousel: {
    modularNodeType: 'swipeable_carousel',
    nodeType: 'worked_example_fading',
    estimatedMinutes: 8,
    xpReward: 25,
    xpMultiplierLabel: '1.5x',
    rewardChestAfterNode: 'none',
  },
  interactive_graph_lab: {
    modularNodeType: 'interactive_graph_lab',
    nodeType: 'worked_example_fading',
    estimatedMinutes: 10,
    xpReward: 25,
    xpMultiplierLabel: '1.5x',
    rewardChestAfterNode: 'none',
  },
  procedure_cloze_occlusion: {
    modularNodeType: 'procedure_cloze_occlusion',
    nodeType: 'prereq_5_of_5_gate',
    estimatedMinutes: 10,
    xpReward: 25,
    xpMultiplierLabel: '1.5x',
    rewardChestAfterNode: 'none',
  },
  tap_reveal_table: {
    modularNodeType: 'tap_reveal_table',
    nodeType: 'reference_vault_60s',
    estimatedMinutes: 8,
    xpReward: 25,
    xpMultiplierLabel: '1.5x',
    rewardChestAfterNode: 'none',
  },
  student_mindmap_builder: {
    modularNodeType: 'student_mindmap_builder',
    nodeType: 'chapter_3d_mindmap',
    estimatedMinutes: 12,
    xpReward: 50,
    xpMultiplierLabel: '2x',
    rewardChestAfterNode: 'streak_freeze_shield',
  },
  irt_quiz_arena: {
    modularNodeType: 'irt_quiz_arena',
    nodeType: 'clone_30x_arena',
    estimatedMinutes: 12,
    xpReward: 40,
    xpMultiplierLabel: '2x',
    rewardChestAfterNode: 'debt_waiver_15m',
  },
  optional_concept_viva: {
    modularNodeType: 'optional_concept_viva',
    nodeType: 'socratic_viva_boss',
    estimatedMinutes: 8,
    xpReward: 40,
    xpMultiplierLabel: '2x',
    rewardChestAfterNode: 'none',
  },
};

function isValidModularNodeType(val: string): val is ModularHtmlNodeType {
  return val in ARCHETYPE_AUTO_PROFILES;
}

function detectArchetypeHeuristicallyFromHtml(
  rawHtml: string
): ModularHtmlNodeType {
  const lower = rawHtml.toLowerCase();

  if (
    rawHtml.includes('SOLVMATE_VIDEO_DIAGNOSTIC_SUMMARY') ||
    lower.includes('youtube-nocookie.com/embed') ||
    lower.includes('youtube.com/embed') ||
    lower.includes('<video')
  ) {
    return 'video_takeaway';
  }
  if (
    rawHtml.includes('SOLVMATE_MINDMAP_SUBMISSION') ||
    lower.includes('mind-map') ||
    lower.includes('mind map')
  ) {
    return 'student_mindmap_builder';
  }
  if (
    lower.includes('procedure_step') ||
    lower.includes('double_cloze') ||
    lower.includes('image_occlusion') ||
    lower.includes('occlusion-mask') ||
    lower.includes('proc-chain')
  ) {
    return 'procedure_cloze_occlusion';
  }
  if (
    lower.includes('<table') ||
    lower.includes('blur(6px)') ||
    lower.includes('recall table')
  ) {
    return 'tap_reveal_table';
  }
  if (
    lower.includes('input type="range"') ||
    lower.includes("input type='range'") ||
    lower.includes('<canvas')
  ) {
    return 'interactive_graph_lab';
  }
  if (
    lower.includes('carousel') ||
    lower.includes('slide 1') ||
    lower.includes('broken step')
  ) {
    return 'swipeable_carousel';
  }
  if (
    lower.includes('pre-video agenda') ||
    lower.includes('prerequisite') ||
    lower.includes('agenda')
  ) {
    return 'pre_video_agenda';
  }
  if (lower.includes('curious guy') || lower.includes('concept viva')) {
    return 'optional_concept_viva';
  }
  if (rawHtml.includes('SOLVMATE_QUIZ_ATTEMPT')) {
    return 'irt_quiz_arena';
  }
  return 'interactive_graph_lab';
}

function extractTitleHeuristicallyFromHtml(
  rawHtml: string,
  fallbackTitle: string
): string {
  const titleTagMatch = rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleTagMatch?.[1]?.trim()) {
    return titleTagMatch[1].replace(/<[^>]+>/g, '').trim();
  }

  const headingMatch = rawHtml.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
  if (headingMatch?.[1]?.trim()) {
    return headingMatch[1].replace(/<[^>]+>/g, '').trim();
  }

  const mdHeading = rawHtml.match(/^#\s+(.+)$/m);
  if (mdHeading?.[1]?.trim()) {
    return mdHeading[1].trim();
  }

  return fallbackTitle;
}

function extractCoachTipHeuristicallyFromHtml(
  rawHtml: string,
  resolvedTitle: string
): string {
  const metaMatch = rawHtml.match(
    /<meta\s+name=["']solvmate-coach-tip["']\s+content=["']([^"']+)["']/i
  );
  if (metaMatch?.[1]?.trim()) {
    return metaMatch[1].trim();
  }

  const calloutMatch = rawHtml.match(/^>\s*(?:\[![^\]]+\])?\s*(.+)$/m);
  if (calloutMatch?.[1]?.trim()) {
    return calloutMatch[1].trim();
  }

  const pMatch = rawHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  if (pMatch?.[1]) {
    const cleanP = pMatch[1]
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleanP.length >= 12) {
      return cleanP.slice(0, 140);
    }
  }

  return `Master ${resolvedTitle} and complete all interactive checks to unlock XP!`;
}

/**
 * Automatically configures 100% of a `SteppingStoneNodePackage` in real time
 * when the teacher pastes or uploads an HTML (or Markdown) file.
 */
export function autoConfigureNodePackageFromHtml(
  rawHtmlOrMd: string,
  targetNodeId: string = `node-auto-${Date.now()}`,
  fallbackTitle: string = 'Interactive HTML Lesson'
): SteppingStoneNodePackage {
  let manifestObj: Record<string, unknown> = {};
  const manifestMatch = rawHtmlOrMd.match(
    /<script[^>]*id=["']solvmate-node-manifest["'][^>]*>([\s\S]*?)<\/script>/i
  );

  if (manifestMatch?.[1]) {
    try {
      const parsed = JSON.parse(manifestMatch[1].trim()) as unknown;
      if (parsed && typeof parsed === 'object') {
        manifestObj = parsed as Record<string, unknown>;
      }
    } catch {
      manifestObj = {};
    }
  }

  const rawManifestType =
    typeof manifestObj.modularNodeType === 'string'
      ? manifestObj.modularNodeType
      : '';
  const detectedModularType: ModularHtmlNodeType = isValidModularNodeType(
    rawManifestType
  )
    ? rawManifestType
    : detectArchetypeHeuristicallyFromHtml(rawHtmlOrMd);

  const profile = ARCHETYPE_AUTO_PROFILES[detectedModularType];

  const resolvedTitle =
    (typeof manifestObj.title === 'string' && manifestObj.title.trim()
      ? manifestObj.title.trim()
      : '') || extractTitleHeuristicallyFromHtml(rawHtmlOrMd, fallbackTitle);

  const resolvedMinutes =
    typeof manifestObj.estimatedMinutes === 'number' &&
    manifestObj.estimatedMinutes > 0
      ? manifestObj.estimatedMinutes
      : profile.estimatedMinutes;

  const resolvedXp =
    typeof manifestObj.xpReward === 'number' && manifestObj.xpReward > 0
      ? manifestObj.xpReward
      : profile.xpReward;

  const rawMult =
    typeof manifestObj.xpMultiplierLabel === 'string'
      ? manifestObj.xpMultiplierLabel
      : profile.xpMultiplierLabel;
  const resolvedMult: '1x' | '1.5x' | '2x' =
    rawMult === '2x' || rawMult === '1.5x' || rawMult === '1x'
      ? rawMult
      : profile.xpMultiplierLabel;

  const rawChest =
    typeof manifestObj.rewardChestAfterNode === 'string'
      ? manifestObj.rewardChestAfterNode
      : profile.rewardChestAfterNode;
  const resolvedChest: NodeRewardChestType =
    rawChest === 'shortcut_card' ||
    rawChest === 'streak_freeze_shield' ||
    rawChest === 'debt_waiver_15m' ||
    rawChest === 'none'
      ? rawChest
      : profile.rewardChestAfterNode;

  const rawBlock =
    typeof manifestObj.blockNumber === 'number' ? manifestObj.blockNumber : 2;
  const resolvedBlock: 1 | 2 | 3 | 4 =
    rawBlock === 1 || rawBlock === 2 || rawBlock === 3 || rawBlock === 4
      ? rawBlock
      : 2;

  const resolvedCoachTip =
    (typeof manifestObj.coachPopoverTip === 'string' &&
    manifestObj.coachPopoverTip.trim()
      ? manifestObj.coachPopoverTip.trim()
      : '') || extractCoachTipHeuristicallyFromHtml(rawHtmlOrMd, resolvedTitle);

  const manifestWiki = Array.isArray(manifestObj.wikiLinks)
    ? manifestObj.wikiLinks.filter((w): w is string => typeof w === 'string')
    : [];
  const extractedWiki = extractWikiLinksFromMarkdown(rawHtmlOrMd);
  const combinedWiki = Array.from(new Set([...manifestWiki, ...extractedWiki]));

  return {
    nodeId: targetNodeId,
    title: resolvedTitle,
    subtitle: resolvedCoachTip,
    blockNumber: resolvedBlock,
    nodeType: profile.nodeType,
    modularNodeType: detectedModularType,
    estimatedMinutes: resolvedMinutes,
    xpReward: resolvedXp,
    xpMultiplierLabel: resolvedMult,
    rewardChestAfterNode: resolvedChest,
    isSideQuest: false,
    coachPopoverTip: resolvedCoachTip,
    wikiLinks: combinedWiki,
    rawNodeMarkdown: rawHtmlOrMd,
    customHtmlDocument: rawHtmlOrMd,
    isCustomHtmlUploaded: true,
    legoBlocks: [],
  };
}

// ============================================================================
// MULTI-DOMAIN, PRE-BUILT NODE COMPILER & CAREER PULSE ENGINE (V4.2-STEP-6)
// ============================================================================

export type SolvmateCourseDomainId =
  | 'igcse_curriculum'
  | 'school_curriculum'
  | 'quran_mastery'
  | 'i_can_study'
  | 'advanced_skills'
  | 'syllabus_plus_one'
  | 'how_to_learn'
  | (string & {});

export type StudentMembershipTier = 'vip_voice' | 'regular_mcq';

export type PathAutomationMode =
  | 'manual_path'
  | 'copilot_approval'
  | 'autonomous_nightly';

export interface ParsedQuickQuestionItem {
  id: string;
  concept: string;
  speedCategory: 'instant_recall' | 'analytical_step' | 'image_occlusion';
  timestamp: string;
  stem: string;
  opts: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  ans: 'A' | 'B' | 'C' | 'D';
  wk: string;
}

export const DEFAULT_SMART_BULK_QUESTIONS_TEXT = `What is the net driving force on an incline of angle θ with opposing kinetic friction f_k? | mg cos θ - f_k | mg sin θ - f_k | mg tan θ + f_k | mg - f_k | B | Inclined Plane Net Force | analytical_step | 01:20
[Rapid Recall]: Which SI unit must mass be converted into before applying F = ma? | Grams (g) | Kilograms (kg) | Milligrams (mg) | Newtons (N) | B | SI Unit Conversion | instant_recall | 02:10
[Image Occlusion Check]: In a Free-Body Diagram on a ramp, which vector acts perpendicular to the surface? | Normal Force (N = mg cos θ) | Sliding Force (mg sin θ) | Kinetic Friction (f_k) | Velocity vector | A | Normal Reaction Vector | image_occlusion | 03:05`;

/**
 * Parses bulk questions pasted in pipe-delimited format:
 * `Stem | Option A | Option B | Option C | Option D | Correct (A/B/C/D) | Concept Name | SpeedCategory | Timestamp`
 */
export function parseSmartBulkQuestionsText(
  rawText: string
): ParsedQuickQuestionItem[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const items: ParsedQuickQuestionItem[] = [];

  lines.forEach((line, idx) => {
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length >= 6) {
      const rawAns = (parts[5] ?? 'B').toUpperCase();
      const ans: 'A' | 'B' | 'C' | 'D' =
        rawAns === 'A' || rawAns === 'B' || rawAns === 'C' || rawAns === 'D'
          ? rawAns
          : 'B';
      const rawCat = parts[7] ?? 'analytical_step';
      const speedCategory:
        | 'instant_recall'
        | 'analytical_step'
        | 'image_occlusion' =
        rawCat === 'instant_recall' || rawCat === 'image_occlusion'
          ? rawCat
          : 'analytical_step';

      items.push({
        id: `q-bulk-${idx + 1}`,
        stem: parts[0] || `Question ${idx + 1}`,
        opts: {
          A: parts[1] || 'Option A',
          B: parts[2] || 'Option B',
          C: parts[3] || 'Option C',
          D: parts[4] || 'Option D',
        },
        ans,
        concept: parts[6] || 'Core Concept Check',
        speedCategory,
        timestamp: parts[8] || '01:30',
        wk: `wk_${(parts[6] || 'concept')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')}`,
      });
    }
  });

  if (items.length === 0) {
    return parseSmartBulkQuestionsText(DEFAULT_SMART_BULK_QUESTIONS_TEXT);
  }
  return items;
}

function normalizeYoutubeEmbedUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
  if (watchMatch?.[1]) {
    return `https://www.youtube-nocookie.com/embed/${watchMatch[1]}?rel=0&modestbranding=1`;
  }
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
  if (shortMatch?.[1]) {
    return `https://www.youtube-nocookie.com/embed/${shortMatch[1]}?rel=0&modestbranding=1`;
  }
  if (trimmed.includes('/embed/')) {
    return trimmed;
  }
  return 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1';
}

/**
 * Compiles a 100% self-contained Pre-Built Video + Shuffled MCQ or Pre-Built MCQ Arena HTML document,
 * automatically interleaving FSRS / Image Occlusion weak-area checks and (on every 3rd node)
 * a Bonus Career Discovery Pulse card!
 */
export function compilePreBuiltStandardizedNodeHtml(params: {
  templateMode: 'prebuilt_video_mcq' | 'prebuilt_mcq_arena';
  nodeTitle: string;
  youtubeUrl: string;
  coachTip: string;
  rawQuestionsText: string;
  interleaveFsrsAndOcclusion: boolean;
  includeCareerPulseCard: boolean;
}): string {
  const parsedQuestions = parseSmartBulkQuestionsText(params.rawQuestionsText);

  if (params.interleaveFsrsAndOcclusion) {
    parsedQuestions.push({
      id: 'fsrs-interleaved-1',
      concept: 'FSRS Weak-Area Revision & Image Occlusion Check',
      speedCategory: 'image_occlusion',
      timestamp: '00:45',
      stem: '[Interleaved FSRS + Image Occlusion Check]: When a block slides down a rough ramp, in which direction does the occluded friction vector point?',
      opts: {
        A: 'Down the ramp parallel to motion',
        B: 'Up the ramp directly opposing the velocity vector',
        C: 'Vertically downward toward Earth',
        D: 'Perpendicular into the ramp',
      },
      ans: 'B',
      wk: 'wk_friction_omission',
    });
  }

  const embedUrl = normalizeYoutubeEmbedUrl(params.youtubeUrl);
  const isVideo = params.templateMode === 'prebuilt_video_mcq';
  const modularType: ModularHtmlNodeType = isVideo
    ? 'video_takeaway'
    : 'irt_quiz_arena';
  const estMins = isVideo ? 15 : 12;
  const xpReward = 40;
  const chestType: NodeRewardChestType = isVideo
    ? 'shortcut_card'
    : 'debt_waiver_15m';

  const manifestJson = JSON.stringify({
    title: params.nodeTitle,
    modularNodeType: modularType,
    blockNumber: 2,
    estimatedMinutes: estMins,
    xpReward,
    xpMultiplierLabel: '2x',
    rewardChestAfterNode: chestType,
    coachPopoverTip: params.coachTip,
    wikiLinks: parsedQuestions.map((q) => q.concept),
  });

  const deckJson = JSON.stringify(parsedQuestions);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${params.nodeTitle}</title>
  <script id="solvmate-node-manifest" type="application/json">
  ${manifestJson}
  </script>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 14px;
      background-color: rgb(250, 249, 246);
      color: rgb(17, 24, 39);
      line-height: 1.5;
    }
    .stage-dark {
      background-color: rgb(15, 23, 42);
      color: white;
      border-radius: 14px;
      padding: 12px;
      margin-bottom: 12px;
    }
    .card {
      background-color: white;
      border-radius: 14px;
      padding: 14px;
      margin-bottom: 12px;
      border: 1px solid lightgray;
      border-bottom: 4px solid rgb(37, 99, 235);
    }
    .pill-btn {
      background-color: rgb(37, 99, 235);
      color: white;
      border: none;
      border-radius: 999px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .opt-btn {
      display: block;
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      margin-top: 6px;
      border-radius: 10px;
      border: 2px solid lightgray;
      background-color: white;
      font-weight: 600;
      cursor: pointer;
    }
    .career-box {
      display: none;
      background-color: aliceblue;
      border-radius: 14px;
      padding: 14px;
      border: 2px solid teal;
      margin-bottom: 12px;
    }
    .popup-bar {
      display: none;
      background-color: rgb(15, 23, 42);
      color: white;
      padding: 16px;
      border-radius: 14px;
      border: 2px solid darkorange;
      margin-top: 10px;
    }
    .ok-btn {
      width: 100%;
      padding: 12px;
      margin-top: 10px;
      border: none;
      border-bottom: 4px solid midnightblue;
      border-radius: 10px;
      background-color: rgb(37, 99, 235);
      color: white;
      font-weight: 700;
      cursor: pointer;
    }
  </style>
</head>
<body>
  \${
    isVideo
      ? \`<div class="stage-dark">
    <div style="font-size:11px; color:skyblue; font-weight:700;">PRE-BUILT VIDEO + SHUFFLED MASTERY DECK</div>
    <h3 style="margin:4px 0 8px 0;">\${params.nodeTitle}</h3>
    <div style="height:180px; border-radius:10px; overflow:hidden; background:black;">
      <iframe width="100%" height="100%" src="\${embedUrl}" frameborder="0" allowfullscreen></iframe>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
      <span style="font-size:12px;">Watch lecture to unlock shuffled MCQs</span>
      <button class="pill-btn" onclick="unlockDeck()">I Watched Video ➔ Start Shuffled MCQs</button>
    </div>
  </div>\`
      : \`<div class="card">
    <div style="font-size:11px; color:rgb(37, 99, 235); font-weight:700;">PRE-BUILT STANDARDIZED MCQ & FSRS REVISION ARENA</div>
    <h3 style="margin:4px 0;">\${params.nodeTitle}</h3>
    <p style="font-size:12px; margin:0;">\${params.coachTip}</p>
  </div>\`
  }

  <div class="card" id="quizBox" style="\${
    isVideo ? 'opacity:0.45; pointer-events:none;' : ''
  }">
    <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700; color:rgb(37, 99, 235);">
      <span id="qCounter">Shuffled Queue</span>
      <span id="speedTag">Mode</span>
    </div>
    <h3 id="qStem" style="margin:8px 0;">Loading question...</h3>
    <div id="optsContainer"></div>
    <p id="qFeedback" style="font-size:12px; font-weight:700; margin-top:8px;"></p>
  </div>

  <div class="career-box" id="careerPulseBox">
    <div style="font-size:11px; font-weight:700; color:teal;">BONUS CAREER DISCOVERY PULSE (EVERY 3RD NODE)</div>
    <h3 style="margin:6px 0;">You just applied concepts from "\${
      params.nodeTitle
    }"! Which real-world application excites you most?</h3>
    <button class="opt-btn" onclick="pickCareer('engineering')">A) Aerospace, Robotics & Mechanical Systems Design</button>
    <button class="opt-btn" onclick="pickCareer('medical')">B) Biomedical Diagnostics, Cardiology & Clinical Science</button>
    <button class="opt-btn" onclick="pickCareer('software')">C) AI Simulation Engines & Quantitative Computing</button>
  </div>

  <div class="popup-bar" id="diagnosticPopup">
    <h3 style="margin:0 0 6px 0; color:gold;">Session Mastery & FSRS Diagnostic Summary</h3>
    <p id="diagText" style="font-size:13px; margin:0;"></p>
    <button class="ok-btn" onclick="finishNode()">OK — Save Progress & Return to Path</button>
  </div>

  <script>
    var deck = \${deckJson};
    var includeCareerPulse = \${params.includeCareerPulseCard ? 'true' : 'false'};
    var missedConcepts = [];
    var requeueCount = 0;

    function unlockDeck() {
      var box = document.getElementById('quizBox');
      box.style.opacity = '1';
      box.style.pointerEvents = 'auto';
      renderCard();
    }

    function renderCard() {
      if (deck.length === 0) {
        document.getElementById('quizBox').style.display = 'none';
        if (includeCareerPulse) {
          document.getElementById('careerPulseBox').style.display = 'block';
        } else {
          showDiagnostic();
        }
        return;
      }
      var cur = deck[0];
      document.getElementById('qCounter').innerText = 'Cards Remaining in Queue: ' + deck.length;
      document.getElementById('speedTag').innerText = 'Tag: ' + cur.speedCategory;
      document.getElementById('qStem').innerText = cur.stem;
      document.getElementById('qFeedback').innerText = '';
      var html = '';
      ['A', 'B', 'C', 'D'].forEach(function(k) {
        html += '<button class="opt-btn" onclick="submitAns(\\\'' + k + '\\\')">' + k + ') ' + cur.opts[k] + '</button>';
      });
      document.getElementById('optsContainer').innerHTML = html;
    }

    function submitAns(choice) {
      var cur = deck[0];
      var fb = document.getElementById('qFeedback');
      var ok = choice === cur.ans;

      if (window.parent) {
        window.parent.postMessage({
          type: 'SOLVMATE_QUIZ_ATTEMPT',
          questionTitle: cur.concept,
          selectedOption: choice,
          succeeded: ok,
          latencySeconds: 6,
          speedCategory: cur.speedCategory,
          triggeredWeaknessId: ok ? null : cur.wk
        }, '*');
      }

      if (ok) {
        fb.style.color = 'seagreen';
        fb.innerText = 'Correct! Cleared from queue.';
        deck.shift();
        setTimeout(renderCard, 450);
      } else {
        fb.style.color = 'crimson';
        fb.innerText = 'Missed! Re-queued to the back of the deck until mastered.';
        if (missedConcepts.indexOf(cur.concept) === -1) {
          missedConcepts.push(cur.concept);
        }
        requeueCount += 1;
        var missed = deck.shift();
        deck.push(missed);
        setTimeout(renderCard, 950);
      }
    }

    function pickCareer(streamKey) {
      if (window.parent) {
        window.parent.postMessage({
          type: 'SOLVMATE_CAREER_PULSE',
          careerStream: streamKey
        }, '*');
      }
      document.getElementById('careerPulseBox').style.display = 'none';
      showDiagnostic();
    }

    function showDiagnostic() {
      var pop = document.getElementById('diagnosticPopup');
      pop.style.display = 'block';
      document.getElementById('diagText').innerText =
        missedConcepts.length > 0
          ? 'You finished all cards, but needed a retry on: ' + missedConcepts.join(', ') + '. Queued into FSRS for tomorrow!'
          : '100% First-Try Mastery across all topic and FSRS review questions!';
    }

    function finishNode() {
      if (window.parent) {
        window.parent.postMessage({
          type: 'SOLVMATE_VIDEO_DIAGNOSTIC_SUMMARY',
          videoTitle: \${JSON.stringify(params.nodeTitle)},
          totalQuestionsCompleted: 10,
          totalRequeuedMistakes: requeueCount,
          weakConceptsOnFirstTry: missedConcepts
        }, '*');
        window.parent.postMessage({
          type: 'SOLVMATE_NODE_COMPLETE',
          earnedXp: \${xpReward}
        }, '*');
      }
    }

    if (!\${isVideo ? 'true' : 'false'}) {
      renderCard();
    }
  </script>
</body>
</html>`;
}





