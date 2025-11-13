export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          details: string | null
          id: string
          ip_address: string | null
          target_id: string | null
          target_type: string
          timestamp: string | null
          user_email: string
          user_id: string | null
        }
        Insert: {
          action: string
          details?: string | null
          id?: string
          ip_address?: string | null
          target_id?: string | null
          target_type: string
          timestamp?: string | null
          user_email: string
          user_id?: string | null
        }
        Update: {
          action?: string
          details?: string | null
          id?: string
          ip_address?: string | null
          target_id?: string | null
          target_type?: string
          timestamp?: string | null
          user_email?: string
          user_id?: string | null
        }
        Relationships: []
      }
      business_rules: {
        Row: {
          city_name: string
          country_code: string
          country_name: string
          created_at: string
          currency: string
          id: string
          is_active: boolean
          max_salary_annual: number
          min_salary_annual: number
          updated_at: string
        }
        Insert: {
          city_name: string
          country_code: string
          country_name: string
          created_at?: string
          currency?: string
          id?: string
          is_active?: boolean
          max_salary_annual: number
          min_salary_annual: number
          updated_at?: string
        }
        Update: {
          city_name?: string
          country_code?: string
          country_name?: string
          created_at?: string
          currency?: string
          id?: string
          is_active?: boolean
          max_salary_annual?: number
          min_salary_annual?: number
          updated_at?: string
        }
        Relationships: []
      }
      candidate_sessions: {
        Row: {
          completed_steps: string[] | null
          created_at: string | null
          current_step: string | null
          email: string
          expires_at: string | null
          form_data: Json
          id: string
          last_activity_at: string | null
          resume_token: string | null
          session_id: string
          updated_at: string | null
        }
        Insert: {
          completed_steps?: string[] | null
          created_at?: string | null
          current_step?: string | null
          email: string
          expires_at?: string | null
          form_data?: Json
          id?: string
          last_activity_at?: string | null
          resume_token?: string | null
          session_id: string
          updated_at?: string | null
        }
        Update: {
          completed_steps?: string[] | null
          created_at?: string | null
          current_step?: string | null
          email?: string
          expires_at?: string | null
          form_data?: Json
          id?: string
          last_activity_at?: string | null
          resume_token?: string | null
          session_id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      mission_preferences: {
        Row: {
          additional_info: string | null
          availability: string
          career_evolution: string[] | null
          created_at: string | null
          id: string
          locations: string[]
          mission_duration: string | null
          mission_type: string | null
          mobility_radius: number
          preferred_team_size: string | null
          salary: number
          team_preference: string | null
          transport_preferences: string[] | null
          updated_at: string | null
          user_id: string | null
          work_mode: string
        }
        Insert: {
          additional_info?: string | null
          availability: string
          career_evolution?: string[] | null
          created_at?: string | null
          id?: string
          locations: string[]
          mission_duration?: string | null
          mission_type?: string | null
          mobility_radius: number
          preferred_team_size?: string | null
          salary: number
          team_preference?: string | null
          transport_preferences?: string[] | null
          updated_at?: string | null
          user_id?: string | null
          work_mode: string
        }
        Update: {
          additional_info?: string | null
          availability?: string
          career_evolution?: string[] | null
          created_at?: string | null
          id?: string
          locations?: string[]
          mission_duration?: string | null
          mission_type?: string | null
          mobility_radius?: number
          preferred_team_size?: string | null
          salary?: number
          team_preference?: string | null
          transport_preferences?: string[] | null
          updated_at?: string | null
          user_id?: string | null
          work_mode?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_assessments: {
        Row: {
          admin_notes: string | null
          ai_analysis_summary: string | null
          ai_pmo_score: number | null
          ai_recommendation: string | null
          automated_score: number | null
          case_studies_answers: Json | null
          certification_other: string | null
          certification_pmp: boolean | null
          certification_prince2: boolean | null
          created_at: string | null
          cv_analysis: Json | null
          cv_pmo_score: number | null
          id: string
          industries_experience: string[] | null
          international_experience: boolean | null
          largest_project_budget: number | null
          pmo_skills_essay: string | null
          project_complexity: string | null
          project_methodology:
            | Database["public"]["Enums"]["project_methodology_type"]
            | null
          project_scheduling_approach: string | null
          project_size: string | null
          project_tools: string[] | null
          remote_team_experience: boolean | null
          risk_management_approach: string | null
          seniority_level: string | null
          skills_budget_management: number | null
          skills_governance: number | null
          skills_planning: number | null
          skills_risk_management: number | null
          skills_stakeholder_management: number | null
          stakeholder_communication_frequency:
            | Database["public"]["Enums"]["communication_frequency_type"]
            | null
          team_size_managed: number | null
          user_id: string | null
        }
        Insert: {
          admin_notes?: string | null
          ai_analysis_summary?: string | null
          ai_pmo_score?: number | null
          ai_recommendation?: string | null
          automated_score?: number | null
          case_studies_answers?: Json | null
          certification_other?: string | null
          certification_pmp?: boolean | null
          certification_prince2?: boolean | null
          created_at?: string | null
          cv_analysis?: Json | null
          cv_pmo_score?: number | null
          id?: string
          industries_experience?: string[] | null
          international_experience?: boolean | null
          largest_project_budget?: number | null
          pmo_skills_essay?: string | null
          project_complexity?: string | null
          project_methodology?:
            | Database["public"]["Enums"]["project_methodology_type"]
            | null
          project_scheduling_approach?: string | null
          project_size?: string | null
          project_tools?: string[] | null
          remote_team_experience?: boolean | null
          risk_management_approach?: string | null
          seniority_level?: string | null
          skills_budget_management?: number | null
          skills_governance?: number | null
          skills_planning?: number | null
          skills_risk_management?: number | null
          skills_stakeholder_management?: number | null
          stakeholder_communication_frequency?:
            | Database["public"]["Enums"]["communication_frequency_type"]
            | null
          team_size_managed?: number | null
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          ai_analysis_summary?: string | null
          ai_pmo_score?: number | null
          ai_recommendation?: string | null
          automated_score?: number | null
          case_studies_answers?: Json | null
          certification_other?: string | null
          certification_pmp?: boolean | null
          certification_prince2?: boolean | null
          created_at?: string | null
          cv_analysis?: Json | null
          cv_pmo_score?: number | null
          id?: string
          industries_experience?: string[] | null
          international_experience?: boolean | null
          largest_project_budget?: number | null
          pmo_skills_essay?: string | null
          project_complexity?: string | null
          project_methodology?:
            | Database["public"]["Enums"]["project_methodology_type"]
            | null
          project_scheduling_approach?: string | null
          project_size?: string | null
          project_tools?: string[] | null
          remote_team_experience?: boolean | null
          risk_management_approach?: string | null
          seniority_level?: string | null
          skills_budget_management?: number | null
          skills_governance?: number | null
          skills_planning?: number | null
          skills_risk_management?: number | null
          skills_stakeholder_management?: number | null
          stakeholder_communication_frequency?:
            | Database["public"]["Enums"]["communication_frequency_type"]
            | null
          team_size_managed?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pmo_assessments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address_complement: string | null
          application_status: string | null
          career_changes: string | null
          career_objective: string | null
          challenges: Json | null
          city: string | null
          country: string | null
          created_at: string | null
          current_company: string | null
          current_location: string | null
          custom_tools: string[] | null
          cv_file_path: string | null
          cv_filename: string | null
          data_processing_consent: boolean | null
          data_retention_consent: boolean | null
          deleted: boolean | null
          deleted_at: string | null
          diploma_school: string | null
          diploma_title: string | null
          diploma_year: string | null
          education_field: string | null
          education_level: string | null
          email: string | null
          english_certification: string | null
          english_details: string | null
          english_level: string | null
          first_name: string | null
          full_name: string | null
          gdpr_accepted: boolean | null
          gdpr_accepted_date: string | null
          id: string
          key_criteria: string | null
          last_name: string | null
          last_position: string | null
          linkedin_profile: string | null
          methodologies: string[] | null
          motivation_migso: string | null
          ongoing_applications: string | null
          phone: string | null
          postal_code: string | null
          recent_missions: string | null
          sectors_of_interest: string[] | null
          sembly_consent: boolean | null
          sembly_consent_date: string | null
          street: string | null
          strengths: Json | null
          tools: string[] | null
          updated_at: string | null
          years_of_experience: number | null
        }
        Insert: {
          address_complement?: string | null
          application_status?: string | null
          career_changes?: string | null
          career_objective?: string | null
          challenges?: Json | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          current_company?: string | null
          current_location?: string | null
          custom_tools?: string[] | null
          cv_file_path?: string | null
          cv_filename?: string | null
          data_processing_consent?: boolean | null
          data_retention_consent?: boolean | null
          deleted?: boolean | null
          deleted_at?: string | null
          diploma_school?: string | null
          diploma_title?: string | null
          diploma_year?: string | null
          education_field?: string | null
          education_level?: string | null
          email?: string | null
          english_certification?: string | null
          english_details?: string | null
          english_level?: string | null
          first_name?: string | null
          full_name?: string | null
          gdpr_accepted?: boolean | null
          gdpr_accepted_date?: string | null
          id: string
          key_criteria?: string | null
          last_name?: string | null
          last_position?: string | null
          linkedin_profile?: string | null
          methodologies?: string[] | null
          motivation_migso?: string | null
          ongoing_applications?: string | null
          phone?: string | null
          postal_code?: string | null
          recent_missions?: string | null
          sectors_of_interest?: string[] | null
          sembly_consent?: boolean | null
          sembly_consent_date?: string | null
          street?: string | null
          strengths?: Json | null
          tools?: string[] | null
          updated_at?: string | null
          years_of_experience?: number | null
        }
        Update: {
          address_complement?: string | null
          application_status?: string | null
          career_changes?: string | null
          career_objective?: string | null
          challenges?: Json | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          current_company?: string | null
          current_location?: string | null
          custom_tools?: string[] | null
          cv_file_path?: string | null
          cv_filename?: string | null
          data_processing_consent?: boolean | null
          data_retention_consent?: boolean | null
          deleted?: boolean | null
          deleted_at?: string | null
          diploma_school?: string | null
          diploma_title?: string | null
          diploma_year?: string | null
          education_field?: string | null
          education_level?: string | null
          email?: string | null
          english_certification?: string | null
          english_details?: string | null
          english_level?: string | null
          first_name?: string | null
          full_name?: string | null
          gdpr_accepted?: boolean | null
          gdpr_accepted_date?: string | null
          id?: string
          key_criteria?: string | null
          last_name?: string | null
          last_position?: string | null
          linkedin_profile?: string | null
          methodologies?: string[] | null
          motivation_migso?: string | null
          ongoing_applications?: string | null
          phone?: string | null
          postal_code?: string | null
          recent_missions?: string | null
          sectors_of_interest?: string[] | null
          sembly_consent?: boolean | null
          sembly_consent_date?: string | null
          street?: string | null
          strengths?: Json | null
          tools?: string[] | null
          updated_at?: string | null
          years_of_experience?: number | null
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          created_at: string | null
          email: string
          full_name: string
          id: string
          last_modified: string | null
          modified_by: string
          permissions: Json
          role: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          full_name: string
          id?: string
          last_modified?: string | null
          modified_by: string
          permissions: Json
          role: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          last_modified?: string | null
          modified_by?: string
          permissions?: Json
          role?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"] | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"] | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"] | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_expired_sessions: { Args: never; Returns: number }
      insert_audit_log: {
        Args: {
          p_action: string
          p_details?: string
          p_ip_address?: string
          p_target_id?: string
          p_target_type: string
        }
        Returns: string
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
    }
    Enums: {
      communication_frequency_type: "daily" | "weekly" | "bi_weekly" | "monthly"
      project_methodology_type: "agile" | "waterfall" | "hybrid"
      user_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      communication_frequency_type: ["daily", "weekly", "bi_weekly", "monthly"],
      project_methodology_type: ["agile", "waterfall", "hybrid"],
      user_role: ["admin", "user"],
    },
  },
} as const
