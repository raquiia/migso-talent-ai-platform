import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface StrengthsCardProps {
  candidate: CandidateFullData;
}

const StrengthsCard = ({ candidate }: StrengthsCardProps) => {
  const { profile } = candidate;
  
  // The strengths field is JSON, it could be an array of objects with title and description
  let strengths: Array<{ title: string; description: string }> = [];
  
  if (profile?.strengths) {
    try {
      if (Array.isArray(profile.strengths)) {
        strengths = profile.strengths;
      }
    } catch (error) {
      console.log('Error parsing strengths:', error);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Points Forts
        </CardTitle>
      </CardHeader>
      <CardContent>
        {strengths.length > 0 ? (
          <div className="space-y-3">
            {strengths.map((strength, index) => (
              <div key={index} className="bg-muted/30 p-3 rounded-lg">
                <h4 className="text-sm font-medium mb-1">
                  {strength.title}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {strength.description}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucun point fort renseigné</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StrengthsCard;