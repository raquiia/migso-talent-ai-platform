import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { ChevronDown, MapPin, Target, MessageSquare, Star, Globe, Euro } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { SmartDataDisplay, createDataSource } from "./SmartDataDisplay";
import SectorRankingDisplay from "./SectorRankingDisplay";
import DetailedQuestionnaireDisplay from "./DetailedQuestionnaireDisplay";
import { useState } from "react";

interface PreferencesAndAssessmentSectionProps {
  candidate: CandidateFullData;
}

const PreferencesAndAssessmentSection = ({ candidate }: PreferencesAndAssessmentSectionProps) => {
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(true);
  const [isSkillsOpen, setIsSkillsOpen] = useState(true);
  const [isMotivationOpen, setIsMotivationOpen] = useState(false);
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false);

  const { profile, mission_preferences, pmo_assessments } = candidate;

  const formatSalary = (salary: number) => {
    return new Intl.NumberFormat('fr-FR', { 
      style: 'currency', 
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(salary);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const getWorkModeLabel = (workMode: string) => {
    const modes: { [key: string]: string } = {
      'remote': 'Télétravail',
      'onsite': 'Présentiel',
      'hybrid': 'Hybride',
      'flexible': 'Flexible'
    };
    return modes[workMode] || workMode;
  };

  const getSkillLevel = (score: number | null) => {
    if (score === null || score === undefined) return { label: 'Non évalué', color: 'text-gray-400' };
    if (score === 0) return { label: 'Aucune expérience', color: 'text-red-400' };
    if (score >= 4) return { label: 'Expert', color: 'text-green-600' };
    if (score >= 3) return { label: 'Confirmé', color: 'text-blue-600' };
    if (score >= 2) return { label: 'Intermédiaire', color: 'text-yellow-600' };
    return { label: 'Débutant', color: 'text-red-600' };
  };

  const getSkillScore = (skillKey: string, cvSkillKey: string) => {
    // Priority 1: Manual score if > 0
    const manualScore = pmo_assessments?.[skillKey as keyof typeof pmo_assessments] as number;
    if (manualScore && manualScore > 0) {
      return createDataSource(null, manualScore);
    }
    
    // Priority 2: AI analysis score if available
    const cvAnalysis = pmo_assessments?.cv_analysis as any;
    const aiScore = cvAnalysis?.pmoSkills?.skillsAssessment?.[cvSkillKey];
    if (aiScore && aiScore > 0) {
      // Convert from 1-10 scale to 1-5 scale
      const convertedScore = Math.round((aiScore / 10) * 5);
      return createDataSource(convertedScore, null);
    }
    
    // Fallback: Return 0 if no data
    return createDataSource(null, 0);
  };

  // Helper functions to extract CV analysis data
  const extractCVSeniority = () => {
    const cvAnalysis = pmo_assessments?.cv_analysis as any;
    const teamSize = cvAnalysis?.pmoSkills?.teamSize;
    if (teamSize === "10+") return "Senior";
    if (teamSize === "5-10") return "Confirmé";
    if (teamSize === "2-5") return "Junior";
    return null;
  };

  const extractCVTeamSize = () => {
    const cvAnalysis = pmo_assessments?.cv_analysis as any;
    const teamSize = cvAnalysis?.pmoSkills?.teamSize;
    if (teamSize === "10+") return "Plus de 10 personnes";
    if (teamSize === "5-10") return "5 à 10 personnes";
    if (teamSize === "2-5") return "2 à 5 personnes";
    return teamSize;
  };

  const extractCVBudget = () => {
    const cvAnalysis = pmo_assessments?.cv_analysis as any;
    const budget = cvAnalysis?.pmoSkills?.budget;
    if (budget === "> 1M€") return "Plus de 1 million €";
    return budget;
  };

  const extractCVSectors = () => {
    const cvAnalysis = pmo_assessments?.cv_analysis as any;
    return cvAnalysis?.sectors || [];
  };

  const extractCVTools = () => {
    const cvAnalysis = pmo_assessments?.cv_analysis as any;
    return cvAnalysis?.tools || [];
  };

  return (
    <div className="space-y-4">
      {/* Préférences de mission */}
      <Card>
        <Collapsible open={isPreferencesOpen} onOpenChange={setIsPreferencesOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  Préférences de mission
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${isPreferencesOpen ? 'rotate-180' : ''}`} />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SmartDataDisplay
                  label="Salaire souhaité"
                  data={createDataSource(
                    null, 
                    mission_preferences?.salary ? formatSalary(mission_preferences.salary) : null
                  )}
                  displayType="text"
                />
                <SmartDataDisplay
                  label="Disponibilité"
                  data={createDataSource(
                    null, 
                    mission_preferences?.availability ? formatDate(mission_preferences.availability) : null
                  )}
                />
                <SmartDataDisplay
                  label="Mode de travail"
                  data={createDataSource(
                    null, 
                    mission_preferences?.work_mode ? getWorkModeLabel(mission_preferences.work_mode) : null
                  )}
                />
                <SmartDataDisplay
                  label="Rayon de mobilité"
                  data={createDataSource(
                    null, 
                    mission_preferences?.mobility_radius ? `${mission_preferences.mobility_radius} km` : null
                  )}
                />
              </div>

              {mission_preferences?.locations && mission_preferences.locations.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    Localisations préférées
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {mission_preferences.locations.map((location, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {location}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SmartDataDisplay
                  label="Durée de mission"
                  data={createDataSource(null, mission_preferences?.mission_duration)}
                />
                <SmartDataDisplay
                  label="Type de mission"
                  data={createDataSource(null, mission_preferences?.mission_type)}
                />
                <SmartDataDisplay
                  label="Taille d'équipe préférée"
                  data={createDataSource(null, mission_preferences?.preferred_team_size)}
                />
                <SmartDataDisplay
                  label="Préférence d'équipe"
                  data={createDataSource(null, mission_preferences?.team_preference)}
                />
              </div>

              {mission_preferences?.transport_preferences && (
                <SmartDataDisplay
                  label="Moyens de transport"
                  data={createDataSource(null, mission_preferences.transport_preferences)}
                  displayType="array"
                />
              )}

              {mission_preferences?.career_evolution && (
                <SmartDataDisplay
                  label="Évolution de carrière souhaitée"
                  data={createDataSource(null, mission_preferences.career_evolution)}
                  displayType="array"
                />
              )}

              {mission_preferences?.additional_info && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Informations complémentaires</label>
                  <p className="text-sm p-3 bg-muted/50 rounded-lg">{mission_preferences.additional_info}</p>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Compétences PMO */}
      <Card>
        <Collapsible open={isSkillsOpen} onOpenChange={setIsSkillsOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-600" />
                  Compétences PMO détaillées
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${isSkillsOpen ? 'rotate-180' : ''}`} />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              <div className="space-y-6">
                {[
                  { key: 'skills_planning', cvKey: 'planning', label: 'Planification', color: 'bg-blue-500' },
                  { key: 'skills_budget_management', cvKey: 'budget', label: 'Gestion budgétaire', color: 'bg-emerald-500' },
                  { key: 'skills_risk_management', cvKey: 'risk', label: 'Gestion des risques', color: 'bg-amber-500' },
                  { key: 'skills_stakeholder_management', cvKey: 'stakeholders', label: 'Gestion des parties prenantes', color: 'bg-purple-500' },
                  { key: 'skills_governance', cvKey: 'governance', label: 'Gouvernance', color: 'bg-teal-500' }
                ].map(skill => {
                  const scoreData = getSkillScore(skill.key, skill.cvKey);
                  const score = scoreData.value;
                  const level = getSkillLevel(score);
                  return (
                    <div key={skill.key} className="group p-4 rounded-lg border border-border/50 bg-gradient-to-br from-card to-card/50 shadow-sm hover:shadow-md transition-all duration-200">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${skill.color}`}></div>
                          <span className="text-sm font-medium text-foreground">{skill.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs bg-gradient-to-r from-primary/10 to-primary/5 text-primary border-primary/20 shadow-sm">
                            {scoreData.source === 'cv_analysis' ? 'IA' : scoreData.source === 'manual' ? 'Manuel' : 'Défaut'}
                          </Badge>
                          <span className="text-xs text-muted-foreground font-medium">{score || 0}/5</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-medium ${level.color}`}>{level.label}</span>
                          <span className="text-xs text-muted-foreground">{Math.round((score || 0) * 20)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                          <div 
                            className={`${skill.color} h-2.5 rounded-full transition-all duration-500 ease-out shadow-sm`}
                            style={{ width: `${(score || 0) * 20}%` }}
                          >
                            <div className="w-full h-full rounded-full bg-gradient-to-r from-white/20 to-transparent"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                <SmartDataDisplay
                  label="Niveau de séniorité"
                  data={createDataSource(extractCVSeniority(), pmo_assessments?.seniority_level)}
                />
                <SmartDataDisplay
                  label="Taille d'équipe gérée"
                  data={createDataSource(extractCVTeamSize(), pmo_assessments?.team_size_managed?.toString())}
                />
                <SmartDataDisplay
                  label="Méthodologie projet"
                  data={createDataSource(null, pmo_assessments?.project_methodology)}
                />
                <SmartDataDisplay
                  label="Budget projet le plus important"
                  data={createDataSource(
                    extractCVBudget(), 
                    pmo_assessments?.largest_project_budget ? formatSalary(pmo_assessments.largest_project_budget) : null
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="group p-4 rounded-lg border border-border/50 bg-gradient-to-br from-card to-card/50 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-foreground">Expérience équipes distantes</label>
                    <Badge variant={pmo_assessments?.remote_team_experience ? "default" : "secondary"} className="shadow-sm">
                      {pmo_assessments?.remote_team_experience ? "Oui" : "Non"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${pmo_assessments?.remote_team_experience ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    <span className="text-xs text-muted-foreground">
                      {pmo_assessments?.remote_team_experience ? 'Expérience confirmée' : 'Pas d\'expérience'}
                    </span>
                  </div>
                </div>
                <div className="group p-4 rounded-lg border border-border/50 bg-gradient-to-br from-card to-card/50 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-foreground">Expérience internationale</label>
                    <Badge variant={pmo_assessments?.international_experience ? "default" : "secondary"} className="shadow-sm">
                      {pmo_assessments?.international_experience ? "Oui" : "Non"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${pmo_assessments?.international_experience ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    <span className="text-xs text-muted-foreground">
                      {pmo_assessments?.international_experience ? 'Expérience confirmée' : 'Pas d\'expérience'}
                    </span>
                  </div>
                </div>
              </div>

              <SmartDataDisplay
                label="Secteurs d'expérience"
                data={createDataSource(extractCVSectors(), pmo_assessments?.industries_experience)}
                displayType="array"
              />

              <SmartDataDisplay
                label="Outils projet"
                data={createDataSource(extractCVTools(), pmo_assessments?.project_tools)}
                displayType="array"
              />
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Secteurs d'intérêt */}
      {profile?.sectors_of_interest && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Globe className="h-5 w-5 text-green-600" />
              Secteurs d'intérêt
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SectorRankingDisplay
              sectors={profile.sectors_of_interest}
              cvSectors={pmo_assessments?.cv_analysis ? (pmo_assessments.cv_analysis as any)?.sectors : undefined}
              showRanking={true}
            />
          </CardContent>
        </Card>
      )}

      {/* Motivation et objectifs */}
      <Card>
        <Collapsible open={isMotivationOpen} onOpenChange={setIsMotivationOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-purple-600" />
                  Motivation et objectifs
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${isMotivationOpen ? 'rotate-180' : ''}`} />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              {profile?.motivation_migso && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Motivation pour rejoindre MIGSO</h4>
                  <p className="text-sm p-3 bg-muted/50 rounded-lg">{profile.motivation_migso}</p>
                </div>
              )}
              
              {profile?.career_objective && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Objectifs de carrière</h4>
                  <p className="text-sm p-3 bg-muted/50 rounded-lg">{profile.career_objective}</p>
                </div>
              )}
              
              {profile?.key_criteria && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Critères clés</h4>
                  <p className="text-sm p-3 bg-muted/50 rounded-lg">{profile.key_criteria}</p>
                </div>
              )}
              
              {profile?.ongoing_applications && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Candidatures en cours</h4>
                  <p className="text-sm p-3 bg-yellow-50 rounded-lg text-yellow-800">{profile.ongoing_applications}</p>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Réponses détaillées aux questionnaires */}
      <Card>
        <Collapsible open={isQuestionnaireOpen} onOpenChange={setIsQuestionnaireOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-indigo-600" />
                  Questionnaire détaillé
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${isQuestionnaireOpen ? 'rotate-180' : ''}`} />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0">
              <DetailedQuestionnaireDisplay 
                pmo_assessments={pmo_assessments}
                createDataSource={createDataSource}
              />
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    </div>
  );
};

export default PreferencesAndAssessmentSection;