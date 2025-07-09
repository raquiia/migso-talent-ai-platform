import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Wrench, RotateCcw } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface ExperienceSectionProps {
  candidate: CandidateFullData;
}

const ExperienceSection = ({ candidate }: ExperienceSectionProps) => {
  const { profile } = candidate;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Expérience Professionnelle
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Recent Missions */}
        {profile?.recent_missions && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Missions récentes
            </label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {profile.recent_missions}
            </p>
          </div>
        )}

        {/* Career Changes */}
        {profile?.career_changes && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <RotateCcw className="h-4 w-4" />
              Changements de carrière
            </label>
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {profile.career_changes}
            </p>
          </div>
        )}

        {/* Methodologies */}
        {profile?.methodologies && profile.methodologies.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Méthodologies
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.methodologies.map((methodology, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {methodology}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Tools */}
        {profile?.tools && profile.tools.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Wrench className="h-4 w-4" />
              Outils
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.tools.map((tool, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {tool}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Custom Tools */}
        {profile?.custom_tools && profile.custom_tools.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Outils personnalisés
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.custom_tools.map((tool, index) => (
                <Badge key={index} variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                  {tool}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* No Experience Info */}
        {!profile?.recent_missions && !profile?.career_changes && 
         (!profile?.methodologies || profile.methodologies.length === 0) &&
         (!profile?.tools || profile.tools.length === 0) && (
          <div className="text-center py-4 text-muted-foreground">
            <Briefcase className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune information d'expérience renseignée</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ExperienceSection;