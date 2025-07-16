import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SmartDataDisplay } from "./SmartDataDisplay";
import CaseStudyDisplay from "./CaseStudyDisplay";
import { 
  FileText, 
  Target, 
  AlertTriangle, 
  Calendar, 
  Users, 
  MessageSquare,
  TrendingUp,
  Settings,
  BookOpen
} from "lucide-react";

interface DetailedQuestionnaireDisplayProps {
  pmo_assessments: any;
  createDataSource: (manual: any, value: any) => any;
}

const DetailedQuestionnaireDisplay = ({ pmo_assessments, createDataSource }: DetailedQuestionnaireDisplayProps) => {
  if (!pmo_assessments) {
    return (
      <div className="p-6 text-center bg-muted/30 rounded-lg border border-dashed">
        <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">Aucune données de questionnaire disponible</p>
      </div>
    );
  }

  const questionnaireItems = [
    {
      key: 'pmo_skills_essay',
      label: 'Essai compétences PMO',
      icon: FileText,
      category: 'Compétences',
      color: 'bg-blue-100 text-blue-800',
      type: 'essay'
    },
    {
      key: 'risk_management_approach',
      label: 'Approche gestion des risques',
      icon: AlertTriangle,
      category: 'Méthodologie',
      color: 'bg-red-100 text-red-800',
      type: 'essay'
    },
    {
      key: 'project_scheduling_approach',
      label: 'Approche planification projet',
      icon: Calendar,
      category: 'Planification',
      color: 'bg-green-100 text-green-800',
      type: 'essay'
    },
    {
      key: 'stakeholder_communication_frequency',
      label: 'Fréquence communication parties prenantes',
      icon: MessageSquare,
      category: 'Communication',
      color: 'bg-purple-100 text-purple-800',
      type: 'select'
    },
    {
      key: 'project_complexity',
      label: 'Complexité des projets gérés',
      icon: Settings,
      category: 'Expérience',
      color: 'bg-yellow-100 text-yellow-800',
      type: 'select'
    },
    {
      key: 'project_size',
      label: 'Taille des projets gérés',
      icon: TrendingUp,
      category: 'Expérience',
      color: 'bg-indigo-100 text-indigo-800',
      type: 'select'
    }
  ];

  const essayItems = questionnaireItems.filter(item => item.type === 'essay');
  const selectItems = questionnaireItems.filter(item => item.type === 'select');

  const renderEssayItem = (item: any) => {
    const value = pmo_assessments[item.key];
    if (!value) return null;

    const Icon = item.icon;
    
    return (
      <Card key={item.key} className="border-l-4 border-l-primary">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Icon className="h-4 w-4" />
            {item.label}
            <Badge variant="secondary" className={`ml-auto ${item.color}`}>
              {item.category}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
              {value}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderSelectItem = (item: any) => {
    const value = pmo_assessments[item.key];
    if (!value) return null;

    return (
      <div key={item.key} className="space-y-2">
        <SmartDataDisplay
          label={item.label}
          data={createDataSource(null, value)}
          displayType="text"
          className="border border-border rounded-lg p-3 bg-card"
        />
      </div>
    );
  };

  const hasEssayData = essayItems.some(item => pmo_assessments[item.key]);
  const hasSelectData = selectItems.some(item => pmo_assessments[item.key]);
  const hasCaseStudies = pmo_assessments.case_studies_answers;

  return (
    <div className="space-y-6">
      {/* Réponses longues */}
      {hasEssayData && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2">
            <FileText className="h-5 w-5 text-primary" />
            <h4 className="text-base font-semibold">Réponses détaillées</h4>
            <Badge variant="outline" className="text-xs">
              {essayItems.filter(item => pmo_assessments[item.key]).length} réponse(s)
            </Badge>
          </div>
          <div className="space-y-4">
            {essayItems.map(renderEssayItem)}
          </div>
        </div>
      )}

      {/* Sélections structurées */}
      {hasSelectData && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2">
            <Settings className="h-5 w-5 text-primary" />
            <h4 className="text-base font-semibold">Informations techniques</h4>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {selectItems.map(renderSelectItem)}
          </div>
        </div>
      )}

      {/* Études de cas */}
      {hasCaseStudies && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <h4 className="text-base font-semibold">Études de cas</h4>
            <Badge variant="outline" className="text-xs">
              Analyse comportementale
            </Badge>
          </div>
          <CaseStudyDisplay caseStudyData={pmo_assessments.case_studies_answers} />
        </div>
      )}

      {/* Message si aucune donnée */}
      {!hasEssayData && !hasSelectData && !hasCaseStudies && (
        <div className="p-6 text-center bg-muted/30 rounded-lg border border-dashed">
          <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            Aucune réponse détaillée disponible pour ce candidat
          </p>
        </div>
      )}
    </div>
  );
};

export default DetailedQuestionnaireDisplay;