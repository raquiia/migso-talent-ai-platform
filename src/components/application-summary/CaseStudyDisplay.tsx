import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, CheckCircle, XCircle } from "lucide-react";

interface CaseStudyDisplayProps {
  caseStudyData: any;
}

const CaseStudyDisplay = ({ caseStudyData }: CaseStudyDisplayProps) => {
  if (!caseStudyData || typeof caseStudyData !== 'object') {
    return (
      <div className="p-4 bg-muted/30 rounded-lg border border-dashed">
        <p className="text-sm text-muted-foreground">Aucune étude de cas disponible</p>
      </div>
    );
  }

  // Get question titles mapping
  const getQuestionTitle = (key: string) => {
    const titles: { [key: string]: string } = {
      'budget_overrun': 'Gestion de dépassement budgétaire',
      'methodology_choice': 'Choix de méthodologie',
      'stakeholder_conflict': 'Gestion de conflit parties prenantes',
      'resource_shortage': 'Gestion de pénurie de ressources',
      'scope_change': 'Gestion de changement de périmètre',
      'timeline_pressure': 'Gestion de pression temporelle',
      'quality_issues': 'Gestion des problèmes de qualité',
      'team_motivation': 'Motivation de l\'équipe',
      'risk_mitigation': 'Mitigation des risques',
      'communication_breakdown': 'Rupture de communication'
    };
    return titles[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getScoreColor = (points: number, maxPoints: number = 5) => {
    const percentage = (points / maxPoints) * 100;
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreIcon = (points: number, maxPoints: number = 5) => {
    const percentage = (points / maxPoints) * 100;
    if (percentage >= 80) return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (percentage >= 60) return <CheckCircle className="h-4 w-4 text-yellow-600" />;
    return <XCircle className="h-4 w-4 text-red-600" />;
  };

  const calculateTotalScore = (answers: any) => {
    if (!answers || typeof answers !== 'object') return { total: 0, max: 0 };
    
    let totalPoints = 0;
    let maxPoints = 0;
    
    Object.values(answers).forEach((answer: any) => {
      if (answer && typeof answer === 'object' && answer.points !== undefined) {
        totalPoints += answer.points || 0;
        maxPoints += 5; // Assuming max 5 points per question
      }
    });
    
    return { total: totalPoints, max: maxPoints };
  };

  const renderCaseStudy = (caseStudy: any, studyIndex: number) => {
    const answers = caseStudy.answers || caseStudy;
    const { total, max } = calculateTotalScore(answers);
    const percentage = max > 0 ? Math.round((total / max) * 100) : 0;

    return (
      <Card key={studyIndex} className="border-l-4 border-l-primary">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Target className="h-4 w-4" />
            Cas pratique PMO {studyIndex + 1}
            <Badge variant="secondary" className="ml-auto">
              {total}/{max} ({percentage}%)
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {answers && typeof answers === 'object' ? (
            Object.entries(answers).map(([key, answer]: [string, any]) => {
              if (!answer || typeof answer !== 'object') return null;
              
              const { label, explanation, points } = answer;
              const maxPoints = 5;
              
              return (
                <Card key={key} className="border border-border/50">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h5 className="font-medium text-sm flex-1">
                        {getQuestionTitle(key)}
                      </h5>
                      <div className="flex items-center gap-2">
                        {getScoreIcon(points, maxPoints)}
                        <span className={`text-sm font-medium ${getScoreColor(points, maxPoints)}`}>
                          {points || 0}/{maxPoints}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm font-medium text-foreground">Réponse:</p>
                        <p className="text-sm text-muted-foreground mt-1">{label}</p>
                      </div>
                      
                      {explanation && (
                        <div>
                          <p className="text-sm font-medium text-foreground">Explication:</p>
                          <p className="text-sm text-muted-foreground mt-1">{explanation}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="p-3 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Données non structurées
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  // Handle both array and single object
  const caseStudies = Array.isArray(caseStudyData) ? caseStudyData : [caseStudyData];

  return (
    <div className="space-y-4">
      {caseStudies.map((caseStudy, studyIndex) => renderCaseStudy(caseStudy, studyIndex))}
    </div>
  );
};

export default CaseStudyDisplay;