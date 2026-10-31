// File: lib/career/career-discovery-engine.ts
import {
  CareerDiscoveryQuestionRow,
  CareerDomainTag,
  StudentGradeLevel,
} from '@/types/database';

export type PostTenthStreamId =
  | 'biology_science_pcb_pcmb'
  | 'computer_science_maths_pcm_cs'
  | 'core_engineering_design_pcm';

export interface PostTenthStreamRecommendation {
  streamId: PostTenthStreamId;
  streamTitle: string;
  fitPercentage: number;
  whyThisFitsStudent: string;
  subjectsIncluded: string[];
}

export interface CareerPathwayMatch {
  careerTitle: string;
  domainTag: CareerDomainTag;
  matchPercentage: number;
  passionAlignmentSummary: string;
  aptitudeEvidenceSummary: string;
  postTenthStreamRequired: string;
}

export interface StudentLongitudinalCareerReport {
  totalResponsesAnalyzed: number;
  dataMaturityLevel: 'early_discovery' | 'developing_profile' | 'high_confidence_1yr';
  topDomainScores: Array<{
    domain: CareerDomainTag;
    label: string;
    scorePct: number;
  }>;
  recommendedPostTenthStreams: PostTenthStreamRecommendation[];
  topCareerPathways: CareerPathwayMatch[];
  parentGuidanceSummary: string;
}

export interface SubjectAptitudeSnapshot {
  physicsAccuracyPct: number;
  chemistryAccuracyPct: number;
  biologyAccuracyPct: number;
  mathsAccuracyPct: number;
}

export const CAREER_DOMAIN_LABELS: Readonly<Record<CareerDomainTag, string>> = {
  engineering_systems: 'Engineering, Machines & Physical Systems',
  biomedical_life: 'Medicine, Biology & Human Health Sciences',
  computational_ai: 'Computer Science, Algorithms & AI Logic',
  creative_design: 'Architecture, Product Design & Visual Spatial',
  leadership_management: 'Entrepreneurship, Strategy & Leadership',
  pure_research: 'Deep Scientific Discovery & Theoretical Research',
};

/**
 * Starter bank of Peak-Thinking Career & Curiosity Micro-Questions
 * designed specifically for Class 8, 9, and 10 students.
 */
export const DEFAULT_CAREER_DISCOVERY_QUESTIONS: readonly CareerDiscoveryQuestionRow[] = [
  {
    id: 'career-q-01',
    prompt_text:
      'When you see a complex gadget or system (like a drone or a hospital scanner), what makes you most curious?',
    question_context: 'peak_thinking_break',
    target_grade_min: 'class_8',
    sort_order: 1,
    created_at: '2026-10-31T00:00:00.000Z',
    options_json: [
      {
        id: 'opt-1a',
        text: 'How the motors, forces, and physical parts move together',
        domainWeights: { engineering_systems: 3, creative_design: 1 },
        passionTag: 'Mechanics & Robotics',
      },
      {
        id: 'opt-1b',
        text: 'How the software code and sensors make automatic decisions',
        domainWeights: { computational_ai: 3, engineering_systems: 1 },
        passionTag: 'Coding & Autonomous AI',
      },
      {
        id: 'opt-1c',
        text: 'How it helps doctors diagnose or heal the human body',
        domainWeights: { biomedical_life: 3, pure_research: 1 },
        passionTag: 'Medical Technology & Healing',
      },
      {
        id: 'opt-1d',
        text: 'How it was designed to look sleek, comfortable, and easy for humans',
        domainWeights: { creative_design: 3, leadership_management: 1 },
        passionTag: 'Product & Industrial Design',
      },
    ],
  },
  {
    id: 'career-q-02',
    prompt_text:
      'You just finished a tough 25-minute study block! Which kind of problem felt the most satisfying to crack?',
    question_context: 'peak_thinking_break',
    target_grade_min: 'class_8',
    sort_order: 2,
    created_at: '2026-10-31T00:00:00.000Z',
    options_json: [
      {
        id: 'opt-2a',
        text: 'Tracing step-by-step math logic where every number clicks into place',
        domainWeights: { computational_ai: 3, engineering_systems: 2 },
        passionTag: 'Mathematical Problem Solving',
      },
      {
        id: 'opt-2b',
        text: 'Understanding how living cells, organs, or nature’s pathways connect',
        domainWeights: { biomedical_life: 3, pure_research: 2 },
        passionTag: 'Living Systems & Biology',
      },
      {
        id: 'opt-2c',
        text: 'Visualizing 3D diagrams, forces, and how things move in space',
        domainWeights: { engineering_systems: 3, creative_design: 2 },
        passionTag: 'Spatial & Physics Intuition',
      },
      {
        id: 'opt-2d',
        text: 'Asking "Why does this law exist in the first place?"',
        domainWeights: { pure_research: 3, computational_ai: 1 },
        passionTag: 'First-Principles Research',
      },
    ],
  },
  {
    id: 'career-q-03',
    prompt_text:
      'If your school gave your team ₹50,000 to build something for Kerala in 1 month, what role would you naturally take?',
    question_context: 'peak_thinking_break',
    target_grade_min: 'class_8',
    sort_order: 3,
    created_at: '2026-10-31T00:00:00.000Z',
    options_json: [
      {
        id: 'opt-3a',
        text: 'Lead the team strategy, pitch the idea, and organize everyone’s strengths',
        domainWeights: { leadership_management: 3, creative_design: 1 },
        passionTag: 'Leadership & Entrepreneurship',
      },
      {
        id: 'opt-3b',
        text: 'Build the app, algorithm, or automation behind the scenes',
        domainWeights: { computational_ai: 3 },
        passionTag: 'Software & AI Engineering',
      },
      {
        id: 'opt-3c',
        text: 'Solve a healthcare, nutrition, or environmental problem for families',
        domainWeights: { biomedical_life: 3, pure_research: 1 },
        passionTag: 'Healthcare & Life Impact',
      },
      {
        id: 'opt-3d',
        text: 'Build the physical hardware prototype or architectural model',
        domainWeights: { engineering_systems: 2, creative_design: 2 },
        passionTag: 'Hardware & Architecture',
      },
    ],
  },
];

/**
 * Picks the next Peak-Thinking Career Micro-Question that the student hasn't answered recently.
 */
export function selectNextCareerMicroQuestion(params: {
  studentGrade: StudentGradeLevel;
  answeredQuestionIds: readonly string[];
  questionPool?: readonly CareerDiscoveryQuestionRow[];
}): CareerDiscoveryQuestionRow {
  const pool =
    params.questionPool && params.questionPool.length > 0
      ? params.questionPool
      : DEFAULT_CAREER_DISCOVERY_QUESTIONS;

  const answeredSet = new Set(params.answeredQuestionIds);
  const unanswered = pool.filter((q) => !answeredSet.has(q.id));

  if (unanswered.length > 0) {
    return unanswered[0];
  }
  return pool[params.answeredQuestionIds.length % pool.length];
}

/**
 * Synthesizes 1-to-5 years of micro-question answers, AI Interviewer passion tags,
 * student hobbies, and actual Physics/Chemistry/Biology/Maths accuracy into:
 * 1. Post-10th Stream Recommendations (Biology Science vs. Computer Science vs. Core Engineering)
 * 2. Top Career Pathways for Parents & Students
 */
export function generateLongitudinalCareerAndStreamReport(params: {
  studentName: string;
  studentGrade: StudentGradeLevel;
  recordedDomainWeights: ReadonlyArray<Partial<Record<CareerDomainTag, number>>>;
  detectedPassions: readonly string[];
  hobbies: readonly string[];
  aptitude: SubjectAptitudeSnapshot;
}): StudentLongitudinalCareerReport {
  const rawTotals: Record<CareerDomainTag, number> = {
    engineering_systems: 10,
    biomedical_life: 10,
    computational_ai: 10,
    creative_design: 10,
    leadership_management: 10,
    pure_research: 10,
  };

  for (const weights of params.recordedDomainWeights) {
    (Object.keys(rawTotals) as CareerDomainTag[]).forEach((domain) => {
      const val = weights[domain];
      if (typeof val === 'number' && Number.isFinite(val)) {
        rawTotals[domain] += val;
      }
    });
  }

  // Blend in demonstrated academic aptitude (Physics/Maths/Biology/Chemistry accuracy)
  rawTotals.engineering_systems += Math.round(
    (params.aptitude.physicsAccuracyPct * 0.6 +
      params.aptitude.mathsAccuracyPct * 0.4) *
      0.15
  );
  rawTotals.biomedical_life += Math.round(
    (params.aptitude.biologyAccuracyPct * 0.7 +
      params.aptitude.chemistryAccuracyPct * 0.3) *
      0.15
  );
  rawTotals.computational_ai += Math.round(
    (params.aptitude.mathsAccuracyPct * 0.7 +
      params.aptitude.physicsAccuracyPct * 0.3) *
      0.15
  );
  rawTotals.pure_research += Math.round(
    ((params.aptitude.physicsAccuracyPct +
      params.aptitude.chemistryAccuracyPct +
      params.aptitude.biologyAccuracyPct) /
      3) *
      0.12
  );

  const maxScore = Math.max(...Object.values(rawTotals), 1);
  const topDomainScores = (Object.keys(rawTotals) as CareerDomainTag[])
    .map((domain) => ({
      domain,
      label: CAREER_DOMAIN_LABELS[domain],
      scorePct: Math.min(99, Math.max(25, Math.round((rawTotals[domain] / maxScore) * 95))),
    }))
    .sort((a, b) => b.scorePct - a.scorePct);

  const scoreMap = new Map<CareerDomainTag, number>(
    topDomainScores.map((d) => [d.domain, d.scorePct])
  );

  // Compute Post-10th Standard Stream Fit (Crucial for Class 8, 9 & 10 students)
  const bioFit = Math.round(
    (scoreMap.get('biomedical_life') ?? 50) * 0.65 +
      (scoreMap.get('pure_research') ?? 50) * 0.35
  );
  const csMathsFit = Math.round(
    (scoreMap.get('computational_ai') ?? 50) * 0.65 +
      (scoreMap.get('engineering_systems') ?? 50) * 0.35
  );
  const engDesignFit = Math.round(
    (scoreMap.get('engineering_systems') ?? 50) * 0.55 +
      (scoreMap.get('creative_design') ?? 50) * 0.45
  );

  const recommendedPostTenthStreams: PostTenthStreamRecommendation[] = [
    {
      streamId: 'biology_science_pcb_pcmb' as const,
      streamTitle: 'Biology Science (PCMB / PCB — Medical, Biotech & Life Sciences)',
      fitPercentage: bioFit,
      whyThisFitsStudent:
        'Strong curiosity for living systems, human health, and cause-effect biological pathways.',
      subjectsIncluded: ['Physics', 'Chemistry', 'Biology', 'Mathematics (Optional)'],
    },
    {
      streamId: 'computer_science_maths_pcm_cs' as const,
      streamTitle: 'Computer Science & Maths (PCM + CS — AI, Software & Quantitative Tech)',
      fitPercentage: csMathsFit,
      whyThisFitsStudent:
        'High engagement in algorithmic step-by-step logic, mathematical patterns, and systems thinking.',
      subjectsIncluded: ['Physics', 'Chemistry', 'Mathematics', 'Computer Science'],
    },
    {
      streamId: 'core_engineering_design_pcm' as const,
      streamTitle: 'Core Engineering, Robotics & Architecture (PCM + Technical Design)',
      fitPercentage: engDesignFit,
      whyThisFitsStudent:
        'Strong spatial 3D visualization, physical mechanism intuition, and creative problem-solving.',
      subjectsIncluded: ['Physics', 'Chemistry', 'Mathematics', 'Engineering Graphics / Design'],
    },
  ].sort((a, b) => b.fitPercentage - a.fitPercentage);

  const catalog: Array<{
    careerTitle: string;
    domainTag: CareerDomainTag;
    passionAlignmentSummary: string;
    aptitudeEvidenceSummary: string;
    postTenthStreamRequired: string;
  }> = [
    {
      careerTitle: 'AI & Machine Learning Systems Architect',
      domainTag: 'computational_ai',
      passionAlignmentSummary: 'Thrives on logical puzzles, automation, and building smart systems.',
      aptitudeEvidenceSummary: 'Backed by strong mathematical and procedural step-by-step accuracy.',
      postTenthStreamRequired: 'Plus-One Computer Science (PCM + CS)',
    },
    {
      careerTitle: 'Clinical Physician / Biomedical Researcher (MD / Biotech)',
      domainTag: 'biomedical_life',
      passionAlignmentSummary: 'Driven by human health, diagnostic detective work, and biological mechanisms.',
      aptitudeEvidenceSummary: 'Supported by high retention on Stage 5 reference drills and life-science concepts.',
      postTenthStreamRequired: 'Plus-One Biology Science (PCB / PCMB)',
    },
    {
      careerTitle: 'Robotics, Aerospace & Mechatronics Engineer',
      domainTag: 'engineering_systems',
      passionAlignmentSummary: 'Loves understanding how forces, machines, and hardware work in the real world.',
      aptitudeEvidenceSummary: 'Demonstrated through Physics concept mastery and 3D mind-map connections.',
      postTenthStreamRequired: 'Plus-One Science with Mathematics (PCM)',
    },
    {
      careerTitle: 'Product Design Engineer / Sustainable Architect',
      domainTag: 'creative_design',
      passionAlignmentSummary: 'Combines visual spatial creativity with practical human-centered engineering.',
      aptitudeEvidenceSummary: 'Strong performance on visual analogies and 2D-to-3D mind-map synthesis.',
      postTenthStreamRequired: 'Plus-One Mathematics (PCM)',
    },
    {
      careerTitle: 'Tech Founder & Product Strategy Leader',
      domainTag: 'leadership_management',
      passionAlignmentSummary: 'Motivated by organizing teams, solving real-world problems, and high-level strategy.',
      aptitudeEvidenceSummary: 'Consistent daily study discipline and cross-topic synthesis.',
      postTenthStreamRequired: 'Plus-One PCM / PCMB + Entrepreneurship',
    },
  ];

  const topCareerPathways: CareerPathwayMatch[] = catalog
    .map((item) => ({
      ...item,
      matchPercentage: scoreMap.get(item.domainTag) ?? 60,
    }))
    .sort((a, b) => b.matchPercentage - a.matchPercentage);

  const count = params.recordedDomainWeights.length;
  const dataMaturityLevel =
    count >= 50
      ? 'high_confidence_1yr'
      : count >= 10
      ? 'developing_profile'
      : 'early_discovery';

  const topStream = recommendedPostTenthStreams[0];
  const topCareer = topCareerPathways[0];

  return {
    totalResponsesAnalyzed: count,
    dataMaturityLevel,
    topDomainScores,
    recommendedPostTenthStreams,
    topCareerPathways,
    parentGuidanceSummary: `Based on ${count} peak-thinking reflections and live concept performance, ${params.studentName} shows the strongest natural alignment (${topStream.fitPercentage}%) with "${topStream.streamTitle}" after 10th Standard, with high long-term potential in ${topCareer.careerTitle}.`,
  };
}
