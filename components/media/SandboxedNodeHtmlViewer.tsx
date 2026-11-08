// File: components/media/SandboxedNodeHtmlViewer.tsx
import React, { createElement, useEffect, useMemo } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';

export type QuestionSpeedCategory =
  | 'instant_recall'
  | 'analytical_step'
  | 'procedure_step'
  | 'double_cloze'
  | 'image_occlusion';

export interface HtmlQuizTelemetryPayload {
  questionTitle: string;
  selectedOption: 'A' | 'B' | 'C' | 'D';
  succeeded: boolean;
  latencySeconds: number;
  speedCategory: QuestionSpeedCategory;
  triggeredWeaknessId: string | null;
}

export interface HtmlVideoDiagnosticSummaryPayload {
  videoTitle: string;
  totalQuestionsCompleted: number;
  totalRequeuedMistakes: number;
  weakConceptsOnFirstTry: string[];
}

export interface HtmlMindMapNodeItem {
  id: string;
  label: string;
}

export interface HtmlMindMapEdgeItem {
  id: string;
  fromLabel: string;
  toLabel: string;
  relationLabel: string;
}

export interface HtmlMindMapSubmissionPayload {
  topicTitle: string;
  modeUsed: 'blank_canvas' | 'word_bank' | 'skeleton_map';
  nodes: HtmlMindMapNodeItem[];
  edges: HtmlMindMapEdgeItem[];
  matchedWikiLinks: string[];
  forgottenWikiLinks: string[];
}

export interface HtmlBlockIndexChangedPayload {
  currentBlockIndex: number;
  totalBlocks: number;
}

export interface SandboxedNodeHtmlViewerProps {
  nodeTitle: string;
  rawHtmlOrMarkdown: string;
  height?: number;
  currentBlockIndex?: number;
  onQuizAttemptFromHtml?: (payload: HtmlQuizTelemetryPayload) => void;
  onVideoDiagnosticFromHtml?: (
    payload: HtmlVideoDiagnosticSummaryPayload
  ) => void;
  onMindMapSubmissionFromHtml?: (
    payload: HtmlMindMapSubmissionPayload
  ) => void;
  onCompleteNodeFromHtml?: (earnedXp: number) => void;
  onCareerPulseFromHtml?: (
    careerStream: 'engineering' | 'medical' | 'software'
  ) => void;
  onBlockIndexChangedFromHtml?: (payload: HtmlBlockIndexChangedPayload) => void;
  onCloseLessonFromHtml?: () => void;
}

function buildCompleteHtmlDocument(
  rawInput: string,
  nodeTitle: string
): string {
  const trimmed = rawInput.trim();
  if (
    trimmed.toLowerCase().startsWith('<!doctype html') ||
    trimmed.toLowerCase().startsWith('<html')
  ) {
    return trimmed;
  }

  const formattedBody = trimmed
    .replace(/\[\[([^\]]+)\]\]/g, '<span class="wiki-pill">[[$1]]</span>')
    .replace(/\n\n+/g, '</p><p>');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 16px;
      background-color: rgb(250, 249, 246);
      color: rgb(17, 24, 39);
      line-height: 1.6;
    }
    .card {
      background-color: white;
      border-radius: 14px;
      padding: 16px;
      border: 1px solid lightgray;
      border-bottom: 4px solid rgb(37, 99, 235);
      margin-bottom: 14px;
    }
    h1, h2, h3 {
      color: rgb(17, 24, 39);
      margin-top: 0;
    }
    .wiki-pill {
      display: inline-block;
      background-color: aliceblue;
      color: rgb(37, 99, 235);
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 12px;
    }
    .complete-btn {
      width: 100%;
      padding: 14px;
      border: none;
      border-bottom: 4px solid midnightblue;
      border-radius: 12px;
      background-color: rgb(37, 99, 235);
      color: white;
      font-weight: 700;
      font-size: 15px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2>${nodeTitle}</h2>
    <p>${formattedBody}</p>
  </div>
  <button class="complete-btn" onclick="window.parent.postMessage({ type: 'SOLVMATE_NODE_COMPLETE', earnedXp: 25 }, '*')">
    Complete Node & Claim +25 XP
  </button>
</body>
</html>`;
}

export const SandboxedNodeHtmlViewer: React.FC<
  SandboxedNodeHtmlViewerProps
> = ({
  nodeTitle,
  rawHtmlOrMarkdown,
  height = 580,
  currentBlockIndex,
  onQuizAttemptFromHtml,
  onVideoDiagnosticFromHtml,
  onMindMapSubmissionFromHtml,
  onCompleteNodeFromHtml,
  onCareerPulseFromHtml,
  onBlockIndexChangedFromHtml,
  onCloseLessonFromHtml,
}) => {
  const compiledHtmlDoc = useMemo(
    () => buildCompleteHtmlDocument(rawHtmlOrMarkdown, nodeTitle),
    [rawHtmlOrMarkdown, nodeTitle]
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    const handleMessage = (event: MessageEvent) => {
      const data = event.data as
        | {
            type?: string;
            questionTitle?: string;
            selectedOption?: string;
            succeeded?: boolean;
            latencySeconds?: number;
            speedCategory?: QuestionSpeedCategory;
            triggeredWeaknessId?: string | null;
            videoTitle?: string;
            totalQuestionsCompleted?: number;
            totalRequeuedMistakes?: number;
            weakConceptsOnFirstTry?: string[];
            topicTitle?: string;
            modeUsed?: 'blank_canvas' | 'word_bank' | 'skeleton_map';
            nodes?: HtmlMindMapNodeItem[];
            edges?: HtmlMindMapEdgeItem[];
            matchedWikiLinks?: string[];
            forgottenWikiLinks?: string[];
            earnedXp?: number;
            careerStream?: 'engineering' | 'medical' | 'software';
            currentBlockIndex?: number;
            totalBlocks?: number;
          }
        | undefined;

      if (!data || typeof data.type !== 'string') return;

      if (data.type === 'SOLVMATE_QUIZ_ATTEMPT' && onQuizAttemptFromHtml) {
        const rawOpt = (data.selectedOption ?? 'B').toUpperCase();
        const opt: 'A' | 'B' | 'C' | 'D' =
          rawOpt === 'A' || rawOpt === 'B' || rawOpt === 'C' || rawOpt === 'D'
            ? rawOpt
            : 'B';
        onQuizAttemptFromHtml({
          questionTitle: data.questionTitle ?? nodeTitle,
          selectedOption: opt,
          succeeded: Boolean(data.succeeded),
          latencySeconds: Number(data.latencySeconds) || 8,
          speedCategory: data.speedCategory ?? 'analytical_step',
          triggeredWeaknessId: data.triggeredWeaknessId ?? null,
        });
      } else if (
        data.type === 'SOLVMATE_VIDEO_DIAGNOSTIC_SUMMARY' &&
        onVideoDiagnosticFromHtml
      ) {
        onVideoDiagnosticFromHtml({
          videoTitle: data.videoTitle ?? nodeTitle,
          totalQuestionsCompleted: Number(data.totalQuestionsCompleted) || 10,
          totalRequeuedMistakes: Number(data.totalRequeuedMistakes) || 0,
          weakConceptsOnFirstTry: Array.isArray(data.weakConceptsOnFirstTry)
            ? data.weakConceptsOnFirstTry
            : [],
        });
      } else if (
        data.type === 'SOLVMATE_MINDMAP_SUBMISSION' &&
        onMindMapSubmissionFromHtml
      ) {
        onMindMapSubmissionFromHtml({
          topicTitle: data.topicTitle ?? nodeTitle,
          modeUsed: data.modeUsed ?? 'word_bank',
          nodes: Array.isArray(data.nodes) ? data.nodes : [],
          edges: Array.isArray(data.edges) ? data.edges : [],
          matchedWikiLinks: Array.isArray(data.matchedWikiLinks)
            ? data.matchedWikiLinks
            : [],
          forgottenWikiLinks: Array.isArray(data.forgottenWikiLinks)
            ? data.forgottenWikiLinks
            : [],
        });
      } else if (
        data.type === 'SOLVMATE_CAREER_PULSE' &&
        onCareerPulseFromHtml &&
        (data.careerStream === 'engineering' ||
          data.careerStream === 'medical' ||
          data.careerStream === 'software')
      ) {
        onCareerPulseFromHtml(data.careerStream);
      } else if (
        data.type === 'SOLVMATE_NODE_COMPLETE' &&
        onCompleteNodeFromHtml
      ) {
        onCompleteNodeFromHtml(Number(data.earnedXp) || 25);
      } else if (
        data.type === 'SOLVMATE_BLOCK_INDEX_CHANGED' &&
        onBlockIndexChangedFromHtml
      ) {
        onBlockIndexChangedFromHtml({
          currentBlockIndex: Number(data.currentBlockIndex) || 0,
          totalBlocks: Number(data.totalBlocks) || 4,
        });
      } else if (
        data.type === 'SOLVMATE_CLOSE_LESSON' &&
        onCloseLessonFromHtml
      ) {
        onCloseLessonFromHtml();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [
    nodeTitle,
    onBlockIndexChangedFromHtml,
    onCareerPulseFromHtml,
    onCloseLessonFromHtml,
    onCompleteNodeFromHtml,
    onMindMapSubmissionFromHtml,
    onQuizAttemptFromHtml,
    onVideoDiagnosticFromHtml,
  ]);

  const plainTextFallback = useMemo(
    () =>
      compiledHtmlDoc
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    [compiledHtmlDoc]
  );

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.webContainer, { height }]}>
        {createElement('iframe', {
          srcDoc: compiledHtmlDoc,
          title: nodeTitle,
          sandbox: 'allow-scripts allow-same-origin',
          style: {
            width: '100%',
            height: '100%',
            border: 'none',
          },
        })}
      </View>
    );
  }

  return (
    <ScrollView style={[styles.nativeFallbackBox, { height, maxHeight: height }]}>
      <ThemedText variant="sectionHeader">{nodeTitle}</ThemedText>
      <ThemedText variant="body">{plainTextFallback}</ThemedText>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  webContainer: {
    width: '100%',
    borderRadius: Radii.lg,
    overflow: 'hidden',
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
  },
  nativeFallbackBox: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
});
