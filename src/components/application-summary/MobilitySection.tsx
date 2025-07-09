import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Car, Clock, Users, Plane } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface MobilitySectionProps {
  candidate: CandidateFullData;
}

const MobilitySection = ({ candidate }: MobilitySectionProps) => {
  const { mission_preferences } = candidate;

  const getWorkModeLabel = (workMode: string | undefined) => {
    const labels = {
      'remote': 'Full Remote',
      'hybrid': 'Hybride',
      'onsite': 'Sur site'
    };
    return labels[workMode as keyof typeof labels] || workMode || "Non renseigné";
  };

  const getWorkModeBadge = (workMode: string | undefined) => {
    const colors = {
      'remote': 'bg-green-100 text-green-800',
      'hybrid': 'bg-blue-100 text-blue-800', 
      'onsite': 'bg-orange-100 text-orange-800'
    };
    const colorClass = colors[workMode as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    
    return (
      <Badge className={colorClass}>
        {getWorkModeLabel(workMode)}
      </Badge>
    );
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Non renseignée";
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Mobilité & Préférences
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Work Mode */}
        <div>
          <label className="text-sm font-medium text-muted-foreground">
            Mode de travail préféré
          </label>
          <div className="mt-1">
            {getWorkModeBadge(mission_preferences?.work_mode)}
          </div>
        </div>

        {/* Locations */}
        {mission_preferences?.locations && mission_preferences.locations.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Localisations souhaitées
            </label>
            <div className="mt-1 flex flex-wrap gap-2">
              {mission_preferences.locations.map((location, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {location}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Mobility Radius */}
        <div>
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Car className="h-4 w-4" />
            Rayon de mobilité
          </label>
          <p className="text-sm mt-1">
            {mission_preferences?.mobility_radius ? `${mission_preferences.mobility_radius} km` : "Non renseigné"}
          </p>
        </div>

        {/* Mission Type & Duration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Type de mission</label>
            <p className="text-sm">{mission_preferences?.mission_type || "Non renseigné"}</p>
          </div>
          
          <div>
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Durée souhaitée
            </label>
            <p className="text-sm">{mission_preferences?.mission_duration || "Non renseignée"}</p>
          </div>
        </div>

        {/* Team Preferences */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <Users className="h-3 w-3" />
              Taille d'équipe préférée
            </label>
            <p className="text-sm">{mission_preferences?.preferred_team_size || "Non renseignée"}</p>
          </div>
          
          <div>
            <label className="text-xs font-medium text-muted-foreground">Préférence équipe</label>
            <p className="text-sm">{mission_preferences?.team_preference || "Non renseignée"}</p>
          </div>
        </div>

        {/* Transport Preferences */}
        {mission_preferences?.transport_preferences && mission_preferences.transport_preferences.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Plane className="h-4 w-4" />
              Préférences de transport
            </label>
            <div className="mt-1 flex flex-wrap gap-2">
              {mission_preferences.transport_preferences.map((transport, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {transport}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Additional Info */}
        {mission_preferences?.additional_info && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Informations additionnelles
            </label>
            <p className="text-sm mt-1 whitespace-pre-wrap p-3 bg-muted/30 rounded-lg">
              {mission_preferences.additional_info}
            </p>
          </div>
        )}

        {/* No Mobility Info */}
        {!mission_preferences && (
          <div className="text-center py-6 text-muted-foreground">
            <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune préférence de mobilité renseignée</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MobilitySection;