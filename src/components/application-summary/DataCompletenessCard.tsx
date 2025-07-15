import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, AlertCircle, Brain, RefreshCw } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useState } from "react";

interface DataCompletenessCardProps {
  candidate: CandidateFullData;
  candidateId: string;
  onRefresh: () => void;
}

interface DataSection {
  name: string;
  completed: boolean;
  source: 'manual' | 'cv_analysis' | 'missing';
  fields: string[];
  critical: boolean;
}

const DataCompletenessCard = ({ candidate, candidateId, onRefresh }: DataCompletenessCardProps) => {
  const [syncing, setSyncing] = useState(false);
  const { profile, pmo_assessments, mission_preferences } = candidate;
  const cvAnalysis = pmo_assessments?.cv_analysis as any;

  const syncCVData = async () => {
    setSyncing(true);
    try {
      const { error } = await supabase.functions.invoke('sync-cv-data', {
        body: { candidateId }
      });

      if (error) throw error;

      toast.success("Données CV synchronisées avec succès");
      onRefresh();
    } catch (error) {
      console.error('Error syncing CV data:', error);
      toast.error("Erreur lors de la synchronisation des données CV");
    } finally {
      setSyncing(false);
    }
  };

  const getDataSections = (): DataSection[] => {
    return [
      {
        name: "Informations personnelles",
        completed: !!(profile?.first_name && profile?.last_name && profile?.email),
        source: profile?.first_name ? 'manual' : (cvAnalysis?.name ? 'cv_analysis' : 'missing'),
        fields: ['Nom', 'Prénom', 'Email'],
        critical: true
      },
      {
        name: "Expérience professionnelle",
        completed: !!(profile?.years_of_experience && profile?.current_company && profile?.last_position),
        source: profile?.years_of_experience ? 'manual' : (cvAnalysis?.experience ? 'cv_analysis' : 'missing'),
        fields: ['Années d\'expérience', 'Entreprise actuelle', 'Dernier poste'],
        critical: true
      },
      {
        name: "Compétences et outils",
        completed: !!((profile?.methodologies && profile.methodologies.length > 0) || 
                    (profile?.tools && profile.tools.length > 0) ||
                    (cvAnalysis?.methodologies && cvAnalysis.methodologies.length > 0) ||
                    (cvAnalysis?.tools && cvAnalysis.tools.length > 0)),
        source: ((profile?.methodologies && profile.methodologies.length > 0) || (profile?.tools && profile.tools.length > 0)) 
                ? 'manual' 
                : ((cvAnalysis?.methodologies || cvAnalysis?.tools) ? 'cv_analysis' : 'missing'),
        fields: ['Méthodologies', 'Outils maîtrisés'],
        critical: true
      },
      {
        name: "Secteurs d'activité",
        completed: !!(profile?.sectors_of_interest && profile.sectors_of_interest.length > 0),
        source: (profile?.sectors_of_interest && profile.sectors_of_interest.length > 0) ? 'manual' : (cvAnalysis?.sectors ? 'cv_analysis' : 'missing'),
        fields: ['Secteurs d\'intérêt'],
        critical: false
      },
      {
        name: "Formation",
        completed: !!(profile?.education_level || 
                     (profile?.diploma_title && profile?.diploma_school) ||
                     cvAnalysis?.educationLevel),
        source: profile?.education_level ? 'manual' : 
                ((profile?.diploma_title && profile?.diploma_school) ? 'manual' : 
                (cvAnalysis?.educationLevel ? 'cv_analysis' : 'missing')),
        fields: ['Niveau d\'études', 'Domaine d\'études'],
        critical: false
      },
      {
        name: "Évaluation PMO",
        completed: !!(pmo_assessments && (
          (pmo_assessments.skills_planning && pmo_assessments.skills_planning > 0) || 
          (pmo_assessments.skills_budget_management && pmo_assessments.skills_budget_management > 0) || 
          (pmo_assessments.skills_risk_management && pmo_assessments.skills_risk_management > 0) ||
          pmo_assessments.ai_pmo_score ||
          pmo_assessments.cv_pmo_score ||
          cvAnalysis?.pmoSkills?.skillsAssessment ||
          cvAnalysis?.pmoCompatibilityScore?.overallScore
        )),
        source: ((pmo_assessments?.skills_planning && pmo_assessments.skills_planning > 0) ||
                (pmo_assessments?.skills_budget_management && pmo_assessments.skills_budget_management > 0) ||
                (pmo_assessments?.skills_risk_management && pmo_assessments.skills_risk_management > 0)) 
                ? 'manual' 
                : ((pmo_assessments?.ai_pmo_score || pmo_assessments?.cv_pmo_score || 
                   cvAnalysis?.pmoSkills?.skillsAssessment || cvAnalysis?.pmoCompatibilityScore?.overallScore) 
                   ? 'cv_analysis' : 'missing'),
        fields: ['Auto-évaluation compétences', 'Méthodologie préférée', 'Expérience équipes'],
        critical: true
      },
      {
        name: "Préférences de mission",
        completed: !!(mission_preferences?.salary && mission_preferences?.availability && mission_preferences?.work_mode),
        source: mission_preferences?.salary ? 'manual' : 'missing',
        fields: ['Salaire souhaité', 'Disponibilité', 'Mode de travail'],
        critical: true
      },
      {
        name: "CV uploadé",
        completed: !!(cvAnalysis || profile?.cv_file_path),
        source: cvAnalysis ? 'cv_analysis' : (profile?.cv_file_path ? 'manual' : 'missing'),
        fields: ['Fichier CV'],
        critical: true
      }
    ];
  };

  const sections = getDataSections();
  const completedSections = sections.filter(s => s.completed).length;
  const totalSections = sections.length;
  const completionPercentage = Math.round((completedSections / totalSections) * 100);
  
  const criticalSections = sections.filter(s => s.critical);
  const completedCriticalSections = criticalSections.filter(s => s.completed).length;
  const criticalCompletionPercentage = Math.round((completedCriticalSections / criticalSections.length) * 100);

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'cv_analysis':
        return <Brain className="h-3 w-3 text-blue-600" />;
      case 'manual':
        return <CheckCircle className="h-3 w-3 text-green-600" />;
      default:
        return <AlertCircle className="h-3 w-3 text-gray-400" />;
    }
  };

  const getSourceBadge = (source: string) => {
    switch (source) {
      case 'cv_analysis':
        return <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">IA</Badge>;
      case 'manual':
        return <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">Manuel</Badge>;
      default:
        return <Badge variant="outline" className="text-xs bg-gray-50 text-gray-700 border-gray-200">Manquant</Badge>;
    }
  };

  const hasAIDataToSync = cvAnalysis && sections.some(s => s.source === 'cv_analysis' && !s.completed);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Complétude du Dossier
          </span>
          {hasAIDataToSync && (
            <Button 
              onClick={syncCVData} 
              disabled={syncing}
              size="sm"
              variant="outline"
              className="text-xs"
            >
              {syncing ? (
                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
              ) : (
                <Brain className="h-3 w-3 mr-1" />
              )}
              Synchroniser IA
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Global Progress */}
        <div>
          <div className="flex items-center justify-between text-sm mb-2">
            <span>Complétude globale</span>
            <span className="font-medium">{completedSections}/{totalSections} sections</span>
          </div>
          <Progress value={completionPercentage} className="h-2" />
        </div>

        {/* Critical Sections Progress */}
        <div>
          <div className="flex items-center justify-between text-sm mb-2">
            <span>Sections critiques</span>
            <span className="font-medium">{completedCriticalSections}/{criticalSections.length} complètes</span>
          </div>
          <Progress 
            value={criticalCompletionPercentage} 
            className={`h-2 ${criticalCompletionPercentage < 100 ? 'bg-red-100' : 'bg-green-100'}`}
          />
        </div>

        {/* Sections Detail */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Détail par section</h4>
          <div className="space-y-2">
            {sections.map((section, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2">
                  {getSourceIcon(section.source)}
                  <span className="text-sm font-medium">{section.name}</span>
                  {section.critical && (
                    <Badge variant="outline" className="text-xs">Critique</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {getSourceBadge(section.source)}
                  {section.completed ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-gray-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Completion Status */}
        <div className="text-center pt-2 border-t">
          {criticalCompletionPercentage === 100 ? (
            <p className="text-sm text-green-600 font-medium">
              ✅ Toutes les sections critiques sont complètes
            </p>
          ) : (
            <p className="text-sm text-orange-600 font-medium">
              ⚠️ {criticalSections.length - completedCriticalSections} section(s) critique(s) manquante(s)
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default DataCompletenessCard;