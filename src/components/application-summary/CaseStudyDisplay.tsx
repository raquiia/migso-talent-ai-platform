import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BookOpen, Brain, Target, Users, TrendingUp, AlertTriangle } from "lucide-react";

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

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'planning':
      case 'planification':
        return <Target className="h-4 w-4" />;
      case 'risque':
      case 'risk':
        return <AlertTriangle className="h-4 w-4" />;
      case 'équipe':
      case 'team':
        return <Users className="h-4 w-4" />;
      case 'budget':
        return <TrendingUp className="h-4 w-4" />;
      default:
        return <Brain className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'planning':
      case 'planification':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'risque':
      case 'risk':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'équipe':
      case 'team':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'budget':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-purple-100 text-purple-800 border-purple-200';
    }
  };

  const renderCaseStudyItem = (key: string, value: any, index: number) => {
    if (!value || (typeof value === 'string' && value.trim() === '')) return null;

    const isQuestion = key.toLowerCase().includes('question') || key.toLowerCase().includes('scenario');
    const isAnswer = key.toLowerCase().includes('answer') || key.toLowerCase().includes('response') || key.toLowerCase().includes('réponse');

    return (
      <div key={`${key}-${index}`} className="space-y-3">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-1">
            {isQuestion ? (
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-3 w-3 text-primary" />
              </div>
            ) : (
              <div className="w-6 h-6 rounded-full bg-secondary/10 flex items-center justify-center">
                <Brain className="h-3 w-3 text-secondary" />
              </div>
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <h5 className="text-sm font-medium text-foreground">
                {isQuestion ? 'Question' : isAnswer ? 'Réponse' : key.replace(/_/g, ' ')}
              </h5>
              {isQuestion && (
                <Badge variant="outline" className="text-xs">
                  Scénario
                </Badge>
              )}
            </div>
            <div className="text-sm text-muted-foreground leading-relaxed">
              {typeof value === 'string' ? (
                <p className="whitespace-pre-wrap">{value}</p>
              ) : (
                <pre className="text-xs bg-muted/30 p-2 rounded border">
                  {JSON.stringify(value, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </div>
        {index < Object.keys(caseStudyData).length - 1 && (
          <Separator className="my-4" />
        )}
      </div>
    );
  };

  // Try to parse structured case studies
  const caseStudies = Array.isArray(caseStudyData) ? caseStudyData : [caseStudyData];

  return (
    <div className="space-y-4">
      {caseStudies.map((caseStudy, studyIndex) => (
        <Card key={studyIndex} className="border-l-4 border-l-primary">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              {getCategoryIcon('case')}
              Étude de cas {studyIndex + 1}
              <Badge variant="secondary" className="ml-auto">
                Analyse comportementale
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {typeof caseStudy === 'object' && caseStudy !== null ? (
              Object.entries(caseStudy).map(([key, value], index) => 
                renderCaseStudyItem(key, value, index)
              )
            ) : (
              <div className="p-3 bg-muted/30 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  {typeof caseStudy === 'string' ? caseStudy : 'Données non structurées'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CaseStudyDisplay;