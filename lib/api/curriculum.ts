/**
 * Shared Curriculum API Service.
 * Manages the 5-Stage Sequential Chapter Architecture (Flow A):
 * - Stage 1: Prerequisites & Chapter Scoping
 * - Stage 2: Concepts + Cumulative Integration Quizzes (1..N)
 * - Stage 3: Procedures (Problem-Solving Recipes)
 * - Stage 4: Analogies (Cross-Chapter & Pathway Connections, Zero Quizzes)
 * - Stage 5: Evidence & Reference (100% Drill Loop + Direct FSRS Enrollment)
 *
 * Supports Supabase persistence with automatic AsyncStorage/in-memory fallback for Demo Mode.
 * Fully pre-seeded with rich NEET/JEE Chapters ("Physics -> Laws of Motion" and "Biology -> Body Fluids & Circulation").
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  Chapter,
  ConceptPriorityTag,
  ChapterPrerequisite,
  PrerequisiteMcqOption,
  Concept,
  Question,
  Subject,
} from '@/types/database';
import { CoreIdeaAnchor } from '@/lib/evaluation/higher-order-matcher';
import { createInitialFsrsCard, FsrsCardState } from '@/lib/fsrs/fsrs-scheduler';
import {
  VisualNoteSlide,
  BlackboardStep,
  SlideMicroCheck,
} from '@/components/curriculum/InteractiveSlideDeck';

export type { VisualNoteSlide, BlackboardStep, SlideMicroCheck };

export interface CurriculumStagePrerequisite {
  id: string;
  chapter_id: string;
  title: string;
  explanation_markdown: string;
  worked_example?: string | null;
  quick_check_question?: string | null;
  quick_check_answer?: string | null;
  sort_order: number;
  mcq_options?: PrerequisiteMcqOption[] | unknown;
  mcq_explanation?: string | null;
}

export interface CurriculumConceptUnit {
  id: string;
  chapter_id: string;
  title: string;
  summary?: string | null;
  sequence_order: number;
  stage_type: 'concept' | 'procedure' | 'analogy' | 'evidence_reference';
  video_url?: string | null;
  visual_notes_json: VisualNoteSlide[] | unknown;
  higher_order_prompt?: string | null;
  higher_order_expected_answer?: string | null;
  higher_order_anchors_json: CoreIdeaAnchor[];
  questions_count?: number;
  priority_tag?: ConceptPriorityTag;
  exam_frequency_score?: number;
}

export interface CurriculumProcedureUnit {
  id: string;
  chapter_id: string;
  title: string;
  video_url?: string | null;
  recipe_markdown: string;
  recipe_steps: string[];
  higher_order_prompt?: string | null;
  higher_order_anchors_json: CoreIdeaAnchor[];
  practice_questions_count: number;
  visual_notes_json?: VisualNoteSlide[] | unknown;
  priority_tag?: ConceptPriorityTag;
  exam_frequency_score?: number;
}

export interface CurriculumAnalogyUnit {
  id: string;
  chapter_id: string;
  title: string;
  connected_chapter_title: string;
  content_markdown: string;
  diagram_url?: string | null;
}

export interface CurriculumEvidenceUnit {
  id: string;
  chapter_id: string;
  prompt: string;
  exact_value: string;
  unit?: string | null;
  context_text: string;
  explanation: string;
}

export interface ScopingMapItem {
  id: string;
  title: string;
  description: string;
}

export interface ChapterFullStages {
  chapter: Chapter;
  subjectTitle: string;
  stage1: {
    prerequisites: CurriculumStagePrerequisite[];
    scopingVideoUrl: string | null;
    scopingNotesMarkdown: string | null;
    scopingMapItems: ScopingMapItem[];
  };
  stage2: {
    concepts: CurriculumConceptUnit[];
    cumulativeQuizQuestions: Question[];
  };
  stage3: {
    procedures: CurriculumProcedureUnit[];
  };
  stage4: {
    analogies: CurriculumAnalogyUnit[];
  };
  stage5: {
    evidenceItems: CurriculumEvidenceUnit[];
  };
}

// -------------------------------------------------------------
// Pre-Seeded Rich NEET/JEE Curriculum Data
// -------------------------------------------------------------

export const SEEDED_SUBJECTS: Subject[] = [
  {
    id: 'subj-physics',
    title: 'Physics',
    description: 'NEET & JEE Mechanics, Electrodynamics, and Modern Physics',
    sort_order: 1,
    created_by: null,
    created_at: new Date().toISOString(),
  },
  {
    id: 'subj-biology',
    title: 'Biology',
    description: 'NEET Human Physiology, Genetics, and Ecology',
    sort_order: 2,
    created_by: null,
    created_at: new Date().toISOString(),
  },
];

export const SEEDED_CHAPTERS: Chapter[] = [
  {
    id: 'chap-laws-of-motion',
    subject_id: 'subj-physics',
    title: 'Laws of Motion',
    description: 'Inertia, Force, Momentum, Free-Body Diagrams, and Friction',
    sort_order: 1,
    scoping_video_url: 'https://www.youtube.com/watch?v=kKKM8Y-u7ds',
    scoping_notes_markdown:
      '### Big-Picture Chapter Architecture: Laws of Motion\n\n' +
      'Every moving body in NEET/JEE mechanics follows a cohesive progression:\n\n' +
      '1. **Stage 1 (Prerequisites):** Trigonometric resolving components (`F cos θ`, `F sin θ`) and vector math.\n' +
      '2. **Stage 2 (Concepts):** Newton\'s First Law defines inertial reference frames; Newton\'s Second Law defines instantaneous force (`F_net = dp/dt = ma`).\n' +
      '3. **Stage 3 (Procedures):** Free-Body Diagrams isolate forces, allowing you to solve any inclined plane or pulley system.\n' +
      '4. **Stage 4 (Analogies):** Connect mechanical driving forces to fluid pressure gradients.\n' +
      '5. **Stage 5 (Evidence & Reference):** Friction thresholds (`μ_s > μ_k`) and exact conversion constants.',
    scoping_map_items: [
      { id: 'sm-1', title: 'Stage 1: Prerequisites & Scoping', description: 'Trigonometric projections and velocity vs acceleration fundamentals' },
      { id: 'sm-2', title: 'Stage 2: Concepts & Cumulative Quizzes', description: 'Inertia, F = ma, and multi-concept integration' },
      { id: 'sm-3', title: 'Stage 3: Procedures (FBD Recipes)', description: 'Step-by-step algorithms for multi-body & inclined plane systems' },
      { id: 'sm-4', title: 'Stage 4: Cross-Chapter Analogies', description: 'Momentum vs inertia comparisons and hemodynamic analogies' },
      { id: 'sm-5', title: 'Stage 5: Evidence & Reference', description: '100% drill loop for friction constants and impulse formulas' },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: 'chap-body-fluids',
    subject_id: 'subj-biology',
    title: 'Body Fluids & Circulation',
    description: 'Blood, Cardiac Cycle, Hemodynamics, and Electrocardiogram',
    sort_order: 1,
    scoping_video_url: 'https://www.youtube.com/watch?v=yW_O3G9d9s8',
    scoping_notes_markdown:
      '### Big-Picture Chapter Architecture: Body Fluids & Circulation\n\n' +
      'Blood flow follows precise physical gradients:\n\n' +
      '- Pressure differences drive blood from high-pressure systemic arteries to low-pressure venous return.\n' +
      '- The cardiac cycle coordinates electrical pacing with mechanical ventricular ejection.\n' +
      '- ECG waveform components correlate strictly with atrial and ventricular depolarizations.',
    scoping_map_items: [
      { id: 'sm-bio-1', title: 'Stage 1: Fluids & Osmotic Pressures', description: 'Colloid osmotic pressure & capillary exchange prerequisites' },
      { id: 'sm-bio-2', title: 'Stage 2: Concepts & Quizzes', description: 'Cardiac output, double circulation, and pressure gradients' },
      { id: 'sm-bio-3', title: 'Stage 3: Procedures', description: 'Algorithm for interpreting clinical ECG P-QRS-T complexes' },
      { id: 'sm-bio-4', title: 'Stage 4: Analogies', description: 'Hemodynamics compared to electrical circuits (Voltage = Pressure)' },
      { id: 'sm-bio-5', title: 'Stage 5: High-Yield Reference', description: 'Standard physiological values: BP 120/80, 5L cardiac output' },
    ],
    created_at: new Date().toISOString(),
  },
];

export const SEEDED_PREREQUISITES: CurriculumStagePrerequisite[] = [
  {
    id: 'prereq-trig',
    chapter_id: 'chap-laws-of-motion',
    title: 'Trigonometric Values: sin 0° = 0, sin 30° = 1/2, cos 30° = √3/2',
    explanation_markdown:
      '### Trigonometric Ratios in Physics\n\n' +
      'In NEET/JEE problems, angles of **30°, 45°, and 60°** appear constantly on inclined planes and pulled blocks.\n\n' +
      '- `sin 0° = 0`, `cos 0° = 1`\n' +
      '- `sin 30° = 1/2 (0.5)`, `cos 30° = √3/2 (≈ 0.866)`\n' +
      '- `sin 45° = 1/√2 (≈ 0.707)`, `cos 45° = 1/√2 (≈ 0.707)`\n' +
      '- `sin 60° = √3/2 (≈ 0.866)`, `cos 60° = 1/2 (0.5)`',
    worked_example:
      'A pulling force of F = 100 N is applied at an angle of 30° above the horizontal.\n' +
      'The vertical lifting component is: F_y = F * sin(30°) = 100 * 0.5 = 50 N.',
    quick_check_question: 'What is the numerical value of cos 60°?',
    quick_check_answer: '0.5 (or 1/2)',
    mcq_options: [
      { id: 'opt-t1', text: 'cos 60° = 1/2 and sin 30° = 1/2', is_correct: true },
      { id: 'opt-t2', text: 'cos 60° = √3/2 and sin 30° = 1/2', is_correct: false },
      { id: 'opt-t3', text: 'cos 60° = 1 and sin 30° = 0', is_correct: false },
      { id: 'opt-t4', text: 'cos 60° = 1/√2 and sin 30° = 1/√2', is_correct: false },
    ],
    mcq_explanation: 'cos 60° = sin 30° = 1/2 (0.5). In physics problems, this pair appears constantly when decomposing forces at 30° or 60° to the horizontal.',
    sort_order: 1,
  },
  {
    id: 'prereq-vector-resolution',
    chapter_id: 'chap-laws-of-motion',
    title: 'Resolving a Vector into Rectangular Components (F cos θ and F sin θ)',
    explanation_markdown:
      '### Vector Resolution Principle\n\n' +
      'Any coplanar vector **F** at angle **θ** with an axis can be broken into two mutually perpendicular projections:\n\n' +
      '1. **Adjacent Component (along angle θ):** `F_parallel = F * cos(θ)`\n' +
      '2. **Opposite Component (perpendicular):** `F_perp = F * sin(θ)`\n\n' +
      'On an inclined plane of inclination θ, gravity `mg` acts vertically down. Resolving along the incline:\n' +
      '- Component down the incline: `mg * sin(θ)`\n' +
      '- Component pressing into the incline: `mg * cos(θ)`',
    worked_example:
      'A block of mass m = 10 kg sits on an incline of θ = 30° (g = 10 m/s²).\n' +
      'Component pulling down the slope = mg * sin(30°) = 10 * 10 * 0.5 = 50 N.\n' +
      'Component pressing into the surface = mg * cos(30°) = 100 * (√3/2) = 50√3 N ≈ 86.6 N.',
    quick_check_question: 'Which component of gravity pulls a mass down an inclined plane of angle θ?',
    quick_check_answer: 'mg sin θ',
    mcq_options: [
      { id: 'opt-v1', text: 'mg sin θ down the incline, mg cos θ into the surface', is_correct: true },
      { id: 'opt-v2', text: 'mg cos θ down the incline, mg sin θ into the surface', is_correct: false },
      { id: 'opt-v3', text: 'mg tan θ down the incline, mg into the surface', is_correct: false },
      { id: 'opt-v4', text: 'mg down the incline, zero into the surface', is_correct: false },
    ],
    mcq_explanation: 'On an inclined plane of angle θ, gravity mg resolves into mg sin θ driving motion parallel to the plane, and mg cos θ pressing perpendicular into the surface.',
    sort_order: 2,
  },
  {
    id: 'prereq-velocity-accel',
    chapter_id: 'chap-laws-of-motion',
    title: 'Velocity vs. Acceleration (Rate of Change of Velocity a = dv/dt)',
    explanation_markdown:
      '### Velocity vs. Acceleration\n\n' +
      '- **Velocity (v):** How fast position is changing (`v = dx/dt`).\n' +
      '- **Acceleration (a):** How rapidly velocity is changing in magnitude or direction (`a = dv/dt`).\n\n' +
      '**Critical NEET Misconception:** An object can have ZERO velocity and non-zero acceleration simultaneously! ' +
      'For instance, at the exact peak of a vertically thrown ball, velocity is momentarily 0, but acceleration is `-9.8 m/s²` downward.',
    worked_example:
      'A sports car moving at 30 m/s brakes to a stop in 3 seconds.\n' +
      'Acceleration: a = (v_final - v_initial) / t = (0 - 30) / 3 = -10 m/s² (deceleration of 10 m/s²).',
    quick_check_question: 'Can an object have zero velocity and non-zero acceleration at the same instant?',
    quick_check_answer: 'Yes (e.g. at the apex of vertical throw)',
    mcq_options: [
      { id: 'opt-a1', text: 'Yes, for example a vertically thrown ball at the peak of its trajectory', is_correct: true },
      { id: 'opt-a2', text: 'No, if velocity is zero, acceleration must always be zero', is_correct: false },
      { id: 'opt-a3', text: 'Only when moving in a circular path at constant speed', is_correct: false },
      { id: 'opt-a4', text: 'No, acceleration is defined as v/t so zero velocity implies zero acceleration', is_correct: false },
    ],
    mcq_explanation: 'At the apex of a vertical throw, velocity is momentarily 0 m/s, but gravity accelerates the ball downward at g = 9.8 m/s² continuously.',
    sort_order: 3,
  },
];

export const SEEDED_CONCEPTS: CurriculumConceptUnit[] = [
  {
    id: 'concept-laws-1',
    chapter_id: 'chap-laws-of-motion',
    title: "Newton's First Law & Inertia",
    summary: 'A body remains at rest or in uniform straight-line motion unless acted upon by a non-zero net external force.',
    sequence_order: 1,
    stage_type: 'concept',
    priority_tag: 'high',
    exam_frequency_score: 85,
    video_url: 'https://www.youtube.com/watch?v=1XSyyjcEHo0',
    visual_notes_json: [
      {
        id: 'c1-vn-1',
        title: "Newton's First Law & The Principle of Inertia",
        slideType: 'concept_summary',
        content:
          'A body continues in its state of rest or uniform straight-line motion unless acted upon by a non-zero net external force. In an inertial reference frame, zero net force guarantees constant velocity.',
        keyFormula: {
          formula: 'ΣF_ext = 0 ⟹ dv/dt = 0 (v = constant)',
          label: 'FIRST LAW EQUILIBRIUM',
          takeaway:
            'Inertia is not a force; it is the intrinsic physical resistance of matter to changing velocity.',
        },
        microCheck: {
          question:
            'If a spacecraft in deep vacuum shuts down its engines completely, what happens to its trajectory?',
          options: [
            'It continues forward at constant velocity indefinitely',
            'It gradually decelerates to absolute rest',
          ],
          correctIndex: 0,
          explanation:
            'With zero net external force (vacuum, no friction, no gravity), the spacecraft maintains uniform straight-line velocity indefinitely.',
        },
      },
      {
        id: 'c1-vn-2',
        title: 'Blackboard Derivation: Inertial Mass & Accelerations',
        slideType: 'worked_example',
        content:
          'Watch how inertial resistance scales inversely with mass under identical applied force:',
        blackboardSteps: [
          {
            stepNumber: 1,
            label: 'Problem Setup',
            content:
              'A 2 kg soccer ball and a 20 kg stone block are both pushed with F = 40 N on frictionless ice.',
          },
          {
            stepNumber: 2,
            label: 'Law Application',
            content:
              'Apply Newton First & Second Laws: a = F_net / m. Inertia is quantitatively proportional to mass.',
          },
          {
            stepNumber: 3,
            label: 'Calculate Ball Acceleration',
            content:
              'For the 2 kg soccer ball: a_ball = 40 N / 2 kg = 20 m/s².',
          },
          {
            stepNumber: 4,
            label: 'Calculate Block Acceleration',
            content:
              'For the 20 kg stone block: a_block = 40 N / 20 kg = 2 m/s².',
          },
          {
            stepNumber: 5,
            label: 'Physical Takeaway',
            content:
              'The 20 kg block has 10x the inertia of the ball, producing exactly 1/10th the acceleration under identical applied force!',
          },
        ],
        keyFormula: {
          formula: 'a_1 / a_2 = m_2 / m_1',
          label: 'INERTIAL MASS RATIO',
          takeaway:
            'Accelerations under identical net force are strictly inversely proportional to masses.',
        },
        microCheck: {
          question:
            'Which body possessed greater resistance to changing its motion state?',
          options: ['The 20 kg stone block', 'The 2 kg soccer ball'],
          correctIndex: 0,
          explanation:
            'Mass is the quantitative measure of inertia. Greater mass equals greater resistance to acceleration.',
        },
      },
    ],
    higher_order_prompt:
      'Explain why a passenger lunges forward when a speeding bus suddenly applies its brakes. What physical property is responsible, and does an external force cause the forward motion?',
    higher_order_expected_answer:
      'The passenger continues moving forward due to inertia of motion because no net external force acts on their upper body to slow it down while the bus floor decelerates.',
    higher_order_anchors_json: [
      {
        id: 'c1-a1',
        label: 'Inertia maintains existing velocity',
        keywords: ['inertia', 'tendency to resist', 'maintain velocity', 'state of motion', 'inertia of motion'],
        nudgeQuestion: 'What inherent physical property of the passenger upper body resists sudden stopping?',
      },
      {
        id: 'c1-a2',
        label: 'Zero net external force on upper torso',
        keywords: ['no forward force', 'zero external force', 'no forward push', 'unbalanced force on feet only', 'no force on upper body'],
        nudgeQuestion: 'Is there an actual physical forward force pushing the passenger, or are they continuing on their own?',
      },
      {
        id: 'c1-a3',
        label: 'Bus slows down relative to the passenger',
        keywords: ['bus decelerates', 'brakes stop bus', 'feet stop with bus', 'relative motion', 'floor decelerates'],
        nudgeQuestion: 'How does the deceleration of the vehicle floor relate to the upper torso continuing forward?',
      },
    ],
    questions_count: 2,
  },
  {
    id: 'concept-laws-2',
    chapter_id: 'chap-laws-of-motion',
    title: "Newton's Second Law (F_net = ma)",
    summary: 'The rate of change of momentum is directly proportional to the applied net force and occurs along the direction of the force.',
    sequence_order: 2,
    stage_type: 'concept',
    priority_tag: 'high',
    exam_frequency_score: 92,
    video_url: 'https://www.youtube.com/watch?v=qu_P4lbmV_I',
    visual_notes_json: [
      {
        id: 'c2-vn-1',
        title: 'Differential Momentum & Net Force Definition',
        slideType: 'concept_summary',
        content:
          'Newton formulated his Second Law in terms of linear momentum: Net force equals the instantaneous rate of change of linear momentum.',
        keyFormula: {
          formula: 'F_net = dp/dt = d(mv)/dt = ma (when m is constant)',
          label: 'SECOND LAW IN MOMENTUM FORM',
          takeaway:
            'Force is not just mass times acceleration; it is the time rate of momentum transfer.',
        },
        microCheck: {
          question:
            'If the net external force on an object is doubled, what happens to its rate of change of momentum (dp/dt)?',
          options: ['It is doubled', 'It remains constant'],
          correctIndex: 0,
          explanation:
            'By F_net = dp/dt, the rate of change of momentum is directly proportional to net force.',
        },
      },
      {
        id: 'c2-vn-2',
        title: 'Blackboard Derivation: Impulse & The Cricket Ball Cushion',
        slideType: 'worked_example',
        content:
          "Why do fielders draw their hands backward when catching a fast-moving ball? Let's calculate the peak impact force:",
        blackboardSteps: [
          {
            stepNumber: 1,
            label: 'Initial Momentum',
            content:
              'A 0.15 kg cricket ball arrives with velocity v = 30 m/s. Initial momentum p_i = 0.15 * 30 = 4.5 kg·m/s. Final momentum p_f = 0. Total Δp = 4.5 N·s.',
          },
          {
            stepNumber: 2,
            label: 'Impulse Equation',
            content:
              'By the Impulse-Momentum Theorem: J = F_avg * Δt = Δp ⟹ F_avg = Δp / Δt.',
          },
          {
            stepNumber: 3,
            label: 'Case A: Stiff Hands (Δt = 0.03 s)',
            content:
              'Stopping time is brief: F_avg = 4.5 / 0.03 = 150 N. This high force stings and can fracture fingers!',
          },
          {
            stepNumber: 4,
            label: 'Case B: Hands Pulled Back (Δt = 0.15 s)',
            content:
              'Drawing hands back increases stopping time 5-fold: F_avg = 4.5 / 0.15 = 30 N.',
          },
          {
            stepNumber: 5,
            label: 'Conclusion',
            content:
              'Extending impact duration by 5x reduces the average impact force by 80% with identical momentum change!',
          },
        ],
        keyFormula: {
          formula: 'J = F_avg · Δt = Δp',
          label: 'IMPULSE-MOMENTUM THEOREM',
          takeaway:
            'For constant Δp, extending contact time Δt proportionally reduces peak impact force.',
        },
        microCheck: {
          question:
            'Was the total change in momentum Δp smaller when the fielder drew their hands backward?',
          options: [
            'No, Δp was identical (4.5 N·s)',
            'Yes, drawing hands back eliminated momentum earlier',
          ],
          correctIndex: 0,
          explanation:
            'The ball stops in both cases from 30 m/s to 0 m/s, so Δp = 4.5 N·s in both cases. Only the duration Δt and force F_avg changed.',
        },
      },
    ],
    higher_order_prompt:
      'Explain why catching a cricket ball by pulling your hands backward reduces the impact force felt on your palms, using Newton Second Law in momentum form (F = dp/dt).',
    higher_order_expected_answer:
      'The change in momentum Δp is fixed. Pulling hands backward extends the time of contact Δt, and since F = Δp / Δt, a larger Δt reduces the average impact force on the hands.',
    higher_order_anchors_json: [
      {
        id: 'c2-a1',
        label: 'Change in momentum (Δp) is fixed',
        keywords: ['change in momentum', 'delta p', 'fixed momentum', 'same mass and velocity', 'constant momentum change'],
        nudgeQuestion: 'Does pulling your hands back change the total amount of momentum that must be arrested?',
      },
      {
        id: 'c2-a2',
        label: 'Increases the time interval of impact (Δt)',
        keywords: ['increases time', 'longer duration', 'more time', 'delta t increases', 'contact time', 'extends time'],
        nudgeQuestion: 'How does drawing the hands back alter the duration of the ball stopping?',
      },
      {
        id: 'c2-a3',
        label: 'Rate of change of momentum decreases force',
        keywords: ['reduces force', 'less impact', 'smaller force', 'f = dp/dt', 'inversely proportional to time', 'f = delta p / delta t'],
        nudgeQuestion: 'Since F = Δp / Δt, what mathematical effect does an extended Δt have on the resulting force?',
      },
    ],
    questions_count: 2,
  },
  {
    id: 'concept-laws-3',
    chapter_id: 'chap-laws-of-motion',
    title: "Newton's Third Law (Action-Reaction)",
    summary: 'To every action, there is always an equal and opposite reaction acting on different bodies simultaneously.',
    sequence_order: 3,
    stage_type: 'concept',
    priority_tag: 'medium',
    exam_frequency_score: 55,
    visual_notes_json: [],
    higher_order_prompt: 'Why do action and reaction forces never cancel each other out?',
    higher_order_expected_answer: 'Action and reaction forces act on two completely different bodies simultaneously, so they can never cancel.',
    higher_order_anchors_json: [
      {
        id: 'c3-a1',
        label: 'Act on different bodies',
        keywords: ['different bodies', 'two objects', 'separate bodies', 'never on same'],
        nudgeQuestion: 'Do action and reaction forces act on the same object or on two different bodies?',
      },
    ],
    questions_count: 2,
  },
];

export const SEEDED_PROCEDURES: CurriculumProcedureUnit[] = [
  {
    id: 'proc-fbd',
    chapter_id: 'chap-laws-of-motion',
    title: 'Drawing Free-Body Diagrams (FBD) Step-by-Step',
    priority_tag: 'high',
    exam_frequency_score: 95,
    video_url: 'https://www.youtube.com/watch?v=5cKPpQWv0qE',
    recipe_markdown:
      '### The 4-Step Free-Body Diagram Algorithm\n\n' +
      'Master this procedure to solve any equilibrium or accelerated mechanics problem in NEET/JEE:\n\n' +
      '1. **Step 1 — Isolate the System:** Represent the chosen object as a point mass, stripping away the environment.\n' +
      '2. **Step 2 — Draw Field Forces:** Draw gravity `W = mg` acting vertically downward from the center of mass.\n' +
      '3. **Step 3 — Identify Contact Surfaces:** Wherever the body touches another surface, draw normal force `N` perpendicular to the contact plane.\n' +
      '4. **Step 4 — Add Tensions & Friction:** Draw tension `T` along taut strings pointing strictly away from the body; draw friction `f` along the surface opposing impending relative slip.',
    recipe_steps: [
      'Isolate the body as a single point mass',
      'Draw downward gravitational force (W = mg)',
      'Add normal reaction forces perpendicular to contact surfaces',
      'Add tensions away from the body and friction opposing relative motion',
    ],
    visual_notes_json: [
      {
        id: 'proc1-vn-1',
        title: 'The 4 Golden Rules of Free-Body Diagrams',
        slideType: 'procedure_recipe',
        content:
          'Free-Body Diagrams isolate an object to balance forces independently along perpendicular axes.',
        blackboardSteps: [
          {
            stepNumber: 1,
            label: 'Isolate System',
            content:
              'Represent the chosen body as a single point mass, removing surroundings.',
          },
          {
            stepNumber: 2,
            label: 'Field Forces',
            content:
              'Draw gravity W = mg vertically downward from the center of mass.',
          },
          {
            stepNumber: 3,
            label: 'Contact Reactions',
            content:
              'Wherever the body touches a surface, draw normal force N perpendicular to the surface.',
          },
          {
            stepNumber: 4,
            label: 'Tensions & Friction',
            content:
              'Draw tension T along strings pointing away from body; draw friction f opposing impending slip.',
          },
        ],
        keyFormula: {
          formula: 'ΣF_x = m · a_x   and   ΣF_y = m · a_y',
          label: 'ORTHOGONAL FORCE EQUATIONS',
          takeaway:
            'Always choose axes parallel and perpendicular to the anticipated acceleration vector.',
        },
        microCheck: {
          question:
            'When drawing the FBD of a block resting on a table, should you draw the downward force the block exerts ON the table?',
          options: [
            'No, draw only external forces acting ON the block',
            'Yes, include all forces in the system',
          ],
          correctIndex: 0,
          explanation:
            'An FBD isolates the chosen body; only forces acting ON the body determine its acceleration. Forces exerted BY the body belong on other objects FBD.',
        },
      },
      {
        id: 'proc1-vn-2',
        title: 'Blackboard Derivation: Two Connected Blocks Over a Pulley',
        slideType: 'worked_example',
        content:
          'Step-by-step resolution of a classic NEET 2-block system with a light string and frictionless table:',
        blackboardSteps: [
          {
            stepNumber: 1,
            label: 'System Overview',
            content:
              'Block A (3 kg) on a frictionless horizontal table is connected via light string over a pulley to hanging Block B (2 kg). Take g = 10 m/s².',
          },
          {
            stepNumber: 2,
            label: 'Isolate Block A (Horizontal)',
            content:
              'Horizontal forces on A: only string tension T to the right. Equation: T = m_A * a = 3a.',
          },
          {
            stepNumber: 3,
            label: 'Isolate Block B (Vertical)',
            content:
              'Vertical forces on B: downward gravity m_B * g = 2 * 10 = 20 N; upward tension T. Equation: 20 - T = m_B * a = 2a.',
          },
          {
            stepNumber: 4,
            label: 'Solve System Equations',
            content:
              'Add equations: (T) + (20 - T) = 3a + 2a ⟹ 20 = 5a ⟹ a = 4 m/s².',
          },
          {
            stepNumber: 5,
            label: 'Find String Tension',
            content: 'Substitute a = 4 back into equation 1: T = 3 * 4 = 12 N.',
          },
        ],
        keyFormula: {
          formula: 'a = (m_hanging · g) / (m_total)',
          label: 'CONNECTED SYSTEM ACCELERATION',
          takeaway:
            'The driving weight of the hanging mass accelerates the combined mass of the entire connected system.',
        },
        microCheck: {
          question: 'What is the tension in the string connecting the two moving blocks?',
          options: ['12 N', '20 N'],
          correctIndex: 0,
          explanation:
            'T = m_A * a = 3 kg * 4 m/s² = 12 N. Note that T is strictly less than Block B weight (20 N) because Block B accelerates downward.',
        },
      },
    ],
    higher_order_prompt:
      'Why must contact forces and field forces be drawn acting only ON the isolated body, and what common error happens if you include forces the body exerts on other objects?',
    higher_order_anchors_json: [
      {
        id: 'proc1-a1',
        label: 'Forces ON the body determine its acceleration',
        keywords: ['forces on the body', 'external forces', 'only on the object', 'determines acceleration'],
        nudgeQuestion: 'Which forces actually determine the motion of the body according to Newton Second Law?',
      },
      {
        id: 'proc1-a2',
        label: 'Action-reaction pairs act on different bodies',
        keywords: ['third law', 'action reaction', 'different bodies', 'cancel out error', 'exerted by body'],
        nudgeQuestion: 'Why does drawing forces exerted BY the body violate Newton Third Law and invalidate the equations?',
      },
    ],
    practice_questions_count: 3,
  },
  {
    id: 'proc-incline-friction',
    chapter_id: 'chap-laws-of-motion',
    title: 'Solving Block on an Inclined Plane with Friction',
    priority_tag: 'high',
    exam_frequency_score: 88,
    video_url: 'https://www.youtube.com/watch?v=x4H81z6y_uM',
    recipe_markdown:
      '### Solving Inclined Plane Motion with Friction\n\n' +
      '1. **Step 1:** Choose tilted orthogonal axes: `x` parallel to the incline, `y` perpendicular.\n' +
      '2. **Step 2:** Resolve weight into `mg sin θ` (down incline) and `mg cos θ` (into surface).\n' +
      '3. **Step 3:** Enforce perpendicular equilibrium: `N = mg cos θ`.\n' +
      '4. **Step 4:** Calculate maximum available static friction: `f_s,max = μ_s * N = μ_s * mg * cos θ`.\n' +
      '5. **Step 5:** Compare driving force with friction threshold:\n' +
      '   - If `mg sin θ <= f_s,max`: Block remains at rest; actual friction `f_s = mg sin θ`.\n' +
      '   - If `mg sin θ > f_s,max`: Block accelerates down incline with `a = g(sin θ - μ_k cos θ)`.',
    recipe_steps: [
      'Set axes parallel and perpendicular to incline',
      'Resolve gravity into mg sin θ and mg cos θ',
      'Set N = mg cos θ',
      'Calculate static threshold f_s,max = μ_s * N',
      'Compare driving force against threshold to determine motion state',
    ],
    visual_notes_json: [
      {
        id: 'proc2-vn-1',
        title: 'Inclined Plane Coordinate System & Gravity Resolution',
        slideType: 'procedure_recipe',
        content:
          'Never resolve perpendicular to gravity! Tilt your axes so the x-axis runs along the incline and the y-axis is perpendicular.',
        blackboardSteps: [
          {
            stepNumber: 1,
            label: 'Coordinate Setup',
            content:
              'Align x-axis along the incline (direction of possible slip) and y-axis normal to the incline.',
          },
          {
            stepNumber: 2,
            label: 'Resolve Gravity',
            content:
              'Break weight mg into mg sin θ (down incline) and mg cos θ (pressing into surface).',
          },
          {
            stepNumber: 3,
            label: 'Normal Reaction',
            content:
              'In y-direction, balance perpendicular forces: N = mg cos θ.',
          },
          {
            stepNumber: 4,
            label: 'Static Threshold',
            content:
              'Compute maximum allowable static friction: f_s,max = μ_s * N = μ_s * mg * cos θ.',
          },
        ],
        keyFormula: {
          formula: 'F_down = mg sin θ   and   N = mg cos θ',
          label: 'INCLINE GRAVITY COMPONENTS',
          takeaway:
            'sin θ pulls down the slope; cos θ presses the mass into the surface, determining the normal force.',
        },
        microCheck: {
          question:
            'As incline angle θ increases from 0° towards 90°, what happens to the normal reaction force N?',
          options: [
            'Decreases because cos θ approaches 0',
            'Increases because gravity gets stronger',
          ],
          correctIndex: 0,
          explanation:
            'N = mg cos θ. As θ increases, cos θ decreases from 1 to 0, which reduces the normal reaction force.',
        },
      },
      {
        id: 'proc2-vn-2',
        title: 'Blackboard Derivation: Static Friction Threshold & Slipping Check',
        slideType: 'worked_example',
        content:
          'Will the block slide? Let us calculate the driving force vs friction threshold:',
        blackboardSteps: [
          {
            stepNumber: 1,
            label: 'Problem Parameters',
            content:
              'Block of mass m = 5 kg on incline θ = 37° (sin 37° = 0.6, cos 37° = 0.8). Coefficients: μ_s = 0.8, μ_k = 0.5. Take g = 10 m/s².',
          },
          {
            stepNumber: 2,
            label: 'Step 1: Calculate Driving Force',
            content:
              'Driving component pulling down incline: F_down = mg sin 37° = 5 * 10 * 0.6 = 30 N.',
          },
          {
            stepNumber: 3,
            label: 'Step 2: Calculate Normal Force',
            content:
              'Perpendicular equilibrium: N = mg cos 37° = 5 * 10 * 0.8 = 40 N.',
          },
          {
            stepNumber: 4,
            label: 'Step 3: Maximum Static Friction Limit',
            content:
              'f_s,max = μ_s * N = 0.8 * 40 = 32 N.',
          },
          {
            stepNumber: 5,
            label: 'Step 4: Check Motion Condition',
            content:
              'Compare: F_down (30 N) < f_s,max (32 N). The driving force is NOT enough to overcome static interlocking. The block remains AT REST!',
          },
          {
            stepNumber: 6,
            label: 'Critical Takeaway',
            content:
              'The actual static friction is exactly 30 N (self-adjusting to balance F_down), NOT 32 N!',
          },
        ],
        keyFormula: {
          formula: 'f_s = mg sin θ   (when tan θ ≤ μ_s)',
          label: 'SELF-ADJUSTING STATIC FRICTION',
          takeaway:
            'Static friction only exerts what is needed for equilibrium up to its threshold f_s,max.',
        },
        microCheck: {
          question:
            'What is the actual friction force acting on this stationary 5 kg block?',
          options: [
            '30 N (balances driving force exactly)',
            '32 N (friction is always at maximum)',
          ],
          correctIndex: 0,
          explanation:
            'Static friction is self-adjusting! Because the block is stationary in equilibrium, friction exactly matches the driving force: f_s = 30 N.',
        },
      },
    ],
    higher_order_prompt:
      'Under what condition will a block remain stationary on an inclined plane, and how do you determine if static or kinetic friction is acting?',
    higher_order_anchors_json: [
      {
        id: 'proc2-a1',
        label: 'Equilibrium condition tan θ <= μ_s',
        keywords: ['tan theta', 'angle of repose', 'mg sin theta <= mu n', 'static friction threshold', 'less than static limit'],
        nudgeQuestion: 'What mathematical relationship between angle θ and coefficient μ_s defines the threshold of slipping?',
      },
      {
        id: 'proc2-a2',
        label: 'Kinetic friction takes over after slip occurs',
        keywords: ['slips', 'kinetic friction', 'mu_k', 'relative motion', 'exceeds static limit'],
        nudgeQuestion: 'Once the driving component exceeds the static threshold, which friction coefficient governs the acceleration?',
      },
    ],
    practice_questions_count: 3,
  },
];

export const SEEDED_ANALOGIES: CurriculumAnalogyUnit[] = [
  {
    id: 'analogy-inertia-momentum',
    chapter_id: 'chap-laws-of-motion',
    title: 'Inertia vs. Momentum — Heavy Freight Train vs. Sprinting Cyclist',
    connected_chapter_title: 'Kinematics & Work-Energy',
    content_markdown:
      '### Cross-Topic Cognitive Bridge: Inertia vs. Momentum\n\n' +
      '- **Inertia (Mass m):** Scalar resistance to any change in velocity. A stationary 100,000 kg freight train has enormous inertia even at rest.\n' +
      '- **Momentum (p = mv):** Vector quantity combining inertia with motion. A cyclist moving at 50 km/h has high momentum compared to their small inertia.\n\n' +
      '**The Transfer Insight:** You cannot talk about momentum without motion (p = 0 when v = 0), but an object has maximum inertia whether it is moving or standing completely still.',
  },
  {
    id: 'analogy-hemodynamics-force',
    chapter_id: 'chap-laws-of-motion',
    title: 'Biological Parallel — Blood Pressure Gradient vs. Net Driving Force',
    connected_chapter_title: 'Biology: Body Fluids & Circulation',
    content_markdown:
      '### Interdisciplinary Synthesis: Mechanics & Human Physiology\n\n' +
      '- **Physics Force Equation:** `F_net = (P_1 - P_2) * A = m * a` (Net force equals pressure differential times area).\n' +
      '- **Biological Hemodynamics:** Blood flows through the aorta and capillary beds strictly because of the pressure gradient (`ΔP = Mean Arterial Pressure - Right Atrial Pressure`).\n\n' +
      '**Zero-Quiz Synthesis:** Just as a block requires an unbalanced force (`F_1 ≠ F_2`) to accelerate, blood stops circulating instantaneously if the pressure gradient drops to zero, regardless of heart contractions.',
  },
];

export const SEEDED_EVIDENCE_ITEMS: CurriculumEvidenceUnit[] = [
  {
    id: 'ev-1',
    chapter_id: 'chap-laws-of-motion',
    prompt: 'How many dynes (CGS force unit) equal 1 Newton (SI unit)?',
    exact_value: '10^5 (100,000)',
    unit: 'dynes',
    context_text: 'SI to CGS Force Conversion',
    explanation: '1 N = 1 kg * 1 m/s² = 1000 g * 100 cm/s² = 10^5 g*cm/s² = 10^5 dynes.',
  },
  {
    id: 'ev-2',
    chapter_id: 'chap-laws-of-motion',
    prompt: 'What is the formula relating the Angle of Repose (θ) to the coefficient of static friction (μ_s)?',
    exact_value: 'tan θ = μ_s',
    unit: 'ratio',
    context_text: 'Inclined Plane Slipping Threshold',
    explanation: 'At the threshold of impending slide, mg sin θ = μ_s mg cos θ, which simplifies directly to tan θ = μ_s.',
  },
  {
    id: 'ev-3',
    chapter_id: 'chap-laws-of-motion',
    prompt: 'State the universal inequality between the coefficients of static friction (μ_s) and kinetic friction (μ_k).',
    exact_value: 'μ_s > μ_k',
    unit: 'inequality',
    context_text: 'Friction Coefficient Comparison',
    explanation: 'Overcoming surface molecular interlocking at rest requires more initial force than maintaining relative slip across moving surfaces.',
  },
  {
    id: 'ev-4',
    chapter_id: 'chap-laws-of-motion',
    prompt: 'What is the mathematical equation for Impulse (J) in terms of average force and duration?',
    exact_value: 'J = F_avg * Δt = Δp',
    unit: 'N·s or kg·m/s',
    context_text: 'Impulse-Momentum Theorem',
    explanation: 'Impulse is the time integral of force, which equals the total change in linear momentum Δp.',
  },
];

export const SEEDED_CUMULATIVE_QUIZ_QUESTIONS: Question[] = [
  {
    id: 'q-cumul-laws-1',
    deck_id: 'deck-laws-cumul',
    question_type: 'mcq',
    cognitive_level: 4,
    sort_order: 1,
    prompt_text:
      'A 1000 kg rocket expels exhaust gases at 500 m/s with a mass burn rate of 4 kg/s. If the rocket is moving horizontally in deep space with zero gravity, what is its acceleration, and which laws govern this motion?',
    correct_answer: '2 m/s² (Newton First & Second Laws)',
    options_json: [
      { id: 'opt-1', text: '2 m/s² (Newton First & Second Laws)', misconception_note: undefined },
      { id: 'opt-2', text: '0.5 m/s² (Neglects exhaust velocity)', misconception_note: 'Confused velocity ratio with force' },
      { id: 'opt-3', text: '8 m/s² (Multiplied mass burn rate twice)', misconception_note: 'Calculation error' },
      { id: 'opt-4', text: '0 m/s² (Believed inertia maintains zero acceleration)', misconception_note: 'Ignored rocket thrust force' },
    ],
    accepted_variations: ['2', '2 m/s^2'],
    explanation:
      'Thrust F = v_rel * (dm/dt) = 500 m/s * 4 kg/s = 2000 N. By Newton Second Law, a = F/m = 2000 / 1000 = 2 m/s². The rocket maintains this accelerated state per Newton First and Second Laws.',
    hints: ['Thrust force equals exhaust velocity times mass burn rate (v * dm/dt).', 'Apply a = F_thrust / m.'],
    diagnostic_followup_json: null,
    created_at: new Date().toISOString(),
  },
  {
    id: 'q-cumul-laws-2',
    deck_id: 'deck-laws-cumul',
    question_type: 'one_word',
    cognitive_level: 3,
    sort_order: 2,
    prompt_text:
      'A 5 kg block moves at constant velocity of 10 m/s on a frictionless floor. What net horizontal force in Newtons is required to keep it moving at this velocity?',
    correct_answer: '0',
    options_json: null,
    accepted_variations: ['0 N', 'zero', 'zero N', '0 Newtons'],
    explanation:
      'By Newton First Law, a body in uniform velocity requires ZERO net external force to maintain its state of motion (a = 0 implies F_net = 0).',
    hints: ['Constant velocity means acceleration a = 0.', 'Recall Newton First Law.'],
    diagnostic_followup_json: null,
    created_at: new Date().toISOString(),
  },
];

// -------------------------------------------------------------
// Storage Keys & Cache
// -------------------------------------------------------------
const STORAGE_KEY_CURRICULUM = '@solvmate:curriculum_data_v03_interactive';
const STORAGE_KEY_UNLOCKS = '@solvmate:curriculum_unlocks_v03';

/**
 * Converts a Procedure Unit into a horizontal deck of Brilliant.org-style micro-slides.
 * Guarantees Zero Teacher Overhead: auto-derives blackboard steps and formulas from standard procedure fields.
 */
export function convertProcedureToSlides(procedure: CurriculumProcedureUnit): VisualNoteSlide[] {
  if (Array.isArray(procedure.visual_notes_json) && procedure.visual_notes_json.length > 0) {
    return procedure.visual_notes_json as VisualNoteSlide[];
  }

  return [
    {
      id: `${procedure.id}-slide-1`,
      title: `${procedure.title} — Step-by-Step Algorithm`,
      slideType: 'procedure_recipe',
      content: procedure.recipe_markdown,
      blackboardSteps: procedure.recipe_steps.map((step, idx) => ({
        stepNumber: idx + 1,
        content: step,
      })),
      keyFormula: {
        formula: 'Follow the recipe sequence strictly from Step 1 to Final Verification',
        label: 'PROCEDURAL STANDARD',
        takeaway: 'Systematic execution eliminates standard algebraic and conceptual errors.',
      },
      microCheck: {
        question: 'What is the most critical first step before writing any equations?',
        options: [
          'Isolate the system and specify the reference axes',
          'Immediately plug in numerical constants',
        ],
        correctIndex: 0,
        explanation: 'Setting up the isolated physical system and coordinates prevents sign errors.',
      },
    },
  ];
}

interface StoredCurriculumPayload {
  subjects: Subject[];
  chapters: Chapter[];
  prerequisites: CurriculumStagePrerequisite[];
  concepts: CurriculumConceptUnit[];
  procedures: CurriculumProcedureUnit[];
  analogies: CurriculumAnalogyUnit[];
  evidenceItems: CurriculumEvidenceUnit[];
  cumulativeQuestions: Question[];
}

let memoryCurriculumState: StoredCurriculumPayload | null = null;

async function getOrInitCurriculumState(): Promise<StoredCurriculumPayload> {
  if (memoryCurriculumState) {
    return memoryCurriculumState;
  }

  try {
    const raw = await appStorage.getItem(STORAGE_KEY_CURRICULUM);
    if (raw) {
      memoryCurriculumState = JSON.parse(raw) as StoredCurriculumPayload;
      return memoryCurriculumState;
    }
  } catch (err) {
    console.warn('[CurriculumAPI] Error reading storage, using pre-seeded state:', err);
  }

  // Initialize with pre-seeded rich NEET/JEE curriculum
  memoryCurriculumState = {
    subjects: SEEDED_SUBJECTS,
    chapters: SEEDED_CHAPTERS,
    prerequisites: SEEDED_PREREQUISITES,
    concepts: SEEDED_CONCEPTS,
    procedures: SEEDED_PROCEDURES,
    analogies: SEEDED_ANALOGIES,
    evidenceItems: SEEDED_EVIDENCE_ITEMS,
    cumulativeQuestions: SEEDED_CUMULATIVE_QUIZ_QUESTIONS,
  };

  try {
    await appStorage.setItem(STORAGE_KEY_CURRICULUM, JSON.stringify(memoryCurriculumState));
  } catch (err) {
    console.warn('[CurriculumAPI] Failed saving initial state to appStorage:', err);
  }

  return memoryCurriculumState;
}

async function persistCurriculumState(state: StoredCurriculumPayload): Promise<void> {
  memoryCurriculumState = state;
  try {
    await appStorage.setItem(STORAGE_KEY_CURRICULUM, JSON.stringify(state));
  } catch (err) {
    console.warn('[CurriculumAPI] Failed persisting state to storage:', err);
  }
}

// -------------------------------------------------------------
// Public Curriculum API Methods
// -------------------------------------------------------------

/**
 * Loads all active subjects.
 */
export async function fetchCurriculumSubjects(): Promise<Subject[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('subjects')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!error && data && data.length > 0) {
        return data as Subject[];
      }
    } catch {
      // Fallback to storage
    }
  }

  const state = await getOrInitCurriculumState();
  return state.subjects;
}

/**
 * Loads chapters for a given subject.
 */
export async function fetchChaptersForSubject(subjectId: string): Promise<Chapter[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('subject_id', subjectId)
        .order('sort_order', { ascending: true });
      if (!error && data && data.length > 0) {
        return data as Chapter[];
      }
    } catch {
      // Fallback
    }
  }

  const state = await getOrInitCurriculumState();
  return state.chapters.filter((c) => c.subject_id === subjectId);
}

/**
 * Loads all curriculum chapters across all subjects.
 */
export async function fetchTeacherChapters(): Promise<Chapter[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!error && data && data.length > 0) {
        return data as Chapter[];
      }
    } catch {
      // Fallback
    }
  }

  const state = await getOrInitCurriculumState();
  return state.chapters;
}

/**
 * Fetches complete 5-Stage pedagogical data for a specific chapter.
 */
export async function fetchChapterFullStages(chapterId: string): Promise<ChapterFullStages | null> {
  const state = await getOrInitCurriculumState();
  const chapter = state.chapters.find((c) => c.id === chapterId);
  if (!chapter) return null;

  const subject = state.subjects.find((s) => s.id === chapter.subject_id);
  const subjectTitle = subject ? subject.title : 'Physics';

  const prerequisites = state.prerequisites
    .filter((p) => p.chapter_id === chapterId)
    .sort((a, b) => a.sort_order - b.sort_order);

  const concepts = state.concepts
    .filter((c) => c.chapter_id === chapterId)
    .sort((a, b) => a.sequence_order - b.sequence_order);

  const procedures = state.procedures.filter((p) => p.chapter_id === chapterId);
  const analogies = state.analogies.filter((a) => a.chapter_id === chapterId);
  const evidenceItems = state.evidenceItems.filter((e) => e.chapter_id === chapterId);
  const cumulativeQuizQuestions = state.cumulativeQuestions;

  let scopingMapItems: ScopingMapItem[] = [];
  if (Array.isArray(chapter.scoping_map_items)) {
    scopingMapItems = chapter.scoping_map_items as unknown as ScopingMapItem[];
  }

  return {
    chapter,
    subjectTitle,
    stage1: {
      prerequisites,
      scopingVideoUrl: chapter.scoping_video_url,
      scopingNotesMarkdown: chapter.scoping_notes_markdown,
      scopingMapItems,
    },
    stage2: {
      concepts,
      cumulativeQuizQuestions,
    },
    stage3: {
      procedures,
    },
    stage4: {
      analogies,
    },
    stage5: {
      evidenceItems,
    },
  };
}

/**
 * Creates or updates a Stage 1 Prerequisite.
 */
export async function upsertPrerequisite(
  params: Partial<CurriculumStagePrerequisite> & { chapter_id: string; title: string; explanation_markdown: string }
): Promise<CurriculumStagePrerequisite> {
  const state = await getOrInitCurriculumState();
  const existingIdx = params.id ? state.prerequisites.findIndex((p) => p.id === params.id) : -1;

  const item: CurriculumStagePrerequisite = {
    id: params.id || `prereq-${Date.now()}`,
    chapter_id: params.chapter_id,
    title: params.title,
    explanation_markdown: params.explanation_markdown,
    worked_example: params.worked_example || null,
    quick_check_question: params.quick_check_question || null,
    quick_check_answer: params.quick_check_answer || null,
    sort_order: params.sort_order ?? (state.prerequisites.length + 1),
    mcq_options: params.mcq_options || [],
    mcq_explanation: params.mcq_explanation || null,
  };

  if (existingIdx >= 0) {
    state.prerequisites[existingIdx] = item;
  } else {
    state.prerequisites.push(item);
  }

  await persistCurriculumState(state);
  return item;
}

/**
 * Deletes a Prerequisite by ID.
 */
export async function deletePrerequisite(prerequisiteId: string): Promise<void> {
  const state = await getOrInitCurriculumState();
  state.prerequisites = state.prerequisites.filter((p) => p.id !== prerequisiteId);
  await persistCurriculumState(state);
}

/**
 * Updates Stage 1 Scoping metadata (YouTube video and big-picture overview).
 */
export async function updateChapterScoping(
  chapterId: string,
  data: { scopingVideoUrl?: string | null; scopingNotesMarkdown?: string | null }
): Promise<void> {
  const state = await getOrInitCurriculumState();
  const chapter = state.chapters.find((c) => c.id === chapterId);
  if (chapter) {
    if (data.scopingVideoUrl !== undefined) {
      chapter.scoping_video_url = data.scopingVideoUrl;
    }
    if (data.scopingNotesMarkdown !== undefined) {
      chapter.scoping_notes_markdown = data.scopingNotesMarkdown;
    }
    await persistCurriculumState(state);
  }
}

/**
 * Creates or updates a Stage 2 Concept Unit.
 */
export async function upsertConceptUnit(
  params: Partial<CurriculumConceptUnit> & { chapter_id: string; title: string }
): Promise<CurriculumConceptUnit> {
  const state = await getOrInitCurriculumState();
  const existingIdx = params.id ? state.concepts.findIndex((c) => c.id === params.id) : -1;

  const item: CurriculumConceptUnit = {
    id: params.id || `concept-${Date.now()}`,
    chapter_id: params.chapter_id,
    title: params.title,
    summary: params.summary || null,
    sequence_order: params.sequence_order || (state.concepts.length + 1),
    stage_type: 'concept',
    video_url: params.video_url || null,
    visual_notes_json: params.visual_notes_json || [],
    higher_order_prompt: params.higher_order_prompt || null,
    higher_order_expected_answer: params.higher_order_expected_answer || null,
    higher_order_anchors_json: params.higher_order_anchors_json || [],
    questions_count: params.questions_count || 0,
  };

  if (existingIdx >= 0) {
    state.concepts[existingIdx] = item;
  } else {
    state.concepts.push(item);
  }

  await persistCurriculumState(state);
  return item;
}

/**
 * Creates or updates a Stage 3 Procedure Unit.
 */
export async function upsertProcedureUnit(
  params: Partial<CurriculumProcedureUnit> & { chapter_id: string; title: string; recipe_markdown: string }
): Promise<CurriculumProcedureUnit> {
  const state = await getOrInitCurriculumState();
  const existingIdx = params.id ? state.procedures.findIndex((p) => p.id === params.id) : -1;

  const item: CurriculumProcedureUnit = {
    id: params.id || `proc-${Date.now()}`,
    chapter_id: params.chapter_id,
    title: params.title,
    video_url: params.video_url || null,
    recipe_markdown: params.recipe_markdown,
    recipe_steps: params.recipe_steps || [],
    higher_order_prompt: params.higher_order_prompt || null,
    higher_order_anchors_json: params.higher_order_anchors_json || [],
    practice_questions_count: params.practice_questions_count || 0,
  };

  if (existingIdx >= 0) {
    state.procedures[existingIdx] = item;
  } else {
    state.procedures.push(item);
  }

  await persistCurriculumState(state);
  return item;
}

/**
 * Creates or updates a Stage 4 Analogy Unit.
 */
export async function upsertAnalogyUnit(
  params: Partial<CurriculumAnalogyUnit> & { chapter_id: string; title: string; connected_chapter_title: string; content_markdown: string }
): Promise<CurriculumAnalogyUnit> {
  const state = await getOrInitCurriculumState();
  const existingIdx = params.id ? state.analogies.findIndex((a) => a.id === params.id) : -1;

  const item: CurriculumAnalogyUnit = {
    id: params.id || `analogy-${Date.now()}`,
    chapter_id: params.chapter_id,
    title: params.title,
    connected_chapter_title: params.connected_chapter_title,
    content_markdown: params.content_markdown,
    diagram_url: params.diagram_url || null,
  };

  if (existingIdx >= 0) {
    state.analogies[existingIdx] = item;
  } else {
    state.analogies.push(item);
  }

  await persistCurriculumState(state);
  return item;
}

/**
 * Creates or updates a Stage 5 Evidence/Reference Item.
 */
export async function upsertEvidenceUnit(
  params: Partial<CurriculumEvidenceUnit> & { chapter_id: string; prompt: string; exact_value: string }
): Promise<CurriculumEvidenceUnit> {
  const state = await getOrInitCurriculumState();
  const existingIdx = params.id ? state.evidenceItems.findIndex((e) => e.id === params.id) : -1;

  const item: CurriculumEvidenceUnit = {
    id: params.id || `ev-${Date.now()}`,
    chapter_id: params.chapter_id,
    prompt: params.prompt,
    exact_value: params.exact_value,
    unit: params.unit || null,
    context_text: params.context_text || '',
    explanation: params.explanation || '',
  };

  if (existingIdx >= 0) {
    state.evidenceItems[existingIdx] = item;
  } else {
    state.evidenceItems.push(item);
  }

  await persistCurriculumState(state);
  return item;
}

/**
 * Manages student chapter unlock permissions.
 */
export async function toggleStudentChapterUnlock(
  studentId: string,
  chapterId: string,
  unlocked: boolean
): Promise<void> {
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_UNLOCKS);
    const unlocksMap: Record<string, string[]> = raw ? JSON.parse(raw) : {};

    const studentUnlocks = new Set(unlocksMap[studentId] || []);
    if (unlocked) {
      studentUnlocks.add(chapterId);
    } else {
      studentUnlocks.delete(chapterId);
    }

    unlocksMap[studentId] = Array.from(studentUnlocks);
    await appStorage.setItem(STORAGE_KEY_UNLOCKS, JSON.stringify(unlocksMap));
  } catch (err) {
    console.warn('[CurriculumAPI] Error toggling unlock:', err);
  }
}

/**
 * Fetches all unlocked chapter IDs for a student.
 */
export async function fetchStudentUnlockedChapters(studentId: string): Promise<string[]> {
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_UNLOCKS);
    if (raw) {
      const unlocksMap: Record<string, string[]> = JSON.parse(raw);
      if (unlocksMap[studentId]) {
        return unlocksMap[studentId];
      }
    }
  } catch (err) {
    console.warn('[CurriculumAPI] Error loading student unlocks:', err);
  }

  // By default in demo mode, Laws of Motion is unlocked
  return ['chap-laws-of-motion'];
}

// -------------------------------------------------------------
// Student Chapter Stage Progression (Flow A: 5 Stages)
// -------------------------------------------------------------

const STORAGE_KEY_STAGE_PROGRESS = '@solvmate:student_stage_progress_v03';
const STORAGE_KEY_PREREQ_CHECKS = '@solvmate:student_prereq_checks_v03';
const STORAGE_KEY_STUDENT_FSRS = '@solvmate:student_card_fsrs';

export interface StudentChapterStageProgressData {
  student_id: string;
  chapter_id: string;
  stage_1_scoping_completed: boolean;
  stage_2_concepts_completed: boolean;
  stage_3_procedures_completed: boolean;
  stage_4_analogies_completed: boolean;
  stage_5_evidence_completed: boolean;
  completed_unit_ids: string[];
  updated_at: string;
}

/**
 * Fetches the student's 5-stage progress record for a specific chapter.
 */
export async function fetchStudentChapterStageProgress(
  studentId: string,
  chapterId: string
): Promise<StudentChapterStageProgressData> {
  const defaultState: StudentChapterStageProgressData = {
    student_id: studentId,
    chapter_id: chapterId,
    stage_1_scoping_completed: false,
    stage_2_concepts_completed: false,
    stage_3_procedures_completed: false,
    stage_4_analogies_completed: false,
    stage_5_evidence_completed: false,
    completed_unit_ids: [],
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('student_chapter_stage_progress')
        .select('*')
        .eq('student_id', studentId)
        .eq('chapter_id', chapterId)
        .maybeSingle();

      if (!error && data) {
        return {
          student_id: data.student_id,
          chapter_id: data.chapter_id,
          stage_1_scoping_completed: data.stage_1_scoping_completed,
          stage_2_concepts_completed: data.stage_2_concepts_completed,
          stage_3_procedures_completed: data.stage_3_procedures_completed,
          stage_4_analogies_completed: data.stage_4_analogies_completed,
          stage_5_evidence_completed: data.stage_5_evidence_completed,
          completed_unit_ids: Array.isArray(data.completed_unit_ids) ? data.completed_unit_ids : [],
          updated_at: data.updated_at,
        };
      }
    } catch (err) {
      console.warn('[CurriculumAPI] Supabase fetch stage progress error:', err);
    }
  }

  // AsyncStorage fallback
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_STAGE_PROGRESS);
    if (raw) {
      const map: Record<string, StudentChapterStageProgressData> = JSON.parse(raw);
      const key = `${studentId}:${chapterId}`;
      if (map[key]) {
        return map[key];
      }
    }
  } catch (err) {
    console.warn('[CurriculumAPI] Error reading stage progress from storage:', err);
  }

  return defaultState;
}

/**
 * Updates stage progression data for a student.
 */
export async function updateStudentChapterStageProgress(
  studentId: string,
  chapterId: string,
  updates: Partial<StudentChapterStageProgressData>
): Promise<StudentChapterStageProgressData> {
  const current = await fetchStudentChapterStageProgress(studentId, chapterId);
  const next: StudentChapterStageProgressData = {
    ...current,
    ...updates,
    student_id: studentId,
    chapter_id: chapterId,
    updated_at: new Date().toISOString(),
  };

  // 1. Supabase upsert
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('student_chapter_stage_progress').upsert({
        student_id: studentId,
        chapter_id: chapterId,
        stage_1_scoping_completed: next.stage_1_scoping_completed,
        stage_2_concepts_completed: next.stage_2_concepts_completed,
        stage_3_procedures_completed: next.stage_3_procedures_completed,
        stage_4_analogies_completed: next.stage_4_analogies_completed,
        stage_5_evidence_completed: next.stage_5_evidence_completed,
        completed_unit_ids: next.completed_unit_ids,
        updated_at: next.updated_at,
      });
    } catch (err) {
      console.warn('[CurriculumAPI] Supabase save stage progress error:', err);
    }
  }

  // 2. Local storage
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_STAGE_PROGRESS);
    const map: Record<string, StudentChapterStageProgressData> = raw ? JSON.parse(raw) : {};
    map[`${studentId}:${chapterId}`] = next;
    await appStorage.setItem(STORAGE_KEY_STAGE_PROGRESS, JSON.stringify(map));
  } catch (err) {
    console.warn('[CurriculumAPI] Storage save stage progress error:', err);
  }

  return next;
}

/**
 * Marks a specific unit (or milestone) as completed and optionally unlocks a stage banner.
 */
export async function markUnitCompleted(
  studentId: string,
  chapterId: string,
  unitId: string,
  stageField?: keyof Omit<StudentChapterStageProgressData, 'student_id' | 'chapter_id' | 'completed_unit_ids' | 'updated_at'>
): Promise<StudentChapterStageProgressData> {
  const current = await fetchStudentChapterStageProgress(studentId, chapterId);
  const completedSet = new Set(current.completed_unit_ids);
  completedSet.add(unitId);

  const updates: Partial<StudentChapterStageProgressData> = {
    completed_unit_ids: Array.from(completedSet),
  };

  if (stageField) {
    updates[stageField] = true as any;
  }

  return await updateStudentChapterStageProgress(studentId, chapterId, updates);
}

/**
 * Loads the list of prerequisite IDs that the student has checked off.
 */
export async function fetchStudentPrerequisiteChecks(
  studentId: string,
  chapterId: string
): Promise<string[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('student_prerequisite_checks')
        .select('prerequisite_id')
        .eq('student_id', studentId)
        .eq('is_known', true);

      if (!error && data) {
        return data.map((d: any) => d.prerequisite_id);
      }
    } catch {
      // Fallback
    }
  }

  try {
    const raw = await appStorage.getItem(STORAGE_KEY_PREREQ_CHECKS);
    if (raw) {
      const map: Record<string, string[]> = JSON.parse(raw);
      return map[`${studentId}:${chapterId}`] || [];
    }
  } catch {
    // Fallback
  }

  return [];
}

/**
 * Toggles a student prerequisite check state.
 */
export async function togglePrerequisiteCheck(
  studentId: string,
  chapterId: string,
  prerequisiteId: string,
  isKnown: boolean,
  mcqVerified?: boolean
): Promise<string[]> {
  const currentChecked = await fetchStudentPrerequisiteChecks(studentId, chapterId);
  const set = new Set(currentChecked);

  if (isKnown) {
    set.add(prerequisiteId);
  } else {
    set.delete(prerequisiteId);
  }

  const updated = Array.from(set);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('student_prerequisite_checks').upsert({
        student_id: studentId,
        prerequisite_id: prerequisiteId,
        is_known: isKnown,
        mcq_verified: mcqVerified ?? false,
        checked_at: new Date().toISOString(),
      });
    } catch {
      // Ignore
    }
  }

  try {
    const raw = await appStorage.getItem(STORAGE_KEY_PREREQ_CHECKS);
    const map: Record<string, string[]> = raw ? JSON.parse(raw) : {};
    map[`${studentId}:${chapterId}`] = updated;
    await appStorage.setItem(STORAGE_KEY_PREREQ_CHECKS, JSON.stringify(map));
  } catch {
    // Ignore
  }

  return updated;
}

/**
 * Batches updates to prerequisite check states (e.g. after verification quiz).
 */
export async function batchUpdatePrerequisiteChecks(
  studentId: string,
  chapterId: string,
  updates: Array<{ prerequisiteId: string; isKnown: boolean; mcqVerified?: boolean }>
): Promise<string[]> {
  const currentChecked = await fetchStudentPrerequisiteChecks(studentId, chapterId);
  const set = new Set(currentChecked);

  for (const u of updates) {
    if (u.isKnown) {
      set.add(u.prerequisiteId);
    } else {
      set.delete(u.prerequisiteId);
    }
  }

  const updated = Array.from(set);

  if (isSupabaseConfigured && supabase) {
    try {
      const rows = updates.map((u) => ({
        student_id: studentId,
        prerequisite_id: u.prerequisiteId,
        is_known: u.isKnown,
        mcq_verified: u.mcqVerified ?? false,
        checked_at: new Date().toISOString(),
      }));
      await supabase.from('student_prerequisite_checks').upsert(rows);
    } catch {
      // Ignore
    }
  }

  try {
    const raw = await appStorage.getItem(STORAGE_KEY_PREREQ_CHECKS);
    const map: Record<string, string[]> = raw ? JSON.parse(raw) : {};
    map[`${studentId}:${chapterId}`] = updated;
    await appStorage.setItem(STORAGE_KEY_PREREQ_CHECKS, JSON.stringify(map));
  } catch {
    // Ignore
  }

  return updated;
}

/**
 * Enrolls all Evidence & Reference cards into the FSRS spaced repetition table.
 */
export async function enrollEvidenceUnitsInFsrs(
  studentId: string,
  items: CurriculumEvidenceUnit[]
): Promise<void> {
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_STUDENT_FSRS);
    const map: Record<string, FsrsCardState> = raw ? JSON.parse(raw) : {};

    const now = new Date().toISOString();
    items.forEach((item) => {
      const cardKey = `${studentId}:${item.id}`;
      if (!map[cardKey]) {
        const initial = createInitialFsrsCard();
        initial.due_date = now;
        map[cardKey] = initial;
      }
    });

    await appStorage.setItem(STORAGE_KEY_STUDENT_FSRS, JSON.stringify(map));

    if (isSupabaseConfigured && supabase) {
      const rows = items.map((item) => {
        const initial = createInitialFsrsCard();
        return {
          student_id: studentId,
          question_id: item.id,
          stability: initial.stability,
          difficulty: initial.difficulty,
          elapsed_days: initial.elapsed_days,
          scheduled_days: initial.scheduled_days,
          reps: initial.reps,
          lapses: initial.lapses,
          state: initial.state,
          last_review: null,
          due_date: now,
        };
      });

      await supabase.from('student_card_fsrs').upsert(rows);
    }
  } catch (err) {
    console.warn('[CurriculumAPI] Error enrolling evidence items in FSRS:', err);
  }
}

