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

  const hasEnglishInfo = profile?.english_level || profile?.english_certification || profile?.english_details;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Languages className="h-5 w-5" />
          Anglais
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasEnglishInfo ? (
          <>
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

            {/* Certification */}
            {profile?.english_certification && (
              <div>
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  Certification
                </label>
                <p className="text-sm mt-1">
                  {profile.english_certification}
                </p>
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
          </>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <Languages className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune information sur l'anglais renseignée</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EnglishSection;