import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle2, Euro, Briefcase } from "lucide-react";
import { CandidateData } from "@/hooks/useAdminData";

interface DashboardStatsProps {
  candidates: CandidateData[];
}

const DashboardStats = ({ candidates }: DashboardStatsProps) => {
  const totalCandidates = candidates.length;
  const gdprAccepted = candidates.filter(c => c.gdpr_accepted).length;
  
  // Calculate status counts
  const statusCounts = {
    accepted: candidates.filter(c => c.application_status === 'accepted').length,
    rejected: candidates.filter(c => c.application_status === 'rejected').length,
    pending: candidates.filter(c => !c.application_status || c.application_status === 'pending').length
  };

  // Calculate PMO evaluation stats
  const evaluatedCandidates = candidates.filter(c => 
    c.pmo_assessments?.ai_pmo_score || 
    c.pmo_assessments?.cv_pmo_score || 
    c.pmo_assessments?.automated_score
  ).length;
  
  const recommendedCandidates = candidates.filter(c => {
    const finalScore = c.pmo_assessments?.automated_score || c.pmo_assessments?.ai_pmo_score;
    return finalScore && finalScore >= 70;
  }).length;

  // Calculate average salary
  const salariesWithData = candidates.filter(c => c.mission_preferences?.salary);
  const averageSalary = salariesWithData.length > 0 
    ? Math.round(salariesWithData.reduce((sum, c) => sum + (c.mission_preferences?.salary || 0), 0) / salariesWithData.length)
    : null;

  // Calculate average final score
  const candidatesWithScores = candidates.filter(c => 
    c.pmo_assessments?.automated_score || c.pmo_assessments?.ai_pmo_score
  );
  const averageFinalScore = candidatesWithScores.length > 0 
    ? Math.round(candidatesWithScores.reduce((sum, c) => 
        sum + (c.pmo_assessments?.automated_score || c.pmo_assessments?.ai_pmo_score || 0), 0
      ) / candidatesWithScores.length)
    : null;

  const formatSalary = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Total Candidats */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Candidats</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold animate-fade-in">
            {totalCandidates.toLocaleString('fr-FR')}
          </div>
          <p className="text-xs text-muted-foreground">
            {gdprAccepted} ont accepté le RGPD
          </p>
        </CardContent>
      </Card>

      {/* Évaluations PMO */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Évaluations PMO</CardTitle>
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {recommendedCandidates} / {evaluatedCandidates}
          </div>
          <div className="flex gap-2 mt-2">
            <Badge variant="default" className="bg-green-500">
              {recommendedCandidates} Recommandés
            </Badge>
            <Badge variant="secondary">
              {evaluatedCandidates} Évalués
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Salaire Moyen */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Salaire Moyen</CardTitle>
          <Euro className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {averageSalary ? formatSalary(averageSalary) : "N/A"}
          </div>
          <p className="text-xs text-muted-foreground">
            Moyenne des salaires demandés
          </p>
        </CardContent>
      </Card>

      {/* Score Final Moyen */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Score PMO Moyen</CardTitle>
          <Briefcase className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {averageFinalScore ? `${averageFinalScore}/100` : "N/A"}
          </div>
          <p className="text-xs text-muted-foreground">
            Score moyen des candidats évalués
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardStats;