import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Target, 
  Users, 
  Zap, 
  Shield, 
  TrendingUp,
  CheckCircle,
  ArrowRight
} from "lucide-react";

export const ServicesSection = () => {
  const services = [
    {
      icon: Brain,
      title: "Analyse IA Avancée",
      description: "Notre algorithme GPT-4 analyse votre CV et vos compétences pour un scoring précis de votre profil PMO.",
      features: ["Extraction automatique de données", "Scoring sur 100 points", "Recommandations personnalisées"],
      highlight: "IA"
    },
    {
      icon: Target,
      title: "Évaluation 360° PMO",
      description: "Assessement complet de vos compétences méthodologiques, techniques et managériales.",
      features: ["6 domaines d'expertise", "Cas pratiques réels", "Auto-évaluation guidée"],
      highlight: "Expert"
    },
    {
      icon: Users,
      title: "Matching Intelligent",
      description: "Algorithme de correspondance entre votre profil et les besoins spécifiques de nos clients.",
      features: ["Critères multiples", "Préférences géographiques", "Disponibilité optimisée"],
      highlight: "Smart"
    },
    {
      icon: Shield,
      title: "Conformité RGPD",
      description: "Traitement sécurisé de vos données personnelles avec transparence totale et contrôle utilisateur.",
      features: ["Chiffrement bout-en-bout", "Audit trail complet", "Droit à l'oubli"],
      highlight: "Sécurisé"
    },
    {
      icon: TrendingUp,
      title: "Analytics Personnalisées",
      description: "Dashboards détaillés de votre progression et recommandations d'amélioration continue.",
      features: ["Suivi de performance", "Benchmarking marché", "Plan de développement"],
      highlight: "Data"
    },
    {
      icon: Zap,
      title: "Process Accéléré",
      description: "De la candidature à la proposition de mission en moins de 48h grâce à l'automatisation IA.",
      features: ["Préqualification rapide", "Feedback instantané", "Mise en relation directe"],
      highlight: "Rapide"
    }
  ];

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
          <Badge variant="outline" className="mb-4 px-4 py-2">
            <Zap className="w-4 h-4 mr-2 text-primary" />
            Nos Services
          </Badge>
          
          <h2 className="text-4xl font-bold mb-6">
            Une plateforme{" "}
            <span className="text-gradient-primary">intelligente</span>{" "}
            pour votre carrière PMO
          </h2>
          
          <p className="text-xl text-muted-foreground leading-relaxed">
            MIGSO révolutionne le recrutement avec des technologies IA de pointe,
            offrant une expérience candidat exceptionnelle et des résultats mesurables.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            
            return (
              <Card 
                key={index} 
                className="card-feature group cursor-pointer animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="p-3 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs font-semibold">
                      {service.highlight}
                    </Badge>
                  </div>
                  
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground leading-relaxed">
                    {service.description}
                  </p>
                  
                  <div className="space-y-2">
                    {service.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="pt-2 border-t border-border">
                    <div className="flex items-center text-primary text-sm font-medium group-hover:gap-2 transition-all">
                      En savoir plus
                      <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16 animate-fade-in">
          <div className="bg-gradient-primary p-8 rounded-2xl text-white max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold mb-4">
              Prêt à transformer votre carrière PMO ?
            </h3>
            <p className="text-white/80 mb-6">
              Rejoignez des centaines de Project Managers qui ont fait confiance à MIGSO
              pour accélérer leur évolution professionnelle.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Badge variant="outline" className="border-white/30 text-white bg-white/10">
                Gratuit et sans engagement
              </Badge>
              <Badge variant="outline" className="border-white/30 text-white bg-white/10">
                Résultats en 15 minutes
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};