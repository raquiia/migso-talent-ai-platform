import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Wrench, RotateCcw } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface ExperienceSectionProps {
  candidate: CandidateFullData;
}

const ExperienceSection = ({ candidate }: ExperienceSectionProps) => {
  const { profile, pmo_assessments } = candidate;
  const cvAnalysis = pmo_assessments?.cv_analysis as any;

  // Get tools and methodologies from CV analysis first, then fallback to profile
  const getToolsAndMethodologies = () => {
    const tools = cvAnalysis?.tools || profile?.tools || [];
    const methodologies = cvAnalysis?.methodologies || profile?.methodologies || [];
    const customTools = profile?.custom_tools || [];
    
    return { tools, methodologies, customTools };
  };

  const { tools, methodologies, customTools } = getToolsAndMethodologies();

  // Get professional experience from CV analysis
  const getProfessionalExperience = () => {
    if (cvAnalysis?.professionalExperience && Array.isArray(cvAnalysis.professionalExperience)) {
      return cvAnalysis.professionalExperience;
    }
    return [];
  };

  const professionalExperience = getProfessionalExperience();

  const hasExperienceInfo = profile?.recent_missions || profile?.career_changes || 
                          tools.length > 0 || methodologies.length > 0 || 
                          customTools.length > 0 || professionalExperience.length > 0;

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
        {/* Professional Experience from CV Analysis */}
        {professionalExperience.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Expérience professionnelle (CV)
            </label>
            <div className="mt-2 space-y-3">
              {professionalExperience.map((exp: any, index: number) => (
                <div key={index} className="border-l-2 border-primary/20 pl-4 py-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-sm">{exp.position}</p>
                      <p className="text-sm text-muted-foreground">{exp.company}</p>
                      {exp.description && (
                        <p className="text-xs text-muted-foreground mt-1">{exp.description}</p>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {exp.duration || exp.startDate}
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

        {/* Methodologies */}
        {methodologies.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Méthodologies
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {methodologies.map((methodology: string, index: number) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {methodology}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Tools */}
        {tools.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Wrench className="h-4 w-4" />
              Outils
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {tools.map((tool: string, index: number) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {tool}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Custom Tools */}
        {customTools.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Outils personnalisés
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {customTools.map((tool: string, index: number) => (
                <Badge key={index} variant="secondary" className="text-xs bg-blue-100 text-blue-800">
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