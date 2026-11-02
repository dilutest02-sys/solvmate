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
  enableVoiceSynthesis?: boolean;
}

// Browser Speech Recognition interface definitions for typed Web Speech API without 'any'
interface ISpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      length: number;
      [index: number]: {
        transcript: string;
        confidence: number;
      };
    };
  };
}

interface ISpeechRecognitionErrorEvent {
  error: string;
  message?: string;
}

interface ISpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: ISpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: ISpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface IWindowWithSpeech extends Window {
  SpeechRecognition?: new () => ISpeechRecognition;
  webkitSpeechRecognition?: new () => ISpeechRecognition;
}

/**
 * Pure TypeScript 3-zone keyword check so the $0 Standard/Normal Tier fallback
 * can verify student responses with zero AI token cost.
 */
export function evaluateDeterministicAnswer(
  studentAnswer: string,
  requiredKeywords: readonly [string, string, string]
): {
  passed: boolean;
  matchedCount: number;
  missingKeywords: string[];
} {
  const normalized = studentAnswer.toLowerCase().trim();
  // Check for explicit negation traps (e.g., "not proportional")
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

  // Pass if at least 2 of 3 core zones are present without contradictory negation,
  // or all 3 zones are present, and response has meaningful length.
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
  private concepts: readonly VivaConceptAnchor[] = [];
  private currentConceptIndex: number = 0;
  private currentLayer: 1 | 2 | 3 = 1;
  private currentStrikes: number = 0;
  private activeConfigName: string = '';

  private isMuted: boolean = false;
  private isListening: boolean = false;
  private shouldBeListening: boolean = false;
  private isSessionActive: boolean = false;
  private recognitionInstance: ISpeechRecognition | null = null;

  constructor(callbacks: VivaVoiceCallbacks) {
    this.callbacks = callbacks;
  }

  public isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as IWindowWithSpeech;
    return !!(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  public isSpeechSynthesisSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted && typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      this.callbacks.onSpeechEnd();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getIsListening(): boolean {
    return this.isListening;
  }

  public async startSession(params: StartVivaSessionParams): Promise<void> {
    this.concepts = params.concepts;
    this.currentConceptIndex = 0;
    this.currentLayer = 1;
    this.currentStrikes = 0;
    this.isSessionActive = true;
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
      // Build the Socratic Teacher configuration
      const assistantConfig = buildSolvmateSocraticTeacherConfig({
        studentName: params.studentName,
        grade: params.grade,
        examAmbition: params.examAmbition,
        hobbies: params.hobbies,
        concepts: params.concepts,
      });
      this.activeConfigName = assistantConfig.name;

      this.isFallbackMode = true;
      this.callbacks.onStatusChange(CallStatus.ACTIVE);
      this.emitAssistantSpeech(assistantConfig.firstMessage);
      const firstConcept = this.concepts[0];
      if (firstConcept) {
        this.emitAssistantSpeech(
          `First up is ${firstConcept.conceptTitle}: ${firstConcept.socraticLayer1Prompt}`
        );
      }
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

  /**
   * Starts live microphone dictation using Web SpeechRecognition
   */
  public startLiveListening(): void {
    if (typeof window === 'undefined') {
      this.callbacks.onError('Microphone dictation requires a web environment.');
      return;
    }

    const win = window as unknown as IWindowWithSpeech;
    const SpeechConstructor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechConstructor) {
      this.callbacks.onError(
        'Speech recognition is not supported in this browser. Please use Chrome, Edge, or text input.'
      );
      return;
    }

    try {
      if (this.recognitionInstance) {
        this.recognitionInstance.abort();
      }

      const rec = new SpeechConstructor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onstart = () => {
        this.isListening = true;
        this.callbacks.onListeningStateChange?.(true);
      };

      rec.onend = () => {
        this.isListening = false;
        this.callbacks.onListeningStateChange?.(false);
        // Auto-restart if student didn't stop listening intentionally
        if (this.shouldBeListening && this.isSessionActive) {
          try {
            rec.start();
          } catch {
            // Silently handle quick restart error
          }
        }
      };

      rec.onerror = (event: ISpeechRecognitionErrorEvent) => {
        if (event.error !== 'no-speech') {
          this.callbacks.onError(`Microphone: ${event.error}`);
        }
      };

      rec.onresult = (event: ISpeechRecognitionEvent) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          if (item && item[0]) {
            if (item.isFinal) {
              final += item[0].transcript;
            } else {
              interim += item[0].transcript;
            }
          }
        }

        if (interim) {
          this.callbacks.onInterimTranscript?.(interim);
        }

        if (final) {
          this.callbacks.onInterimTranscript?.('');
          this.submitStudentResponse(final);
        }
      };

      this.recognitionInstance = rec;
      this.shouldBeListening = true;
      rec.start();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Microphone access failed';
      this.callbacks.onError(msg);
      this.isListening = false;
      this.callbacks.onListeningStateChange?.(false);
    }
  }

  /**
   * Stops live microphone dictation
   */
  public stopLiveListening(): void {
    this.shouldBeListening = false;
    if (this.recognitionInstance) {
      try {
        this.recognitionInstance.stop();
      } catch {
        // Ignore if already stopped
      }
      this.recognitionInstance = null;
    }
    this.isListening = false;
    this.callbacks.onListeningStateChange?.(false);
  }

  /**
   * Handles incoming student response text from speech recognition or text input
   */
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

  /**
   * Parses assistant responses for [CONCEPT_VERIFIED: id] and [NEEDS_REINFORCEMENT: id] tokens
   */
  public handleIncomingAssistantTranscript(rawText: string): void {
    const verifiedMatch = rawText.match(/\[CONCEPT_VERIFIED:\s*([^\]]+)\]/);
    if (verifiedMatch?.[1]) {
      this.callbacks.onConceptVerified(verifiedMatch[1].trim());
    }

    const reinforceMatch = rawText.match(/\[NEEDS_REINFORCEMENT:\s*([^\]]+)\]/);
    if (reinforceMatch?.[1]) {
      this.callbacks.onConceptNeedsReinforcement(reinforceMatch[1].trim());
    }

    const cleanText = rawText
      .replace(/\[CONCEPT_VERIFIED:\s*[^\]]+\]/g, '')
      .replace(/\[NEEDS_REINFORCEMENT:\s*[^\]]+\]/g, '')
      .trim();

    const activeConcept = this.concepts[this.currentConceptIndex];
    this.callbacks.onMessage({
      role: 'assistant',
      content: cleanText,
      timestamp: Date.now(),
      conceptId: activeConcept?.conceptId,
    });
  }

  /**
   * $0 Token Cost 3-Layer Socratic State Machine for Standard/Normal Plan & Offline fallback.
   */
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

      // Layer 3 passed -> Concept is 100% verified!
      this.callbacks.onConceptVerified(concept.conceptId);
      this.advanceToNextConcept(
        `Awesome mastery on ${concept.conceptTitle}! I've marked that concept as verified.`
      );
      return;
    }

    // Student missed required zones -> Trigger Socratic hint or 3-strike fallback
    this.currentStrikes += 1;
    if (this.currentStrikes < 3) {
      const missingHint =
        evalResult.missingKeywords[0] ?? concept.coreFormulaOrLaw;
      this.emitAssistantSpeech(
        `You're on the right track, but think about how "${missingHint}" connects here. Hint: remember the analogy to ${concept.crossChapterAnalogy}. Try explaining that part again!`
      );
      return;
    }

    // 3 strikes reached -> Flag for reinforcement and advance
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

  /**
   * Emits assistant message to transcript and speaks aloud via Web Speech API Synthesis
   */
  private emitAssistantSpeech(text: string): void {
    const activeConcept = this.concepts[this.currentConceptIndex];
    this.callbacks.onMessage({
      role: 'assistant',
      content: text,
      timestamp: Date.now(),
      conceptId: activeConcept?.conceptId,
    });

    // Check if audio is muted or speech synthesis is unavailable
    if (this.isMuted || typeof window === 'undefined' || !window.speechSynthesis) {
      this.callbacks.onSpeechStart();
      setTimeout(() => {
        this.callbacks.onSpeechEnd();
      }, 700);
      return;
    }

    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 1.05;
      utterance.rate = 1.0;

      // Select natural English voice if present
      const voices = synth.getVoices();
      const naturalVoice =
        voices.find(
          (v) =>
            v.lang.startsWith('en') &&
            (v.name.includes('Natural') ||
              v.name.includes('Google') ||
              v.name.includes('Samantha') ||
              v.name.includes('English'))
        ) ?? voices.find((v) => v.lang.startsWith('en'));

      if (naturalVoice) {
        utterance.voice = naturalVoice;
      }

      utterance.onstart = () => {
        this.callbacks.onSpeechStart();
      };

      utterance.onend = () => {
        this.callbacks.onSpeechEnd();
      };

      utterance.onerror = () => {
        this.callbacks.onSpeechEnd();
      };

      synth.speak(utterance);
    } catch {
      // Fallback timer if speech synthesis throws
      this.callbacks.onSpeechStart();
      setTimeout(() => {
        this.callbacks.onSpeechEnd();
      }, 700);
    }
  }

  public stopSession(): void {
    this.isSessionActive = false;
    this.stopLiveListening();

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    this.callbacks.onSpeechEnd();
    this.callbacks.onStatusChange(CallStatus.FINISHED);
  }
}
