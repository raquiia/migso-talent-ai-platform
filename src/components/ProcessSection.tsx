import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  GraduationCap, 
  Building, 
  Brain, 
  MapPin, 
  Trophy,
  ArrowRight,
  Clock,
  CheckCircle,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

export const ProcessSection = () => {
  const [activeStep, setActiveStep] = useState("step-1");
  
  const steps = [
    {
      number: 1,
      icon: User,
      title: "Informations Personnelles",
      description: "Renseignez vos coordonnées et uploadez votre CV pour une analyse IA automatique",
      duration: "2-3 min",
      features: ["Upload CV sécurisé", "Extraction automatique", "Géolocalisation intelligente"],
      color: "primary"
    },
    {
      number: 2,
      icon: GraduationCap,
      title: "Qualifications & Expérience",
      description: "Détaillez votre parcours académique, professionnel et vos certifications PMO",
      duration: "4-5 min",
      features: ["Diplômes et formations", "Méthodologies maîtrisées", "Outils techniques"],
      color: "accent"
    },
    {
      number: 3,
      icon: Building,
      title: "Secteurs d'Intérêt",
      description: "Sélectionnez les industries qui vous passionnent pour un matching optimal",
      duration: "1-2 min",
      features: ["8 secteurs disponibles", "Sélection multiple", "Préférences personnalisées"],
      color: "primary"
    },
    {
      number: 4,
      icon: Brain,
      title: "Compétences PMO",
      description: "Auto-évaluez vos compétences et répondez à des cas pratiques concrets",
      duration: "5-7 min",
      features: ["5 domaines d'expertise", "Cas pratiques réels", "Auto-évaluation guidée"],
      color: "accent"
    },
    {
      number: 5,
      icon: MapPin,
      title: "Projection de Mission",
      description: "Définissez vos préférences de mobilité, salaire et type de missions",
      duration: "3-4 min",
      features: ["Préférences géographiques", "Fourchette salariale", "Mode de travail"],
      color: "primary"
    },
    {
      number: 6,
      icon: Trophy,
      title: "Évaluation IA Finale",
      description: "Recevez votre score PMO personnalisé et vos recommandations",
      duration: "Instantané",
      features: ["Score sur 100", "Analyse détaillée", "Recommandations carrière"],
      color: "accent"
    }
  ];

  const currentStepIndex = parseInt(activeStep.split('-')[1]) - 1;
  
  const navigateStep = (direction: 'prev' | 'next') => {
    const newIndex = direction === 'prev' ? currentStepIndex - 1 : currentStepIndex + 1;
    if (newIndex >= 0 && newIndex < steps.length) {
      setActiveStep(`step-${newIndex + 1}`);
    }
  };

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 animate-fade-in">
          <Badge variant="outline" className="mb-4 px-4 py-2">
            <Clock className="w-4 h-4 mr-2 text-primary" />
            Processus d'Évaluation
          </Badge>
          
          <h2 className="text-4xl font-bold mb-6">
            6 étapes pour révéler votre{" "}
            <span className="text-gradient-primary">potentiel PMO</span>
          </h2>
          
          <p className="text-xl text-muted-foreground leading-relaxed">
            Notre processus d'évaluation structuré combine expertise métier 
            et intelligence artificielle pour un diagnostic précis de vos compétences.
          </p>
        </div>

        {/* Progress Overview */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 cursor-pointer ${
                  index === currentStepIndex
                    ? step.color === 'primary' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-accent text-accent-foreground'
                    : index < currentStepIndex
                    ? 'bg-success text-success-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
                onClick={() => setActiveStep(`step-${index + 1}`)}
              >
                {index < currentStepIndex ? <CheckCircle className="w-4 h-4" /> : step.number}
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Steps */}
        <Tabs value={activeStep} onValueChange={setActiveStep} className="w-full">
          
          {/* Step Navigation */}
          <div className="flex justify-center mb-8">
            <TabsList className="grid grid-cols-6 w-full max-w-4xl h-auto bg-muted/50">
              {steps.map((step, index) => {
                const IconComponent = step.icon;
                return (
                  <TabsTrigger
                    key={index}
                    value={`step-${step.number}`}
                    className="flex flex-col gap-2 p-4 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                  >
                    <div className={`p-2 rounded-lg ${
                      step.color === 'primary' ? 'bg-primary/10' : 'bg-accent/10'
                    }`}>
                      <IconComponent className={`w-4 h-4 ${
                        step.color === 'primary' ? 'text-primary' : 'text-accent'
                      }`} />
                    </div>
                    <div className="text-center">
                      <div className="text-xs font-medium">{step.title}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1 justify-center mt-1">
                        <Clock className="w-3 h-3" />
                        {step.duration}
                      </div>
                    </div>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          {/* Step Content */}
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <TabsContent
                key={index}
                value={`step-${step.number}`}
                className="mt-8 animate-fade-in"
              >
                <div className="max-w-4xl mx-auto">
                  <Card className="card-feature">
                    <CardContent className="p-8">
                      <div className="grid md:grid-cols-2 gap-8 items-center">
                        
                        {/* Content */}
                        <div className="space-y-6">
                          <div className="flex items-center gap-4">
                            <div className={`p-4 rounded-xl ${
                              step.color === 'primary' ? 'bg-primary/10' : 'bg-accent/10'
                            }`}>
                              <IconComponent className={`w-8 h-8 ${
                                step.color === 'primary' ? 'text-primary' : 'text-accent'
                              }`} />
                            </div>
                            <div>
                              <Badge 
                                variant={step.color === 'primary' ? 'default' : 'secondary'}
                                className="mb-2"
                              >
                                Étape {step.number} / 6
                              </Badge>
                              <h3 className="text-2xl font-bold">{step.title}</h3>
                            </div>
                          </div>
                          
                          <p className="text-lg text-muted-foreground leading-relaxed">
                            {step.description}
                          </p>
                          
                          <div className="space-y-3">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                              Fonctionnalités incluses
                            </h4>
                            <div className="grid gap-3">
                              {step.features.map((feature, featureIndex) => (
                                <div key={featureIndex} className="flex items-center gap-3">
                                  <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                                  <span className="text-muted-foreground">{feature}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Visual Element */}
                        <div className="hidden md:flex items-center justify-center">
                          <div className={`relative w-32 h-32 rounded-full ${
                            step.color === 'primary' ? 'bg-primary/5' : 'bg-accent/5'
                          } flex items-center justify-center`}>
                            <div className={`w-24 h-24 rounded-full ${
                              step.color === 'primary' ? 'bg-primary/10' : 'bg-accent/10'
                            } flex items-center justify-center animate-pulse-soft`}>
                              <IconComponent className={`w-12 h-12 ${
                                step.color === 'primary' ? 'text-primary' : 'text-accent'
                              }`} />
                            </div>
                            <div className={`absolute -top-2 -right-2 w-8 h-8 rounded-full ${
                              step.color === 'primary' ? 'bg-primary' : 'bg-accent'
                            } flex items-center justify-center text-white text-sm font-bold`}>
                              {step.number}
                            </div>
                          </div>
                        </div>

                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            );
          })}

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center mt-8 max-w-4xl mx-auto">
            <Button
              variant="outline"
              onClick={() => navigateStep('prev')}
              disabled={currentStepIndex === 0}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Étape précédente
            </Button>
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Durée estimée:</span>
              <Badge variant="outline" className="px-3 py-1">
                <Clock className="w-3 h-3 mr-1" />
                15-20 minutes
              </Badge>
            </div>
            
            <Button
              variant="outline"
              onClick={() => navigateStep('next')}
              disabled={currentStepIndex === steps.length - 1}
              className="flex items-center gap-2"
            >
              Étape suivante
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </Tabs>

        {/* Bottom CTA */}
        <div className="text-center mt-16 animate-fade-in">
          <div className="max-w-2xl mx-auto space-y-6">
            <h3 className="text-2xl font-bold">
              Prêt à commencer votre évaluation ?
            </h3>
            <p className="text-muted-foreground">
              Le processus complet prend 15-20 minutes. Vous pouvez sauvegarder 
              et reprendre à tout moment.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" className="btn-hero px-8">
                Démarrer maintenant
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-success" />
                  Gratuit
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-success" />
                  Sans engagement
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-success" />
                  RGPD compliant
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};