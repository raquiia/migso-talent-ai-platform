import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ChevronDown, User, Briefcase, GraduationCap, Award, FileText } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { SmartDataDisplay, createDataSource } from "./SmartDataDisplay";
import { useState } from "react";

interface ProfessionalProfileSectionProps {
  candidate: CandidateFullData;
}

const ProfessionalProfileSection = ({ candidate }: ProfessionalProfileSectionProps) => {
  const [isContactOpen, setIsContactOpen] = useState(true);
  const [isEducationOpen, setIsEducationOpen] = useState(false);
  const [isCertificationsOpen, setIsCertificationsOpen] = useState(false);
  const [isCVAnalysisOpen, setIsCVAnalysisOpen] = useState(false);

  const { profile, pmo_assessments } = candidate;
  const cvAnalysis = pmo_assessments?.cv_analysis;

  const formatExperience = () => {
    const years = profile?.years_of_experience;
    if (!years) return "Non renseigné";
    return `${years} année${years > 1 ? 's' : ''} d'expérience`;
  };

  return (
    <div className="space-y-4">
      {/* Informations de contact */}
      <Card>
        <Collapsible open={isContactOpen} onOpenChange={setIsContactOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" />
                  Informations personnelles
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${isContactOpen ? 'rotate-180' : ''}`} />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SmartDataDisplay
                  label="Nom complet"
                  data={createDataSource(cvAnalysis?.fullName, profile?.full_name)}
                />
                <SmartDataDisplay
                  label="Email"
                  data={createDataSource(cvAnalysis?.email, profile?.email)}
                />
                <SmartDataDisplay
                  label="Téléphone"
                  data={createDataSource(cvAnalysis?.phone, profile?.phone)}
                />
                <SmartDataDisplay
                  label="LinkedIn"
                  data={createDataSource(cvAnalysis?.linkedinProfile, profile?.linkedin_profile)}
                />
                <SmartDataDisplay
                  label="Localisation actuelle"
                  data={createDataSource(cvAnalysis?.location, profile?.current_location)}
                />
                <SmartDataDisplay
                  label="Expérience"
                  data={createDataSource(cvAnalysis?.yearsOfExperience, formatExperience())}
                />
              </div>
              
              {/* Adresse complète */}
              {(profile?.street || profile?.city || profile?.postal_code) && (
                <div className="space-y-2 pt-4 border-t">
                  <h4 className="text-sm font-medium">Adresse</h4>
                  <div className="text-sm space-y-1">
                    {profile?.street && <div>{profile.street}</div>}
                    {profile?.address_complement && <div>{profile.address_complement}</div>}
                    <div>
                      {profile?.postal_code} {profile?.city}
                      {profile?.country && `, ${profile.country}`}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Expérience professionnelle */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Briefcase className="h-5 w-5 text-green-600" />
            Expérience professionnelle
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SmartDataDisplay
              label="Entreprise actuelle"
              data={createDataSource(cvAnalysis?.currentCompany, profile?.current_company)}
            />
            <SmartDataDisplay
              label="Poste actuel"
              data={createDataSource(cvAnalysis?.currentPosition, profile?.last_position)}
            />
          </div>
          
          {profile?.recent_missions && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Missions récentes</h4>
              <p className="text-sm p-3 bg-muted/50 rounded-lg">{profile.recent_missions}</p>
            </div>
          )}
          
          {profile?.career_changes && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Évolutions de carrière</h4>
              <p className="text-sm p-3 bg-muted/50 rounded-lg">{profile.career_changes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Formation */}
      <Card>
        <Collapsible open={isEducationOpen} onOpenChange={setIsEducationOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-purple-600" />
                  Formation et diplômes
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${isEducationOpen ? 'rotate-180' : ''}`} />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SmartDataDisplay
                  label="Niveau d'études"
                  data={createDataSource(cvAnalysis?.educationLevel, profile?.education_level)}
                />
                <SmartDataDisplay
                  label="Domaine d'études"
                  data={createDataSource(cvAnalysis?.educationField, profile?.education_field)}
                />
                <SmartDataDisplay
                  label="Diplôme"
                  data={createDataSource(cvAnalysis?.diplomaTitle, profile?.diploma_title)}
                />
                <SmartDataDisplay
                  label="École/Université"
                  data={createDataSource(cvAnalysis?.diplomaSchool, profile?.diploma_school)}
                />
                <SmartDataDisplay
                  label="Année d'obtention"
                  data={createDataSource(cvAnalysis?.diplomaYear, profile?.diploma_year)}
                />
              </div>
              
              {cvAnalysis?.education && (
                <div className="space-y-2 pt-4 border-t">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Formation détectée par l'IA
                  </h4>
                  <div className="space-y-2">
                    {Array.isArray(cvAnalysis.education) 
                      ? cvAnalysis.education.map((edu: any, index: number) => (
                          <div key={index} className="p-3 bg-blue-50 rounded-lg text-sm">
                            <div className="font-medium">{edu.degree || edu.title}</div>
                            {edu.institution && <div className="text-muted-foreground">{edu.institution}</div>}
                            {edu.year && <div className="text-xs text-muted-foreground">{edu.year}</div>}
                          </div>
                        ))
                      : <div className="p-3 bg-blue-50 rounded-lg text-sm">{cvAnalysis.education}</div>
                    }
                  </div>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Certifications PMO */}
      <Card>
        <Collapsible open={isCertificationsOpen} onOpenChange={setIsCertificationsOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-600" />
                  Certifications PMO
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${isCertificationsOpen ? 'rotate-180' : ''}`} />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">PMP</label>
                  <Badge variant={pmo_assessments?.certification_pmp ? "default" : "secondary"}>
                    {pmo_assessments?.certification_pmp ? "Certifié" : "Non certifié"}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">PRINCE2</label>
                  <Badge variant={pmo_assessments?.certification_prince2 ? "default" : "secondary"}>
                    {pmo_assessments?.certification_prince2 ? "Certifié" : "Non certifié"}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Autres</label>
                  <div className="text-sm">
                    {pmo_assessments?.certification_other || "Aucune"}
                  </div>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Analyse CV par IA */}
      {cvAnalysis && (
        <Card>
          <Collapsible open={isCVAnalysisOpen} onOpenChange={setIsCVAnalysisOpen}>
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                <CardTitle className="flex items-center justify-between text-lg">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    Analyse CV par IA
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">IA</Badge>
                  </div>
                  <ChevronDown className={`h-4 w-4 transition-transform ${isCVAnalysisOpen ? 'rotate-180' : ''}`} />
                </CardTitle>
              </CardHeader>
            </CollapsibleTrigger>
            
            <CollapsibleContent>
              <CardContent className="pt-0">
                <div className="space-y-4">
                  {cvAnalysis.skills && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">Compétences détectées</h4>
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(cvAnalysis.skills) 
                          ? cvAnalysis.skills.map((skill: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">{skill}</Badge>
                            ))
                          : <Badge variant="outline" className="text-xs">{cvAnalysis.skills}</Badge>
                        }
                      </div>
                    </div>
                  )}
                  
                  {cvAnalysis.experience && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">Expérience analysée</h4>
                      <div className="text-sm p-3 bg-muted/50 rounded-lg">
                        {Array.isArray(cvAnalysis.experience) 
                          ? cvAnalysis.experience.map((exp: any, index: number) => (
                              <div key={index} className="mb-2 last:mb-0">
                                <div className="font-medium">{exp.position || exp.title}</div>
                                <div className="text-muted-foreground text-xs">
                                  {exp.company} {exp.duration && `• ${exp.duration}`}
                                </div>
                              </div>
                            ))
                          : cvAnalysis.experience
                        }
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </CollapsibleContent>
          </Collapsible>
        </Card>
      )}
    </div>
  );
};

export default ProfessionalProfileSection;