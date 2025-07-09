import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, TrendingUp } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface MotivationSectionProps {
  candidate: CandidateFullData;
}

const MotivationSection = ({ candidate }: MotivationSectionProps) => {
  const { profile, mission_preferences } = candidate;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Motivation & Objectifs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Motivation MIGSO */}
        <div>
          <label className="text-sm font-medium text-muted-foreground">
            Motivation pour MIGSO
          </label>
          <p className="text-sm mt-1 whitespace-pre-wrap">
            {profile?.motivation_migso || "Non renseignée"}
          </p>
        </div>

        {/* Key Criteria */}
        <div>
          <label className="text-sm font-medium text-muted-foreground">
            Critères déterminants
          </label>
          <p className="text-sm mt-1 whitespace-pre-wrap">
            {profile?.key_criteria || "Non renseignés"}
          </p>
        </div>

        {/* Career Evolution */}
        {mission_preferences?.career_evolution && mission_preferences.career_evolution.length > 0 && (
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

        {/* Career Objective */}
        {profile?.career_objective && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Objectif de carrière
            </label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {profile.career_objective}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MotivationSection;