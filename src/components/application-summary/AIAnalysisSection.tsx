import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Brain, RefreshCw } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AIAnalysisSectionProps {
  candidate: CandidateFullData;
  onRefresh: () => void;
}

const AIAnalysisSection = ({ candidate, onRefresh }: AIAnalysisSectionProps) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const { pmo_assessments } = candidate;

  const hasAnalysis = pmo_assessments?.ai_recommendation || pmo_assessments?.ai_analysis_summary;
  const score = pmo_assessments?.ai_pmo_score || 0;

  const getRecommendationBadge = (recommendation: string | null) => {
    if (!recommendation) {
      return <Badge variant="outline">Non évalué</Badge>;
    }
    
    if (recommendation.toLowerCase().includes('recommandé') || recommendation.toLowerCase().includes('excellent')) {
      return <Badge className="bg-green-500">Recommandé</Badge>;
    }
    if (recommendation.toLowerCase().includes('considérer') || recommendation.toLowerCase().includes('moyen')) {
      return <Badge className="bg-yellow-500">À considérer</Badge>;
    }
    return <Badge variant="destructive">Non recommandé</Badge>;
  };

  const generateAnalysis = async () => {
    if (!candidate.profile?.cv_file_path) {
      toast({
        title: "Erreur",
        description: "Aucun CV disponible pour l'analyse",
        variant: "destructive"
      });
      return;
    }

    setIsAnalyzing(true);
    
    // Show processing toast
    const processingToast = toast({
      title: "Analyse en cours...",
      description: "Le modèle IA analyse le CV avec Lovable AI Gateway (Gemini 2.5)",
      duration: Infinity,
    });

    try {
      const { data, error } = await supabase.functions.invoke('analyze-cv', {
        body: {
          userId: candidate.id,
          cvPath: candidate.profile.cv_file_path
        }
      });

      if (error) throw error;

      processingToast.dismiss();
      toast({
        title: "✅ Analyse terminée",
        description: "L'analyse IA a été générée avec succès via Lovable AI",
      });
      
      onRefresh();
    } catch (error) {
      processingToast.dismiss();
      console.error('Error generating analysis:', error);
      
      const errorMessage = error instanceof Error ? error.message : "Impossible de générer l'analyse IA";
      
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          Analyse IA
        </h2>
        
        <Button 
          onClick={generateAnalysis}
          disabled={isAnalyzing || !candidate.profile?.cv_file_path}
          size="sm"
          className="flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
          {hasAnalysis ? 'Rafraîchir l\'analyse' : 'Générer une analyse'}
        </Button>
      </div>

      {hasAnalysis ? (
        <div className="space-y-4">
          {/* Recommendation Badge */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Recommandation :</span>
            {getRecommendationBadge(pmo_assessments?.ai_recommendation)}
          </div>

          {/* Score Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Score PMO IA</span>
              <span className="text-sm font-bold">{score}/100</span>
            </div>
            <Progress value={score} className="h-2" />
          </div>

          {/* Detailed Analysis */}
          {pmo_assessments?.ai_analysis_summary && (
            <Accordion type="single" collapsible>
              <AccordionItem value="analysis">
                <AccordionTrigger>Voir l'analyse détaillée</AccordionTrigger>
                <AccordionContent>
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">
                      {pmo_assessments.ai_analysis_summary}
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
        </div>
      ) : (
        <div className="text-center py-8 bg-muted/20 rounded-lg">
          <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">
            Aucune analyse IA disponible pour ce candidat
          </p>
          {!candidate.profile?.cv_file_path && (
            <p className="text-sm text-destructive">
              CV requis pour générer une analyse
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default AIAnalysisSection;