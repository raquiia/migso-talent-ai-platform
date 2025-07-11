import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Wrench, RotateCcw, Calendar } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { SmartDataDisplay, createDataSource } from "./SmartDataDisplay";

interface ExperienceSectionProps {
  candidate: CandidateFullData;
}

const ExperienceSection = ({ candidate }: ExperienceSectionProps) => {
  const { profile, pmo_assessments } = candidate;
  const cvAnalysis = pmo_assessments?.cv_analysis as any;

  // Create smart data sources
  const yearsOfExperience = createDataSource(
    cvAnalysis?.yearsOfExperience,
    profile?.years_of_experience
  );
  
  const currentCompany = createDataSource(
    cvAnalysis?.currentCompany,
    profile?.current_company
  );
  
  const lastPosition = createDataSource(
    cvAnalysis?.lastPosition,
    profile?.last_position
  );
  
  const tools = createDataSource(
    cvAnalysis?.tools,
    profile?.tools,
    []
  );
  
  const methodologies = createDataSource(
    cvAnalysis?.methodologies,
    profile?.methodologies,
    []
  );

  // Get professional experience from CV analysis
  const professionalExperience = cvAnalysis?.professionalExperience?.companies || [];

  const hasExperienceInfo = profile?.recent_missions || profile?.career_changes || 
                          tools.value?.length > 0 || methodologies.value?.length > 0 || 
                          profile?.custom_tools?.length > 0 || professionalExperience.length > 0 ||
                          yearsOfExperience.value || currentCompany.value || lastPosition.value;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Expérience Professionnelle
          {cvAnalysis && (
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">CV analysé</span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Experience Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SmartDataDisplay
            label="Années d'expérience"
            data={yearsOfExperience}
            displayType="number"
          />
          
          <SmartDataDisplay
            label="Entreprise actuelle"
            data={currentCompany}
          />
          
          <SmartDataDisplay
            label="Dernier poste"
            data={lastPosition}
            className="md:col-span-2"
          />
        </div>

        {/* Professional Experience from CV Analysis */}
        {professionalExperience.length > 0 && (
          <div className="border-t pt-4">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-3">
              <Calendar className="h-4 w-4" />
              Parcours professionnel (CV analysé)
            </label>
            <div className="space-y-3">
              {professionalExperience.map((exp: any, index: number) => (
                <div key={index} className="border-l-2 border-blue-200 pl-4 py-2 bg-blue-50/30 rounded-r-lg">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{exp.position}</p>
                      <p className="text-sm text-muted-foreground">{exp.name}</p>
                      {exp.missions && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{exp.missions}</p>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                      {exp.period}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Missions */}
        {profile?.recent_missions && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Missions récentes (déclaré)
            </label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {profile.recent_missions}
            </p>
          </div>
        )}

        {/* Career Changes */}
        {profile?.career_changes && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <RotateCcw className="h-4 w-4" />
              Changements de carrière
            </label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {profile.career_changes}
            </p>
          </div>
        )}

        {/* Skills & Tools Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SmartDataDisplay
            label="Méthodologies"
            data={methodologies}
            displayType="array"
            emptyText="Aucune méthodologie renseignée"
          />
          
          <SmartDataDisplay
            label="Outils"
            data={tools}
            displayType="array"
            emptyText="Aucun outil renseigné"
          />
        </div>

        {/* Custom Tools */}
        {profile?.custom_tools && profile.custom_tools.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Outils personnalisés (déclarés)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.custom_tools.map((tool: string, index: number) => (
                <Badge key={index} variant="secondary" className="text-xs bg-green-100 text-green-800">
                  {tool}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* No Experience Info */}
        {!hasExperienceInfo && (
          <div className="text-center py-4 text-muted-foreground">
            <Briefcase className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune information d'expérience renseignée</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ExperienceSection;