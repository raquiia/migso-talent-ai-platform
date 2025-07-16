import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, X } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { SmartDataDisplay, createDataSource } from "./SmartDataDisplay";
import SectorRankingDisplay from "./SectorRankingDisplay";

interface SectorsSectionProps {
  candidate: CandidateFullData;
}

const SectorsSection = ({ candidate }: SectorsSectionProps) => {
  const { profile, pmo_assessments } = candidate;
  const cvAnalysis = pmo_assessments?.cv_analysis as any;

  // Create smart data source that prioritizes CV analysis
  const sectorsOfInterest = createDataSource(
    cvAnalysis?.sectors,
    profile?.sectors_of_interest,
    []
  );
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Secteurs d'Activité
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Sectors of Interest */}
        <SectorRankingDisplay
          sectors={profile?.sectors_of_interest || []}
          cvSectors={cvAnalysis?.sectors}
          showRanking={profile?.sectors_of_interest && profile.sectors_of_interest.length > 1}
        />

        {/* Show PMO Industrial Score if available */}
        {cvAnalysis?.pmoCompatibilityScore?.industrialScore && (
          <div className="border-t pt-4">
            <label className="text-sm font-medium text-muted-foreground">
              Score compatibilité industrielle (IA)
            </label>
            <div className="mt-1 flex items-center gap-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${cvAnalysis.pmoCompatibilityScore.industrialScore}%` }}
                />
              </div>
              <span className="text-sm font-semibold">
                {cvAnalysis.pmoCompatibilityScore.industrialScore}/100
              </span>
            </div>
          </div>
        )}

        {/* No Sectors Info */}
        {!sectorsOfInterest.value?.length && (
          <div className="text-center py-4 text-muted-foreground">
            <Building2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune information sectorielle disponible</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SectorsSection;