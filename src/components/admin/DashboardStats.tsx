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

  // Calculate average salary
  const salariesWithData = candidates.filter(c => c.mission_preferences?.salary);
  const averageSalary = salariesWithData.length > 0 
    ? Math.round(salariesWithData.reduce((sum, c) => sum + (c.mission_preferences?.salary || 0), 0) / salariesWithData.length)
    : null;

  // Calculate work mode counts
  const workModeCounts = {
    remote: candidates.filter(c => c.mission_preferences?.work_mode === 'remote').length,
    hybrid: candidates.filter(c => c.mission_preferences?.work_mode === 'hybrid').length,
    onsite: candidates.filter(c => c.mission_preferences?.work_mode === 'onsite').length
  };
  const totalWorkModes = workModeCounts.remote + workModeCounts.hybrid + workModeCounts.onsite;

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

      {/* Statut des candidats */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Statut des candidats</CardTitle>
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {statusCounts.accepted} / {totalCandidates}
          </div>
          <div className="flex gap-2 mt-2">
            <Badge variant="default" className="bg-green-500">
              {statusCounts.accepted} Acceptés
            </Badge>
            <Badge variant="destructive">
              {statusCounts.rejected} Refusés
            </Badge>
            <Badge variant="secondary">
              {statusCounts.pending} En attente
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

      {/* Mode de Travail */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Mode de Travail</CardTitle>
          <Briefcase className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {totalWorkModes}
          </div>
          <div className="flex gap-2 mt-2">
            <Badge variant="default" className="bg-blue-500">
              {workModeCounts.remote} Remote
            </Badge>
            <Badge variant="default" className="bg-purple-500">
              {workModeCounts.hybrid} Hybride
            </Badge>
            <Badge variant="default" className="bg-orange-500">
              {workModeCounts.onsite} Sur site
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardStats;