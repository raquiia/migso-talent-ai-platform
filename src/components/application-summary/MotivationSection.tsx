import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, TrendingUp } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface MotivationSectionProps {
  candidate: CandidateFullData;
}

const MotivationSection = ({ candidate }: MotivationSectionProps) => {
  const { profile, mission_preferences } = candidate;

  // Check if we have any meaningful data to display
  const hasMotivation = profile?.motivation_migso && profile.motivation_migso.trim() !== '';
  const hasKeyCriteria = profile?.key_criteria && profile.key_criteria.trim() !== '';
  const hasCareerEvolution = mission_preferences?.career_evolution && mission_preferences.career_evolution.length > 0;

  // Only render if we have at least one meaningful piece of information
  if (!hasMotivation && !hasKeyCriteria && !hasCareerEvolution) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Motivation & Objectifs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Motivation MIGSO - only show if not empty */}
        {hasMotivation && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Motivation pour MIGSO
            </label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {profile.motivation_migso}
            </p>
          </div>
        )}

        {/* Key Criteria - only show if not empty */}
        {hasKeyCriteria && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Critères déterminants
            </label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {profile.key_criteria}
            </p>
          </div>
        )}

        {/* Career Evolution */}
        {hasCareerEvolution && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Évolutions professionnelles souhaitées
            </label>
            <ul className="mt-2 space-y-1">
              {mission_preferences.career_evolution.map((evolution, index) => (
                <li key={index} className="text-sm flex items-start gap-2">
                  <span className="text-primary">•</span>
                  {evolution}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MotivationSection;