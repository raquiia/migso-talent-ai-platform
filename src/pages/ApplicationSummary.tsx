import { useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useCandidateData } from "@/hooks/useCandidateData";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Loader2 } from "lucide-react";
import { auditActions } from "@/lib/audit";
import CandidateHeader from "@/components/application-summary/CandidateHeader";
import AIAnalysisSection from "@/components/application-summary/AIAnalysisSection";
import ScoreComparisonCard from "@/components/application-summary/ScoreComparisonCard";
import ContactInfoCard from "@/components/application-summary/ContactInfoCard";
import MotivationSection from "@/components/application-summary/MotivationSection";
import CVSection from "@/components/application-summary/CVSection";
import EducationSection from "@/components/application-summary/EducationSection";
import SectorsSection from "@/components/application-summary/SectorsSection";
import ExperienceSection from "@/components/application-summary/ExperienceSection";
import StrengthsCard from "@/components/application-summary/StrengthsCard";
import ChallengesCard from "@/components/application-summary/ChallengesCard";
import EnglishSection from "@/components/application-summary/EnglishSection";
import PMOSkillsSection from "@/components/application-summary/PMOSkillsSection";
import MobilitySection from "@/components/application-summary/MobilitySection";
import DataCompletenessCard from "@/components/application-summary/DataCompletenessCard";
import ActivityHistoryCard from "@/components/application-summary/ActivityHistoryCard";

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

  const hasMissingData = !data.mission_preferences || !data.pmo_assessments;

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Actions */}
      <div className="bg-card border-b px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Button 
            onClick={() => navigate("/admin")}
            variant="outline"
            size="sm"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour Admin
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Header */}
        <CandidateHeader candidate={data} />

        {/* Missing Data Alert */}
        {hasMissingData && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <p className="text-yellow-800 text-sm">
                ⚠️ Certaines informations sont manquantes pour ce candidat
              </p>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <Card>
          <CardContent className="p-6 space-y-8">
            {/* AI Analysis Section */}
            <AIAnalysisSection candidate={data} onRefresh={refreshData} />

            {/* Score Comparison */}
            <ScoreComparisonCard candidate={data} />

            {/* Data Completeness Card */}
            <DataCompletenessCard candidate={data} candidateId={candidateId!} onRefresh={refreshData} />

            {/* Grid Layout - Reorganized by data collection process */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Core Info & Experience */}
              <div className="space-y-6">
                <ContactInfoCard candidate={data} />
                <CVSection candidate={data} onRefresh={refreshData} />
                <EducationSection candidate={data} />
                <ExperienceSection candidate={data} />
                <SectorsSection candidate={data} />
                <EnglishSection candidate={data} />
              </div>

              {/* Right Column - Assessment & Preferences */}
              <div className="space-y-6">
                <PMOSkillsSection candidate={data} />
                <ActivityHistoryCard candidate={data} />
                <StrengthsCard candidate={data} />
                <ChallengesCard candidate={data} />
                <MotivationSection candidate={data} />
                <MobilitySection candidate={data} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ApplicationSummary;