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
      description: "Scoring précis de votre profil PMO par algorithme GPT-4.",
      features: ["Auto-extraction", "Score/100"],
      highlight: "IA"
    },
    {
      icon: Target,
      title: "Évaluation 360°",
      description: "Assessment complet méthodologique et managérial.",
      features: ["6 domaines", "Cas pratiques"],
      highlight: "Expert"
    },
    {
      icon: Users,
      title: "Matching Intelligent",
      description: "Correspondance optimale profil-besoin client.",
      features: ["Multi-critères", "Géolocalisation"],
      highlight: "Smart"
    },
    {
      icon: Shield,
      title: "Conformité RGPD",
      description: "Sécurité et transparence de vos données.",
      features: ["Chiffrement", "Droit à l'oubli"],
      highlight: "Sécurisé"
    },
    {
      icon: TrendingUp,
      title: "Analytics",
      description: "Dashboards et recommandations personnalisées.",
      features: ["Performance", "Benchmarking"],
      highlight: "Data"
    },
    {
      icon: Zap,
      title: "Process Rapide",
      description: "Candidature à mission en moins de 48h.",
      features: ["Préqualification", "Feedback instantané"],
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
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            
            return (
              <Card 
                key={index} 
                className="card-feature group cursor-pointer animate-slide-up hover:scale-105 transition-all duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <IconComponent className="w-5 h-5 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs font-semibold">
                      {service.highlight}
                    </Badge>
                  </div>
                  
                  <CardTitle className="text-lg group-hover:text-primary transition-colors leading-tight">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <p className="text-muted-foreground text-sm mb-3 leading-relaxed">
                    {service.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-1 mb-3">
                    {service.features.map((feature, featureIndex) => (
                      <Badge key={featureIndex} variant="outline" className="text-xs py-0.5 px-2">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex items-center text-primary text-xs font-medium group-hover:gap-1 transition-all">
                    Découvrir
                    <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-0.5 transition-transform" />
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