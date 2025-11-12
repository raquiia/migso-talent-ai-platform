import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import GeographicalSelection from '@/components/GeographicalSelection';
import { 
  ArrowLeft, 
  ArrowRight, 
  Calendar, 
  Users, 
  Briefcase,
  Star,
  Award,
  Target,
  TrendingUp,
  Shield,
  Zap,
  Brain,
  Lightbulb
} from 'lucide-react';

const workModes = [
  { id: 'remote', label: 'Télétravail complet' },
  { id: 'hybrid', label: 'Hybride (2-3 jours sur site)' },
  { id: 'onsite', label: 'Présentiel uniquement' },
  { id: 'flexible', label: 'Flexible selon mission' }
];

const missionTypes = [
  { id: 'transformation', label: 'Transformation digitale' },
  { id: 'implementation', label: 'Mise en œuvre système' },
  { id: 'optimization', label: 'Optimisation processus' },
  { id: 'strategy', label: 'Conseil stratégique' },
  { id: 'pmo-setup', label: 'Mise en place PMO' }
];

const teamSizes = [
  { id: 'small', label: '2-5 personnes' },
  { id: 'medium', label: '6-15 personnes' },
  { id: 'large', label: '16-50 personnes' },
  { id: 'enterprise', label: '50+ personnes' }
];

const MissionProjection = () => {
  const navigate = useNavigate();
  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    availability: '',
    workMode: '',
    primaryCountry: '',
    primaryCity: '',
    secondaryCountry: '',
    secondaryCity: '',
    mobilityRadius: 0,
    missionType: '',
    missionDuration: '',
    preferredTeamSize: '',
    salary: 0,
    teamPreference: '',
    careerEvolution: [] as string[],
    additionalInfo: '',
    transportPreferences: [] as string[]
  });
  
  // Handle geographical selection
  const handlePrimaryLocationChange = (country: string, city: string) => {
    setFormData(prev => ({ ...prev, primaryCountry: country, primaryCity: city }));
  };

  const handleSecondaryLocationChange = (country: string, city: string) => {
    setFormData(prev => ({ ...prev, secondaryCountry: country, secondaryCity: city }));
  };

  // Generate profile badges based on session data
  const generateProfileBadges = () => {
    const badges = [];
    
    // Experience level badge
    const years = sessionData.personalInfo?.years_of_experience || 0;
    if (years >= 10) {
      badges.push({ icon: Award, label: 'Senior Expert', color: 'bg-purple-100 text-purple-800', description: `${years} ans d'expérience` });
    } else if (years >= 5) {
      badges.push({ icon: Star, label: 'Expérimenté', color: 'bg-blue-100 text-blue-800', description: `${years} ans d'expérience` });
    } else if (years >= 2) {
      badges.push({ icon: TrendingUp, label: 'Confirmé', color: 'bg-green-100 text-green-800', description: `${years} ans d'expérience` });
    }

    // Case study performance badge
    if (sessionData.caseStudyResults?.scorePercentage) {
      const score = sessionData.caseStudyResults.scorePercentage;
      if (score >= 80) {
        badges.push({ icon: Brain, label: 'Excellence PMO', color: 'bg-emerald-100 text-emerald-800', description: `${score}% au test` });
      } else if (score >= 60) {
        badges.push({ icon: Target, label: 'Compétent', color: 'bg-amber-100 text-amber-800', description: `${score}% au test` });
      }
    }

    // Skills specialization badges
    if (sessionData.pmoSkills) {
      const skills = sessionData.pmoSkills;
      if (skills.skills_risk_management >= 8) {
        badges.push({ icon: Shield, label: 'Expert Risques', color: 'bg-red-100 text-red-800', description: 'Gestion des risques' });
      }
      if (skills.skills_stakeholder_management >= 8) {
        badges.push({ icon: Users, label: 'Leader Équipe', color: 'bg-indigo-100 text-indigo-800', description: 'Management parties prenantes' });
      }
      if (skills.skills_planning >= 8) {
        badges.push({ icon: Calendar, label: 'Planificateur', color: 'bg-cyan-100 text-cyan-800', description: 'Excellence en planning' });
      }
    }

    // Methodology badge
    if (sessionData.pmoSkills?.project_methodology) {
      badges.push({ 
        icon: Zap, 
        label: sessionData.pmoSkills.project_methodology === 'agile' ? 'Agiliste' : 
               sessionData.pmoSkills.project_methodology === 'waterfall' ? 'Waterfall' : 'Hybride',
        color: 'bg-orange-100 text-orange-800',
        description: 'Méthodologie de prédilection'
      });
    }

    return badges;
  };

  const aspirationCategories = [
    {
      id: 'leadership',
      title: 'Leadership & Management',
      icon: Users,
      description: 'Diriger et inspirer des équipes',
      options: [
        'Management d\'équipe',
        'Direction de programme',
        'Direction PMO',
        'Leadership transversal'
      ]
    },
    {
      id: 'expertise',
      title: 'Expertise Technique',
      icon: Brain,
      description: 'Approfondir les compétences spécialisées',
      options: [
        'Expertise technique',
        'Architecture solution',
        'Data & Analytics',
        'Cybersécurité'
      ]
    },
    {
      id: 'strategy',
      title: 'Stratégie & Conseil',
      icon: Lightbulb,
      description: 'Orienter et conseiller les organisations',
      options: [
        'Conseil stratégique',
        'Transformation digitale',
        'Innovation',
        'Business Development'
      ]
    },
    {
      id: 'entrepreneurship',
      title: 'Entrepreneuriat & Formation',
      icon: Target,
      description: 'Créer et transmettre',
      options: [
        'Entrepreneuriat',
        'Formation/Coaching',
        'Consulting indépendant',
        'Création de produit'
      ]
    }
  ];

  useEffect(() => {
    if (sessionData.missionProjection) {
      setFormData(sessionData.missionProjection);
    }
  }, [sessionData.missionProjection]);


  const handleCareerEvolutionChange = (option: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      careerEvolution: checked
        ? [...prev.careerEvolution, option]
        : prev.careerEvolution.filter(item => item !== option)
    }));
  };

  const handleContinue = async () => {
    // Basic validation
    if (!formData.availability || !formData.workMode || !formData.primaryCountry || !formData.primaryCity || !formData.salary) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive"
      });
      return;
    }

    // Save form data
    updateSessionData('missionProjection', formData);

    try {
      // Call candidate evaluation
      const { data: evaluationResult, error } = await supabase.functions.invoke('evaluate-candidate', {
        body: {
          workMode: formData.workMode,
          primaryCity: formData.primaryCity,
          primaryCountry: formData.primaryCountry,
          secondaryCity: formData.secondaryCity,
          secondaryCountry: formData.secondaryCountry,
          salary: formData.salary,
          sessionData
        }
      });

      if (error) {
        console.error('Evaluation error:', error);
        toast({
          title: "Erreur d'évaluation",
          description: "Une erreur est survenue lors de l'évaluation. Veuillez réessayer.",
          variant: "destructive"
        });
        return;
      }

      // Store evaluation result in session
      updateSessionData('evaluationResult', evaluationResult);

      // Navigate based on eligibility
      if (evaluationResult.isEligible) {
        navigate('/positive-conclusion');
      } else {
        navigate('/negative-conclusion');
      }

    } catch (error) {
      console.error('Evaluation error:', error);
      toast({
        title: "Erreur d'évaluation",
        description: "Une erreur est survenue lors de l'évaluation. Veuillez réessayer.",
        variant: "destructive"
      });
    }
  };

  const handleBack = () => {
    updateSessionData('missionProjection', formData);
    navigate('/pmo-case-study');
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
                  Projection de mission
                </h1>
                <p className="text-muted-foreground">
                  Étape 5/5 - Définissez vos préférences et objectifs professionnels
                </p>
              </div>
            </div>
            <Progress value={100} className="h-2 mb-4" />
          </div>

          {/* Profile Badges */}
          {generateProfileBadges().length > 0 && (
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Star className="w-5 h-5 text-primary" />
                  Votre profil PMO
                </CardTitle>
                <CardDescription>
                  Badges obtenus en fonction de votre évaluation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {generateProfileBadges().map((badge, index) => {
                    const IconComponent = badge.icon;
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Badge 
                          variant="secondary" 
                          className={`${badge.color} px-3 py-2 text-xs font-medium flex items-center gap-2 hover:scale-105 transition-transform cursor-help`}
                          title={badge.description}
                        >
                          <IconComponent className="w-4 h-4" />
                          {badge.label}
                        </Badge>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Main Card */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">
                Informations de mission
              </CardTitle>
              <CardDescription>
                Renseignez vos préférences pour vos futures missions
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Availability */}
                <div className="space-y-2">
                  <Label htmlFor="availability" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Date de disponibilité *
                  </Label>
                  <Input
                    id="availability"
                    type="date"
                    value={formData.availability}
                    onChange={(e) => setFormData(prev => ({ ...prev, availability: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                {/* Work Mode */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Mode de travail préféré *
                  </Label>
                  <Select value={formData.workMode} onValueChange={(value) => setFormData(prev => ({ ...prev, workMode: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez un mode" />
                    </SelectTrigger>
                    <SelectContent>
                      {workModes.map((mode) => (
                        <SelectItem key={mode.id} value={mode.id}>
                          {mode.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Geographical Selection */}
              <GeographicalSelection
                primaryCountry={formData.primaryCountry}
                primaryCity={formData.primaryCity}
                secondaryCountry={formData.secondaryCountry}
                secondaryCity={formData.secondaryCity}
                onPrimaryChange={handlePrimaryLocationChange}
                onSecondaryChange={handleSecondaryLocationChange}
              />

              {/* Mobility Radius */}
              <div className="space-y-2">
                <Label htmlFor="mobilityRadius">Rayon de mobilité (km)</Label>
                <Input
                  id="mobilityRadius"
                  type="number"
                  min="0"
                  max="1000"
                  value={formData.mobilityRadius}
                  onChange={(e) => setFormData(prev => ({ ...prev, mobilityRadius: parseInt(e.target.value) || 0 }))}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Mission Type */}
                <div className="space-y-2">
                  <Label>Type de mission préféré</Label>
                  <Select value={formData.missionType} onValueChange={(value) => setFormData(prev => ({ ...prev, missionType: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez un type" />
                    </SelectTrigger>
                    <SelectContent>
                      {missionTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Team Size */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Taille d'équipe préférée
                  </Label>
                  <Select value={formData.preferredTeamSize} onValueChange={(value) => setFormData(prev => ({ ...prev, preferredTeamSize: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez une taille" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamSizes.map((size) => (
                        <SelectItem key={size.id} value={size.id}>
                          {size.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Salary */}
              <div className="space-y-2">
                <Label htmlFor="salary">Prétentions salariales annuelles brutes (€) *</Label>
                <Input
                  id="salary"
                  type="number"
                  min="20000"
                  max="200000"
                  step="1000"
                  value={formData.salary}
                  onChange={(e) => setFormData(prev => ({ ...prev, salary: parseInt(e.target.value) || 0 }))}
                  placeholder="Ex: 40000"
                  required
                />
              </div>

              {/* Career Aspirations */}
              <div className="space-y-4">
                <Label className="text-base font-semibold">Aspirations professionnelles</Label>
                <p className="text-sm text-muted-foreground">
                  Sélectionnez les domaines qui vous intéressent pour votre évolution de carrière
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aspirationCategories.map((category) => {
                    const IconComponent = category.icon;
                    return (
                      <motion.div
                        key={category.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                      >
                        <Card className="hover:shadow-md transition-all duration-200 border-2 hover:border-primary/20">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm flex items-center gap-2">
                              <IconComponent className="w-4 h-4 text-primary" />
                              {category.title}
                            </CardTitle>
                            <CardDescription className="text-xs">
                              {category.description}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="pt-0 space-y-2">
                            {category.options.map((option) => (
                              <div key={option} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`${category.id}-${option}`}
                                  checked={formData.careerEvolution.includes(option)}
                                  onCheckedChange={(checked) => handleCareerEvolutionChange(option, !!checked)}
                                />
                                <Label 
                                  htmlFor={`${category.id}-${option}`} 
                                  className="text-xs font-normal cursor-pointer hover:text-primary transition-colors"
                                >
                                  {option}
                                </Label>
                              </div>
                            ))}
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
                
                {/* Selected aspirations summary */}
                {formData.careerEvolution.length > 0 && (
                  <div className="mt-4 p-3 bg-primary/5 rounded-lg">
                    <h4 className="text-sm font-medium mb-2">Vos aspirations sélectionnées :</h4>
                    <div className="flex flex-wrap gap-2">
                      {formData.careerEvolution.map((aspiration) => (
                        <Badge key={aspiration} variant="secondary" className="text-xs">
                          {aspiration}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Additional Info */}
              <div className="space-y-2">
                <Label htmlFor="additionalInfo">Informations complémentaires</Label>
                <Textarea
                  id="additionalInfo"
                  value={formData.additionalInfo}
                  onChange={(e) => setFormData(prev => ({ ...prev, additionalInfo: e.target.value }))}
                  placeholder="Spécificités, contraintes particulières, ou tout autre élément important..."
                  rows={4}
                />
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
                  Finaliser l'évaluation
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

export default MissionProjection;