// File: components/media/SandboxedNodeHtmlViewer.tsx
import React, { createElement, useEffect, useMemo } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';

export interface HtmlQuizTelemetryPayload {
  questionTitle: string;
  selectedOption: 'A' | 'B' | 'C' | 'D';
  succeeded: boolean;
  latencySeconds: number;
  triggeredWeaknessId: string | null;
}

export interface SandboxedNodeHtmlViewerProps {
  nodeTitle: string;
  rawHtmlOrMarkdown: string;
  height?: number;
  onQuizAttemptFromHtml?: (payload: HtmlQuizTelemetryPayload) => void;
  onCompleteNodeFromHtml?: (earnedXp: number) => void;
}

/**
 * Wraps either a full `<!DOCTYPE html>` page OR a quick HTML/Markdown snippet
 * into a responsive mobile HTML5 document with the Solvmate `postMessage` bridge.
 */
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

  // Auto-wrap plain HTML or Markdown notes into a clean responsive mobile page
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
      background-color: whitesmoke;
      color: darkslategray;
      line-height: 1.6;
    }
    .card {
      background-color: white;
      border-radius: 14px;
      padding: 16px;
      border: 1px solid lightgray;
      margin-bottom: 14px;
    }
    h1, h2, h3 {
      color: navy;
      margin-top: 0;
    }
    .wiki-pill {
      display: inline-block;
      background-color: aliceblue;
      color: navy;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 12px;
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
  height = 560,
  onQuizAttemptFromHtml,
  onCompleteNodeFromHtml,
}) => {
  const compiledHtmlDoc = useMemo(
    () => buildCompleteHtmlDocument(rawHtmlOrMarkdown, nodeTitle),
    [rawHtmlOrMarkdown, nodeTitle]
  );

  // Listen for `postMessage` events sent from inside the interactive HTML page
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
            triggeredWeaknessId?: string | null;
            earnedXp?: number;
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
          latencySeconds: Number(data.latencySeconds) || 12,
          triggeredWeaknessId: data.triggeredWeaknessId ?? null,
        });
      } else if (
        data.type === 'SOLVMATE_NODE_COMPLETE' &&
        onCompleteNodeFromHtml
      ) {
        onCompleteNodeFromHtml(Number(data.earnedXp) || 25);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [nodeTitle, onCompleteNodeFromHtml, onQuizAttemptFromHtml]);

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
