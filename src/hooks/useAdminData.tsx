import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface CandidateData {
  id: string;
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
  deleted: boolean | null;
  deleted_at: string | null;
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
    ai_recommendation: string | null;
    seniority_level: string | null;
    team_size_managed: number | null;
    project_methodology: string | null;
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

      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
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
          deleted,
          deleted_at,
          mission_preferences:mission_preferences(
            availability,
            salary,
            work_mode,
            locations,
            mobility_radius
          ),
          pmo_assessments:pmo_assessments(
            ai_pmo_score,
            cv_pmo_score,
            ai_recommendation,
            seniority_level,
            team_size_managed,
            project_methodology
          )
        `)
        .eq('deleted', false)
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      // Transform the data to match our interface
      const transformedData = (data || []).map(item => ({
        ...item,
        mission_preferences: item.mission_preferences?.[0] || null,
        pmo_assessments: item.pmo_assessments?.[0] || null
      })) as CandidateData[];
      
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

  const refreshData = () => {
    fetchCandidates();
  };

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