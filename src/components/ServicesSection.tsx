import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Brain, 
  Target, 
  Users, 
  Zap, 
  Shield, 
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Clock,
  Award,
  Database
} from "lucide-react";

export const ServicesSection = () => {
  const services = [
    {
      icon: Brain,
      title: "Analyse IA Avancée",
      description: "Scoring précis par Intelligence Artificielle Avancée MI-GSO PCUBED.",
      features: ["Auto-extraction", "Score/100"],
      highlight: "IA",
      details: {
        fullDescription: "Notre Intelligence Artificielle Avancée analyse votre CV et vos réponses pour générer un score PMO précis. L'algorithme MI-GSO PCUBED évalue vos compétences techniques, managériales et méthodologiques selon les standards du marché, calibré sur 15 ans d'expertise conseil.",
        fullFeatures: ["Extraction automatique des données CV", "Analyse sémantique des compétences", "Score de compatibilité /100", "Recommandations personnalisées", "Benchmarking sectoriel"],
        example: "Exemple : Upload de CV → Score 87/100 en gestion de projets IT avec recommandations pour améliorer la certification PMP",
        benefit: "Économisez 2h d'évaluation manuelle avec une précision de 94%"
      }
    },
    {
      icon: Target,
      title: "Évaluation 360°",
      description: "Assessment complet méthodologique et managérial.",
      features: ["6 domaines", "Cas pratiques"],
      highlight: "Expert",
      details: {
        fullDescription: "Évaluation complète sur 6 domaines clés du PMO : planification, gouvernance, risques, budget, parties prenantes et équipes. Inclut des cas pratiques réels pour mesurer vos capacités opérationnelles.",
        fullFeatures: ["Planification et scheduling", "Gouvernance de projets", "Gestion des risques", "Management budgétaire", "Communication stakeholders", "Leadership d'équipe"],
        example: "Cas pratique : Gérer un projet SAP en retard avec budget dépassé - Solutions proposées et évaluation",
        benefit: "Validation objective de vos compétences par des experts PMO seniors"
      }
    },
    {
      icon: Users,
      title: "Matching Intelligent",
      description: "Correspondance optimale profil-besoin client.",
      features: ["Multi-critères", "Géolocalisation"],
      highlight: "Smart",
      details: {
        fullDescription: "Algorithme de matching qui croise votre profil avec les besoins clients en temps réel. Prend en compte compétences, secteur, localisation, budget et disponibilité pour optimiser les correspondances.",
        fullFeatures: ["Matching par compétences techniques", "Compatibilité sectorielle", "Géolocalisation intelligente", "Correspondance budgétaire", "Disponibilité temps réel"],
        example: "Profil Agile Coach Paris → Match automatique avec mission transformation digitale banque (92% compatibilité)",
        benefit: "3x plus de missions qualifiées, temps de placement réduit de 60%"
      }
    },
    {
      icon: Shield,
      title: "Conformité RGPD",
      description: "Sécurité et transparence de vos données.",
      features: ["Chiffrement", "Droit à l'oubli"],
      highlight: "Sécurisé",
      details: {
        fullDescription: "Conformité totale RGPD avec chiffrement AES-256, stockage sécurisé et respect du droit à l'oubli. Audits de sécurité réguliers et certification ISO 27001.",
        fullFeatures: ["Chiffrement AES-256 bout en bout", "Stockage sécurisé multi-zones", "Droit à l'oubli automatisé", "Audit logs complets", "Certification ISO 27001"],
        example: "Suppression automatique des données après 2 ans d'inactivité ou sur simple demande en 24h",
        benefit: "Tranquillité d'esprit totale sur la protection de vos données sensibles"
      }
    },
    {
      icon: TrendingUp,
      title: "Analytics",
      description: "Dashboards et recommandations personnalisées.",
      features: ["Performance", "Benchmarking"],
      highlight: "Data",
      details: {
        fullDescription: "Tableaux de bord interactifs avec analytics avancés sur votre performance, évolution du marché et recommandations personnalisées basées sur les données sectorielles.",
        fullFeatures: ["Dashboard temps réel", "Métriques de performance", "Benchmarking sectoriel", "Tendances marché PMO", "Recommandations IA"],
        example: "Dashboard : Vos compétences Agile sont 15% au-dessus de la moyenne, opportunités dans le secteur fintech +23%",
        benefit: "Pilotez votre carrière avec des insights data-driven exclusifs"
      }
    },
    {
      icon: Zap,
      title: "Process Rapide",
      description: "Candidature à mission en moins de 48h.",
      features: ["Préqualification", "Feedback instantané"],
      highlight: "Rapide",
      details: {
        fullDescription: "Process ultra-optimisé de la candidature au placement. Préqualification automatique, feedback instantané et mise en relation accélérée avec les clients.",
        fullFeatures: ["Préqualification automatique", "Feedback temps réel", "Mise en relation 24h", "Suivi de candidature", "Notification push"],
        example: "Candidature lundi 9h → Préqualification 10h → Entretien client mardi → Démarrage mission jeudi",
        benefit: "Réduisez le time-to-market de 75% par rapport au processus traditionnel"
      }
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
            Plateforme <span className="text-gradient-primary">IA</span> MI-GSO PCUBED pour PMO
          </h2>
          
          <p className="text-sm text-muted-foreground">
            Excellence et innovation au service de votre carrière PMO
          </p>
        </div>

        {/* Services Grid - 2 Columns Ultra Compact */}
        <div className="grid md:grid-cols-2 gap-3 max-w-4xl mx-auto">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            
            return (
              <Popover key={index}>
                <PopoverTrigger asChild>
                  <div 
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
                </PopoverTrigger>
                
                <PopoverContent className="w-80 p-0" align="start">
                  <div className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <IconComponent className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">{service.title}</h4>
                        <Badge variant="secondary" className="text-xs mt-1">
                          {service.highlight}
                        </Badge>
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-4">
                      {service.details.fullDescription}
                    </p>
                    
                    <div className="space-y-3">
                      <div>
                        <h5 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Fonctionnalités
                        </h5>
                        <ul className="space-y-1">
                          {service.details.fullFeatures.map((feature, idx) => (
                            <li key={idx} className="text-xs flex items-center gap-2">
                              <div className="w-1 h-1 bg-primary rounded-full flex-shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <h5 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Exemple concret
                        </h5>
                        <p className="text-xs text-muted-foreground">
                          {service.details.example}
                        </p>
                      </div>
                      
                      <div className="bg-primary/5 p-3 rounded-lg border border-primary/20">
                        <h5 className="text-xs font-medium text-primary mb-2 flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          Bénéfice clé
                        </h5>
                        <p className="text-xs text-primary font-medium">
                          {service.details.benefit}
                        </p>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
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