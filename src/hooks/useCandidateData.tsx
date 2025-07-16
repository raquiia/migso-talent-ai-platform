import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface CandidateFullData {
  id: string;
  profile: {
    full_name: string | null;
    email: string | null;
    phone: string | null;
    created_at: string | null;
    application_status: string | null;
    gdpr_accepted: boolean | null;
    gdpr_accepted_date: string | null;
    sembly_consent: boolean | null;
    data_processing_consent: boolean | null;
    data_retention_consent: boolean | null;
    current_location: string | null;
    cv_filename: string | null;
    cv_file_path: string | null;
    first_name: string | null;
    last_name: string | null;
    current_company: string | null;
    last_position: string | null;
    education_level: string | null;
    education_field: string | null;
    linkedin_profile: string | null;
    country: string | null;
    city: string | null;
    postal_code: string | null;
    street: string | null;
    address_complement: string | null;
    diploma_title: string | null;
    diploma_school: string | null;
    diploma_year: string | null;
    methodologies: string[] | null;
    tools: string[] | null;
    custom_tools: string[] | null;
    sectors_of_interest: string[] | null;
    recent_missions: string | null;
    career_changes: string | null;
    career_objective: string | null;
    motivation_migso: string | null;
    ongoing_applications: string | null;
    key_criteria: string | null;
    english_level: string | null;
    english_certification: string | null;
    english_details: string | null;
    years_of_experience: number | null;
    challenges: any | null;
    strengths: any | null;
  } | null;
  mission_preferences: {
    availability: string;
    salary: number;
    work_mode: string;
    locations: string[];
    mobility_radius: number;
    mission_duration: string | null;
    mission_type: string | null;
    preferred_team_size: string | null;
    team_preference: string | null;
    transport_preferences: string[] | null;
    career_evolution: string[] | null;
    additional_info: string | null;
  } | null;
  pmo_assessments: {
    ai_pmo_score: number | null;
    cv_pmo_score: number | null;
    ai_recommendation: string | null;
    ai_analysis_summary: string | null;
    seniority_level: string | null;
    team_size_managed: number | null;
    project_methodology: string | null;
    largest_project_budget: number | null;
    certification_pmp: boolean | null;
    certification_prince2: boolean | null;
    certification_other: string | null;
    remote_team_experience: boolean | null;
    international_experience: boolean | null;
    industries_experience: string[] | null;
    project_tools: string[] | null;
    skills_planning: number | null;
    skills_budget_management: number | null;
    skills_risk_management: number | null;
    skills_stakeholder_management: number | null;
    skills_governance: number | null;
    stakeholder_communication_frequency: string | null;
    pmo_skills_essay: string | null;
    risk_management_approach: string | null;
    project_scheduling_approach: string | null;
    project_complexity: string | null;
    project_size: string | null;
    case_studies_answers: any | null;
    cv_analysis: any | null;
    admin_notes: string | null;
    created_at: string | null;
  } | null;
}

export const useCandidateData = (candidateId?: string) => {
  const [data, setData] = useState<CandidateFullData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchCandidateData = async (targetId: string) => {
    try {
      setLoading(true);
      setError(null);

      // 1. Get profile data
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', targetId)
        .eq('deleted', false)
        .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      if (!profileData) {
        throw new Error('Candidat non trouvé');
      }

      // 2. Get mission preferences
      const { data: missionPrefs, error: missionError } = await supabase
        .from('mission_preferences')
        .select('*')
        .eq('user_id', targetId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (missionError) {
        console.warn('Erreur récupération préférences mission:', missionError);
      }

      // 3. Get PMO assessments
      const { data: pmoAssessment, error: pmoError } = await supabase
        .from('pmo_assessments')
        .select('*')
        .eq('user_id', targetId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (pmoError) {
        console.warn('Erreur récupération évaluations PMO:', pmoError);
      }

      const candidateData: CandidateFullData = {
        id: targetId,
        profile: profileData,
        mission_preferences: missionPrefs,
        pmo_assessments: pmoAssessment
      };

      setData(candidateData);
    } catch (err) {
      console.error('Error fetching candidate data:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      toast({
        title: "Erreur",
        description: "Impossible de charger les données du candidat",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    if (candidateId) {
      fetchCandidateData(candidateId);
    }
  };

  useEffect(() => {
    if (candidateId) {
      fetchCandidateData(candidateId);
    } else {
      setLoading(false);
      setError('ID candidat manquant');
    }
  }, [candidateId]);

  return {
    data,
    loading,
    error,
    refreshData
  };
};