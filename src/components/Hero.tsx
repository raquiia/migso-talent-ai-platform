import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Users, Target, Zap, RefreshCw } from "lucide-react";
import { useSession } from "@/hooks/useSession";
import heroImage from "@/assets/hero-image.jpg";

export const Hero = () => {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();
  const { startNewEvaluation, sessionId } = useSession();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 50,
        y: (e.clientY / window.innerHeight - 0.5) * 50
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleStartApplication = () => {
    // Force start a completely new evaluation session
    startNewEvaluation();
    navigate("/personal-info");
  };

  return (
    <section className="relative min-h-screen bg-gradient-hero overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0">
        <img 
          src={heroImage} 
          alt="MIGSO Team Collaboration" 
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/90" />
      </div>
      
      {/* Advanced Floating Particles System */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Layer 1 - Background particles (slowest) */}
        <div 
          className="absolute top-[10%] right-[15%] w-24 h-24 bg-accent/15 rounded-full animate-orbit-slow"
          style={{ transform: `translate(${mousePosition.x * 0.1}px, ${mousePosition.y * 0.1}px)` }}
        />
        <div 
          className="absolute bottom-[20%] left-[10%] w-16 h-16 bg-primary-light/15 animate-figure-eight-slow"
          style={{ 
            transform: `translate(${mousePosition.x * 0.1}px, ${mousePosition.y * 0.1}px)`,
            animationDelay: '2s'
          }}
        />
        <div 
          className="absolute top-[60%] right-[8%] w-20 h-20 bg-secondary/15 rounded-lg animate-spiral-slow"
          style={{ 
            transform: `translate(${mousePosition.x * 0.1}px, ${mousePosition.y * 0.1}px) rotate(45deg)`,
            animationDelay: '4s'
          }}
        />

        {/* Layer 2 - Mid particles (medium speed) */}
        <div 
          className="absolute top-[30%] left-[20%] w-18 h-18 bg-accent/25 animate-breathe-medium"
          style={{ 
            transform: `translate(${mousePosition.x * 0.2}px, ${mousePosition.y * 0.2}px)`,
            clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
            animationDelay: '1s'
          }}
        />
        <div 
          className="absolute bottom-[40%] right-[25%] w-14 h-14 bg-primary/25 rounded-full animate-orbit-medium"
          style={{ 
            transform: `translate(${mousePosition.x * 0.2}px, ${mousePosition.y * 0.2}px)`,
            animationDelay: '3s'
          }}
        />
        <div 
          className="absolute top-[80%] left-[30%] w-22 h-22 bg-secondary/25 animate-float-complex"
          style={{ 
            transform: `translate(${mousePosition.x * 0.2}px, ${mousePosition.y * 0.2}px)`,
            clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
            animationDelay: '5s'
          }}
        />

        {/* Layer 3 - Foreground particles (fastest) */}
        <div 
          className="absolute top-[15%] left-[70%] w-12 h-12 bg-accent/35 rounded-full animate-pulse-custom"
          style={{ 
            transform: `translate(${mousePosition.x * 0.3}px, ${mousePosition.y * 0.3}px)`,
            animationDelay: '0.5s'
          }}
        />
        <div 
          className="absolute bottom-[60%] right-[40%] w-10 h-10 bg-primary-light/35 animate-figure-eight-fast"
          style={{ 
            transform: `translate(${mousePosition.x * 0.3}px, ${mousePosition.y * 0.3}px) rotate(30deg)`,
            clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
            animationDelay: '1.5s'
          }}
        />
      </div>
      
      <div className="relative z-10 container mx-auto px-4 pt-20 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen">
          
          {/* Left Column - Content */}
          <div className="text-white space-y-8 animate-fade-in">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20">
                <Zap className="w-4 h-4 text-accent" />
                <span className="text-sm font-medium">Plateforme IA de Recrutement PMO</span>
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Rejoignez l'élite des{" "}
                <span className="text-gradient-accent">
                  Project Managers
                </span>
              </h1>
              
              <p className="text-xl text-white/80 leading-relaxed max-w-lg">
                MIGSO révolutionne le recrutement PMO avec l'IA. 
                Découvrez votre potentiel, obtenez un scoring personnalisé 
                et accédez aux meilleures missions.
              </p>
            </div>
            
            {/* Key Benefits */}
            <div className="space-y-3">
              {[
                "Évaluation IA en 6 étapes structurées",
                "Scoring automatique de vos compétences PMO",
                "Accès aux missions premium MIGSO"
              ].map((benefit, index) => (
                <div key={index} className="flex items-center gap-3 animate-slide-up" style={{ animationDelay: `${index * 200}ms` }}>
                  <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                  <span className="text-white/90">{benefit}</span>
                </div>
              ))}
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                onClick={handleStartApplication}
                size="lg"
                className="btn-hero group px-8 py-3 text-lg"
              >
                Commencer mon évaluation
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              
              <Button 
                variant="outline"
                size="lg"
                className="border-white/40 text-white bg-white/10 hover:bg-white/20 hover:text-secondary backdrop-blur-sm px-8 py-3 text-lg font-medium"
                onClick={() => window.open('https://www.migso-pcubed.com/fr', '_blank')}
              >
                Découvrir MIGSO
              </Button>
            </div>
            
            {/* Trust Indicators */}
            <div className="flex items-center gap-8 pt-8 border-t border-white/20">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-accent" />
                <span className="text-white/80">500+ PMO recrutés</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-accent" />
                <span className="text-white/80">95% de satisfaction</span>
              </div>
            </div>
          </div>
          
          {/* Right Column - Interactive Element */}
          <div className="lg:flex hidden justify-center animate-scale-in" style={{ animationDelay: '400ms' }}>
            <div className="card-elevated bg-white/10 backdrop-blur-lg border-white/20 p-8 max-w-md">
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    Votre parcours en 6 étapes
                  </h3>
                  <p className="text-white/80">
                    Processus d'évaluation personnalisé
                  </p>
                </div>
                
                {/* Process Steps */}
                <div className="space-y-4">
                  {[
                    { step: 1, title: "Informations personnelles", completed: false },
                    { step: 2, title: "Qualifications", completed: false },
                    { step: 3, title: "Secteurs d'intérêt", completed: false },
                    { step: 4, title: "Compétences PMO", completed: false },
                    { step: 5, title: "Projection de mission", completed: false },
                    { step: 6, title: "Évaluation IA", completed: false }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="progress-step">
                        <span className="text-sm font-semibold">{item.step}</span>
                      </div>
                      <span className="text-white/90 text-sm">{item.title}</span>
                    </div>
                  ))}
                </div>
                
                <div className="pt-4 border-t border-white/20">
                  <div className="flex justify-between text-sm text-white/80">
                    <span>Durée estimée:</span>
                    <span className="font-semibold text-accent">15-20 min</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};