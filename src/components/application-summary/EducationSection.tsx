import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Calendar, School } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface EducationSectionProps {
  candidate: CandidateFullData;
}

const EducationSection = ({ candidate }: EducationSectionProps) => {
  const { profile } = candidate;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Éducation & Diplômes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Education Level & Field */}
        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Niveau d'études
            </label>
            <p className="text-sm mt-1">
              {profile?.education_level || "Non renseigné"}
            </p>
          </div>
          
          {profile?.education_field && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Domaine d'études
              </label>
              <p className="text-sm mt-1">
                {profile.education_field}
              </p>
            </div>
          )}
        </div>

        {/* Diploma Details */}
        {(profile?.diploma_title || profile?.diploma_school || profile?.diploma_year) && (
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
              <School className="h-4 w-4" />
              Détails du diplôme
            </h4>
            
            <div className="space-y-3">
              {profile?.diploma_title && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground">
                    Titre du diplôme
                  </label>
                  <p className="text-sm">{profile.diploma_title}</p>
                </div>
              )}
              
              {profile?.diploma_school && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground">
                    École/Université
                  </label>
                  <p className="text-sm">{profile.diploma_school}</p>
                </div>
              )}
              
              {profile?.diploma_year && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Année d'obtention
                  </label>
                  <p className="text-sm">{profile.diploma_year}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* No Education Info */}
        {!profile?.education_level && !profile?.diploma_title && !profile?.education_field && (
          <div className="text-center py-4 text-muted-foreground">
            <GraduationCap className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune information éducative renseignée</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EducationSection;