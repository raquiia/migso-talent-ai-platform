import { useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useCandidateData } from "@/hooks/useCandidateData";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Loader2 } from "lucide-react";
import { auditActions } from "@/lib/audit";
import ExecutiveSummaryCard from "@/components/application-summary/ExecutiveSummaryCard";
import ProfessionalProfileSection from "@/components/application-summary/ProfessionalProfileSection";
import PreferencesAndAssessmentSection from "@/components/application-summary/PreferencesAndAssessmentSection";
import AdminActionsPanel from "@/components/application-summary/AdminActionsPanel";
import CVSection from "@/components/application-summary/CVSection";

const ApplicationSummary = () => {
  const { candidateId } = useParams<{ candidateId: string }>();
  const navigate = useNavigate();
  const { data, loading, error, refreshData } = useCandidateData(candidateId);

  // Log candidate view for audit
  useEffect(() => {
    if (data && candidateId) {
      const candidateName = data.profile?.full_name || data.profile?.first_name || data.profile?.email;
      auditActions.candidateViewed(candidateId, candidateName);
    }
  }, [data, candidateId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Chargement du profil candidat...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-destructive mb-4">
              {error || "Candidat non trouvé"}
            </p>
            <Button 
              onClick={() => navigate("/admin")}
              variant="outline"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour Admin
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const candidateName = data.profile?.full_name || data.profile?.first_name || data.profile?.email || 'Candidat';
  const hasMissingData = !data.mission_preferences || !data.pmo_assessments;

  return (
    <div className="min-h-screen bg-background">
      {/* Header avec navigation */}
      <div className="bg-card border-b px-4 py-3 print:hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Button 
            onClick={() => navigate("/admin")}
            variant="outline"
            size="sm"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour Admin
          </Button>
          
          <div className="text-center">
            <h1 className="text-lg font-semibold">Fiche Candidat</h1>
            <p className="text-sm text-muted-foreground">{candidateName}</p>
          </div>
          
          <div className="w-24"></div> {/* Spacer pour centrer le titre */}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Zone 1: Executive Summary */}
        <ExecutiveSummaryCard candidate={data} />

        {/* Alerte données manquantes */}
        {hasMissingData && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <p className="text-yellow-800 text-sm">
                ⚠️ Certaines informations sont manquantes pour ce candidat. Les sections vides indiquent des données non fournies.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Zone 2: Détails organisés par thématiques */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Colonne 1: Profil professionnel et expérience */}
          <div className="xl:col-span-1">
            <ProfessionalProfileSection candidate={data} />
          </div>

          {/* Colonne 2: Préférences et évaluations */}
          <div className="xl:col-span-1">
            <PreferencesAndAssessmentSection candidate={data} />
          </div>

          {/* Colonne 3: CV et Actions admin */}
          <div className="xl:col-span-1 print:hidden space-y-6">
            <CVSection candidate={data} onRefresh={refreshData} />
            <AdminActionsPanel candidate={data} onRefresh={refreshData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationSummary;