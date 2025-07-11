import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Languages, Award } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface EnglishSectionProps {
  candidate: CandidateFullData;
}

const EnglishSection = ({ candidate }: EnglishSectionProps) => {
  const { profile } = candidate;

  const getLevelBadge = (level: string | null) => {
    if (!level) return null;
    
    const levelColors = {
      'A1': 'bg-red-100 text-red-800',
      'A2': 'bg-orange-100 text-orange-800',
      'B1': 'bg-yellow-100 text-yellow-800',
      'B2': 'bg-blue-100 text-blue-800',
      'C1': 'bg-green-100 text-green-800',
      'C2': 'bg-purple-100 text-purple-800',
      'Natif': 'bg-emerald-100 text-emerald-800',
      'Bilingue': 'bg-emerald-100 text-emerald-800'
    };
    
    const colorClass = levelColors[level as keyof typeof levelColors] || 'bg-gray-100 text-gray-800';
    
    return (
      <Badge className={colorClass}>
        {level}
      </Badge>
    );
  };

  const hasEnglishInfo = profile?.english_level || profile?.english_details;

  // Don't render if no meaningful English information
  if (!hasEnglishInfo) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Languages className="h-5 w-5" />
          Anglais
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* English Level */}
        {profile?.english_level && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Niveau d'anglais
            </label>
            <div className="mt-1">
              {getLevelBadge(profile.english_level)}
            </div>
          </div>
        )}

        {/* Details */}
        {profile?.english_details && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Détails
            </label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {profile.english_details}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EnglishSection;