import { Progress } from "@/components/ui/progress";
import { Brain, User, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface ScoreComparisonCardProps {
  candidate: CandidateFullData;
}

const ScoreComparisonCard = ({ candidate }: ScoreComparisonCardProps) => {
  const { pmo_assessments } = candidate;
  
  const aiScore = pmo_assessments?.ai_pmo_score || 0;
  const cvScore = pmo_assessments?.cv_pmo_score || 0;
  
  const scoreDifference = Math.abs(aiScore - cvScore);
  const coherenceThreshold = 15; // Difference acceptable
  
  const getCoherenceIndicator = () => {
    if (scoreDifference <= coherenceThreshold) {
      return {
        icon: <Minus className="h-4 w-4 text-green-600" />,
        message: "Scores cohérents",
        color: "text-green-600"
      };
    } else if (aiScore > cvScore) {
      return {
        icon: <TrendingUp className="h-4 w-4 text-orange-600" />,
        message: "IA plus optimiste que l'auto-évaluation",
        color: "text-orange-600"
      };
    } else {
      return {
        icon: <TrendingDown className="h-4 w-4 text-red-600" />,
        message: "Auto-évaluation surestimée",
        color: "text-red-600"
      };
    }
  };

  const coherence = getCoherenceIndicator();

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Comparaison des Scores</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* AI Score */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <span className="font-medium">Score basé sur le CV</span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Analyse IA</span>
              <span className="text-sm font-bold">{aiScore}/100</span>
            </div>
            <Progress value={aiScore} className="h-3" />
          </div>
        </div>

        {/* Self-Assessment Score */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            <span className="font-medium">Score auto-évaluation</span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Formulaire PMO</span>
              <span className="text-sm font-bold">{cvScore}/100</span>
            </div>
            <Progress value={cvScore} className="h-3" />
          </div>
        </div>
      </div>

      {/* Coherence Indicator */}
      <div className="bg-muted/30 p-4 rounded-lg">
        <div className="flex items-center gap-3">
          {coherence.icon}
          <div>
            <p className={`text-sm font-medium ${coherence.color}`}>
              {coherence.message}
            </p>
            <p className="text-xs text-muted-foreground">
              Écart de {scoreDifference} points entre les deux évaluations
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreComparisonCard;