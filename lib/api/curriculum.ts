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
  ChapterPrerequisite,
  Concept,
  Question,
  Subject,
} from '@/types/database';
import { CoreIdeaAnchor } from '@/lib/evaluation/higher-order-matcher';
import { createInitialFsrsCard, FsrsCardState } from '@/lib/fsrs/fsrs-scheduler';

export interface CurriculumStagePrerequisite {
  id: string;
  chapter_id: string;
  title: string;
  explanation_markdown: string;
  worked_example?: string | null;
  quick_check_question?: string | null;
  quick_check_answer?: string | null;
  sort_order: number;
}

export interface CurriculumConceptUnit {
  id: string;
  chapter_id: string;
  title: string;
  summary?: string | null;
  sequence_order: number;
  stage_type: 'concept' | 'procedure' | 'analogy' | 'evidence_reference';
  video_url?: string | null;
  visual_notes_json: unknown;
  higher_order_prompt?: string | null;
  higher_order_expected_answer?: string | null;
  higher_order_anchors_json: CoreIdeaAnchor[];
  questions_count?: number;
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
    video_url: 'https://www.youtube.com/watch?v=1XSyyjcEHo0',
    visual_notes_json: [
      {
        id: 'c1-vn-1',
        title: 'Three Types of Inertia',
        content: '1. Inertia of Rest: Resists starting motion (dust falling from beaten carpet).\n2. Inertia of Motion: Resists stopping (passenger pitching forward on braking).\n3. Inertia of Direction: Resists path change (mud flying tangentially off rotating wheel).',
      },
      {
        id: 'c1-vn-2',
        title: 'Mass as Quantitative Measure of Inertia',
        content: 'Greater mass = Greater inertia. A 5000 kg truck has far more inertia than a 50 kg scooter, requiring far greater force to produce the same change in velocity.',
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
    video_url: 'https://www.youtube.com/watch?v=qu_P4lbmV_I',
    visual_notes_json: [
      {
        id: 'c2-vn-1',
        title: 'Differential Momentum Form',
        content: 'F_net = dp/dt = d(mv)/dt = m(dv/dt) + v(dm/dt). For constant mass systems (dm/dt = 0), this simplifies to F_net = ma.',
      },
      {
        id: 'c2-vn-2',
        title: 'Impulse Relation (F * Δt = Δp)',
        content: 'For a given change in momentum Δp, increasing contact time Δt dramatically decreases the peak impact force F felt by the body.',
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
];

export const SEEDED_PROCEDURES: CurriculumProcedureUnit[] = [
  {
    id: 'proc-fbd',
    chapter_id: 'chap-laws-of-motion',
    title: 'Drawing Free-Body Diagrams (FBD) Step-by-Step',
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
const STORAGE_KEY_CURRICULUM = '@solvmate:curriculum_data_v03';
const STORAGE_KEY_UNLOCKS = '@solvmate:curriculum_unlocks_v03';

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
  isKnown: boolean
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

