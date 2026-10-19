/**
 * Student Study API & Session Engine Service.
 * Manages assigned decks retrieval, FSRS card persistence,
 * review queue updates (3-strike exit rule integration),
 * and automatic Concept Mastery Engine state transitions.
 * Fully supports Supabase with offline AsyncStorage fallback for Demo Mode.
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { MasteryStatus } from '@/types/database';
import { STARTER_V01_DECK } from '@/constants/starter-v01-deck';
import { McqOption } from '@/lib/evaluation/deterministic-evaluator';
import {
  createInitialFsrsCard,
  deriveFsrsRatingFromAttempt,
  FsrsCardState,
  FsrsRating,
  FsrsScheduleResult,
  scheduleFsrsCard,
} from '@/lib/fsrs/fsrs-scheduler';
import { createInitialReviewQueueEntry } from '@/lib/fsrs/review-queue-logic';
import {
  ConceptMasteryRecord,
  createInitialConceptMastery,
  evaluateConceptMasteryTransition,
  MasteryTransitionResult,
} from '@/lib/mastery/concept-mastery-engine';
import { fetchTeacherDecks, PRESEEDED_CHAPTER_LAWS_OF_MOTION } from '@/lib/api/decks';

export interface SessionQuestion {
  id: string;
  deck_id?: string;
  question_type: 'mcq' | 'one_word' | 'long_answer';
  cognitive_level: 1 | 2 | 3 | 4 | 5;
  subject: string;
  topic: string;
  prompt_text: string;
  options_json?: McqOption[];
  correct_answer: string;
  accepted_variations?: string[];
  explanation: string;
  hints: string[];
  concept_tags: string[];
  rubric_criteria?: Array<{ criterionText: string; maxPoints: number; conceptTag?: string }>;
}

export interface StudentDeckCardItem {
  id: string;
  title: string;
  description: string | null;
  deck_type: string;
  question_count: number;
  primary_concept_tag: string;
  mastery_status: MasteryStatus;
  due_cards_count: number;
  assigned_at?: string;
}

const STORAGE_KEY_STUDENT_FSRS = '@solvmate:student_card_fsrs';
const STORAGE_KEY_REVIEW_QUEUE = '@solvmate:review_queue';
const STORAGE_KEY_CONCEPT_MASTERY = '@solvmate:concept_mastery';
const STORAGE_KEY_DECK_QUESTIONS = '@solvmate:deck_questions';

// Seeded practice questions for Demo Deck 1 (Cell Division Concept Practice)
const DEMO_1_QUESTIONS: SessionQuestion[] = [
  {
    id: 'demo1-q1',
    deck_id: 'deck-demo-1',
    question_type: 'mcq',
    cognitive_level: 1,
    subject: 'Biology',
    topic: 'Cell Division',
    prompt_text: 'During which phase of mitosis do sister chromatids align along the equatorial plate of the cell?',
    options_json: [
      { id: 'A', text: 'Prophase', misconception_note: 'Prophase involves chromatin condensation and nuclear envelope breakdown.' },
      { id: 'B', text: 'Metaphase' },
      { id: 'C', text: 'Anaphase', misconception_note: 'In anaphase, sister chromatids pull apart toward opposite poles.' },
      { id: 'D', text: 'Telophase', misconception_note: 'Telophase involves nuclear envelope re-formation.' },
    ],
    correct_answer: 'B',
    explanation: 'In metaphase, spindle fibers attach to the kinetochores of chromosomes and align them along the metaphase (equatorial) plate.',
    hints: ['Think of "M" for Middle or Metaphase.', 'Occurs immediately before the chromatids are pulled apart.'],
    concept_tags: ['cell-division', 'mitosis-phases'],
  },
  {
    id: 'demo1-q2',
    deck_id: 'deck-demo-1',
    question_type: 'one_word',
    cognitive_level: 2,
    subject: 'Biology',
    topic: 'Cell Division',
    prompt_text: 'What protein structure forms on the centromere of chromatids where spindle microtubules attach during cell division?',
    correct_answer: 'kinetochore',
    accepted_variations: ['kinetochores', 'the kinetochore'],
    explanation: 'The kinetochore is a disc-shaped protein complex assembled on the centromeric DNA where spindle microtubules anchor.',
    hints: ['Starts with "kine-", meaning motion.', 'Attaches to spindle fibers.'],
    concept_tags: ['cell-division', 'spindle-apparatus'],
  },
  {
    id: 'demo1-q3',
    deck_id: 'deck-demo-1',
    question_type: 'mcq',
    cognitive_level: 3,
    subject: 'Biology',
    topic: 'Cell Division',
    prompt_text: 'A cancer drug inhibits microtubule depolymerization. At which mitotic checkpoint will treated dividing cells predominantly arrest?',
    options_json: [
      { id: 'A', text: 'G1/S Checkpoint', misconception_note: 'G1/S monitors DNA integrity and cell size prior to replication.' },
      { id: 'B', text: 'G2/M Checkpoint', misconception_note: 'G2/M checks that DNA replication is completely finished.' },
      { id: 'C', text: 'Spindle Assembly Checkpoint (SAC)' },
      { id: 'D', text: 'Cytokinesis Checkpoint', misconception_note: 'Cytokinesis occurs after chromosome segregation is complete.' },
    ],
    correct_answer: 'C',
    explanation: 'The Spindle Assembly Checkpoint (M-checkpoint) prevents anaphase entry until all kinetochores have proper bi-oriented microtubule tension.',
    hints: ['Check the checkpoint monitoring chromosome alignment and tension.', 'Often referred to as the M-checkpoint.'],
    concept_tags: ['cell-division', 'cell-cycle-checkpoints'],
  },
  {
    id: 'demo1-q4',
    deck_id: 'deck-demo-1',
    question_type: 'one_word',
    cognitive_level: 4,
    subject: 'Biology',
    topic: 'Cell Division',
    prompt_text: 'What is the term for the failure of homologous chromosomes or sister chromatids to separate properly during meiosis or mitosis?',
    correct_answer: 'nondisjunction',
    accepted_variations: ['non-disjunction', 'chromosome nondisjunction'],
    explanation: 'Nondisjunction leads to daughter cells with abnormal chromosome numbers (aneuploidy), such as trisomy 21.',
    hints: ['The prefix "non-" means lack of separation.', 'Direct cause of aneuploidy like Down Syndrome.'],
    concept_tags: ['cell-division', 'meiotic-errors'],
  },
];

// Seeded practice questions for Demo Deck 2 (Kinematics & Newton Laws Integration)
const DEMO_2_QUESTIONS: SessionQuestion[] = [
  {
    id: 'demo2-q1',
    deck_id: 'deck-demo-2',
    question_type: 'mcq',
    cognitive_level: 1,
    subject: 'Physics',
    topic: 'Mechanics',
    prompt_text: 'A body moves with uniform velocity. What is the net external force acting on it according to Newton\'s First Law?',
    options_json: [
      { id: 'A', text: 'Zero' },
      { id: 'B', text: 'Equal to its weight (mg)', misconception_note: 'Weight is balanced by the normal force; net force must be zero.' },
      { id: 'C', text: 'Proportional to its velocity', misconception_note: 'Force is proportional to acceleration (change in velocity), not velocity itself.' },
      { id: 'D', text: 'Constantly increasing', misconception_note: 'An increasing force would produce increasing acceleration.' },
    ],
    correct_answer: 'A',
    explanation: 'Newton\'s First Law states that a body remains at rest or moves with uniform velocity if and only if the net external force is zero.',
    hints: ['Uniform velocity means acceleration = 0.', 'Recall F_net = m * a.'],
    concept_tags: ['newton-laws', 'inertia'],
  },
  {
    id: 'demo2-q2',
    deck_id: 'deck-demo-2',
    question_type: 'one_word',
    cognitive_level: 2,
    subject: 'Physics',
    topic: 'Mechanics',
    prompt_text: 'A car accelerates uniformly from rest at 2 m/s² for 5 seconds. What is its final velocity in m/s?',
    correct_answer: '10',
    accepted_variations: ['10 m/s', '10m/s'],
    explanation: 'Using the kinematic relation v = u + at: with initial velocity u = 0, acceleration a = 2 m/s², and time t = 5 s, v = 0 + (2 * 5) = 10 m/s.',
    hints: ['Use the formula v = u + at.', 'Initial velocity u = 0.'],
    concept_tags: ['1d-kinematics', 'uniform-acceleration'],
  },
  {
    id: 'demo2-q3',
    deck_id: 'deck-demo-2',
    question_type: 'mcq',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Mechanics',
    prompt_text: 'A block of mass 4 kg rests on a rough horizontal surface with coefficient of static friction μ_s = 0.5. A horizontal force of 15 N is applied (take g = 10 m/s²). What is the frictional force exerted by the surface?',
    options_json: [
      { id: 'A', text: '20 N', misconception_note: '20 N is the MAXIMUM static friction (f_s,max = 0.5 * 40 = 20 N). Friction only matches the applied force until motion begins.' },
      { id: 'B', text: '15 N' },
      { id: 'C', text: '5 N', misconception_note: 'Friction is self-adjusting and matches the 15 N applied force completely.' },
      { id: 'D', text: '0 N', misconception_note: 'The surface exerts static friction to prevent sliding.' },
    ],
    correct_answer: 'B',
    explanation: 'The maximum static friction is f_s(max) = μ_s * N = 0.5 * (4 * 10) = 20 N. Since the applied force of 15 N is less than 20 N, static friction self-adjusts to exactly 15 N to maintain equilibrium.',
    hints: ['Static friction is a self-adjusting force.', 'Compare the applied force with the limiting friction.'],
    concept_tags: ['newton-laws', 'friction-equilibrium'],
  },
];

// Seeded practice questions for Lesson 1: Newton's Second Law
const LESSON_1_QUESTIONS: SessionQuestion[] = [
  {
    id: 'l1-q1',
    deck_id: 'deck-pool-lesson-1',
    question_type: 'mcq',
    cognitive_level: 1,
    subject: 'Physics',
    topic: "Newton's Second Law",
    prompt_text: "According to Newton's Second Law of Motion, which relationship correctly expresses net external force in terms of mass and linear acceleration?",
    options_json: [
      { id: 'A', text: 'F_net = m · a' },
      { id: 'B', text: 'F_net = m / a', misconception_note: 'Acceleration is inversely proportional to mass, but directly proportional to net force: a = F/m, which means F = ma.' },
      { id: 'C', text: 'F_net = m · v', misconception_note: 'm · v represents linear momentum (p), not net force.' },
      { id: 'D', text: 'F_net = 1/2 · m · a²', misconception_note: 'Do not confuse net force with kinematic displacement or kinetic energy formulas.' },
    ],
    correct_answer: 'A',
    explanation: "Newton's Second Law defines net force as the rate of change of linear momentum: F_net = dp/dt = m(dv/dt) = ma (for constant mass).",
    hints: ['Recall the fundamental SI formula relating force, mass, and acceleration.', 'Units: 1 Newton = 1 kg·m/s².'],
    concept_tags: ['concept-newton-2', 'newton-second-law'],
  },
  {
    id: 'l1-q2',
    deck_id: 'deck-pool-lesson-1',
    question_type: 'one_word',
    cognitive_level: 2,
    subject: 'Physics',
    topic: "Newton's Second Law",
    prompt_text: 'A constant horizontal force of 40 N acts on a crate of mass 8 kg resting on a frictionless surface. What is the acceleration of the crate in m/s²?',
    correct_answer: '5',
    accepted_variations: ['5 m/s^2', '5 m/s²', '5m/s2'],
    explanation: 'Using Newton\'s second law: a = F / m = 40 N / 8 kg = 5 m/s².',
    hints: ['Rearrange F = ma to solve for acceleration a: a = F / m.', 'Divide 40 by 8.'],
    concept_tags: ['concept-newton-2', 'linear-acceleration'],
  },
  {
    id: 'l1-q3',
    deck_id: 'deck-pool-lesson-1',
    question_type: 'mcq',
    cognitive_level: 3,
    subject: 'Physics',
    topic: "Newton's Second Law",
    prompt_text: 'A 60 kg student stands inside an elevator accelerating upward at 2 m/s² (take g = 10 m/s²). What apparent weight (normal force) does the floor scale read?',
    options_json: [
      { id: 'A', text: '600 N', misconception_note: '600 N is the static gravitational weight (mg). When accelerating upward, normal force must exceed gravity to provide net upward acceleration.' },
      { id: 'B', text: '720 N' },
      { id: 'C', text: '480 N', misconception_note: '480 N would occur if the elevator were accelerating downward: N = m(g - a).' },
      { id: 'D', text: '120 N', misconception_note: '120 N is only the net upward accelerating force (ma), not the total contact normal force.' },
    ],
    correct_answer: 'B',
    explanation: 'From the vertical free-body diagram: N - mg = ma => N = m(g + a) = 60 * (10 + 2) = 720 N.',
    hints: ['Draw the free-body diagram: upward normal force N, downward gravitational force mg.', 'Apply Newton\'s second law: N - mg = ma.'],
    concept_tags: ['concept-newton-2', 'apparent-weight'],
  },
  {
    id: 'l1-q4',
    deck_id: 'deck-pool-lesson-1',
    question_type: 'long_answer',
    cognitive_level: 4,
    subject: 'Physics',
    topic: "Newton's Second Law",
    prompt_text: "Two masses m₁ = 3 kg and m₂ = 2 kg are connected by a light inextensible cord over a frictionless, massless pulley (Atwood's machine). Taking g = 10 m/s², calculate the acceleration of the system and the tension in the cord. Show your step-by-step working.",
    correct_answer: 'Acceleration a = 2 m/s², Tension T = 24 N.',
    explanation: 'Step 1: Write equation for descending mass m₁: m₁g - T = m₁a => 30 - T = 3a.\nStep 2: Write equation for ascending mass m₂: T - m₂g = m₂a => T - 20 = 2a.\nStep 3: Add both equations to eliminate T: (30 - T) + (T - 20) = (3 + 2)a => 10 = 5a => a = 2 m/s².\nStep 4: Substitute a back into equation 2: T = 20 + 2(2) = 24 N.',
    hints: ['Set up Newton\'s 2nd law for each mass along its direction of motion.', 'Add the two equations to eliminate tension T and solve for acceleration a.'],
    concept_tags: ['concept-newton-2', 'connected-bodies'],
    rubric_criteria: [
      { criterionText: 'Correct free-body diagram equations for both masses', maxPoints: 2, conceptTag: 'concept-newton-2' },
      { criterionText: 'Elimination of tension to solve for acceleration a = 2 m/s²', maxPoints: 2, conceptTag: 'concept-newton-2' },
      { criterionText: 'Correct tension calculation T = 24 N with proper units', maxPoints: 2, conceptTag: 'concept-newton-2' },
    ],
  },
];

// Seeded practice questions for Lesson 2: Resolving Force Components
const LESSON_2_QUESTIONS: SessionQuestion[] = [
  {
    id: 'l2-q1',
    deck_id: 'deck-pool-lesson-2',
    question_type: 'mcq',
    cognitive_level: 2,
    subject: 'Physics',
    topic: 'Resolving Force Components',
    prompt_text: 'A block of mass m rests on a smooth plane inclined at angle θ to the horizontal. What is the component of gravitational force acting parallel down the incline?',
    options_json: [
      { id: 'A', text: 'mg · cos θ', misconception_note: 'mg · cos θ is the component perpendicular to the inclined plane, balanced by normal force.' },
      { id: 'B', text: 'mg · sin θ' },
      { id: 'C', text: 'mg · tan θ', misconception_note: 'tan θ arises in banking of curves or angle of repose, not direct resolution of gravity.' },
      { id: 'D', text: 'mg / sin θ', misconception_note: 'A vector component cannot have a magnitude greater than the hypotenuse mg.' },
    ],
    correct_answer: 'B',
    explanation: 'Resolving the vertical gravity vector mg into components: along the incline is mg · sin θ, and perpendicular into the surface is mg · cos θ.',
    hints: ['At θ = 0 (horizontal floor), the downhill force is 0; note sin(0) = 0.', 'Downhill is opposite to the incline angle relative to normal.'],
    concept_tags: ['concept-force-components', 'vector-resolution'],
  },
  {
    id: 'l2-q2',
    deck_id: 'deck-pool-lesson-2',
    question_type: 'one_word',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Resolving Force Components',
    prompt_text: 'A crate of weight 100 N is pulled along a flat horizontal floor by a cord exerting 50 N at an angle of 30° above the horizontal (sin 30° = 0.5, cos 30° = 0.866). What is the normal force N exerted by the floor in Newtons?',
    correct_answer: '75',
    accepted_variations: ['75 N', '75N'],
    explanation: 'In vertical equilibrium: N + F_pull · sin(30°) = W => N + 50(0.5) = 100 => N + 25 = 100 => N = 75 N.',
    hints: ['The upward vertical component of the pull reduces the normal force.', 'Vertical equilibrium: N + F_pull · sin θ = W.'],
    concept_tags: ['concept-force-components', 'equilibrium'],
  },
  {
    id: 'l2-q3',
    deck_id: 'deck-pool-lesson-2',
    question_type: 'long_answer',
    cognitive_level: 4,
    subject: 'Physics',
    topic: 'Resolving Force Components',
    prompt_text: 'A traffic light of mass 15 kg is suspended symmetrically by two cables, each making an angle of 45° with the horizontal ceiling. Determine the tension in each cable. (Take g = 10 m/s², sin 45° = cos 45° = 1/√2). Show your equations and calculations.',
    correct_answer: 'Tension T = (150 / √2) N ≈ 106.1 N in each cable.',
    explanation: 'Step 1: Identify forces at the central knot: weight mg = 15 kg * 10 m/s² = 150 N acting downward.\nStep 2: Each cable exerts upward component T · sin 45°.\nStep 3: Vertical equilibrium gives 2T · sin 45° = mg => 2T(1/√2) = 150 => √2 T = 150.\nStep 4: T = 150 / √2 = 75√2 N ≈ 106.1 N. Horizontal components cancel by symmetry (T · cos 45° = T · cos 45°).',
    hints: ['Due to symmetry, tension T in both cables is equal.', 'Equate the sum of upward vertical components to downward weight mg.'],
    concept_tags: ['concept-force-components', 'tension-vectors'],
    rubric_criteria: [
      { criterionText: 'State vertical equilibrium equation: 2T · sin 45° = mg', maxPoints: 2, conceptTag: 'concept-force-components' },
      { criterionText: 'Substitute weight mg = 150 N and sin 45° = 1/√2', maxPoints: 2, conceptTag: 'concept-force-components' },
      { criterionText: 'Calculate final tension T = 75√2 N (≈ 106.1 N) with units', maxPoints: 2, conceptTag: 'concept-force-components' },
    ],
  },
];

// Seeded practice questions for Lesson 3: Friction on Inclined Planes
const LESSON_3_QUESTIONS: SessionQuestion[] = [
  {
    id: 'l3-q1',
    deck_id: 'deck-pool-lesson-3',
    question_type: 'mcq',
    cognitive_level: 2,
    subject: 'Physics',
    topic: 'Friction on Inclined Planes',
    prompt_text: 'A block on a rough horizontal surface remains at rest when pushed with a horizontal force of 12 N. If the maximum limiting static friction is 20 N, what is the magnitude of the frictional force acting on the block?',
    options_json: [
      { id: 'A', text: '20 N', misconception_note: '20 N is the MAXIMUM limiting friction. Static friction is self-adjusting and matches the applied force until motion commences.' },
      { id: 'B', text: '12 N' },
      { id: 'C', text: '8 N', misconception_note: 'Friction does not subtract from the limiting value; it exactly balances the applied force.' },
      { id: 'D', text: '0 N', misconception_note: 'If friction were zero, the block would accelerate under the 12 N force.' },
    ],
    correct_answer: 'B',
    explanation: 'Static friction is self-adjusting. As long as the applied force does not exceed the limiting friction f_s(max), f_s exactly equals the applied force to maintain equilibrium (12 N).',
    hints: ['Static friction self-adjusts to balance applied force.', 'The block remains at rest, so net horizontal force must be zero.'],
    concept_tags: ['concept-friction-inclined', 'static-friction'],
  },
  {
    id: 'l3-q2',
    deck_id: 'deck-pool-lesson-3',
    question_type: 'one_word',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Friction on Inclined Planes',
    prompt_text: 'A block on an incline begins to slide when the angle of inclination reaches 45°. What is the coefficient of static friction μ_s between the block and the incline?',
    correct_answer: '1',
    accepted_variations: ['1.0', '1.00'],
    explanation: 'At the angle of repose θ, mg · sin θ = μ_s · mg · cos θ => μ_s = tan θ. Here θ = 45°, so μ_s = tan 45° = 1.0.',
    hints: ['At the angle of repose, μ_s = tan θ.', 'Calculate tan(45°).'],
    concept_tags: ['concept-friction-inclined', 'angle-of-repose'],
  },
  {
    id: 'l3-q3',
    deck_id: 'deck-pool-lesson-3',
    question_type: 'mcq',
    cognitive_level: 4,
    subject: 'Physics',
    topic: 'Friction on Inclined Planes',
    prompt_text: 'A block slides down an incline of angle 30° at CONSTANT velocity. What is the coefficient of kinetic friction μ_k?',
    options_json: [
      { id: 'A', text: '1 / √3' },
      { id: 'B', text: '√3', misconception_note: '√3 is tan 60°, not tan 30°.' },
      { id: 'C', text: '0.5', misconception_note: '0.5 is sin 30°, but kinetic friction coefficient equals tan θ for constant velocity.' },
      { id: 'D', text: '0', misconception_note: 'Zero friction would result in continuous downward acceleration (g sin 30°).' },
    ],
    correct_answer: 'A',
    explanation: 'Constant velocity means acceleration a = 0. Forces along the incline balance: mg · sin θ = μ_k · mg · cos θ => μ_k = tan θ = tan 30° = 1/√3 ≈ 0.577.',
    hints: ['Constant velocity implies net force along the incline is 0.', 'Balance component of gravity mg sin θ against kinetic friction f_k = μ_k mg cos θ.'],
    concept_tags: ['concept-friction-inclined', 'kinetic-friction'],
  },
];

// Seeded questions for Cumulative Quiz (Lessons 1..2)
const CUMUL_2_QUESTIONS: SessionQuestion[] = [
  {
    id: 'c2-q1',
    deck_id: 'deck-pool-cumul-2',
    question_type: 'mcq',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Mechanics Integration',
    prompt_text: 'A 10 kg block is pulled up a smooth 30° incline by a constant force F = 80 N parallel to the incline (take g = 10 m/s², sin 30° = 0.5). What is the acceleration of the block up the plane?',
    options_json: [
      { id: 'A', text: '3 m/s²' },
      { id: 'B', text: '8 m/s²', misconception_note: '8 m/s² ignores the opposing component of gravity: F_net = F - mg sin θ, not just F.', linked_concept_id: 'concept-force-components' },
      { id: 'C', text: '5 m/s²', misconception_note: '5 m/s² is the gravitational downhill acceleration (g sin 30°), not the net acceleration.', linked_concept_id: 'concept-force-components' },
      { id: 'D', text: '13 m/s²', misconception_note: 'Gravity opposes upward motion and must be subtracted, not added.', linked_concept_id: 'concept-newton-2' },
    ],
    correct_answer: 'A',
    explanation: 'Downhill gravity component is mg · sin 30° = 10 * 10 * 0.5 = 50 N. Net force parallel to incline is F_net = 80 - 50 = 30 N. Acceleration a = F_net / m = 30 / 10 = 3 m/s².',
    hints: ['Calculate the downhill component of gravity mg sin θ first.', 'Find net force F_net = F_pull - mg sin θ, then apply a = F_net / m.'],
    concept_tags: ['concept-newton-2', 'concept-force-components'],
  },
  {
    id: 'c2-q2',
    deck_id: 'deck-pool-cumul-2',
    question_type: 'one_word',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Mechanics Integration',
    prompt_text: 'A force of 100 N acts at 60° to the horizontal on a 5 kg mass resting on a frictionless table (cos 60° = 0.5, sin 60° = 0.866). What is the horizontal acceleration of the mass in m/s²?',
    correct_answer: '10',
    accepted_variations: ['10 m/s^2', '10 m/s²', '10m/s2'],
    explanation: 'Horizontal component of force is F_x = 100 · cos 60° = 100 * 0.5 = 50 N. Acceleration a_x = F_x / m = 50 / 5 = 10 m/s².',
    hints: ['Only the horizontal component F cos θ causes horizontal acceleration.', 'Divide F cos 60° by mass (5 kg).'],
    concept_tags: ['concept-newton-2', 'concept-force-components'],
  },
  {
    id: 'c2-q3',
    deck_id: 'deck-pool-cumul-2',
    question_type: 'long_answer',
    cognitive_level: 4,
    subject: 'Physics',
    topic: 'Mechanics Integration',
    prompt_text: 'A mass m₁ = 4 kg rests on a frictionless plane inclined at 30° to the horizontal. It is connected by a light cord over a frictionless pulley at the peak of the incline to a hanging mass m₂ = 6 kg. Taking g = 10 m/s², determine the acceleration of the system and the tension in the cord. Show complete working.',
    correct_answer: 'Acceleration a = 4 m/s², Tension T = 36 N.',
    explanation: 'Step 1: Downhill gravity component on m₁ is m₁g sin 30° = 4 * 10 * 0.5 = 20 N.\nStep 2: Downward gravity on m₂ is m₂g = 6 * 10 = 60 N.\nStep 3: Equation for m₂ (descending): 60 - T = 6a.\nStep 4: Equation for m₁ (ascending incline): T - 20 = 4a.\nStep 5: Add equations: 60 - 20 = (6 + 4)a => 40 = 10a => a = 4 m/s².\nStep 6: Tension T = 20 + 4(4) = 36 N.',
    hints: ['Determine which mass drives the motion by comparing m₂g with m₁g sin 30°.', 'Set up coupled equations for both bodies.'],
    concept_tags: ['concept-newton-2', 'concept-force-components'],
    rubric_criteria: [
      { criterionText: 'Resolve incline component m₁g sin 30° = 20 N', maxPoints: 2, conceptTag: 'concept-force-components' },
      { criterionText: 'Formulate coupled Newton equations and solve a = 4 m/s²', maxPoints: 2, conceptTag: 'concept-newton-2' },
      { criterionText: 'Calculate cord tension T = 36 N with units', maxPoints: 2, conceptTag: 'concept-newton-2' },
    ],
  },
];

// Seeded questions for Cumulative Quiz (Lessons 1..3)
const CUMUL_3_QUESTIONS: SessionQuestion[] = [
  {
    id: 'c3-q1',
    deck_id: 'deck-pool-cumul-3',
    question_type: 'mcq',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Mechanics Comprehensive Integration',
    prompt_text: 'A 4 kg block rests on a rough incline of angle 37° (sin 37° = 0.6, cos 37° = 0.8, g = 10 m/s²). If μ_s = 0.5, what minimum force F applied PARALLEL UP the incline is required to prevent the block from slipping downward?',
    options_json: [
      { id: 'A', text: '8 N' },
      { id: 'B', text: '24 N', misconception_note: '24 N is the gravitational downhill component (mg sin θ = 24 N). Friction helps prevent downward slip and reduces the required force.', linked_concept_id: 'concept-friction-inclined' },
      { id: 'C', text: '16 N', misconception_note: '16 N is the maximum static friction force (μ_s mg cos θ = 0.5 * 32 = 16 N). The minimum required force is 24 - 16 = 8 N.', linked_concept_id: 'concept-friction-inclined' },
      { id: 'D', text: '40 N', misconception_note: '40 N is the total weight of the block (mg).', linked_concept_id: 'concept-force-components' },
    ],
    correct_answer: 'A',
    explanation: 'Downhill gravity component: mg sin 37° = 4 * 10 * 0.6 = 24 N. Normal force N = mg cos 37° = 4 * 10 * 0.8 = 32 N. Maximum static friction opposing downward slip: f_s(max) = μ_s N = 0.5 * 32 = 16 N up the incline. For impending downward slip: F_min + f_s(max) = mg sin θ => F_min + 16 = 24 => F_min = 8 N.',
    hints: ['Static friction acts UP the incline to prevent the block from sliding down.', 'Equate uphill forces (F + f_s) to downhill gravity component mg sin θ.'],
    concept_tags: ['concept-newton-2', 'concept-force-components', 'concept-friction-inclined'],
  },
  {
    id: 'c3-q2',
    deck_id: 'deck-pool-cumul-3',
    question_type: 'one_word',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Mechanics Comprehensive Integration',
    prompt_text: 'A horizontal force of 60 N pushes a 5 kg block against a rough horizontal floor with μ_k = 0.4 (take g = 10 m/s²). What is the resulting acceleration in m/s²?',
    correct_answer: '8',
    accepted_variations: ['8 m/s^2', '8 m/s²', '8m/s2'],
    explanation: 'Normal force N = mg = 50 N. Kinetic friction f_k = μ_k N = 0.4 * 50 = 20 N. Net horizontal force F_net = 60 - 20 = 40 N. Acceleration a = F_net / m = 40 / 5 = 8 m/s².',
    hints: ['Compute normal force and kinetic friction.', 'F_net = F_push - f_k, then divide by mass.'],
    concept_tags: ['concept-newton-2', 'concept-friction-inclined'],
  },
  {
    id: 'c3-q3',
    deck_id: 'deck-pool-cumul-3',
    question_type: 'long_answer',
    cognitive_level: 4,
    subject: 'Physics',
    topic: 'Mechanics Comprehensive Integration',
    prompt_text: 'A block of mass M = 10 kg is placed on a rough horizontal surface with coefficient of kinetic friction μ_k = 0.2. It is connected by a light cord over a frictionless pulley to a hanging mass m = 5 kg. Taking g = 10 m/s², calculate the acceleration of the system and the tension in the cord. Show your complete step-by-step working.',
    correct_answer: 'Acceleration a = 2 m/s², Tension T = 40 N.',
    explanation: 'Step 1: Normal force on mass M on the table: N = Mg = 10 * 10 = 100 N.\nStep 2: Kinetic friction opposing motion of M: f_k = μ_k N = 0.2 * 100 = 20 N.\nStep 3: Equation of motion for M: T - f_k = Ma => T - 20 = 10a.\nStep 4: Equation of motion for hanging mass m: mg - T = ma => 50 - T = 5a.\nStep 5: Add both equations: 50 - 20 = (10 + 5)a => 30 = 15a => a = 2 m/s².\nStep 6: Substitute a into equation 3: T = 20 + 10(2) = 40 N.',
    hints: ['Calculate kinetic friction on the table first: f_k = μ_k Mg.', 'Set up Newton\'s 2nd law for the horizontal block and the vertical hanging mass.'],
    concept_tags: ['concept-newton-2', 'concept-force-components', 'concept-friction-inclined'],
    rubric_criteria: [
      { criterionText: 'Calculate friction on the table: f_k = 20 N', maxPoints: 2, conceptTag: 'concept-friction-inclined' },
      { criterionText: 'Set up coupled equations and solve acceleration a = 2 m/s²', maxPoints: 2, conceptTag: 'concept-newton-2' },
      { criterionText: 'Solve tension T = 40 N with units', maxPoints: 2, conceptTag: 'concept-force-components' },
    ],
  },
];

// Seeded questions for Custom Practice Pack: Weekend Friction & Inclines Mastery Pack
const FRICTION_BOOSTER_QUESTIONS: SessionQuestion[] = [
  {
    id: 'fb-q1',
    deck_id: 'deck-pack-friction-booster',
    question_type: 'mcq',
    cognitive_level: 2,
    subject: 'Physics',
    topic: 'Friction Mastery',
    prompt_text: 'A 2 kg book is pressed horizontally against a vertical wall with a force of 50 N. If μ_s = 0.5 (take g = 10 m/s²), does the book slip, and what is the frictional force?',
    options_json: [
      { id: 'A', text: 'Does not slip; friction = 20 N' },
      { id: 'B', text: 'Does not slip; friction = 25 N', misconception_note: '25 N is the LIMITING static friction (μ_s · N = 0.5 · 50 = 25 N). Since the book\'s weight is 20 N, static friction only needs to be 20 N to maintain equilibrium.' },
      { id: 'C', text: 'Slips downward; friction = 10 N', misconception_note: 'The limiting friction 25 N exceeds the weight 20 N, so the book does not slip.' },
      { id: 'D', text: 'Slips upward; friction = 25 N', misconception_note: 'Friction opposes impending relative motion, which is downward due to gravity.' },
    ],
    correct_answer: 'A',
    explanation: 'Normal force N = 50 N. Maximum static friction is f_s(max) = μ_s · N = 0.5 * 50 = 25 N. The downward gravitational force is W = mg = 2 * 10 = 20 N. Since W (20 N) <= f_s(max) (25 N), the book remains in equilibrium and friction equals exactly 20 N upward.',
    hints: ['Identify the normal force (the horizontal press against the wall).', 'Compare weight mg with maximum static friction μ_s N.'],
    concept_tags: ['concept-friction-inclined', 'concept-force-components'],
  },
  {
    id: 'fb-q2',
    deck_id: 'deck-pack-friction-booster',
    question_type: 'one_word',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Friction Mastery',
    prompt_text: 'A block of mass 10 kg rests on a rough horizontal floor with μ_k = 0.3. A horizontal force of 50 N pulls the block (take g = 10 m/s²). What is the acceleration of the block in m/s²?',
    correct_answer: '2',
    accepted_variations: ['2 m/s^2', '2 m/s²', '2m/s2'],
    explanation: 'Normal force N = mg = 100 N. Kinetic friction f_k = μ_k · N = 0.3 * 100 = 30 N. Net force F_net = F - f_k = 50 - 30 = 20 N. Acceleration a = F_net / m = 20 / 10 = 2 m/s².',
    hints: ['Compute kinetic friction f_k = μ_k mg.', 'F_net = F_applied - f_k, then a = F_net / m.'],
    concept_tags: ['concept-friction-inclined', 'concept-newton-2'],
  },
  {
    id: 'fb-q3',
    deck_id: 'deck-pack-friction-booster',
    question_type: 'long_answer',
    cognitive_level: 4,
    subject: 'Physics',
    topic: 'Friction Mastery',
    prompt_text: 'A 5 kg block is projected UP a rough 37° inclined plane with an initial speed of 10 m/s. The coefficient of kinetic friction is μ_k = 0.25 (take g = 10 m/s², sin 37° = 0.6, cos 37° = 0.8). Calculate the deceleration of the block as it slides up, and the distance it travels before momentarily stopping. Show your complete working.',
    correct_answer: 'Deceleration a = 8 m/s², Distance d = 6.25 m.',
    explanation: 'Step 1: As block moves up, both gravity component and kinetic friction act DOWN the plane.\nStep 2: Downward gravity component: mg sin 37° = 5 * 10 * 0.6 = 30 N.\nStep 3: Normal force: N = mg cos 37° = 5 * 10 * 0.8 = 40 N.\nStep 4: Kinetic friction: f_k = μ_k N = 0.25 * 40 = 10 N.\nStep 5: Total retarding force = 30 + 10 = 40 N. Deceleration a = 40 / 5 = 8 m/s².\nStep 6: Using v² = u² - 2as with final speed v = 0: 0 = 10² - 2(8)s => 16s = 100 => s = 6.25 m.',
    hints: ['Both gravity and friction oppose upward motion during the ascent.', 'Use v² = u² - 2as to find the stopping distance.'],
    concept_tags: ['concept-friction-inclined', 'concept-force-components'],
    rubric_criteria: [
      { criterionText: 'Calculate retarding forces: mg sin θ = 30 N and f_k = 10 N', maxPoints: 2, conceptTag: 'concept-friction-inclined' },
      { criterionText: 'Determine upward deceleration a = 8 m/s²', maxPoints: 2, conceptTag: 'concept-newton-2' },
      { criterionText: 'Apply kinematic relation to obtain distance s = 6.25 m', maxPoints: 2, conceptTag: 'concept-force-components' },
    ],
  },
];

/**
 * Loads student concept mastery map from AsyncStorage.
 */
export async function getStoredMasteryMap(): Promise<Record<string, ConceptMasteryRecord>> {
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_CONCEPT_MASTERY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Saves student concept mastery map to AsyncStorage.
 */
async function saveStoredMasteryMap(map: Record<string, ConceptMasteryRecord>): Promise<void> {
  try {
    await appStorage.setItem(STORAGE_KEY_CONCEPT_MASTERY, JSON.stringify(map));
  } catch (err) {
    console.warn('[StudyAPI] Error saving mastery map:', err);
  }
}

/**
 * Loads student FSRS cards map from AsyncStorage.
 */
export async function getStoredFsrsCards(): Promise<Record<string, FsrsCardState>> {
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_STUDENT_FSRS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Saves student FSRS cards map to AsyncStorage.
 */
async function saveStoredFsrsCards(cards: Record<string, FsrsCardState>): Promise<void> {
  try {
    await appStorage.setItem(STORAGE_KEY_STUDENT_FSRS, JSON.stringify(cards));
  } catch (err) {
    console.warn('[StudyAPI] Error saving FSRS cards:', err);
  }
}

/**
 * Fetches all assigned decks for a student, decorated with their concept mastery
 * status, question count, and due FSRS card counts.
 */
export async function fetchStudentAssignedDecks(
  studentId: string
): Promise<StudentDeckCardItem[]> {
  const masteryMap = await getStoredMasteryMap();
  const fsrsCards = await getStoredFsrsCards();
  const now = new Date().toISOString();

  // 1. Try Supabase
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('student_assigned_decks')
        .select('id, deck_id, assigned_at, decks(*)')
        .eq('student_id', studentId);

      if (!error && data && data.length > 0) {
        return data.map((item) => {
          const d = item.decks as any;
          const tag = d?.concept_id || d?.title?.split(' ')[0]?.toLowerCase() || 'general';
          const mastery = masteryMap[tag]?.status || 'not_assessed';

          return {
            id: d.id,
            title: d.title,
            description: d.description,
            deck_type: d.deck_type,
            question_count: 5,
            primary_concept_tag: tag,
            mastery_status: mastery,
            due_cards_count: 0,
            assigned_at: item.assigned_at,
          };
        });
      }
    } catch (err) {
      console.warn('[StudyAPI] Supabase assigned decks error, using local fallback:', err);
    }
  }

  // 2. Fallback to local teacher decks assigned to this student or demo student
  const allDecks = await fetchTeacherDecks();
  const relevantDecks = allDecks.filter(
    (d) =>
      !d.assigned_student_ids ||
      d.assigned_student_ids.length === 0 ||
      d.assigned_student_ids.includes(studentId) ||
      d.assigned_student_ids.includes('demo-student-uuid')
  );

  return relevantDecks.map((d) => {
    let tag = 'general';
    if (d.concept_id) {
      tag = d.concept_id;
    } else if (d.title.toLowerCase().includes('cell')) {
      tag = 'cell-division';
    } else if (d.title.toLowerCase().includes('kinematics')) {
      tag = 'mechanics';
    } else if (d.title.toLowerCase().includes('newton')) {
      tag = 'concept-newton-2';
    } else if (d.title.toLowerCase().includes('resolving') || d.title.toLowerCase().includes('component')) {
      tag = 'concept-force-components';
    } else if (d.title.toLowerCase().includes('friction')) {
      tag = 'concept-friction-inclined';
    }

    const mastery = masteryMap[tag]?.status || 'not_assessed';

    // Count due cards matching this deck prefix
    const dueCount = Object.entries(fsrsCards).filter(([qId, card]) => {
      return card.due_date && card.due_date <= now && qId.startsWith(d.id);
    }).length;

    return {
      id: d.id,
      title: d.title,
      description: d.description,
      deck_type: d.deck_type,
      question_count: d.question_count > 0 ? d.question_count : 4,
      primary_concept_tag: tag,
      mastery_status: mastery,
      due_cards_count: dueCount,
      assigned_at: d.created_at,
    };
  });
}

export interface ChapterConceptMasteryItem {
  id: string;
  chapter_id: string;
  title: string;
  sequence_order: number;
  summary: string;
  status: MasteryStatus;
  accuracy_score: number;
  total_attempts: number;
}

/**
 * Fetches all concepts for a chapter along with the student's live mastery status.
 */
export async function fetchChapterConceptsWithMastery(
  studentId: string,
  chapterId: string = 'chapter-laws-of-motion'
): Promise<ChapterConceptMasteryItem[]> {
  const chapter = PRESEEDED_CHAPTER_LAWS_OF_MOTION;
  const masteryMap = await getStoredMasteryMap();

  return chapter.concepts.map((concept) => {
    const rec =
      masteryMap[concept.id] ||
      masteryMap[concept.title.toLowerCase().replace(/\s+/g, '-')] ||
      null;

    return {
      id: concept.id,
      chapter_id: concept.chapter_id,
      title: concept.title,
      sequence_order: concept.sequence_order,
      summary: concept.summary || '',
      status: rec?.status || 'not_assessed',
      accuracy_score: rec?.accuracy_score || 0,
      total_attempts: rec?.total_attempts || 0,
    };
  });
}

/**
 * Returns the total number of FSRS cards currently due for review for a student.
 */
export async function fetchDueFsrsCardCount(studentId: string): Promise<number> {
  const now = new Date().toISOString();

  // Try Supabase first
  if (isSupabaseConfigured) {
    try {
      const { count, error } = await supabase
        .from('student_card_fsrs')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', studentId)
        .lte('due_date', now);

      if (!error && typeof count === 'number') {
        return count;
      }
    } catch (err) {
      console.warn('[StudyAPI] Supabase fetchDueFsrsCardCount error, checking local:', err);
    }
  }

  // Fallback to local store
  const fsrsCards = await getStoredFsrsCards();
  const due = Object.values(fsrsCards).filter(
    (card) => card.due_date && card.due_date <= now
  );
  return due.length;
}

/**
 * Fetches all questions for a specific deck session.
 * Seamlessly resolves starter deck, pre-seeded demo decks, and custom teacher-imported decks.
 */
export async function fetchDeckQuestions(deckId: string): Promise<SessionQuestion[]> {
  // 1. Starter v0.1 Deck
  if (deckId === 'deck-v01-starter') {
    return STARTER_V01_DECK.questions.map((q) => ({
      ...q,
      concept_tags: [q.topic.toLowerCase().replace(/\s+/g, '-')],
    }));
  }

  // 2. Pre-seeded Demo Deck 1 (Cell Division Practice)
  if (deckId === 'deck-demo-1') {
    return DEMO_1_QUESTIONS;
  }

  // 3. Pre-seeded Demo Deck 2 (Kinematics & Newton Laws Integration)
  if (deckId === 'deck-demo-2') {
    return DEMO_2_QUESTIONS;
  }

  // 4. Pre-seeded Laws of Motion Lesson Pools & Quizzes
  if (deckId === 'deck-pool-lesson-1') {
    return LESSON_1_QUESTIONS;
  }
  if (deckId === 'deck-pool-lesson-2') {
    return LESSON_2_QUESTIONS;
  }
  if (deckId === 'deck-pool-lesson-3') {
    return LESSON_3_QUESTIONS;
  }
  if (deckId === 'deck-pool-cumul-2') {
    return CUMUL_2_QUESTIONS;
  }
  if (deckId === 'deck-pool-cumul-3') {
    return CUMUL_3_QUESTIONS;
  }
  if (deckId === 'deck-pack-friction-booster') {
    return FRICTION_BOOSTER_QUESTIONS;
  }

  // 4. Try Supabase questions table
  if (isSupabaseConfigured) {
    try {
    const { data, error } = await supabase
      .from('questions')
      .select('*, question_concepts(tag_label), question_rubric_criteria(criterion_text, max_points, concept_tag)')
      .eq('deck_id', deckId)
      .order('sort_order', { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((row: any) => {
        const concepts = Array.isArray(row.question_concepts)
          ? row.question_concepts.map((c: any) => c.tag_label)
          : [];

        const rubrics = Array.isArray(row.question_rubric_criteria)
          ? row.question_rubric_criteria.map((r: any) => ({
              criterionText: r.criterion_text,
              maxPoints: r.max_points,
              conceptTag: r.concept_tag,
            }))
          : [];

        return {
          id: row.id,
          deck_id: row.deck_id,
          question_type: row.question_type,
          cognitive_level: row.cognitive_level || 1,
          subject: 'General',
          topic: concepts[0] || 'Core',
          prompt_text: row.prompt_text,
          options_json: row.options_json || [],
          correct_answer: row.correct_answer,
          accepted_variations: row.accepted_variations || [],
          explanation: row.explanation || '',
          hints: row.hints || [],
          concept_tags: concepts,
          rubric_criteria: rubrics,
        };
      });
    }
    } catch (err) {
      console.warn('[StudyAPI] Supabase questions fetch error, checking local store:', err);
    }
  }

  // 5. Check local parsed questions from pipe importer
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_DECK_QUESTIONS);
    if (raw) {
      const qMap = JSON.parse(raw);
      const parsedRows = qMap[deckId];
      if (Array.isArray(parsedRows) && parsedRows.length > 0) {
        return parsedRows.map((row, idx) => ({
          id: `${deckId}-q-${idx + 1}`,
          deck_id: deckId,
          question_type: row.questionType,
          cognitive_level: row.thinkingLevel as 1 | 2 | 3 | 4 | 5,
          subject: 'Custom Deck',
          topic: row.conceptTags[0] || 'Practice',
          prompt_text: row.promptText,
          options_json:
            row.questionType === 'mcq'
              ? row.options.map((opt: string, i: number) => ({
                  id: String.fromCharCode(65 + i),
                  text: opt,
                }))
              : [],
          correct_answer: row.correctAnswer,
          accepted_variations: row.questionType === 'one_word' ? row.options : [],
          explanation: row.explanation,
          hints: row.hints,
          concept_tags: row.conceptTags,
          rubric_criteria: row.rubricCriteria,
        }));
      }
    }
  } catch (e) {
    console.warn('[StudyAPI] Error reading local deck questions:', e);
  }

  // 6. Final fallback: return starter questions so session is always playable
  return STARTER_V01_DECK.questions.map((q) => ({
    ...q,
    concept_tags: [q.topic.toLowerCase().replace(/\s+/g, '-')],
  }));
}

/**
 * Look up any question by its ID across all seeded pools, starter deck, or local stored questions.
 */
export async function fetchQuestionById(questionId: string): Promise<SessionQuestion | null> {
  const allStaticQuestions: SessionQuestion[] = [
    ...STARTER_V01_DECK.questions.map((q) => ({
      ...q,
      concept_tags: [q.topic.toLowerCase().replace(/\s+/g, '-')],
    })),
    ...DEMO_1_QUESTIONS,
    ...DEMO_2_QUESTIONS,
    ...LESSON_1_QUESTIONS,
    ...LESSON_2_QUESTIONS,
    ...LESSON_3_QUESTIONS,
    ...CUMUL_2_QUESTIONS,
    ...CUMUL_3_QUESTIONS,
    ...FRICTION_BOOSTER_QUESTIONS,
  ];

  const staticMatch = allStaticQuestions.find((q) => q.id === questionId);
  if (staticMatch) return staticMatch;

  // Check local parsed questions
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_DECK_QUESTIONS);
    if (raw) {
      const qMap = JSON.parse(raw);
      for (const deckId of Object.keys(qMap)) {
        const rows = qMap[deckId];
        if (Array.isArray(rows)) {
          const matchIdx = rows.findIndex((_, idx) => `${deckId}-q-${idx + 1}` === questionId);
          if (matchIdx >= 0) {
            const row = rows[matchIdx];
            return {
              id: questionId,
              deck_id: deckId,
              question_type: row.questionType,
              cognitive_level: row.thinkingLevel as 1 | 2 | 3 | 4 | 5,
              subject: 'Custom Deck',
              topic: row.conceptTags?.[0] || 'Practice',
              prompt_text: row.promptText,
              options_json:
                row.questionType === 'mcq'
                  ? row.options.map((opt: string, i: number) => ({
                      id: String.fromCharCode(65 + i),
                      text: opt,
                    }))
                  : [],
              correct_answer: row.correctAnswer,
              accepted_variations: row.questionType === 'one_word' ? row.options : [],
              explanation: row.explanation,
              hints: row.hints || [],
              concept_tags: row.conceptTags || [],
              rubric_criteria: row.rubricCriteria,
            };
          }
        }
      }
    }
  } catch (err) {
    console.warn('[StudyAPI] Error searching local questions:', err);
  }

  // Check Supabase if configured
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('*, question_concepts(tag_label), question_rubric_criteria(criterion_text, max_points, concept_tag)')
        .eq('id', questionId)
        .single();

      if (!error && data) {
        const concepts = Array.isArray(data.question_concepts)
          ? data.question_concepts.map((c: any) => c.tag_label)
          : [];
        const rubrics = Array.isArray(data.question_rubric_criteria)
          ? data.question_rubric_criteria.map((r: any) => ({
              criterionText: r.criterion_text,
              maxPoints: r.max_points,
              conceptTag: r.concept_tag,
            }))
          : [];

        return {
          id: data.id,
          deck_id: data.deck_id,
          question_type: data.question_type,
          cognitive_level: (data.cognitive_level as 1 | 2 | 3 | 4 | 5) || 1,
          subject: 'General',
          topic: concepts[0] || 'Core',
          prompt_text: data.prompt_text,
          options_json: (data.options_json as any) || [],
          correct_answer: data.correct_answer,
          accepted_variations: data.accepted_variations || [],
          explanation: data.explanation || '',
          hints: data.hints || [],
          concept_tags: concepts,
          rubric_criteria: rubrics,
        };
      }
    } catch (err) {
      console.warn('[StudyAPI] Supabase question lookup error:', err);
    }
  }

  return null;
}

/**
 * Fetches an existing FSRS card state for a student and question.
 */
export async function fetchQuestionFsrsCard(
  studentId: string,
  questionId: string
): Promise<FsrsCardState | null> {
  // Check local store first
  const fsrsCards = await getStoredFsrsCards();
  const cardKey = `${studentId}:${questionId}`;
  if (fsrsCards[cardKey]) {
    return fsrsCards[cardKey];
  }

  // Try Supabase
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('student_card_fsrs')
        .select('*')
        .eq('student_id', studentId)
        .eq('question_id', questionId)
        .maybeSingle();

      if (!error && data) {
        return {
          stability: data.stability,
          difficulty: data.difficulty,
          elapsed_days: data.elapsed_days,
          scheduled_days: data.scheduled_days,
          reps: data.reps,
          lapses: data.lapses,
          state: data.state as any,
          last_review: data.last_review,
          due_date: data.due_date,
        };
      }
    } catch (err) {
      console.warn('[StudyAPI] Supabase fetchQuestionFsrsCard error:', err);
    }
  }

  return null;
}

export interface RecordAttemptParams {
  studentId: string;
  question: SessionQuestion;
  rating: FsrsRating;
  isCorrect: boolean;
  usedHint: boolean;
  responseTimeMs: number;
}

export interface RecordAttemptResult {
  scheduleResult: FsrsScheduleResult;
  masteryTransitions: MasteryTransitionResult[];
}

/**
 * Records an attempt and FSRS rating:
 * 1. Computes next FSRS schedule (stability, difficulty, due_date) and persists to student_card_fsrs.
 * 2. If incorrect, enqueues to student_review_queue (consecutive_correct_count = 0).
 * 3. Evaluates Concept Mastery transition for all associated concept tags and persists to student_concept_mastery.
 */
export async function recordAttemptAndFsrsRating({
  studentId,
  question,
  rating,
  isCorrect,
  usedHint,
  responseTimeMs,
}: RecordAttemptParams): Promise<RecordAttemptResult> {
  const now = new Date();

  // 1. Compute FSRS Schedule
  const existingCard =
    (await fetchQuestionFsrsCard(studentId, question.id)) || createInitialFsrsCard();
  const scheduleResult = scheduleFsrsCard(existingCard, rating, now);

  // Save to local FSRS cache
  const fsrsCards = await getStoredFsrsCards();
  const cardKey = `${studentId}:${question.id}`;
  fsrsCards[cardKey] = scheduleResult;
  await saveStoredFsrsCards(fsrsCards);

  // Attempt Supabase insert/upsert for student_card_fsrs
  if (isSupabaseConfigured) {
    try {
      await supabase.from('student_card_fsrs').upsert({
        student_id: studentId,
        question_id: question.id,
        stability: scheduleResult.stability,
        difficulty: scheduleResult.difficulty,
        elapsed_days: scheduleResult.elapsed_days,
        scheduled_days: scheduleResult.scheduled_days,
        reps: scheduleResult.reps,
        lapses: scheduleResult.lapses,
        state: scheduleResult.state,
        due_date: scheduleResult.due_date,
        last_review: scheduleResult.last_review,
      });
    } catch (err) {
      console.warn('[StudyAPI] Supabase student_card_fsrs upsert error:', err);
    }
  }

  // 2. Review Queue: If incorrect, enqueue with consecutive_correct_count = 0
  if (!isCorrect) {
    const queueEntry = createInitialReviewQueueEntry({
      studentId,
      questionId: question.id,
      conceptId: question.concept_tags[0] || null,
      addedReason: 'missed_in_practice_session',
    });

    try {
      const rawQueue = await appStorage.getItem(STORAGE_KEY_REVIEW_QUEUE);
      const queueList = rawQueue ? JSON.parse(rawQueue) : [];
      queueList.push(queueEntry);
      await appStorage.setItem(STORAGE_KEY_REVIEW_QUEUE, JSON.stringify(queueList));

      // Attempt Supabase
      if (isSupabaseConfigured) {
        await supabase.from('student_review_queue').insert({
          student_id: studentId,
          question_id: question.id,
          concept_id: queueEntry.concept_id,
          consecutive_correct_count: 0,
          is_active: true,
          added_reason: queueEntry.added_reason,
        });
      }
    } catch (err) {
      console.warn('[StudyAPI] Error enqueuing missed question:', err);
    }
  }

  // 3. Concept Mastery Transitions
  const tagsToUpdate =
    question.concept_tags.length > 0
      ? question.concept_tags
      : [question.topic.toLowerCase().replace(/\s+/g, '-')];

  const masteryMap = await getStoredMasteryMap();
  const masteryTransitions: MasteryTransitionResult[] = [];

  for (const tag of tagsToUpdate) {
    const existingMastery =
      masteryMap[tag] || createInitialConceptMastery(tag, studentId);

    const transition = evaluateConceptMasteryTransition(existingMastery, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect,
      usedHint,
      cognitiveLevel: question.cognitive_level,
      timestamp: now,
    });

    masteryTransitions.push(transition);

    // Update in-memory record
    masteryMap[tag] = {
      ...existingMastery,
      status: transition.status,
      accuracy_score: transition.accuracy_score,
      total_attempts: transition.total_attempts,
      higher_order_passed: transition.higher_order_passed,
      used_hints_recently: transition.used_hints_recently,
      last_assessed_at: transition.last_assessed_at,
    };

    // Attempt Supabase upsert
    if (isSupabaseConfigured) {
      try {
        await supabase.from('student_concept_mastery').upsert({
          student_id: studentId,
          concept_id: tag,
          status: transition.status,
          accuracy_score: transition.accuracy_score,
          total_attempts: transition.total_attempts,
          higher_order_passed: transition.higher_order_passed,
          used_hints_recently: transition.used_hints_recently,
          last_assessed_at: transition.last_assessed_at,
        });
      } catch (e) {
        // Ignored for offline/demo mode
      }
    }
  }

  await saveStoredMasteryMap(masteryMap);

  return {
    scheduleResult,
    masteryTransitions,
  };
}

/**
 * Records an exam/mistake rubric diagnosis for a single concept,
 * updating concept mastery and enqueuing weak concepts into the review queue.
 */
export async function recordConceptRubricDiagnosis(
  studentId: string,
  conceptId: string,
  scorePct: number | null,
  questionId?: string
): Promise<MasteryTransitionResult> {
  const masteryMap = await getStoredMasteryMap();
  const existingMastery =
    masteryMap[conceptId] || createInitialConceptMastery(conceptId, studentId);

  const transition = evaluateConceptMasteryTransition(existingMastery, {
    type: 'EXAM_RUBRIC_DIAGNOSED',
    scorePct,
    timestamp: new Date(),
  });

  masteryMap[conceptId] = {
    ...existingMastery,
    status: transition.status,
    accuracy_score: transition.accuracy_score,
    total_attempts: transition.total_attempts,
    higher_order_passed: transition.higher_order_passed,
    used_hints_recently: transition.used_hints_recently,
    last_assessed_at: transition.last_assessed_at,
  };

  await saveStoredMasteryMap(masteryMap);

  // If score is weak (< 70%) or status is needs_reinforcement, enqueue to review queue
  if ((scorePct !== null && scorePct < 70) || transition.status === 'needs_reinforcement') {
    if (questionId) {
      try {
        const rawQueue = await appStorage.getItem(STORAGE_KEY_REVIEW_QUEUE);
        const queue: Array<{
          id?: string;
          student_id: string;
          question_id: string;
          concept_id?: string | null;
          consecutive_correct_count: number;
          added_reason?: string;
          is_active?: boolean;
          created_at?: string;
        }> = rawQueue ? JSON.parse(rawQueue) : [];
        const existingIdx = queue.findIndex(
          (q) => q.question_id === questionId && q.student_id === studentId
        );
        if (existingIdx >= 0) {
          queue[existingIdx].consecutive_correct_count = 0;
          queue[existingIdx].is_active = true;
        } else {
          queue.push({
            id: `rq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            student_id: studentId,
            question_id: questionId,
            concept_id: conceptId,
            consecutive_correct_count: 0,
            added_reason: 'mistake_rubric_diagnosed',
            is_active: true,
            created_at: new Date().toISOString(),
          });
        }
        await appStorage.setItem(STORAGE_KEY_REVIEW_QUEUE, JSON.stringify(queue));
      } catch (err) {
        console.warn('[StudyAPI] Error enqueuing diagnosed mistake to review queue:', err);
      }
    }
  }

  // Attempt Supabase upsert
  if (isSupabaseConfigured) {
    try {
      await supabase.from('student_concept_mastery').upsert({
        student_id: studentId,
        concept_id: conceptId,
        status: transition.status,
        accuracy_score: transition.accuracy_score,
        total_attempts: transition.total_attempts,
        higher_order_passed: transition.higher_order_passed,
        used_hints_recently: transition.used_hints_recently,
        last_assessed_at: transition.last_assessed_at,
      });
    } catch {
      // Ignored for offline/demo mode
    }
  }

  return transition;
}
