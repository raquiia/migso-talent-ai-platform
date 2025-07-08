import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  User, 
  GraduationCap, 
  Building, 
  Brain, 
  MapPin, 
  Trophy,
  ArrowRight,
  Clock,
  CheckCircle
} from "lucide-react";

export const ProcessSection = () => {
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

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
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

        {/* Process Timeline */}
        <div className="relative">
          {/* Timeline Line */}
          <div className="hidden lg:block absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-border" />
          
          <div className="space-y-12 lg:space-y-24">
            {steps.map((step, index) => {
              const IconComponent = step.icon;
              const isEven = index % 2 === 0;
              
              return (
                <div 
                  key={index} 
                  className={`relative flex items-center ${
                    isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
                  } animate-slide-up`}
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  
                  {/* Step Content */}
                  <div className={`w-full lg:w-5/12 ${isEven ? 'lg:pr-12' : 'lg:pl-12'}`}>
                    <Card className="card-feature">
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          
                          {/* Header */}
                          <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-lg ${
                              step.color === 'primary' ? 'bg-primary/10' : 'bg-accent/10'
                            }`}>
                              <IconComponent className={`w-6 h-6 ${
                                step.color === 'primary' ? 'text-primary' : 'text-accent'
                              }`} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge 
                                  variant={step.color === 'primary' ? 'default' : 'secondary'}
                                  className="text-xs"
                                >
                                  Étape {step.number}
                                </Badge>
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {step.duration}
                                </span>
                              </div>
                              <h3 className="text-xl font-bold">{step.title}</h3>
                            </div>
                          </div>
                          
                          {/* Description */}
                          <p className="text-muted-foreground leading-relaxed">
                            {step.description}
                          </p>
                          
                          {/* Features */}
                          <div className="space-y-2">
                            {step.features.map((feature, featureIndex) => (
                              <div key={featureIndex} className="flex items-center gap-2 text-sm">
                                <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
                                <span className="text-muted-foreground">{feature}</span>
                              </div>
                            ))}
                          </div>
                          
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* Timeline Dot */}
                  <div className="hidden lg:flex absolute left-1/2 transform -translate-x-1/2 items-center justify-center">
                    <div className={`progress-step ${
                      step.color === 'primary' ? 'border-primary bg-primary text-primary-foreground' : 
                      'border-accent bg-accent text-accent-foreground'
                    }`}>
                      <span className="text-sm font-bold">{step.number}</span>
                    </div>
                  </div>
                  
                  {/* Mobile Step Number */}
                  <div className="lg:hidden absolute -left-2 top-6">
                    <div className={`progress-step ${
                      step.color === 'primary' ? 'border-primary bg-primary text-primary-foreground' : 
                      'border-accent bg-accent text-accent-foreground'
                    }`}>
                      <span className="text-sm font-bold">{step.number}</span>
                    </div>
                  </div>
                  
                  {/* Empty space for desktop layout */}
                  <div className="hidden lg:block w-5/12" />
                  
                </div>
              );
            })}
          </div>
        </div>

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