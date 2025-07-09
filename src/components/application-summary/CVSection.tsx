import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Eye, Brain, RefreshCw } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CVSectionProps {
  candidate: CandidateFullData;
  onRefresh: () => void;
}

const CVSection = ({ candidate, onRefresh }: CVSectionProps) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [extractedText, setExtractedText] = useState<string>("");
  const [isExtracting, setIsExtracting] = useState(false);
  const { toast } = useToast();
  const { profile, pmo_assessments } = candidate;

  const analyzeCV = async () => {
    if (!profile?.cv_file_path) {
      toast({
        title: "Erreur",
        description: "Aucun CV disponible pour l'analyse",
        variant: "destructive"
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('analyze-cv', {
        body: {
          userId: candidate.id,
          cvPath: profile.cv_file_path
        }
      });

      if (error) throw error;

      toast({
        title: "Analyse terminée",
        description: "L'analyse CV a été mise à jour avec succès"
      });
      
      onRefresh();
    } catch (error) {
      console.error('Error analyzing CV:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'analyser le CV",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const extractCVText = async () => {
    if (!profile?.cv_file_path) {
      toast({
        title: "Erreur",
        description: "Aucun CV disponible",
        variant: "destructive"
      });
      return;
    }

    setIsExtracting(true);
    try {
      const { data, error } = await supabase.functions.invoke('extract-cv-text', {
        body: {
          cvPath: profile.cv_file_path
        }
      });

      if (error) throw error;

      setExtractedText(data.text || "Aucun texte extrait");
    } catch (error) {
      console.error('Error extracting CV text:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'extraire le texte du CV",
        variant: "destructive"
      });
      setExtractedText("Erreur lors de l'extraction");
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          CV & Analyse
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* CV File Info */}
        <div>
          <label className="text-sm font-medium text-muted-foreground">
            Fichier CV
          </label>
          <p className="text-sm mt-1">
            {profile?.cv_filename || "Aucun CV téléchargé"}
          </p>
        </div>

        {/* Analysis Score */}
        {pmo_assessments?.cv_pmo_score && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Score d'analyse CV
            </label>
            <p className="text-sm mt-1 font-semibold">
              {pmo_assessments.cv_pmo_score}/100
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button 
            onClick={analyzeCV}
            disabled={isAnalyzing || !profile?.cv_file_path}
            size="sm"
            className="flex items-center gap-2"
          >
            <Brain className={`h-4 w-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
            Analyser le CV
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                size="sm"
                disabled={!profile?.cv_file_path}
                onClick={extractCVText}
                className="flex items-center gap-2"
              >
                <Eye className="h-4 w-4" />
                Voir le texte brut
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[80vh]">
              <DialogHeader>
                <DialogTitle>Texte extrait du CV</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto">
                {isExtracting ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin" />
                    <span className="ml-2">Extraction en cours...</span>
                  </div>
                ) : (
                  <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded-lg">
                    {extractedText || "Cliquez sur 'Voir le texte brut' pour extraire le contenu"}
                  </pre>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* CV Analysis Summary */}
        {pmo_assessments?.cv_analysis && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Résumé d'analyse
            </label>
            <div className="mt-1 p-3 bg-muted/50 rounded-lg">
              <p className="text-sm">
                Analyse disponible - Voir section "Analyse IA" pour plus de détails
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CVSection;