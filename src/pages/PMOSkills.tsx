import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { VoiceDictationButton } from '@/components/VoiceDictationButton';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, ArrowRight, Users, Target, DollarSign, Shield, Calendar } from 'lucide-react';

const skillsCategories = [
  {
    id: 'planning',
    name: 'Planification de projet',
    icon: Calendar,
    description: 'Gestion des délais, jalons et livrables'
  },
  {
    id: 'budget',
    name: 'Gestion budgétaire',
    icon: DollarSign,
    description: 'Contrôle des coûts et suivi financier'
  },
  {
    id: 'stakeholders',
    name: 'Gestion des parties prenantes',
    icon: Users,
    description: 'Communication et coordination équipes'
  },
  {
    id: 'risk',
    name: 'Gestion des risques',
    icon: Shield,
    description: 'Identification et mitigation des risques'
  },
  {
    id: 'governance',
    name: 'Gouvernance de projet',
    icon: Target,
    description: 'Processus et contrôles qualité'
  }
];

const PMOSkills = () => {
  const navigate = useNavigate();
  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  const [skills, setSkills] = useState<Record<string, number>>({});
  const [essay, setEssay] = useState('');

  useEffect(() => {
    if (sessionData.pmoSkills) {
      setSkills(sessionData.pmoSkills.skills || {});
      setEssay(sessionData.pmoSkills.essay || '');
    } else if (sessionData.cvAnalysis?.pmoSkills) {
      // Pre-fill skills from CV analysis
      const cvPmoSkills = sessionData.cvAnalysis.pmoSkills;
      const preFilledSkills: Record<string, number> = {};
      
      // Helper function to extract value from complex objects
      const extractValue = (obj: any) => {
        if (obj === null || obj === undefined) return null;
        if (typeof obj === 'string') return obj;
        if (typeof obj === 'number') return obj;
        if (obj._type === 'MaxDepthReached') return obj.value || null;
        return obj;
      };
      
      // Map CV skills assessment to our skill categories
      if (cvPmoSkills.skillsAssessment) {
        const planning = extractValue(cvPmoSkills.skillsAssessment.planning);
        const budget = extractValue(cvPmoSkills.skillsAssessment.budget);
        const stakeholders = extractValue(cvPmoSkills.skillsAssessment.stakeholders);
        const risk = extractValue(cvPmoSkills.skillsAssessment.risk);
        const governance = extractValue(cvPmoSkills.skillsAssessment.governance);
        
        if (planning) preFilledSkills.planning = parseInt(planning.toString());
        if (budget) preFilledSkills.budget = parseInt(budget.toString());
        if (stakeholders) preFilledSkills.stakeholders = parseInt(stakeholders.toString());
        if (risk) preFilledSkills.risk = parseInt(risk.toString());
        if (governance) preFilledSkills.governance = parseInt(governance.toString());
      }
      
      // Generate pre-filled essay from CV data
      let preFilledEssay = '';
      const recentMissions = extractValue(sessionData.cvAnalysis.professionalExperience?.recentMissions);
      if (recentMissions) {
        preFilledEssay = recentMissions;
      }
      
      // Add project details if available
      const projectSize = extractValue(cvPmoSkills.projectSize);
      const teamSize = extractValue(cvPmoSkills.teamSize);
      const budget = extractValue(cvPmoSkills.budget);
      const complexity = extractValue(cvPmoSkills.complexity);
      
      if (projectSize || teamSize || budget || complexity) {
        preFilledEssay += preFilledEssay ? '\n\n' : '';
        preFilledEssay += 'Détails des projets gérés :\n';
        if (projectSize) preFilledEssay += `- Taille des projets : ${projectSize}\n`;
        if (teamSize) preFilledEssay += `- Taille des équipes : ${teamSize}\n`;
        if (budget) preFilledEssay += `- Budgets gérés : ${budget}\n`;
        if (complexity) preFilledEssay += `- Complexité : ${complexity}\n`;
      }
      
      if (Object.keys(preFilledSkills).length > 0 || preFilledEssay) {
        setSkills(preFilledSkills);
        setEssay(preFilledEssay);
        
        toast({
          title: "Compétences pré-remplies",
          description: `${Object.keys(preFilledSkills).length} compétence(s) évaluée(s) automatiquement depuis votre CV.`
        });
      }
    }
  }, [sessionData.pmoSkills, sessionData.cvAnalysis, toast]);

  const handleSkillChange = (skillId: string, value: number[]) => {
    setSkills(prev => ({
      ...prev,
      [skillId]: value[0]
    }));
  };

  const handleContinue = () => {
    const allSkillsRated = skillsCategories.every(skill => skills[skill.id] !== undefined);
    
    if (!allSkillsRated) {
      toast({
        title: "Évaluation incomplète",
        description: "Veuillez évaluer toutes vos compétences.",
        variant: "destructive"
      });
      return;
    }

    if (essay.trim().length < 50) {
      toast({
        title: "Description trop courte",
        description: "Veuillez décrire plus en détail votre expérience PMO (minimum 50 caractères).",
        variant: "destructive"
      });
      return;
    }

    updateSessionData('pmoSkills', { skills, essay });
    navigate('/pmo-experience');
  };

  const handleBack = () => {
    updateSessionData('pmoSkills', { skills, essay });
    navigate('/sectors-info');
  };

  const getSkillLevel = (value: number) => {
    if (value <= 2) return 'Débutant';
    if (value <= 4) return 'Intermédiaire';
    if (value <= 7) return 'Confirmé';
    if (value <= 9) return 'Expert';
    return 'Expert+';
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gradient-primary mb-2">
                  Compétences PMO
                </h1>
                <p className="text-muted-foreground">
                  Étape 3/5 - Évaluez votre niveau dans chaque domaine de compétence
                </p>
              </div>
            </div>
            <Progress value={60} className="h-2 mb-4" />
          </div>

          {/* Main Card */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">
                Évaluation des compétences
              </CardTitle>
              <CardDescription>
                Auto-évaluez votre niveau dans les domaines clés du PMO
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-8">
              {/* Skills Assessment */}
              <div className="space-y-6">
                {skillsCategories.map((skill) => {
                  const Icon = skill.icon;
                  const currentValue = skills[skill.id] || 0;
                  
                  return (
                    <div key={skill.id} className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium">{skill.name}</h3>
                          <p className="text-sm text-muted-foreground">{skill.description}</p>
                        </div>
                      </div>
                      
                      <div className="ml-13 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            Niveau: {getSkillLevel(currentValue)}
                          </span>
                          <span className="text-sm font-medium">{currentValue}/10</span>
                        </div>
                        <Slider
                          value={[currentValue]}
                          onValueChange={(value) => handleSkillChange(skill.id, value)}
                          max={10}
                          min={0}
                          step={1}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Débutant</span>
                          <span>Expert</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Essay Section */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium mb-2">Décrivez votre expérience PMO</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Partagez un exemple concret de projet que vous avez géré, les défis rencontrés et les résultats obtenus.
                  </p>
                </div>
                
                <div className="space-y-3">
                  <Textarea
                    value={essay}
                    onChange={(e) => setEssay(e.target.value)}
                    placeholder="Décrivez votre expérience la plus significante en gestion de projet..."
                    className="min-h-32"
                  />
                  
                  <div className="flex justify-between items-center">
                    <VoiceDictationButton
                      onTextTranscribed={(text) => setEssay(prev => prev + (prev ? ' ' : '') + text)}
                    />
                    <span className="text-xs text-muted-foreground">
                      {essay.length} caractères (minimum 50)
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Précédent
                </Button>

                <Button
                  onClick={handleContinue}
                  className="btn-hero flex items-center gap-2"
                >
                  Continuer
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default PMOSkills;