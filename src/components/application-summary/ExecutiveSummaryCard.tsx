import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Brain, Calendar, MapPin, Euro, Users, TrendingUp } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface ExecutiveSummaryCardProps {
  candidate: CandidateFullData;
}

const ExecutiveSummaryCard = ({ candidate }: ExecutiveSummaryCardProps) => {
  const { profile, pmo_assessments, mission_preferences } = candidate;

  const getRecommendationBadge = () => {
    const recommendation = pmo_assessments?.ai_recommendation;
    if (!recommendation) return null;
    
    const variant = recommendation.toLowerCase().includes('recommandé') || recommendation.toLowerCase().includes('positif') 
      ? 'default' 
      : recommendation.toLowerCase().includes('non') 
        ? 'destructive' 
        : 'secondary';
    
    return <Badge variant={variant} className="text-sm">{recommendation}</Badge>;
  };

  const getApplicationStatusBadge = () => {
    const status = profile?.application_status;
    if (!status) return <Badge variant="secondary">En cours</Badge>;
    
    switch (status.toLowerCase()) {
      case 'accepted':
      case 'accepté':
        return <Badge variant="default" className="bg-green-100 text-green-800">Accepté</Badge>;
      case 'rejected':
      case 'rejeté':
        return <Badge variant="destructive">Rejeté</Badge>;
      case 'pending':
      case 'en attente':
        return <Badge variant="secondary">En attente</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatSalary = (salary: number) => {
    return new Intl.NumberFormat('fr-FR', { 
      style: 'currency', 
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(salary);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const pmoScore = pmo_assessments?.ai_pmo_score || pmo_assessments?.cv_pmo_score || 0;
  const hasAnalysis = pmo_assessments?.ai_analysis_summary;

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-background">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Synthèse Executive
          </CardTitle>
          {getApplicationStatusBadge()}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Score PMO et Recommandation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Score PMO</span>
              <span className="text-2xl font-bold text-primary">{pmoScore}%</span>
            </div>
            <Progress value={pmoScore} className="h-3" />
            <div className="text-xs text-muted-foreground">
              {pmoScore >= 80 ? 'Excellent' : pmoScore >= 60 ? 'Bon' : pmoScore >= 40 ? 'Moyen' : 'À améliorer'}
            </div>
          </div>
          
          <div className="space-y-2">
            <span className="text-sm font-medium">Recommandation IA</span>
            <div>
              {getRecommendationBadge() || <Badge variant="secondary">Analyse en attente</Badge>}
            </div>
            {hasAnalysis && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {pmo_assessments?.ai_analysis_summary}
              </p>
            )}
          </div>
        </div>

        {/* Données clés */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            <div className="text-xs">
              <div className="font-medium">{profile?.years_of_experience || 0} ans</div>
              <div className="text-muted-foreground">Expérience</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
            <Euro className="h-4 w-4 text-green-600" />
            <div className="text-xs">
              <div className="font-medium">
                {mission_preferences?.salary ? formatSalary(mission_preferences.salary) : 'N/A'}
              </div>
              <div className="text-muted-foreground">Salaire</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
            <Calendar className="h-4 w-4 text-orange-600" />
            <div className="text-xs">
              <div className="font-medium">
                {mission_preferences?.availability ? formatDate(mission_preferences.availability) : 'N/A'}
              </div>
              <div className="text-muted-foreground">Disponible</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
            <MapPin className="h-4 w-4 text-purple-600" />
            <div className="text-xs">
              <div className="font-medium">
                {mission_preferences?.locations?.[0] || profile?.current_location || 'N/A'}
              </div>
              <div className="text-muted-foreground">Localisation</div>
            </div>
          </div>
        </div>

        {/* Points clés */}
        {(profile?.strengths || profile?.challenges) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile?.strengths && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-green-700">💪 Forces principales</h4>
                <div className="space-y-1">
                  {Array.isArray(profile.strengths) 
                    ? profile.strengths.slice(0, 3).map((strength: any, index: number) => (
                        <div key={index} className="text-xs p-2 bg-green-50 rounded text-green-800">
                          {typeof strength === 'object' ? strength.content || strength.title : strength}
                        </div>
                      ))
                    : <div className="text-xs p-2 bg-green-50 rounded text-green-800">{profile.strengths}</div>
                  }
                </div>
              </div>
            )}
            
            {profile?.challenges && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-orange-700">⚠️ Points d'attention</h4>
                <div className="space-y-1">
                  {Array.isArray(profile.challenges) 
                    ? profile.challenges.slice(0, 3).map((challenge: any, index: number) => (
                        <div key={index} className="text-xs p-2 bg-orange-50 rounded text-orange-800">
                          {typeof challenge === 'object' ? challenge.content || challenge.title : challenge}
                        </div>
                      ))
                    : <div className="text-xs p-2 bg-orange-50 rounded text-orange-800">{profile.challenges}</div>
                  }
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ExecutiveSummaryCard;