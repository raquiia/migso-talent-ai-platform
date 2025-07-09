import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface ChallengesCardProps {
  candidate: CandidateFullData;
}

const ChallengesCard = ({ candidate }: ChallengesCardProps) => {
  const { profile } = candidate;
  
  // The challenges field is JSON, it could be an array of objects with title, description, and result
  let challenges: Array<{ title: string; description: string; result?: string }> = [];
  
  if (profile?.challenges) {
    try {
      if (Array.isArray(profile.challenges)) {
        challenges = profile.challenges;
      }
    } catch (error) {
      console.log('Error parsing challenges:', error);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Défis Surmontés
        </CardTitle>
      </CardHeader>
      <CardContent>
        {challenges.length > 0 ? (
          <div className="space-y-4">
            {challenges.map((challenge, index) => (
              <div key={index} className="bg-muted/30 p-4 rounded-lg space-y-2">
                <h4 className="text-sm font-medium">
                  {challenge.title}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {challenge.description}
                </p>
                {challenge.result && (
                  <div className="pt-2 border-t border-muted">
                    <label className="text-xs font-medium text-muted-foreground">
                      Résultat
                    </label>
                    <p className="text-sm text-primary">
                      {challenge.result}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucun défi renseigné</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ChallengesCard;