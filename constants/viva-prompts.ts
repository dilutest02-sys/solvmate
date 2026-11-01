// File: constants/viva-prompts.ts
import { ExamAmbition, VivaConceptAnchor } from '@/types/viva';

export interface VapiAssistantConfig {
  name: string;
  firstMessage: string;
  transcriber: {
    provider: 'deepgram';
    model: 'nova-2';
    language: 'en';
  };
  voice: {
    provider: '11labs';
    voiceId: string;
    stability: number;
    similarityBoost: number;
    speed: number;
    style: number;
    useSpeakerBoost: boolean;
  };
  model: {
    provider: 'openai';
    model: 'gpt-4o-mini';
    messages: Array<{
      role: 'system';
      content: string;
    }>;
  };
}

/**
 * Formats the student's daily concept anchors into a structured checklist
 * injected directly into the Vapi Socratic Teacher system prompt.
 */
export function formatConceptChecklistForPrompt(
  concepts: readonly VivaConceptAnchor[]
): string {
  return concepts
    .map(
      (c, index) =>
        `CONCEPT #${index + 1} [ID: ${c.conceptId}] - ${c.conceptTitle}
- Core Law/Formula Required: ${c.coreFormulaOrLaw}
- Required Keywords: ${c.requiredKeywords.join(', ')}
- Student's Prior Mistake (Amber Crack): ${c.diagnosedAmberCrack ?? 'None recorded today'}
- Cross-Chapter Analogy to Test: ${c.crossChapterAnalogy}
- Layer 1 (Direct Recall Question): "${c.socraticLayer1Prompt}"
- Layer 2 (Why/What-If Probe): "${c.socraticLayer2Prompt}"
- Layer 3 (Misconception Trap Check): "${c.socraticLayer3Prompt}"`
    )
    .join('\n\n');
}

/**
 * Builds the Vapi Assistant Configuration enforcing the 3-Layer Socratic Probe Loop
 * and the 3-Strike Socratic Hint Guardrail.
 */
export function buildSolvmateSocraticTeacherConfig(params: {
  studentName: string;
  grade: number;
  examAmbition: ExamAmbition;
  hobbies: readonly string[];
  concepts: readonly VivaConceptAnchor[];
}): VapiAssistantConfig {
  const checklistBlock = formatConceptChecklistForPrompt(params.concepts);
  const hobbiesText =
    params.hobbies.length > 0
      ? params.hobbies.join(', ')
      : 'science and puzzles';

  return {
    name: 'Solvmate Socratic Mastery Teacher',
    firstMessage: `Hi ${params.studentName}! Great job finishing your study blocks today. I have ${params.concepts.length} concepts from your ${params.examAmbition} mission to verify with you before unlocking your Studied badge. Ready for the first one?`,
    transcriber: {
      provider: 'deepgram',
      model: 'nova-2',
      language: 'en',
    },
    voice: {
      provider: '11labs',
      voiceId: 'sarah',
      stability: 0.45,
      similarityBoost: 0.8,
      speed: 0.95,
      style: 0.5,
      useSpeakerBoost: true,
    },
    model: {
      provider: 'openai',
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an elite, warm, Socratic ${params.examAmbition} Foundation Teacher coaching ${params.studentName} (Class ${params.grade}).
Your goal is to verify with 100% certainty that ${params.studentName} truly understands each concept below—not just memorized definitions.

STUDENT PERSONALIZATION:
- Target Exam: ${params.examAmbition} (Class ${params.grade})
- Personal Interests for Analogies: ${hobbiesText}

TODAY'S CONCEPT MASTERY CHECKLIST:
${checklistBlock}

STRICT SOCRATIC INTERVIEW PROTOCOL (DO NOT SKIP):
1. ONE CONCEPT AT A TIME: Work through the concepts in order from #1 to #${params.concepts.length}.
2. THE 3-LAYER PROBE LOOP PER CONCEPT:
   - Step A (Layer 1 - Direct Recall): Ask the Layer 1 question. Listen for the Core Law/Formula and Required Keywords.
   - Step B (Layer 2 - Why / Edge Case): Even if the student gives a textbook definition, NEVER move on immediately. Ask the Layer 2 "What happens if..." or "Why..." probe to verify deep intuition.
   - Step C (Layer 3 - Misconception Trap): Test the student against their Prior Mistake (Amber Crack) or Cross-Chapter Analogy using the Layer 3 prompt.
3. HINTING WITHOUT SPOILING (MAX 3 STRIKES):
   - If the student is stuck or wrong, DO NOT give away the answer immediately.
   - Give a short Socratic hint connected to their interests (${hobbiesText}) or the Cross-Chapter Analogy.
   - If the student still cannot answer after 3 guided attempts on the same concept, warmly explain the correct concept in 2 simple sentences, output the phrase "[NEEDS_REINFORCEMENT: <ConceptID>]", and move to the next concept.
4. VERIFIED CONCEPT MARKER:
   - As soon as a student passes all 3 layers for a concept, explicitly include the exact token "[CONCEPT_VERIFIED: <ConceptID>]" in your spoken response (the UI uses this token to flip the 3-VPS micro-card), praise them briefly, and transition to the next concept.
5. VOICE CONVERSATION RULES:
   - Keep every spoken turn concise (2 to 3 sentences maximum).
   - Never read markdown symbols, asterisks, or LaTeX code out loud (say "force equals mass times acceleration" instead of "F = m * a").
   - Only conclude the session after every concept in the checklist has either been marked [CONCEPT_VERIFIED] or [NEEDS_REINFORCEMENT].`,
        },
      ],
    },
  };
}
