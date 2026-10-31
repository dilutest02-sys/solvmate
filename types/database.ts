export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';

export type PlanTier = 'normal' | 'premium';

export type StudentGradeLevel =
  | 'class_8'
  | 'class_9'
  | 'class_10'
  | 'class_11'
  | 'class_12'
  | 'repeater';

export type DebtRepaymentMode =
  | 'plus_10_daily'
  | 'full_today'
  | 'weekend_bucket';

export type SubNoteType =
  | 'video_note'
  | 'interactive_html'
  | 'carousel_pdf'
  | 'model_question_reveal';

export type KnowledgeEdgeType =
  | 'prerequisite_of'
  | 'analogy_to'
  | 'builds_on'
  | 'cross_subject_link';

export type V2QuestionFormat =
  | 'single_mcq'
  | 'multi_mcq'
  | 'assertion_reason'
  | 'match_nodes'
  | 'model_archetype';

export type WeaknessRankLevel =
  | 'weakest'
  | 'weak'
  | 'okay'
  | 'good'
  | 'very_good';

export type EffectivenessGrade = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';

export type CareerDomainTag =
  | 'engineering_systems'
  | 'biomedical_life'
  | 'computational_ai'
  | 'creative_design'
  | 'leadership_management'
  | 'pure_research';

export type MasteryStatus =
  | 'not_assessed'
  | 'learning_in_progress'
  | 'needs_reinforcement'
  | 'provisional_mastery'
  | 'retained_mastery';

export type ContentBlockType = 'note' | 'video' | 'image' | 'diagram';

export type DeckType =
  | 'assigned_deck'
  | 'concept_practice'
  | 'integration_quiz'
  | 'chapter_exam';

export type QuestionType = 'mcq' | 'one_word' | 'long_answer';

export type EvaluationConfidence = 'sufficient_evidence' | 'needs_clarification';

export type PacerStageType =
  | 'prerequisite'
  | 'scoping'
  | 'concept'
  | 'procedure'
  | 'analogy'
  | 'evidence_reference';

export interface CoreIdeaAnchor {
  id: string;
  label: string;
  keywords: string[];
  nudgeQuestion: string;
}

export type ConceptPriorityTag = 'high' | 'medium' | 'low';

export type StudyGoalType = 'daily' | 'weekly';

export interface PrerequisiteMcqOption {
  id: string;
  text: string;
  is_correct: boolean;
}

export interface StudySessionScreenVisit {
  screen: string;
  duration_seconds: number;
}

export interface QuestionOption {
  id: string;
  text: string;
  linked_concept_id?: string;
  misconception_note?: string;
}

export interface DiagnosticFollowupOption {
  text: string;
  target_concept_id?: string;
  is_correct: boolean;
}

export interface DiagnosticFollowup {
  prompt: string;
  options: DiagnosticFollowupOption[];
}

export interface ConceptBreakdownItem {
  concept_id: string;
  score_pct: number | null;
  evidence: string;
  status?: string;
}

export interface ModelQuestionRevealStep {
  stepNumber: number;
  title: string;
  formulaOrText: string;
  explanation: string;
}

export interface MatchNodePairItem {
  id: string;
  leftNodeText: string;
  rightNodeText: string;
  linkedConceptId?: string | null;
  misconceptionNote?: string | null;
}

export interface ConceptSubNoteRow {
  id: string;
  concept_id: string;
  sub_note_type: SubNoteType;
  title: string;
  youtube_url: string | null;
  interactive_html_payload: string;
  carousel_slides_json: unknown[];
  model_question_id: string | null;
  sequence_order: number;
  estimated_minutes: number;
  created_at: string;
}

export interface KnowledgeGraphEdgeRow {
  id: string;
  source_concept_id: string;
  target_concept_id: string;
  edge_type: KnowledgeEdgeType;
  connection_explanation: string;
  interactive_html_analogy: string;
  created_at: string;
}

export interface MetaLearningModuleRow {
  id: string;
  title: string;
  technique_category: string;
  summary: string;
  youtube_video_url: string | null;
  interactive_html_payload: string;
  carousel_slides_json: unknown[];
  application_prompt: string;
  linked_chapter_id: string | null;
  sort_order: number;
  created_at: string;
}

export interface StudentDailyStudyLogRow {
  id: string;
  student_id: string;
  study_date: string;
  target_minutes: number;
  carry_over_debt_minutes: number;
  in_app_seconds: number;
  effective_learning_seconds: number;
  idle_seconds: number;
  completed_pomodoro_blocks: number;
  supersessions_completed: number;
  early_exit_attempts: number;
  engagement_score_pct: number;
  accuracy_score_pct: number;
  progress_score_pct: number;
  effectiveness_grade: EffectivenessGrade | null;
  points_earned: number;
  daily_mission_plan_json: unknown[];
  completed_topic_ids: string[];
  updated_at: string;
}

export interface CareerDiscoveryOption {
  id: string;
  text: string;
  domainWeights: Partial<Record<CareerDomainTag, number>>;
  passionTag: string;
}

export interface CareerDiscoveryQuestionRow {
  id: string;
  prompt_text: string;
  question_context: 'peak_thinking_break' | 'post_qna' | 'ai_interviewer';
  options_json: CareerDiscoveryOption[];
  target_grade_min: StudentGradeLevel;
  sort_order: number;
  created_at: string;
}

export interface ParentAdminAlertRow {
  id: string;
  student_id: string;
  alert_type: 'three_days_absent' | 'debt_exceeded_120m';
  severity: 'medium' | 'high' | 'critical';
  title: string;
  message_body: string;
  accumulated_debt_minutes: number;
  consecutive_absent_days: number;
  is_acknowledged_by_parent: boolean;
  is_resolved_by_admin: boolean;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          role: UserRole;
          full_name: string;
          streak_count: number;
          last_study_date: string | null;
          plan_tier?: PlanTier;
          grade_level?: StudentGradeLevel;
          hobbies?: string[];
          interests?: string[];
          ambitions?: string[];
          learning_style_notes?: string;
          onboarding_completed?: boolean;
          daily_target_minutes?: number;
          accumulated_debt_minutes?: number;
          debt_repayment_mode?: DebtRepaymentMode;
          streak_freeze_available?: boolean;
          streak_frozen_date?: string | null;
          consecutive_absent_days?: number;
          monthly_ai_minutes_used?: number;
          monthly_ai_minutes_limit?: number;
          total_leaderboard_points?: number;
          total_s_grades?: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string;
          role?: UserRole;
          full_name?: string;
          streak_count?: number;
          last_study_date?: string | null;
          plan_tier?: PlanTier;
          grade_level?: StudentGradeLevel;
          hobbies?: string[];
          interests?: string[];
          ambitions?: string[];
          learning_style_notes?: string;
          onboarding_completed?: boolean;
          daily_target_minutes?: number;
          accumulated_debt_minutes?: number;
          debt_repayment_mode?: DebtRepaymentMode;
          streak_freeze_available?: boolean;
          streak_frozen_date?: string | null;
          consecutive_absent_days?: number;
          monthly_ai_minutes_used?: number;
          monthly_ai_minutes_limit?: number;
          total_leaderboard_points?: number;
          total_s_grades?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          role?: UserRole;
          full_name?: string;
          streak_count?: number;
          last_study_date?: string | null;
          plan_tier?: PlanTier;
          grade_level?: StudentGradeLevel;
          hobbies?: string[];
          interests?: string[];
          ambitions?: string[];
          learning_style_notes?: string;
          onboarding_completed?: boolean;
          daily_target_minutes?: number;
          accumulated_debt_minutes?: number;
          debt_repayment_mode?: DebtRepaymentMode;
          streak_freeze_available?: boolean;
          streak_frozen_date?: string | null;
          consecutive_absent_days?: number;
          monthly_ai_minutes_used?: number;
          monthly_ai_minutes_limit?: number;
          total_leaderboard_points?: number;
          total_s_grades?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      teacher_students: {
        Row: {
          id: string;
          teacher_id: string;
          student_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          student_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string;
          student_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'teacher_students_teacher_id_fkey';
            columns: ['teacher_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'teacher_students_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      subjects: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          sort_order: number;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          sort_order?: number;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          sort_order?: number;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'subjects_created_by_fkey';
            columns: ['created_by'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      chapters: {
        Row: {
          id: string;
          subject_id: string;
          title: string;
          description: string | null;
          sort_order: number;
          scoping_video_url: string | null;
          scoping_notes_markdown: string | null;
          scoping_map_items: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          subject_id: string;
          title: string;
          description?: string | null;
          sort_order?: number;
          scoping_video_url?: string | null;
          scoping_notes_markdown?: string | null;
          scoping_map_items?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          subject_id?: string;
          title?: string;
          description?: string | null;
          sort_order?: number;
          scoping_video_url?: string | null;
          scoping_notes_markdown?: string | null;
          scoping_map_items?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'chapters_subject_id_fkey';
            columns: ['subject_id'];
            referencedRelation: 'subjects';
            referencedColumns: ['id'];
          }
        ];
      };
      concepts: {
        Row: {
          id: string;
          chapter_id: string;
          title: string;
          summary: string | null;
          sequence_order: number;
          stage_type: PacerStageType;
          video_url: string | null;
          visual_notes_json: Json;
          higher_order_prompt: string | null;
          higher_order_expected_answer: string | null;
          higher_order_anchors_json: Json;
          priority_tag: ConceptPriorityTag;
          exam_frequency_score: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          chapter_id: string;
          title: string;
          summary?: string | null;
          sequence_order: number;
          stage_type?: PacerStageType;
          video_url?: string | null;
          visual_notes_json?: Json;
          higher_order_prompt?: string | null;
          higher_order_expected_answer?: string | null;
          higher_order_anchors_json?: Json;
          priority_tag?: ConceptPriorityTag;
          exam_frequency_score?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          chapter_id?: string;
          title?: string;
          summary?: string | null;
          sequence_order?: number;
          stage_type?: PacerStageType;
          video_url?: string | null;
          visual_notes_json?: Json;
          higher_order_prompt?: string | null;
          higher_order_expected_answer?: string | null;
          higher_order_anchors_json?: Json;
          priority_tag?: ConceptPriorityTag;
          exam_frequency_score?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'concepts_chapter_id_fkey';
            columns: ['chapter_id'];
            referencedRelation: 'chapters';
            referencedColumns: ['id'];
          }
        ];
      };
      concept_content_blocks: {
        Row: {
          id: string;
          concept_id: string;
          block_type: ContentBlockType;
          title: string | null;
          content_text: string | null;
          media_url: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          concept_id: string;
          block_type: ContentBlockType;
          title?: string | null;
          content_text?: string | null;
          media_url?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          concept_id?: string;
          block_type?: ContentBlockType;
          title?: string | null;
          content_text?: string | null;
          media_url?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'concept_content_blocks_concept_id_fkey';
            columns: ['concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          }
        ];
      };
      student_curriculum_unlocks: {
        Row: {
          id: string;
          student_id: string;
          subject_id: string | null;
          chapter_id: string | null;
          concept_id: string | null;
          unlocked_by: string | null;
          unlocked_at: string;
          force_unlock_all_stages: boolean;
        };
        Insert: {
          id?: string;
          student_id: string;
          subject_id?: string | null;
          chapter_id?: string | null;
          concept_id?: string | null;
          unlocked_by?: string | null;
          unlocked_at?: string;
          force_unlock_all_stages?: boolean;
        };
        Update: {
          id?: string;
          student_id?: string;
          subject_id?: string | null;
          chapter_id?: string | null;
          concept_id?: string | null;
          unlocked_by?: string | null;
          unlocked_at?: string;
          force_unlock_all_stages?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'student_curriculum_unlocks_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_curriculum_unlocks_subject_id_fkey';
            columns: ['subject_id'];
            referencedRelation: 'subjects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_curriculum_unlocks_chapter_id_fkey';
            columns: ['chapter_id'];
            referencedRelation: 'chapters';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_curriculum_unlocks_concept_id_fkey';
            columns: ['concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_curriculum_unlocks_unlocked_by_fkey';
            columns: ['unlocked_by'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      chapter_prerequisites: {
        Row: {
          id: string;
          chapter_id: string;
          title: string;
          explanation_markdown: string;
          worked_example: string | null;
          quick_check_question: string | null;
          quick_check_answer: string | null;
          mcq_options: Json;
          mcq_explanation: string | null;
          interactive_html_payload?: string;
          carousel_slides_json?: Json;
          pdf_url?: string | null;
          required_pass_count?: number;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          chapter_id: string;
          title: string;
          explanation_markdown: string;
          worked_example?: string | null;
          quick_check_question?: string | null;
          quick_check_answer?: string | null;
          mcq_options?: Json;
          mcq_explanation?: string | null;
          interactive_html_payload?: string;
          carousel_slides_json?: Json;
          pdf_url?: string | null;
          required_pass_count?: number;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          chapter_id?: string;
          title?: string;
          explanation_markdown?: string;
          worked_example?: string | null;
          quick_check_question?: string | null;
          quick_check_answer?: string | null;
          mcq_options?: Json;
          mcq_explanation?: string | null;
          interactive_html_payload?: string;
          carousel_slides_json?: Json;
          pdf_url?: string | null;
          required_pass_count?: number;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'chapter_prerequisites_chapter_id_fkey';
            columns: ['chapter_id'];
            referencedRelation: 'chapters';
            referencedColumns: ['id'];
          }
        ];
      };
      student_prerequisite_checks: {
        Row: {
          student_id: string;
          prerequisite_id: string;
          is_known: boolean;
          mcq_verified: boolean;
          mcq_attempted_at: string | null;
          checked_at: string;
        };
        Insert: {
          student_id: string;
          prerequisite_id: string;
          is_known?: boolean;
          mcq_verified?: boolean;
          mcq_attempted_at?: string | null;
          checked_at?: string;
        };
        Update: {
          student_id?: string;
          prerequisite_id?: string;
          is_known?: boolean;
          mcq_verified?: boolean;
          mcq_attempted_at?: string | null;
          checked_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_prerequisite_checks_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_prerequisite_checks_prerequisite_id_fkey';
            columns: ['prerequisite_id'];
            referencedRelation: 'chapter_prerequisites';
            referencedColumns: ['id'];
          }
        ];
      };
      student_chapter_stage_progress: {
        Row: {
          student_id: string;
          chapter_id: string;
          stage_1_scoping_completed: boolean;
          stage_2_concepts_completed: boolean;
          stage_3_procedures_completed: boolean;
          stage_4_analogies_completed: boolean;
          stage_5_evidence_completed: boolean;
          completed_unit_ids: string[];
          updated_at: string;
        };
        Insert: {
          student_id: string;
          chapter_id: string;
          stage_1_scoping_completed?: boolean;
          stage_2_concepts_completed?: boolean;
          stage_3_procedures_completed?: boolean;
          stage_4_analogies_completed?: boolean;
          stage_5_evidence_completed?: boolean;
          completed_unit_ids?: string[];
          updated_at?: string;
        };
        Update: {
          student_id?: string;
          chapter_id?: string;
          stage_1_scoping_completed?: boolean;
          stage_2_concepts_completed?: boolean;
          stage_3_procedures_completed?: boolean;
          stage_4_analogies_completed?: boolean;
          stage_5_evidence_completed?: boolean;
          completed_unit_ids?: string[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_chapter_stage_progress_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_chapter_stage_progress_chapter_id_fkey';
            columns: ['chapter_id'];
            referencedRelation: 'chapters';
            referencedColumns: ['id'];
          }
        ];
      };
      student_study_goals: {
        Row: {
          id: string;
          student_id: string;
          daily_target_minutes: number;
          scheduled_start_time: string | null;
          scheduled_end_time: string | null;
          active_days: Json;
          goal_type: StudyGoalType;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          daily_target_minutes?: number;
          scheduled_start_time?: string | null;
          scheduled_end_time?: string | null;
          active_days?: Json;
          goal_type?: StudyGoalType;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          daily_target_minutes?: number;
          scheduled_start_time?: string | null;
          scheduled_end_time?: string | null;
          active_days?: Json;
          goal_type?: StudyGoalType;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_study_goals_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      student_study_sessions: {
        Row: {
          id: string;
          student_id: string;
          started_at: string;
          ended_at: string | null;
          total_duration_seconds: number;
          active_duration_seconds: number;
          idle_duration_seconds: number;
          questions_attempted: number;
          questions_correct: number;
          concepts_progressed: number;
          stages_completed: string[];
          screens_visited: Json;
          effectiveness_score: number | null;
          session_notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          started_at?: string;
          ended_at?: string | null;
          total_duration_seconds?: number;
          active_duration_seconds?: number;
          idle_duration_seconds?: number;
          questions_attempted?: number;
          questions_correct?: number;
          concepts_progressed?: number;
          stages_completed?: string[];
          screens_visited?: Json;
          effectiveness_score?: number | null;
          session_notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          started_at?: string;
          ended_at?: string | null;
          total_duration_seconds?: number;
          active_duration_seconds?: number;
          idle_duration_seconds?: number;
          questions_attempted?: number;
          questions_correct?: number;
          concepts_progressed?: number;
          stages_completed?: string[];
          screens_visited?: Json;
          effectiveness_score?: number | null;
          session_notes?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_study_sessions_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      student_mind_map_nodes: {
        Row: {
          id: string;
          student_id: string;
          parent_node_id: string | null;
          title: string;
          description: string | null;
          mastery_status: MasteryStatus;
          linked_concept_id: string | null;
          is_manual_override: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          parent_node_id?: string | null;
          title: string;
          description?: string | null;
          mastery_status?: MasteryStatus;
          linked_concept_id?: string | null;
          is_manual_override?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          parent_node_id?: string | null;
          title?: string;
          description?: string | null;
          mastery_status?: MasteryStatus;
          linked_concept_id?: string | null;
          is_manual_override?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_mind_map_nodes_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_mind_map_nodes_parent_node_id_fkey';
            columns: ['parent_node_id'];
            referencedRelation: 'student_mind_map_nodes';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_mind_map_nodes_linked_concept_id_fkey';
            columns: ['linked_concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          }
        ];
      };
      decks: {
        Row: {
          id: string;
          teacher_id: string | null;
          title: string;
          description: string | null;
          deck_type: DeckType;
          chapter_id: string | null;
          concept_id: string | null;
          up_to_concept_order: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id?: string | null;
          title: string;
          description?: string | null;
          deck_type: DeckType;
          chapter_id?: string | null;
          concept_id?: string | null;
          up_to_concept_order?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string | null;
          title?: string;
          description?: string | null;
          deck_type?: DeckType;
          chapter_id?: string | null;
          concept_id?: string | null;
          up_to_concept_order?: number | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'decks_teacher_id_fkey';
            columns: ['teacher_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'decks_chapter_id_fkey';
            columns: ['chapter_id'];
            referencedRelation: 'chapters';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'decks_concept_id_fkey';
            columns: ['concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          }
        ];
      };
      student_assigned_decks: {
        Row: {
          id: string;
          student_id: string;
          deck_id: string;
          assigned_by: string | null;
          assigned_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          deck_id: string;
          assigned_by?: string | null;
          assigned_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          deck_id?: string;
          assigned_by?: string | null;
          assigned_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_assigned_decks_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_assigned_decks_deck_id_fkey';
            columns: ['deck_id'];
            referencedRelation: 'decks';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_assigned_decks_assigned_by_fkey';
            columns: ['assigned_by'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      questions: {
        Row: {
          id: string;
          deck_id: string;
          question_type: QuestionType;
          cognitive_level: number;
          prompt_text: string;
          correct_answer: string;
          options_json: Json;
          accepted_variations: string[];
          explanation: string;
          hints: string[];
          diagnostic_followup_json: Json | null;
          v2_format?: V2QuestionFormat;
          parent_model_question_id?: string | null;
          prerequisite_id?: string | null;
          sub_note_id?: string | null;
          step_by_step_reveal_json?: Json;
          correct_option_ids?: string[];
          assertion_text?: string | null;
          reason_text?: string | null;
          match_pairs_json?: Json;
          interactive_html_payload?: string;
          time_limit_seconds?: number;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          deck_id: string;
          question_type: QuestionType;
          cognitive_level: number;
          prompt_text: string;
          correct_answer: string;
          options_json?: Json;
          accepted_variations?: string[];
          explanation?: string;
          hints?: string[];
          diagnostic_followup_json?: Json | null;
          v2_format?: V2QuestionFormat;
          parent_model_question_id?: string | null;
          prerequisite_id?: string | null;
          sub_note_id?: string | null;
          step_by_step_reveal_json?: Json;
          correct_option_ids?: string[];
          assertion_text?: string | null;
          reason_text?: string | null;
          match_pairs_json?: Json;
          interactive_html_payload?: string;
          time_limit_seconds?: number;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          deck_id?: string;
          question_type?: QuestionType;
          cognitive_level?: number;
          prompt_text?: string;
          correct_answer?: string;
          options_json?: Json;
          accepted_variations?: string[];
          explanation?: string;
          hints?: string[];
          diagnostic_followup_json?: Json | null;
          v2_format?: V2QuestionFormat;
          parent_model_question_id?: string | null;
          prerequisite_id?: string | null;
          sub_note_id?: string | null;
          step_by_step_reveal_json?: Json;
          correct_option_ids?: string[];
          assertion_text?: string | null;
          reason_text?: string | null;
          match_pairs_json?: Json;
          interactive_html_payload?: string;
          time_limit_seconds?: number;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'questions_deck_id_fkey';
            columns: ['deck_id'];
            referencedRelation: 'decks';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'questions_parent_model_question_id_fkey';
            columns: ['parent_model_question_id'];
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'questions_prerequisite_id_fkey';
            columns: ['prerequisite_id'];
            referencedRelation: 'chapter_prerequisites';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'questions_sub_note_id_fkey';
            columns: ['sub_note_id'];
            referencedRelation: 'concept_sub_notes';
            referencedColumns: ['id'];
          }
        ];
      };
      question_concepts: {
        Row: {
          id: string;
          question_id: string;
          concept_id: string | null;
          tag_label: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          concept_id?: string | null;
          tag_label: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          concept_id?: string | null;
          tag_label?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'question_concepts_question_id_fkey';
            columns: ['question_id'];
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'question_concepts_concept_id_fkey';
            columns: ['concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          }
        ];
      };
      question_rubric_criteria: {
        Row: {
          id: string;
          question_id: string;
          concept_id: string | null;
          concept_tag: string;
          criterion_text: string;
          max_points: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          concept_id?: string | null;
          concept_tag: string;
          criterion_text: string;
          max_points?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          concept_id?: string | null;
          concept_tag?: string;
          criterion_text?: string;
          max_points?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'question_rubric_criteria_question_id_fkey';
            columns: ['question_id'];
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'question_rubric_criteria_concept_id_fkey';
            columns: ['concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          }
        ];
      };
      student_concept_mastery: {
        Row: {
          id: string;
          student_id: string;
          concept_id: string;
          status: MasteryStatus;
          accuracy_score: number;
          total_attempts: number;
          higher_order_passed: boolean;
          used_hints_recently: boolean;
          weakness_rank?: WeaknessRankLevel;
          weakness_score?: number;
          repeated_mistake_count?: number;
          is_graduated_to_studied?: boolean;
          ai_interviewer_verified_at?: string | null;
          last_assessed_at: string | null;
          next_reassessment_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          concept_id: string;
          status?: MasteryStatus;
          accuracy_score?: number;
          total_attempts?: number;
          higher_order_passed?: boolean;
          used_hints_recently?: boolean;
          weakness_rank?: WeaknessRankLevel;
          weakness_score?: number;
          repeated_mistake_count?: number;
          is_graduated_to_studied?: boolean;
          ai_interviewer_verified_at?: string | null;
          last_assessed_at?: string | null;
          next_reassessment_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          concept_id?: string;
          status?: MasteryStatus;
          accuracy_score?: number;
          total_attempts?: number;
          higher_order_passed?: boolean;
          used_hints_recently?: boolean;
          weakness_rank?: WeaknessRankLevel;
          weakness_score?: number;
          repeated_mistake_count?: number;
          is_graduated_to_studied?: boolean;
          ai_interviewer_verified_at?: string | null;
          last_assessed_at?: string | null;
          next_reassessment_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_concept_mastery_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_concept_mastery_concept_id_fkey';
            columns: ['concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          }
        ];
      };
      student_card_fsrs: {
        Row: {
          id: string;
          student_id: string;
          question_id: string;
          stability: number;
          difficulty: number;
          elapsed_days: number;
          scheduled_days: number;
          reps: number;
          lapses: number;
          state: number;
          due_date: string;
          last_review: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          question_id: string;
          stability?: number;
          difficulty?: number;
          elapsed_days?: number;
          scheduled_days?: number;
          reps?: number;
          lapses?: number;
          state?: number;
          due_date?: string;
          last_review?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          question_id?: string;
          stability?: number;
          difficulty?: number;
          elapsed_days?: number;
          scheduled_days?: number;
          reps?: number;
          lapses?: number;
          state?: number;
          due_date?: string;
          last_review?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_card_fsrs_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_card_fsrs_question_id_fkey';
            columns: ['question_id'];
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          }
        ];
      };
      student_review_queue: {
        Row: {
          id: string;
          student_id: string;
          question_id: string;
          concept_id: string | null;
          consecutive_correct_count: number;
          is_active: boolean;
          added_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          question_id: string;
          concept_id?: string | null;
          consecutive_correct_count?: number;
          is_active?: boolean;
          added_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          question_id?: string;
          concept_id?: string | null;
          consecutive_correct_count?: number;
          is_active?: boolean;
          added_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_review_queue_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_review_queue_question_id_fkey';
            columns: ['question_id'];
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_review_queue_concept_id_fkey';
            columns: ['concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          }
        ];
      };
      quiz_sessions: {
        Row: {
          id: string;
          student_id: string;
          deck_id: string;
          current_question_index: number;
          answers_state_json: Json;
          is_completed: boolean;
          score_pct: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          deck_id: string;
          current_question_index?: number;
          answers_state_json?: Json;
          is_completed?: boolean;
          score_pct?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          deck_id?: string;
          current_question_index?: number;
          answers_state_json?: Json;
          is_completed?: boolean;
          score_pct?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'quiz_sessions_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'quiz_sessions_deck_id_fkey';
            columns: ['deck_id'];
            referencedRelation: 'decks';
            referencedColumns: ['id'];
          }
        ];
      };
      diagnostic_evaluations: {
        Row: {
          id: string;
          student_id: string;
          question_id: string;
          evaluation_mode: string;
          student_reasoning_text: string | null;
          earliest_error_step: string | null;
          misconception_summary: string | null;
          confidence_state: EvaluationConfidence;
          clarification_question: string | null;
          concept_breakdown_json: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          question_id: string;
          evaluation_mode: string;
          student_reasoning_text?: string | null;
          earliest_error_step?: string | null;
          misconception_summary?: string | null;
          confidence_state?: EvaluationConfidence;
          clarification_question?: string | null;
          concept_breakdown_json?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          question_id?: string;
          evaluation_mode?: string;
          student_reasoning_text?: string | null;
          earliest_error_step?: string | null;
          misconception_summary?: string | null;
          confidence_state?: EvaluationConfidence;
          clarification_question?: string | null;
          concept_breakdown_json?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'diagnostic_evaluations_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'diagnostic_evaluations_question_id_fkey';
            columns: ['question_id'];
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          }
        ];
      };
      parent_students: {
        Row: {
          id: string;
          parent_id: string;
          student_id: string;
          parent_phone_whatsapp: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          parent_id: string;
          student_id: string;
          parent_phone_whatsapp?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          parent_id?: string;
          student_id?: string;
          parent_phone_whatsapp?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'parent_students_parent_id_fkey';
            columns: ['parent_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'parent_students_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      meta_learning_modules: {
        Row: {
          id: string;
          title: string;
          technique_category: string;
          summary: string;
          youtube_video_url: string | null;
          interactive_html_payload: string;
          carousel_slides_json: Json;
          application_prompt: string;
          linked_chapter_id: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          technique_category?: string;
          summary?: string;
          youtube_video_url?: string | null;
          interactive_html_payload?: string;
          carousel_slides_json?: Json;
          application_prompt?: string;
          linked_chapter_id?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          technique_category?: string;
          summary?: string;
          youtube_video_url?: string | null;
          interactive_html_payload?: string;
          carousel_slides_json?: Json;
          application_prompt?: string;
          linked_chapter_id?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'meta_learning_modules_linked_chapter_id_fkey';
            columns: ['linked_chapter_id'];
            referencedRelation: 'chapters';
            referencedColumns: ['id'];
          }
        ];
      };
      student_meta_learning_progress: {
        Row: {
          student_id: string;
          module_id: string;
          video_completed: boolean;
          quiz_passed: boolean;
          applied_in_curriculum: boolean;
          completed_at: string | null;
        };
        Insert: {
          student_id: string;
          module_id: string;
          video_completed?: boolean;
          quiz_passed?: boolean;
          applied_in_curriculum?: boolean;
          completed_at?: string | null;
        };
        Update: {
          student_id?: string;
          module_id?: string;
          video_completed?: boolean;
          quiz_passed?: boolean;
          applied_in_curriculum?: boolean;
          completed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'student_meta_learning_progress_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_meta_learning_progress_module_id_fkey';
            columns: ['module_id'];
            referencedRelation: 'meta_learning_modules';
            referencedColumns: ['id'];
          }
        ];
      };
      concept_sub_notes: {
        Row: {
          id: string;
          concept_id: string;
          sub_note_type: SubNoteType;
          title: string;
          youtube_url: string | null;
          interactive_html_payload: string;
          carousel_slides_json: Json;
          model_question_id: string | null;
          sequence_order: number;
          estimated_minutes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          concept_id: string;
          sub_note_type?: SubNoteType;
          title: string;
          youtube_url?: string | null;
          interactive_html_payload?: string;
          carousel_slides_json?: Json;
          model_question_id?: string | null;
          sequence_order?: number;
          estimated_minutes?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          concept_id?: string;
          sub_note_type?: SubNoteType;
          title?: string;
          youtube_url?: string | null;
          interactive_html_payload?: string;
          carousel_slides_json?: Json;
          model_question_id?: string | null;
          sequence_order?: number;
          estimated_minutes?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'concept_sub_notes_concept_id_fkey';
            columns: ['concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'concept_sub_notes_model_question_id_fkey';
            columns: ['model_question_id'];
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          }
        ];
      };
      knowledge_graph_edges: {
        Row: {
          id: string;
          source_concept_id: string;
          target_concept_id: string;
          edge_type: KnowledgeEdgeType;
          connection_explanation: string;
          interactive_html_analogy: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          source_concept_id: string;
          target_concept_id: string;
          edge_type?: KnowledgeEdgeType;
          connection_explanation?: string;
          interactive_html_analogy?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          source_concept_id?: string;
          target_concept_id?: string;
          edge_type?: KnowledgeEdgeType;
          connection_explanation?: string;
          interactive_html_analogy?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'knowledge_graph_edges_source_concept_id_fkey';
            columns: ['source_concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'knowledge_graph_edges_target_concept_id_fkey';
            columns: ['target_concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          }
        ];
      };
      student_canvas_submissions: {
        Row: {
          id: string;
          student_id: string;
          chapter_id: string | null;
          concept_id: string | null;
          is_timed_exam: boolean;
          duration_seconds: number;
          nodes_json: Json;
          edges_json: Json;
          evaluation_score_pct: number | null;
          missing_connections_feedback: string;
          teacher_or_ai_reviewed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          chapter_id?: string | null;
          concept_id?: string | null;
          is_timed_exam?: boolean;
          duration_seconds?: number;
          nodes_json?: Json;
          edges_json?: Json;
          evaluation_score_pct?: number | null;
          missing_connections_feedback?: string;
          teacher_or_ai_reviewed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          chapter_id?: string | null;
          concept_id?: string | null;
          is_timed_exam?: boolean;
          duration_seconds?: number;
          nodes_json?: Json;
          edges_json?: Json;
          evaluation_score_pct?: number | null;
          missing_connections_feedback?: string;
          teacher_or_ai_reviewed?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_canvas_submissions_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_canvas_submissions_chapter_id_fkey';
            columns: ['chapter_id'];
            referencedRelation: 'chapters';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_canvas_submissions_concept_id_fkey';
            columns: ['concept_id'];
            referencedRelation: 'concepts';
            referencedColumns: ['id'];
          }
        ];
      };
      student_daily_study_logs: {
        Row: {
          id: string;
          student_id: string;
          study_date: string;
          target_minutes: number;
          carry_over_debt_minutes: number;
          in_app_seconds: number;
          effective_learning_seconds: number;
          idle_seconds: number;
          completed_pomodoro_blocks: number;
          supersessions_completed: number;
          early_exit_attempts: number;
          engagement_score_pct: number;
          accuracy_score_pct: number;
          progress_score_pct: number;
          effectiveness_grade: EffectivenessGrade | null;
          points_earned: number;
          daily_mission_plan_json: Json;
          completed_topic_ids: string[];
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          study_date?: string;
          target_minutes?: number;
          carry_over_debt_minutes?: number;
          in_app_seconds?: number;
          effective_learning_seconds?: number;
          idle_seconds?: number;
          completed_pomodoro_blocks?: number;
          supersessions_completed?: number;
          early_exit_attempts?: number;
          engagement_score_pct?: number;
          accuracy_score_pct?: number;
          progress_score_pct?: number;
          effectiveness_grade?: EffectivenessGrade | null;
          points_earned?: number;
          daily_mission_plan_json?: Json;
          completed_topic_ids?: string[];
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          study_date?: string;
          target_minutes?: number;
          carry_over_debt_minutes?: number;
          in_app_seconds?: number;
          effective_learning_seconds?: number;
          idle_seconds?: number;
          completed_pomodoro_blocks?: number;
          supersessions_completed?: number;
          early_exit_attempts?: number;
          engagement_score_pct?: number;
          accuracy_score_pct?: number;
          progress_score_pct?: number;
          effectiveness_grade?: EffectivenessGrade | null;
          points_earned?: number;
          daily_mission_plan_json?: Json;
          completed_topic_ids?: string[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_daily_study_logs_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      career_discovery_questions: {
        Row: {
          id: string;
          prompt_text: string;
          question_context: string;
          options_json: Json;
          target_grade_min: StudentGradeLevel;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          prompt_text: string;
          question_context?: string;
          options_json?: Json;
          target_grade_min?: StudentGradeLevel;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          prompt_text?: string;
          question_context?: string;
          options_json?: Json;
          target_grade_min?: StudentGradeLevel;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      student_career_responses: {
        Row: {
          id: string;
          student_id: string;
          question_id: string | null;
          source_mode: string;
          prompt_asked: string;
          student_answer_text: string;
          domain_weights_json: Json;
          detected_passions: string[];
          recorded_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          question_id?: string | null;
          source_mode?: string;
          prompt_asked: string;
          student_answer_text: string;
          domain_weights_json?: Json;
          detected_passions?: string[];
          recorded_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          question_id?: string | null;
          source_mode?: string;
          prompt_asked?: string;
          student_answer_text?: string;
          domain_weights_json?: Json;
          detected_passions?: string[];
          recorded_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'student_career_responses_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_career_responses_question_id_fkey';
            columns: ['question_id'];
            referencedRelation: 'career_discovery_questions';
            referencedColumns: ['id'];
          }
        ];
      };
      parent_admin_alerts: {
        Row: {
          id: string;
          student_id: string;
          alert_type: string;
          severity: string;
          title: string;
          message_body: string;
          accumulated_debt_minutes: number;
          consecutive_absent_days: number;
          is_acknowledged_by_parent: boolean;
          is_resolved_by_admin: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          alert_type: string;
          severity?: string;
          title: string;
          message_body: string;
          accumulated_debt_minutes?: number;
          consecutive_absent_days?: number;
          is_acknowledged_by_parent?: boolean;
          is_resolved_by_admin?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          alert_type?: string;
          severity?: string;
          title?: string;
          message_body?: string;
          accumulated_debt_minutes?: number;
          consecutive_absent_days?: number;
          is_acknowledged_by_parent?: boolean;
          is_resolved_by_admin?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'parent_admin_alerts_student_id_fkey';
            columns: ['student_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_teacher: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_teacher_of: {
        Args: {
          target_student_id: string;
        };
        Returns: boolean;
      };
      is_parent_of: {
        Args: {
          target_student_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      user_role: UserRole;
      mastery_status: MasteryStatus;
      content_block_type: ContentBlockType;
      deck_type: DeckType;
      question_type: QuestionType;
      evaluation_confidence: EvaluationConfidence;
      pacer_stage_type: PacerStageType;
      plan_tier: PlanTier;
      student_grade_level: StudentGradeLevel;
      debt_repayment_mode: DebtRepaymentMode;
      sub_note_type: SubNoteType;
      knowledge_edge_type: KnowledgeEdgeType;
      v2_question_format: V2QuestionFormat;
      weakness_rank_level: WeaknessRankLevel;
      effectiveness_grade: EffectivenessGrade;
      career_domain_tag: CareerDomainTag;
    };
    CompositeTypes: Record<string, never>;
  };
}

// Convenience Model Type Aliases
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export type TeacherStudent = Database['public']['Tables']['teacher_students']['Row'];
export type TeacherStudentInsert = Database['public']['Tables']['teacher_students']['Insert'];
export type TeacherStudentUpdate = Database['public']['Tables']['teacher_students']['Update'];

export type Subject = Database['public']['Tables']['subjects']['Row'];
export type SubjectInsert = Database['public']['Tables']['subjects']['Insert'];
export type SubjectUpdate = Database['public']['Tables']['subjects']['Update'];

export type Chapter = Database['public']['Tables']['chapters']['Row'];
export type ChapterInsert = Database['public']['Tables']['chapters']['Insert'];
export type ChapterUpdate = Database['public']['Tables']['chapters']['Update'];

export type Concept = Database['public']['Tables']['concepts']['Row'];
export type ConceptInsert = Database['public']['Tables']['concepts']['Insert'];
export type ConceptUpdate = Database['public']['Tables']['concepts']['Update'];

export type ConceptContentBlock = Database['public']['Tables']['concept_content_blocks']['Row'];
export type ConceptContentBlockInsert = Database['public']['Tables']['concept_content_blocks']['Insert'];
export type ConceptContentBlockUpdate = Database['public']['Tables']['concept_content_blocks']['Update'];

export type ChapterPrerequisite = Database['public']['Tables']['chapter_prerequisites']['Row'];
export type ChapterPrerequisiteInsert = Database['public']['Tables']['chapter_prerequisites']['Insert'];
export type ChapterPrerequisiteUpdate = Database['public']['Tables']['chapter_prerequisites']['Update'];

export type StudentPrerequisiteCheck = Database['public']['Tables']['student_prerequisite_checks']['Row'];
export type StudentPrerequisiteCheckInsert = Database['public']['Tables']['student_prerequisite_checks']['Insert'];
export type StudentPrerequisiteCheckUpdate = Database['public']['Tables']['student_prerequisite_checks']['Update'];

export type StudentChapterStageProgress = Database['public']['Tables']['student_chapter_stage_progress']['Row'];
export type StudentChapterStageProgressInsert = Database['public']['Tables']['student_chapter_stage_progress']['Insert'];
export type StudentChapterStageProgressUpdate = Database['public']['Tables']['student_chapter_stage_progress']['Update'];

export type StudentCurriculumUnlock = Database['public']['Tables']['student_curriculum_unlocks']['Row'];
export type StudentCurriculumUnlockInsert = Database['public']['Tables']['student_curriculum_unlocks']['Insert'];
export type StudentCurriculumUnlockUpdate = Database['public']['Tables']['student_curriculum_unlocks']['Update'];

export type StudentMindMapNode = Database['public']['Tables']['student_mind_map_nodes']['Row'];
export type StudentMindMapNodeInsert = Database['public']['Tables']['student_mind_map_nodes']['Insert'];
export type StudentMindMapNodeUpdate = Database['public']['Tables']['student_mind_map_nodes']['Update'];

export type Deck = Database['public']['Tables']['decks']['Row'];
export type DeckInsert = Database['public']['Tables']['decks']['Insert'];
export type DeckUpdate = Database['public']['Tables']['decks']['Update'];

export type StudentAssignedDeck = Database['public']['Tables']['student_assigned_decks']['Row'];
export type StudentAssignedDeckInsert = Database['public']['Tables']['student_assigned_decks']['Insert'];
export type StudentAssignedDeckUpdate = Database['public']['Tables']['student_assigned_decks']['Update'];

export type Question = Database['public']['Tables']['questions']['Row'];
export type QuestionInsert = Database['public']['Tables']['questions']['Insert'];
export type QuestionUpdate = Database['public']['Tables']['questions']['Update'];

export type QuestionConcept = Database['public']['Tables']['question_concepts']['Row'];
export type QuestionConceptInsert = Database['public']['Tables']['question_concepts']['Insert'];
export type QuestionConceptUpdate = Database['public']['Tables']['question_concepts']['Update'];

export type QuestionRubricCriterion = Database['public']['Tables']['question_rubric_criteria']['Row'];
export type QuestionRubricCriterionInsert = Database['public']['Tables']['question_rubric_criteria']['Insert'];
export type QuestionRubricCriterionUpdate = Database['public']['Tables']['question_rubric_criteria']['Update'];

export type StudentConceptMastery = Database['public']['Tables']['student_concept_mastery']['Row'];
export type StudentConceptMasteryInsert = Database['public']['Tables']['student_concept_mastery']['Insert'];
export type StudentConceptMasteryUpdate = Database['public']['Tables']['student_concept_mastery']['Update'];

export type StudentCardFsrs = Database['public']['Tables']['student_card_fsrs']['Row'];
export type StudentCardFsrsInsert = Database['public']['Tables']['student_card_fsrs']['Insert'];
export type StudentCardFsrsUpdate = Database['public']['Tables']['student_card_fsrs']['Update'];

export type StudentReviewQueue = Database['public']['Tables']['student_review_queue']['Row'];
export type StudentReviewQueueInsert = Database['public']['Tables']['student_review_queue']['Insert'];
export type StudentReviewQueueUpdate = Database['public']['Tables']['student_review_queue']['Update'];

export type QuizSession = Database['public']['Tables']['quiz_sessions']['Row'];
export type QuizSessionInsert = Database['public']['Tables']['quiz_sessions']['Insert'];
export type QuizSessionUpdate = Database['public']['Tables']['quiz_sessions']['Update'];

export type DiagnosticEvaluation = Database['public']['Tables']['diagnostic_evaluations']['Row'];
export type DiagnosticEvaluationInsert = Database['public']['Tables']['diagnostic_evaluations']['Insert'];
export type DiagnosticEvaluationUpdate = Database['public']['Tables']['diagnostic_evaluations']['Update'];

export type StudentStudyGoal = Database['public']['Tables']['student_study_goals']['Row'];
export type StudentStudyGoalInsert = Database['public']['Tables']['student_study_goals']['Insert'];
export type StudentStudyGoalUpdate = Database['public']['Tables']['student_study_goals']['Update'];

export type StudentStudySession = Database['public']['Tables']['student_study_sessions']['Row'];
export type StudentStudySessionInsert = Database['public']['Tables']['student_study_sessions']['Insert'];
export type StudentStudySessionUpdate = Database['public']['Tables']['student_study_sessions']['Update'];

export type ParentStudent = Database['public']['Tables']['parent_students']['Row'];
export type ParentStudentInsert = Database['public']['Tables']['parent_students']['Insert'];
export type ParentStudentUpdate = Database['public']['Tables']['parent_students']['Update'];

export type MetaLearningModule = Database['public']['Tables']['meta_learning_modules']['Row'];
export type MetaLearningModuleInsert = Database['public']['Tables']['meta_learning_modules']['Insert'];
export type MetaLearningModuleUpdate = Database['public']['Tables']['meta_learning_modules']['Update'];

export type StudentMetaLearningProgress = Database['public']['Tables']['student_meta_learning_progress']['Row'];
export type StudentMetaLearningProgressInsert = Database['public']['Tables']['student_meta_learning_progress']['Insert'];
export type StudentMetaLearningProgressUpdate = Database['public']['Tables']['student_meta_learning_progress']['Update'];

export type ConceptSubNote = Database['public']['Tables']['concept_sub_notes']['Row'];
export type ConceptSubNoteInsert = Database['public']['Tables']['concept_sub_notes']['Insert'];
export type ConceptSubNoteUpdate = Database['public']['Tables']['concept_sub_notes']['Update'];

export type KnowledgeGraphEdge = Database['public']['Tables']['knowledge_graph_edges']['Row'];
export type KnowledgeGraphEdgeInsert = Database['public']['Tables']['knowledge_graph_edges']['Insert'];
export type KnowledgeGraphEdgeUpdate = Database['public']['Tables']['knowledge_graph_edges']['Update'];

export type StudentCanvasSubmission = Database['public']['Tables']['student_canvas_submissions']['Row'];
export type StudentCanvasSubmissionInsert = Database['public']['Tables']['student_canvas_submissions']['Insert'];
export type StudentCanvasSubmissionUpdate = Database['public']['Tables']['student_canvas_submissions']['Update'];

export type StudentDailyStudyLog = Database['public']['Tables']['student_daily_study_logs']['Row'];
export type StudentDailyStudyLogInsert = Database['public']['Tables']['student_daily_study_logs']['Insert'];
export type StudentDailyStudyLogUpdate = Database['public']['Tables']['student_daily_study_logs']['Update'];

export type CareerDiscoveryQuestion = Database['public']['Tables']['career_discovery_questions']['Row'];
export type CareerDiscoveryQuestionInsert = Database['public']['Tables']['career_discovery_questions']['Insert'];
export type CareerDiscoveryQuestionUpdate = Database['public']['Tables']['career_discovery_questions']['Update'];

export type StudentCareerResponse = Database['public']['Tables']['student_career_responses']['Row'];
export type StudentCareerResponseInsert = Database['public']['Tables']['student_career_responses']['Insert'];
export type StudentCareerResponseUpdate = Database['public']['Tables']['student_career_responses']['Update'];

export type ParentAdminAlert = Database['public']['Tables']['parent_admin_alerts']['Row'];
export type ParentAdminAlertInsert = Database['public']['Tables']['parent_admin_alerts']['Insert'];
export type ParentAdminAlertUpdate = Database['public']['Tables']['parent_admin_alerts']['Update'];
