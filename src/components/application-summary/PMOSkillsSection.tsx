import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Brain, CheckCircle, Euro, Users, Globe, Wifi } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface PMOSkillsSectionProps {
  candidate: CandidateFullData;
}

const PMOSkillsSection = ({ candidate }: PMOSkillsSectionProps) => {
  const { pmo_assessments } = candidate;

  const formatBudget = (budget: number | null) => {
    if (!budget) return "Non renseigné";
    
    if (budget >= 1000000) {
      return `${(budget / 1000000).toFixed(1)}M€`;
    } else if (budget >= 1000) {
      return `${(budget / 1000).toFixed(0)}k€`;
    }
    return `${budget}€`;
  };

  const getMethodologyLabel = (methodology: string | null) => {
    const labels = {
      'agile': 'Agile',
      'waterfall': 'Waterfall',
      'hybrid': 'Hybride'
    };
    return labels[methodology as keyof typeof labels] || methodology || "Non renseigné";
  };

  const getCommunicationFrequencyLabel = (frequency: string | null) => {
    const labels = {
      'daily': 'Quotidienne',
      'weekly': 'Hebdomadaire', 
      'bi_weekly': 'Bi-hebdomadaire',
      'monthly': 'Mensuelle'
    };
    return labels[frequency as keyof typeof labels] || frequency || "Non renseigné";
  };

  // Real case studies data from database
  const caseStudiesData = pmo_assessments?.case_studies_answers;
  const hasCaseStudies = caseStudiesData && typeof caseStudiesData === 'object' && Object.keys(caseStudiesData).length > 0;
  
  // Parse case studies data if available
  const caseStudies = hasCaseStudies ? 
    Object.entries(caseStudiesData).map(([key, value]) => {
      const studyData = value as any;
      return {
        title: key,
        score: studyData?.score || 0,
        answer: studyData?.answer || '',
        data: studyData
      };
    }) : [];

  const averageCaseScore = caseStudies.length > 0 ? 
    caseStudies.reduce((acc, study) => acc + study.score, 0) / caseStudies.length : 0;

  const getScoreBadge = (score: number) => {
    if (score >= 80) return <Badge className="bg-green-500">Excellent</Badge>;
    if (score >= 60) return <Badge className="bg-yellow-500">Bon</Badge>;
    return <Badge variant="destructive">À améliorer</Badge>;
  };

  const skills = [
    { name: "Planification", value: pmo_assessments?.skills_planning || 0 },
    { name: "Budget", value: pmo_assessments?.skills_budget_management || 0 },
    { name: "Risques", value: pmo_assessments?.skills_risk_management || 0 },
    { name: "Stakeholders", value: pmo_assessments?.skills_stakeholder_management || 0 },
    { name: "Gouvernance", value: pmo_assessments?.skills_governance || 0 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          Compétences PMO
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Skills Self-Assessment Radar Chart (Simplified as Progress Bars) */}
        <div>
          <h4 className="text-sm font-medium mb-3">Auto-évaluation des compétences</h4>
          <div className="space-y-3">
            {skills.map((skill) => (
              <div key={skill.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{skill.name}</span>
                  <span>{skill.value}/10</span>
                </div>
                <Progress value={skill.value * 10} className="h-2" />
              </div>
            ))}
          </div>
        </div>

        {/* Two Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left Column */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Méthodologie préférée</label>
              <p className="text-sm">{getMethodologyLabel(pmo_assessments?.project_methodology)}</p>
            </div>
            
            <div>
              <label className="text-xs font-medium text-muted-foreground">Plus grand budget géré</label>
              <div className="flex items-center gap-2">
                <Euro className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">{formatBudget(pmo_assessments?.largest_project_budget)}</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Taille d'équipe max</label>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" />
                <span className="text-sm">{pmo_assessments?.team_size_managed || "Non renseigné"}</span>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Expérience internationale</label>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-purple-600" />
                <span className="text-sm">{pmo_assessments?.international_experience ? "Oui" : "Non"}</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Expérience équipes remote</label>
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-orange-600" />
                <span className="text-sm">{pmo_assessments?.remote_team_experience ? "Oui" : "Non"}</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Communication stakeholders</label>
              <p className="text-sm">{getCommunicationFrequencyLabel(pmo_assessments?.stakeholder_communication_frequency)}</p>
            </div>
          </div>
        </div>

        {/* Certifications */}
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">Certifications</label>
          <div className="flex flex-wrap gap-2">
            {pmo_assessments?.certification_pmp && (
              <Badge className="bg-blue-100 text-blue-800 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                PMP
              </Badge>
            )}
            {pmo_assessments?.certification_prince2 && (
              <Badge className="bg-purple-100 text-purple-800 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                PRINCE2
              </Badge>
            )}
            {pmo_assessments?.certification_other && (
              <Badge className="bg-gray-100 text-gray-800 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                {pmo_assessments.certification_other}
              </Badge>
            )}
            {!pmo_assessments?.certification_pmp && !pmo_assessments?.certification_prince2 && !pmo_assessments?.certification_other && (
              <span className="text-sm text-muted-foreground">Aucune certification renseignée</span>
            )}
          </div>
        </div>

        {/* PMO Skills Essay */}
        {pmo_assessments?.pmo_skills_essay && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">Essay compétences PMO</label>
            <p className="text-sm mt-1 whitespace-pre-wrap p-3 bg-muted/30 rounded-lg">
              {pmo_assessments.pmo_skills_essay}
            </p>
          </div>
        )}

        {/* Case Studies Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium">Études de cas PMO</h4>
            {hasCaseStudies && (
              <Badge className="bg-primary text-primary-foreground">
                Score moyen: {Math.round(averageCaseScore)}/100
              </Badge>
            )}
          </div>
          
          {hasCaseStudies ? (
            <Accordion type="single" collapsible>
              {caseStudies.map((study, index) => (
                <AccordionItem key={index} value={`case-${index}`}>
                  <AccordionTrigger className="text-sm">
                    <div className="flex items-center justify-between w-full mr-4">
                      <span>{study.title}</span>
                      {getScoreBadge(study.score)}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="bg-muted/50 p-3 rounded-lg space-y-2">
                      <p className="text-sm">
                        <strong>Score:</strong> {study.score}/100
                      </p>
                      {study.answer && (
                        <div>
                          <p className="text-sm font-medium mb-1">Réponse du candidat:</p>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {study.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="bg-muted/30 p-4 rounded-lg text-center">
              <p className="text-sm text-muted-foreground">
                Les études de cas PMO n'ont pas encore été complétées par ce candidat.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PMOSkillsSection;