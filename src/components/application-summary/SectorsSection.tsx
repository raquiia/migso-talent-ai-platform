import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, X } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface SectorsSectionProps {
  candidate: CandidateFullData;
}

const SectorsSection = ({ candidate }: SectorsSectionProps) => {
  const { profile } = candidate;

  // For this implementation, we'll show sectors of interest as green badges
  // We could add a future feature for excluded sectors as red badges
  const sectorsOfInterest = profile?.sectors_of_interest || [];
  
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
        <div>
          <label className="text-sm font-medium text-muted-foreground">
            Secteurs d'intérêt
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {sectorsOfInterest.length > 0 ? (
              sectorsOfInterest.map((sector, index) => (
                <Badge key={index} className="bg-green-100 text-green-800 border-green-200">
                  {sector}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                Aucun secteur d'intérêt renseigné
              </p>
            )}
          </div>
        </div>

        {/* Excluded Sectors - Placeholder for future implementation */}
        {/* This could be implemented later with a separate field */}
        <div className="pt-3 border-t">
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <X className="h-4 w-4" />
            Secteurs exclus
          </label>
          <div className="mt-2">
            <p className="text-sm text-muted-foreground">
              Aucun secteur exclu renseigné
            </p>
            {/* Future: Map excluded sectors with red badges */}
          </div>
        </div>

        {/* No Sectors Info */}
        {sectorsOfInterest.length === 0 && (
          <div className="text-center py-4 text-muted-foreground">
            <Building2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune préférence sectorielle renseignée</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SectorsSection;