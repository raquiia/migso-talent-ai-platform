import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Calendar, School } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { SmartDataDisplay, createDataSource } from "./SmartDataDisplay";

interface EducationSectionProps {
  candidate: CandidateFullData;
}

const EducationSection = ({ candidate }: EducationSectionProps) => {
  const { profile, pmo_assessments } = candidate;
  const cvAnalysis = pmo_assessments?.cv_analysis as any;

  // Create smart data sources that prioritize CV analysis
  const educationLevel = createDataSource(
    cvAnalysis?.educationLevel,
    profile?.education_level
  );
  
  const educationField = createDataSource(
    cvAnalysis?.educationField,
    profile?.education_field
  );
  
  const diplomaTitle = createDataSource(
    cvAnalysis?.diplomaTitle,
    profile?.diploma_title
  );
  
  const diplomaSchool = createDataSource(
    cvAnalysis?.diplomaSchool,
    profile?.diploma_school
  );
  
  const diplomaYear = createDataSource(
    cvAnalysis?.diplomaYear,
    profile?.diploma_year
  );

  const hasEducationInfo = educationLevel.value || educationField.value || 
                           diplomaTitle.value || diplomaSchool.value || diplomaYear.value;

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
        <div className="grid grid-cols-1 gap-4">
          <SmartDataDisplay
            label="Niveau d'études"
            data={educationLevel}
          />
          
          <SmartDataDisplay
            label="Domaine d'études"
            data={educationField}
          />
        </div>

        {/* Diploma Details */}
        {(diplomaTitle.value || diplomaSchool.value || diplomaYear.value) && (
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
              <School className="h-4 w-4" />
              Détails du diplôme
            </h4>
            
            <div className="space-y-3">
              <SmartDataDisplay
                label="Titre du diplôme"
                data={diplomaTitle}
              />
              
              <SmartDataDisplay
                label="École/Université"
                data={diplomaSchool}
              />
              
              <SmartDataDisplay
                label="Année d'obtention"
                data={diplomaYear}
              />
              
              {/* Special indicators from CV analysis */}
              {cvAnalysis?.isEngineerDegree && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">
                      Diplôme d'ingénieur détecté
                    </span>
                  </div>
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