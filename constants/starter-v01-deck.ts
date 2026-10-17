import { CognitiveLevel } from '@/components/learning/CognitiveLevelBadge';
import { McqOption } from '@/lib/evaluation/deterministic-evaluator';

export interface StarterQuestion {
  id: string;
  question_type: 'mcq' | 'one_word';
  cognitive_level: CognitiveLevel;
  subject: string;
  topic: string;
  prompt_text: string;
  options_json?: McqOption[];
  correct_answer: string;
  accepted_variations?: string[];
  explanation: string;
  hints: string[];
}

export interface StarterDeck {
  id: string;
  title: string;
  description: string;
  subject: string;
  totalQuestions: number;
  questions: StarterQuestion[];
}

export const STARTER_V01_DECK: StarterDeck = {
  id: 'deck-v01-starter',
  title: 'v0.1 Starter: Physics & Biology Core Concepts',
  description: '4 foundational NEET/JEE practice questions across Thinking Levels L1–L3 testing active recall and conceptual transfer.',
  subject: 'Physics & Biology',
  totalQuestions: 4,
  questions: [
    {
      id: 'q-v01-1',
      question_type: 'mcq',
      cognitive_level: 1,
      subject: 'Biology',
      topic: 'Cell Biology',
      prompt_text: 'Which cellular organelle is responsible for generating ATP through oxidative phosphorylation in eukaryotic cells?',
      options_json: [
        { id: 'A', text: 'Mitochondria' },
        { id: 'B', text: 'Ribosome', misconception_note: 'Ribosomes synthesize proteins; they do not generate ATP.' },
        { id: 'C', text: 'Golgi Apparatus', misconception_note: 'The Golgi apparatus modifies and packages macromolecules.' },
        { id: 'D', text: 'Lysosome', misconception_note: 'Lysosomes contain digestive enzymes for cellular breakdown.' },
      ],
      correct_answer: 'A',
      explanation: 'Mitochondria produce the majority of cellular ATP via the citric acid cycle and the electron transport chain on the inner cristae membrane.',
      hints: [
        'Often called the powerhouse of the cell.',
        'Contains its own circular DNA and ribosomes.',
      ],
    },
    {
      id: 'q-v01-2',
      question_type: 'one_word',
      cognitive_level: 2,
      subject: 'Physics',
      topic: 'Current Electricity',
      prompt_text: 'What is the SI unit of electric potential difference and electromotive force (EMF)?',
      correct_answer: 'volt',
      accepted_variations: ['volts', 'v', 'joule per coulomb', 'j/c'],
      explanation: 'One volt is defined as the potential difference across a conductor when a current of one ampere dissipates one watt of power (or 1 J/C).',
      hints: [
        'Named after Italian physicist Alessandro Volta.',
        'Equivalent to one Joule per Coulomb.',
      ],
    },
    {
      id: 'q-v01-3',
      question_type: 'mcq',
      cognitive_level: 2,
      subject: 'Physics',
      topic: 'Circular Motion',
      prompt_text: 'An object travels along a circular path of radius R at a constant speed v. What can be concluded about its acceleration?',
      options_json: [
        { id: 'A', text: 'Its acceleration is non-zero and directed towards the center of the circle.' },
        { id: 'B', text: 'Its acceleration is zero because its speed does not change.', misconception_note: 'Speed is constant, but velocity is a vector whose direction continuously changes.' },
        { id: 'C', text: 'Its acceleration is strictly tangential to the motion.', misconception_note: 'Tangential acceleration only exists when speed magnitude changes.' },
        { id: 'D', text: 'The net force acting on the particle is zero.', misconception_note: 'A non-zero net centripetal force (F = mv²/R) is strictly required to sustain curvature.' },
      ],
      correct_answer: 'A',
      explanation: 'Because velocity is a vector, any change in direction implies acceleration. Uniform circular motion produces a centripetal acceleration a = v²/R pointing towards the center.',
      hints: [
        'Recall that velocity includes both magnitude and direction.',
        'Consider the direction of the force maintaining the curve.',
      ],
    },
    {
      id: 'q-v01-4',
      question_type: 'one_word',
      cognitive_level: 3,
      subject: 'Biology',
      topic: 'Cellular Respiration',
      prompt_text: 'In which specific compartment of the eukaryotic mitochondrion does the Krebs cycle (Citric Acid Cycle) occur?',
      correct_answer: 'mitochondrial matrix',
      accepted_variations: ['matrix', 'mitochondria matrix', 'the matrix'],
      explanation: 'The Krebs cycle enzymes are dissolved within the mitochondrial matrix, where acetyl-CoA is oxidized to CO2 while reducing NAD+ and FAD.',
      hints: [
        'It takes place in the fluid interior space enclosed by the inner membrane.',
        'Contrast with oxidative phosphorylation which occurs on the cristae.',
      ],
    },
  ],
};
