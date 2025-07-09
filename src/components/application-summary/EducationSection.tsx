import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Calendar, School } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface EducationSectionProps {
  candidate: CandidateFullData;
}

const EducationSection = ({ candidate }: EducationSectionProps) => {
  const { profile, pmo_assessments } = candidate;
  const cvAnalysis = pmo_assessments?.cv_analysis as any;

  // Prioritize CV analysis data over manually entered data
  const getEducationData = () => {
    if (cvAnalysis?.education) {
      return {
        level: cvAnalysis.education.level || profile?.education_level,
        field: cvAnalysis.education.field || profile?.education_field,
        diploma: cvAnalysis.education.diploma || profile?.diploma_title,
        school: cvAnalysis.education.institution || profile?.diploma_school,
        year: cvAnalysis.education.year || profile?.diploma_year
      };
    }
    return {
      level: profile?.education_level,
      field: profile?.education_field,
      diploma: profile?.diploma_title,
      school: profile?.diploma_school,
      year: profile?.diploma_year
    };
  };

  const educationData = getEducationData();
  const hasEducationInfo = educationData.level || educationData.field || educationData.diploma || educationData.school || educationData.year;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Éducation & Diplômes
          {cvAnalysis?.education && (
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">CV analysé</span>
          )}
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
              {educationData.level || "Non renseigné"}
            </p>
          </div>
          
          {educationData.field && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Domaine d'études
              </label>
              <p className="text-sm mt-1">
                {educationData.field}
              </p>
            </div>
          )}
        </div>

        {/* Diploma Details */}
        {(educationData.diploma || educationData.school || educationData.year) && (
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
              <School className="h-4 w-4" />
              Détails du diplôme
            </h4>
            
            <div className="space-y-3">
              {educationData.diploma && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground">
                    Titre du diplôme
                  </label>
                  <p className="text-sm">{educationData.diploma}</p>
                </div>
              )}
              
              {educationData.school && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground">
                    École/Université
                  </label>
                  <p className="text-sm">{educationData.school}</p>
                </div>
              )}
              
              {educationData.year && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Année d'obtention
                  </label>
                  <p className="text-sm">{educationData.year}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* No Education Info */}
        {!hasEducationInfo && (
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