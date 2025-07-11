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
    <section className="py-8 bg-muted/30">
      <div className="container mx-auto px-4">
        
        {/* Section Header - Ultra Compact */}
        <div className="text-center max-w-2xl mx-auto mb-8 animate-fade-in">
          <Badge variant="outline" className="mb-3 px-3 py-1 text-xs">
            <Zap className="w-3 h-3 mr-1 text-primary" />
            Services
          </Badge>
          
          <h2 className="text-2xl font-bold mb-3">
            Plateforme <span className="text-gradient-primary">IA</span> pour PMO
          </h2>
          
          <p className="text-sm text-muted-foreground">
            Révolutionnez votre carrière avec l'IA de pointe
          </p>
        </div>

        {/* Services Grid - 2 Columns Ultra Compact */}
        <div className="grid md:grid-cols-2 gap-3 max-w-4xl mx-auto">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            
            return (
              <div 
                key={index} 
                className="flex items-center p-3 bg-card rounded-lg border hover:border-primary/50 transition-all duration-200 group cursor-pointer"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex-shrink-0 mr-3">
                  <div className="p-1.5 bg-primary/10 rounded-md group-hover:bg-primary/20 transition-colors">
                    <IconComponent className="w-4 h-4 text-primary" />
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                      {service.title}
                    </h3>
                    <Badge variant="secondary" className="text-xs px-1.5 py-0.5 flex-shrink-0 ml-2">
                      {service.highlight}
                    </Badge>
                  </div>
                  
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {service.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA - Compact */}
        <div className="text-center mt-8 animate-fade-in">
          <div className="bg-gradient-primary p-4 rounded-xl text-white max-w-xl mx-auto">
            <h3 className="text-lg font-bold mb-2">
              Transformez votre carrière PMO
            </h3>
            <div className="flex flex-wrap gap-2 justify-center text-xs">
              <Badge variant="outline" className="border-white/30 text-white bg-white/10 px-2 py-1">
                Gratuit
              </Badge>
              <Badge variant="outline" className="border-white/30 text-white bg-white/10 px-2 py-1">
                15 min
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};