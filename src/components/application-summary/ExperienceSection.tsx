import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Briefcase, Wrench, RotateCcw, Calendar, MapPin, Users, Building, DollarSign } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { SmartDataDisplay, createDataSource } from "./SmartDataDisplay";

interface ExperienceSectionProps {
  candidate: CandidateFullData;
}

const ExperienceSection = ({ candidate }: ExperienceSectionProps) => {
  const { profile, pmo_assessments } = candidate;
  const cvAnalysis = pmo_assessments?.cv_analysis as any;

  // Debug logging
  console.log('CV Analysis data:', cvAnalysis);
  console.log('Professional Experience:', cvAnalysis?.professionalExperience);
  console.log('Companies:', cvAnalysis?.professionalExperience?.companies);

  // Helper function to calculate duration from period string
  const calculateDuration = (period: string): string => {
    try {
      const parts = period.split(' - ');
      if (parts.length !== 2) return '';
      
      const start = parts[0].trim();
      const end = parts[1].trim();
      
      if (end.toLowerCase().includes('présent')) {
        return 'En cours';
      }
      
      // Simple duration calculation (can be enhanced)
      const startYear = parseInt(start.split(/[\s.,]+/).pop() || '0');
      const endYear = parseInt(end.split(/[\s.,]+/).pop() || '0');
      
      if (startYear && endYear && endYear > startYear) {
        const duration = endYear - startYear;
        return `${duration} an${duration > 1 ? 's' : ''}`;
      }
      
      return '';
    } catch {
      return '';
    }
  };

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

  // Get professional experience from CV analysis - try multiple paths
  let professionalExperience = cvAnalysis?.professionalExperience?.companies || [];
  
  // Try alternative data paths if the main one is empty
  if (professionalExperience.length === 0) {
    // Try direct companies path
    professionalExperience = cvAnalysis?.companies || [];
    
    // Try experience path
    if (professionalExperience.length === 0) {
      professionalExperience = cvAnalysis?.experience || [];
    }
    
    // Try workExperience path
    if (professionalExperience.length === 0) {
      professionalExperience = cvAnalysis?.workExperience || [];
    }
  }

  const careerProgression = cvAnalysis?.professionalExperience?.careerProgression || cvAnalysis?.careerProgression;
  const recentMissions = cvAnalysis?.professionalExperience?.recentMissions || cvAnalysis?.recentMissions;
  const sectors = cvAnalysis?.sectors || [];
  const pmoSkills = cvAnalysis?.pmoSkills || {};

  // Debug professional experience
  console.log('Professional Experience Array:', professionalExperience);
  console.log('Professional Experience Length:', professionalExperience.length);
  console.log('First experience item:', professionalExperience[0]);
  console.log('Career Progression:', careerProgression);
  console.log('Recent Missions:', recentMissions);
  console.log('Sectors:', sectors);
  console.log('PMO Skills:', pmoSkills);
  console.log('Full CV Analysis structure:', Object.keys(cvAnalysis || {}));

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
      <CardContent className="space-y-6">
        {/* Overview Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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

        {/* Industry Sectors */}
        {sectors.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-2">
              <Building className="h-4 w-4" />
              Secteurs d'industrie
            </label>
            <div className="flex flex-wrap gap-2">
              {sectors.map((sector: string, index: number) => (
                <Badge key={index} variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
                  {sector}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* PMO Skills Overview */}
        {(pmoSkills.budget || pmoSkills.teamSize || pmoSkills.complexity) && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-2">
              <DollarSign className="h-4 w-4" />
              Compétences PMO
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {pmoSkills.budget && (
                <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">Budget</span>
                  </div>
                  <p className="text-sm text-green-700 mt-1">{pmoSkills.budget}</p>
                </div>
              )}
              {pmoSkills.teamSize && (
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-800">Équipe</span>
                  </div>
                  <p className="text-sm text-blue-700 mt-1">{pmoSkills.teamSize}</p>
                </div>
              )}
              {pmoSkills.complexity && (
                <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-amber-600" />
                    <span className="text-sm font-medium text-amber-800">Complexité</span>
                  </div>
                  <p className="text-sm text-amber-700 mt-1">{pmoSkills.complexity}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Professional Experience Timeline */}
        {professionalExperience.length > 0 && (
          <div className="border-t pt-4">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-4">
              <Calendar className="h-4 w-4" />
              Parcours professionnel détaillé
            </label>
            <div className="space-y-4">
              {professionalExperience.map((exp: any, index: number) => {
                const duration = calculateDuration(exp.period);
                return (
                  <div key={index} className="relative">
                    {/* Timeline connector */}
                    {index < professionalExperience.length - 1 && (
                      <div className="absolute left-6 top-12 w-0.5 h-full bg-gray-200"></div>
                    )}
                    
                    {/* Experience Card */}
                    <div className="flex gap-4">
                      {/* Timeline dot */}
                      <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center border-2 border-blue-200">
                        <Briefcase className="h-5 w-5 text-blue-600" />
                      </div>
                      
                      {/* Experience content */}
                      <div className="flex-1 bg-white border rounded-lg p-4 shadow-sm">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-2 mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-base text-gray-900">{exp.position}</h4>
                            <p className="text-sm text-gray-600 font-medium">{exp.name}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                              {exp.period}
                            </Badge>
                            {duration && (
                              <span className="text-xs text-gray-500">({duration})</span>
                            )}
                          </div>
                        </div>
                        
                        {/* Mission description */}
                        {exp.missions && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-md border-l-4 border-blue-300">
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{exp.missions}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Career Progression Summary */}
        {careerProgression && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-2">
              <RotateCcw className="h-4 w-4" />
              Évolution de carrière
            </label>
            <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200">
              <p className="text-sm text-indigo-800">{careerProgression}</p>
            </div>
          </div>
        )}

        {/* Recent Missions from CV Analysis */}
        {recentMissions && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4" />
              Missions récentes (CV analysé)
            </label>
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-800">{recentMissions}</p>
            </div>
          </div>
        )}

        <Separator />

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