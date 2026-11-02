// File: lib/voice/vapi-client.ts
import {
  CallStatus,
  ExamAmbition,
  VivaConceptAnchor,
  VivaPlanTier,
  VivaTranscriptMessage,
} from '@/types/viva';
import { buildSolvmateSocraticTeacherConfig } from '@/constants/viva-prompts';

export interface VivaVoiceCallbacks {
  onStatusChange: (status: CallStatus) => void;
  onMessage: (message: VivaTranscriptMessage) => void;
  onSpeechStart: () => void;
  onSpeechEnd: () => void;
  onConceptVerified: (conceptId: string) => void;
  onConceptNeedsReinforcement: (conceptId: string) => void;
  onError: (errorMessage: string) => void;
  onInterimTranscript?: (text: string) => void;
  onListeningStateChange?: (isListening: boolean) => void;
}

export interface StartVivaSessionParams {
  studentName: string;
  grade: 8 | 9 | 10 | 11 | 12;
  examAmbition: ExamAmbition;
  hobbies: readonly string[];
  planTier: VivaPlanTier;
  concepts: readonly VivaConceptAnchor[];
  vapiPublicKey?: string;
}

interface WebSpeechRecognitionEvent {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: {
        transcript: string;
      };
    };
  };
}

interface WebSpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: WebSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type WebSpeechRecognitionConstructor = new () => WebSpeechRecognitionInstance;

interface WindowWithSpeechAPIs {
  SpeechRecognition?: WebSpeechRecognitionConstructor;
  webkitSpeechRecognition?: WebSpeechRecognitionConstructor;
  speechSynthesis?: SpeechSynthesis;
  SpeechSynthesisUtterance?: new (text: string) => SpeechSynthesisUtterance;
}

/**
 * Speaks text out loud at $0 cost using the browser's native SpeechSynthesis engine.
 */
export function speakTextWithNativeTTS(
  text: string,
  muted: boolean,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (muted || typeof window === 'undefined') {
    onStart?.();
    setTimeout(() => onEnd?.(), 500);
    return;
  }

  const win = window as unknown as WindowWithSpeechAPIs;
  if (!win.speechSynthesis || !win.SpeechSynthesisUtterance) {
    onStart?.();
    setTimeout(() => onEnd?.(), 500);
    return;
  }

  try {
    win.speechSynthesis.cancel();
    const utterance = new win.SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 0.98;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    win.speechSynthesis.speak(utterance);
  } catch {
    onStart?.();
    setTimeout(() => onEnd?.(), 500);
  }
}

/**
 * Starts live microphone speech-to-text dictation in the browser at $0 API cost.
 */
export function startNativeMicSpeechRecognition(callbacks: {
  onTranscript: (text: string) => void;
  onEnd: () => void;
  onError: (message: string) => void;
}): { stop: () => void } | null {
  if (typeof window === 'undefined') {
    callbacks.onError('Live microphone recognition is available in web browsers.');
    return null;
  }

  const win = window as unknown as WindowWithSpeechAPIs;
  const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  if (!SpeechRec) {
    callbacks.onError(
      'Browser SpeechRecognition not supported in this window; use keyboard mic or type below.'
    );
    return null;
  }

  try {
    const recognition = new SpeechRec();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';

    recognition.onresult = (event: WebSpeechRecognitionEvent) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i += 1) {
        const item = event.results[i];
        if (item?.[0]?.transcript) {
          combined += `${item[0].transcript} `;
        }
      }
      if (combined.trim()) {
        callbacks.onTranscript(combined.trim());
      }
    };

    recognition.onerror = (ev) => {
      callbacks.onError(
        ev.error ? `Mic status: ${ev.error}` : 'Microphone recognition paused.'
      );
      callbacks.onEnd();
    };

    recognition.onend = () => {
      callbacks.onEnd();
    };

    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // Ignore stop error
        }
      },
    };
  } catch {
    callbacks.onError('Could not start microphone recognition.');
    return null;
  }
}

export function evaluateDeterministicAnswer(
  studentAnswer: string,
  requiredKeywords: readonly [string, string, string]
): {
  passed: boolean;
  matchedCount: number;
  missingKeywords: string[];
} {
  const normalized = studentAnswer.toLowerCase().trim();
  const hasNegationTrap = /\b(not|never|no|false|incorrect)\b/i.test(
    normalized
  );

  const missingKeywords: string[] = [];
  let matchedCount = 0;

  for (const keyword of requiredKeywords) {
    const cleanKw = keyword.toLowerCase().trim();
    if (cleanKw && normalized.includes(cleanKw)) {
      matchedCount += 1;
    } else {
      missingKeywords.push(keyword);
    }
  }

  const passed =
    normalized.length >= 12 &&
    ((matchedCount >= 2 && !hasNegationTrap) || matchedCount === 3);

  return {
    passed,
    matchedCount,
    missingKeywords,
  };
}

export class SolvmateVivaController {
  private callbacks: VivaVoiceCallbacks;
  private isFallbackMode: boolean = false;
  private isAudioMuted: boolean = false;
  private concepts: readonly VivaConceptAnchor[] = [];
  private currentConceptIndex: number = 0;
  private currentLayer: 1 | 2 | 3 = 1;
  private currentStrikes: number = 0;
  private micSession: { stop: () => void } | null = null;

  constructor(callbacks: VivaVoiceCallbacks) {
    this.callbacks = callbacks;
  }

  public setMuted(muted: boolean): void {
    this.isAudioMuted = muted;
    if (muted && typeof window !== 'undefined') {
      const win = window as unknown as WindowWithSpeechAPIs;
      win.speechSynthesis?.cancel();
    }
  }

  public startLiveListening(): void {
    if (this.micSession) {
      this.micSession.stop();
    }
    this.callbacks.onListeningStateChange?.(true);
    this.micSession = startNativeMicSpeechRecognition({
      onTranscript: (text) => {
        this.callbacks.onInterimTranscript?.(text);
      },
      onEnd: () => {
        this.callbacks.onListeningStateChange?.(false);
      },
      onError: (err) => {
        this.callbacks.onError(err);
        this.callbacks.onListeningStateChange?.(false);
      },
    });
  }

  public stopLiveListening(): void {
    if (this.micSession) {
      this.micSession.stop();
      this.micSession = null;
    }
    this.callbacks.onListeningStateChange?.(false);
  }

  public async startSession(params: StartVivaSessionParams): Promise<void> {
    this.concepts = params.concepts;
    this.currentConceptIndex = 0;
    this.currentLayer = 1;
    this.currentStrikes = 0;
    this.callbacks.onStatusChange(CallStatus.CONNECTING);

    const useLocalFallback =
      params.planTier === 'standard' ||
      params.planTier === 'normal' ||
      !params.vapiPublicKey;

    if (useLocalFallback) {
      this.isFallbackMode = true;
      this.startDeterministicFallback(params);
      return;
    }

    try {
      const assistantConfig = buildSolvmateSocraticTeacherConfig({
        studentName: params.studentName,
        grade: params.grade,
        examAmbition: params.examAmbition,
        hobbies: params.hobbies,
        concepts: params.concepts,
      });

      this.isFallbackMode = true;
      this.callbacks.onStatusChange(CallStatus.ACTIVE);
      const firstConcept = this.concepts[0];
      const combinedIntro = firstConcept
        ? `${assistantConfig.firstMessage} First up is ${firstConcept.conceptTitle}: ${firstConcept.socraticLayer1Prompt}`
        : assistantConfig.firstMessage;
      this.emitAssistantSpeech(combinedIntro);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to initialize voice session';
      this.callbacks.onError(msg);
      this.isFallbackMode = true;
      this.startDeterministicFallback(params);
    }
  }

  private startDeterministicFallback(params: StartVivaSessionParams): void {
    this.callbacks.onStatusChange(CallStatus.ACTIVE);
    const firstConcept = this.concepts[0];
    if (!firstConcept) {
      this.callbacks.onStatusChange(CallStatus.FINISHED);
      return;
    }

    const openingText = `Hi ${params.studentName}! Let's verify your ${params.concepts.length} core concepts from today's mission. First up is ${firstConcept.conceptTitle}: ${firstConcept.socraticLayer1Prompt}`;
    this.emitAssistantSpeech(openingText);
  }

  public submitStudentResponse(transcriptText: string): void {
    const trimmed = transcriptText.trim();
    if (!trimmed) return;

    const currentConcept = this.concepts[this.currentConceptIndex];
    if (!currentConcept) {
      this.callbacks.onStatusChange(CallStatus.FINISHED);
      return;
    }

    this.callbacks.onMessage({
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
      conceptId: currentConcept.conceptId,
    });

    if (this.isFallbackMode) {
      this.processDeterministicTurn(currentConcept, trimmed);
    }
  }

  private processDeterministicTurn(
    concept: VivaConceptAnchor,
    studentText: string
  ): void {
    const evalResult = evaluateDeterministicAnswer(
      studentText,
      concept.requiredKeywords
    );

    if (evalResult.passed) {
      this.currentStrikes = 0;

      if (this.currentLayer === 1) {
        this.currentLayer = 2;
        this.emitAssistantSpeech(
          `Spot on with the core definition! Now let's test the deeper intuition: ${concept.socraticLayer2Prompt}`
        );
        return;
      }

      if (this.currentLayer === 2) {
        this.currentLayer = 3;
        this.emitAssistantSpeech(
          `Great reasoning! One final check on a common exam trap: ${concept.socraticLayer3Prompt}`
        );
        return;
      }

      this.callbacks.onConceptVerified(concept.conceptId);
      this.advanceToNextConcept(
        `Awesome mastery on ${concept.conceptTitle}! I've marked that concept as verified.`
      );
      return;
    }

    this.currentStrikes += 1;
    if (this.currentStrikes < 3) {
      const missingHint =
        evalResult.missingKeywords[0] ?? concept.coreFormulaOrLaw;
      this.emitAssistantSpeech(
        `You're on the right track, but think about how "${missingHint}" connects here. Hint: remember the analogy to ${concept.crossChapterAnalogy}. Try explaining that part again!`
      );
      return;
    }

    this.callbacks.onConceptNeedsReinforcement(concept.conceptId);
    this.advanceToNextConcept(
      `No worries—let's lock in the key rule for ${concept.conceptTitle}: ${concept.coreFormulaOrLaw}. I've added a quick review card for this so we can nail it next time.`
    );
  }

  private advanceToNextConcept(transitionPrefix: string): void {
    this.currentConceptIndex += 1;
    this.currentLayer = 1;
    this.currentStrikes = 0;

    const nextConcept = this.concepts[this.currentConceptIndex];
    if (!nextConcept) {
      this.emitAssistantSpeech(
        `${transitionPrefix} That completes all concepts for today's viva! Generating your mastery scorecard now.`
      );
      this.callbacks.onStatusChange(CallStatus.FINISHED);
      return;
    }

    this.emitAssistantSpeech(
      `${transitionPrefix} Moving to concept #${this.currentConceptIndex + 1}, ${nextConcept.conceptTitle}: ${nextConcept.socraticLayer1Prompt}`
    );
  }

  private emitAssistantSpeech(text: string): void {
    const activeConcept = this.concepts[this.currentConceptIndex];
    this.callbacks.onMessage({
      role: 'assistant',
      content: text,
      timestamp: Date.now(),
      conceptId: activeConcept?.conceptId,
    });

    speakTextWithNativeTTS(
      text,
      this.isAudioMuted,
      () => this.callbacks.onSpeechStart(),
      () => this.callbacks.onSpeechEnd()
    );
  }

  public stopSession(): void {
    this.stopLiveListening();
    if (typeof window !== 'undefined') {
      const win = window as unknown as WindowWithSpeechAPIs;
      win.speechSynthesis?.cancel();
    }
    this.callbacks.onSpeechEnd();
    this.callbacks.onStatusChange(CallStatus.FINISHED);
  }
}
