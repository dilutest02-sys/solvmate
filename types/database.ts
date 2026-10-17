export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'student' | 'teacher';

export type MasteryStatus =
  | 'not_assessed'
  | 'learning_in_progress'
  | 'needs_reinforcement'
  | 'provisional_mastery'
  | 'retained_mastery';

export type ContentBlockType = 'note' | 'video' | 'image' | 'diagram';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: UserRole;
          full_name: string;
          streak_count: number;
          last_study_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: UserRole;
          full_name?: string;
          streak_count?: number;
          last_study_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: UserRole;
          full_name?: string;
          streak_count?: number;
          last_study_date?: string | null;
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
          created_at: string;
        };
        Insert: {
          id?: string;
          subject_id: string;
          title: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          subject_id?: string;
          title?: string;
          description?: string | null;
          sort_order?: number;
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
          created_at: string;
        };
        Insert: {
          id?: string;
          chapter_id: string;
          title: string;
          summary?: string | null;
          sequence_order: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          chapter_id?: string;
          title?: string;
          summary?: string | null;
          sequence_order?: number;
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
        };
        Insert: {
          id?: string;
          student_id: string;
          subject_id?: string | null;
          chapter_id?: string | null;
          concept_id?: string | null;
          unlocked_by?: string | null;
          unlocked_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          subject_id?: string | null;
          chapter_id?: string | null;
          concept_id?: string | null;
          unlocked_by?: string | null;
          unlocked_at?: string;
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
      student_mind_map_nodes: {
        Row: {
          id: string;
          student_id: string;
          parent_node_id: string | null;
          title: string;
          description: string | null;
          mastery_status: MasteryStatus;
          linked_concept_id: string | null;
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
    };
    Enums: {
      user_role: UserRole;
      mastery_status: MasteryStatus;
      content_block_type: ContentBlockType;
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

export type StudentCurriculumUnlock = Database['public']['Tables']['student_curriculum_unlocks']['Row'];
export type StudentCurriculumUnlockInsert = Database['public']['Tables']['student_curriculum_unlocks']['Insert'];
export type StudentCurriculumUnlockUpdate = Database['public']['Tables']['student_curriculum_unlocks']['Update'];

export type StudentMindMapNode = Database['public']['Tables']['student_mind_map_nodes']['Row'];
export type StudentMindMapNodeInsert = Database['public']['Tables']['student_mind_map_nodes']['Insert'];
export type StudentMindMapNodeUpdate = Database['public']['Tables']['student_mind_map_nodes']['Update'];
