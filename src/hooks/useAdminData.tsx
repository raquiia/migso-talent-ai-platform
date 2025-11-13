import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface CandidateData {
  id: string;
  full_name: string | null;
  first_name: string | null;
  last_name: string | null;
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
  deleted: boolean | null;
  deleted_at: string | null;
  education_level: string | null;
  diploma_title: string | null;
  diploma_year: string | null;
  years_of_experience: number | null;
  current_company: string | null;
  last_position: string | null;
  methodologies: string[] | null;
  tools: string[] | null;
  sectors_of_interest: string[] | null;
  mission_preferences: {
    availability: string;
    salary: number;
    work_mode: string;
    locations: string[];
    mobility_radius: number;
  } | null;
  pmo_assessments: {
    ai_pmo_score: number | null;
    cv_pmo_score: number | null;
    automated_score: number | null;
    ai_recommendation: string | null;
    ai_analysis_summary: string | null;
    cv_analysis: any | null;
    seniority_level: string | null;
    team_size_managed: number | null;
    project_methodology: string | null;
    skills_planning: number | null;
    skills_risk_management: number | null;
    skills_stakeholder_management: number | null;
    skills_budget_management: number | null;
    skills_governance: number | null;
  } | null;
}

export const useAdminData = () => {
  const [candidates, setCandidates] = useState<CandidateData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('fetchCandidates: Starting to fetch candidates...');

      // 1. Récupérer les profils de base
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          first_name,
          last_name,
          email,
          phone,
          created_at,
          application_status,
          gdpr_accepted,
          gdpr_accepted_date,
          sembly_consent,
          data_processing_consent,
          data_retention_consent,
          current_location,
          cv_filename,
          cv_file_path,
          deleted,
          deleted_at,
          education_level,
          diploma_title,
          diploma_year,
          years_of_experience,
          current_company,
          last_position,
          methodologies,
          tools,
          sectors_of_interest
        `)
        .eq('deleted', false)
        .order('created_at', { ascending: false });

      if (profilesError) {
        throw profilesError;
      }

      console.log('fetchCandidates: Profils récupérés (non supprimés):', profiles?.length || 0);

      if (!profiles || profiles.length === 0) {
        console.log('fetchCandidates: No profiles found, setting empty candidates array');
        setCandidates([]);
        return;
      }

      // 2. Récupérer les préférences de mission pour tous les profils
      const profileIds = profiles.map(p => p.id);
      const { data: missionPrefs, error: missionError } = await supabase
        .from('mission_preferences')
        .select(`
          user_id,
          availability,
          salary,
          work_mode,
          locations,
          mobility_radius
        `)
        .in('user_id', profileIds);

      if (missionError) {
        console.warn('Erreur récupération préférences:', missionError);
      }

      // 3. Récupérer les évaluations PMO pour tous les profils
      const { data: pmoAssessments, error: pmoError } = await supabase
        .from('pmo_assessments')
        .select(`
          user_id,
          ai_pmo_score,
          cv_pmo_score,
          automated_score,
          ai_recommendation,
          ai_analysis_summary,
          cv_analysis,
          seniority_level,
          team_size_managed,
          project_methodology,
          skills_planning,
          skills_risk_management,
          skills_stakeholder_management,
          skills_budget_management,
          skills_governance
        `)
        .in('user_id', profileIds);

      if (pmoError) {
        console.warn('Erreur récupération évaluations PMO:', pmoError);
      }

      // 4. Combiner toutes les données
      const transformedData = profiles.map(profile => {
        const missionPref = missionPrefs?.find(mp => mp.user_id === profile.id) || null;
        const pmoAssessment = pmoAssessments?.find(pa => pa.user_id === profile.id) || null;

        return {
          ...profile,
          mission_preferences: missionPref,
          pmo_assessments: pmoAssessment
        };
      }) as CandidateData[];

      console.log('Candidats transformés:', transformedData.length);
      console.log('Détails des candidats:', transformedData.map(c => ({
        id: c.id,
        email: c.email,
        full_name: c.full_name,
        first_name: c.first_name,
        last_name: c.last_name,
        status: c.application_status
      })));
      setCandidates(transformedData);
    } catch (err) {
      console.error('Error fetching candidates:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      toast({
        title: "Erreur",
        description: "Impossible de charger les données des candidats",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDeletedCandidates = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          email,
          phone,
          created_at,
          deleted_at,
          application_status,
          current_location,
          cv_filename
        `)
        .eq('deleted', true)
        .order('deleted_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      return data || [];
    } catch (err) {
      console.error('Error fetching deleted candidates:', err);
      toast({
        title: "Erreur",
        description: "Impossible de charger les candidats supprimés",
        variant: "destructive"
      });
      return [];
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('audit_logs')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(100);

      if (fetchError) {
        throw fetchError;
      }

      return data || [];
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      toast({
        title: "Erreur",
        description: "Impossible de charger les logs d'audit",
        variant: "destructive"
      });
      return [];
    }
  };

  const fetchUserPermissions = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('user_permissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      return data || [];
    } catch (err) {
      console.error('Error fetching user permissions:', err);
      toast({
        title: "Erreur",
        description: "Impossible de charger les permissions utilisateur",
        variant: "destructive"
      });
      return [];
    }
  };

  const restoreCandidate = async (candidateId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          deleted: false, 
          deleted_at: null 
        })
        .eq('id', candidateId);

      if (error) {
        throw error;
      }

      toast({
        title: "Succès",
        description: "Candidat restauré avec succès",
      });
      
      return true;
    } catch (err) {
      console.error('Error restoring candidate:', err);
      toast({
        title: "Erreur",
        description: "Impossible de restaurer le candidat",
        variant: "destructive"
      });
      return false;
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const refreshData = useCallback(() => {
    console.log('refreshData: Refreshing candidates data...');
    fetchCandidates();
  }, []);

  return {
    candidates,
    loading,
    error,
    refreshData,
    fetchDeletedCandidates,
    fetchAuditLogs,
    fetchUserPermissions,
    restoreCandidate
  };
};