import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Home, Building } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface PersonalSectionProps {
  candidate: CandidateFullData;
}

const PersonalSection = ({ candidate }: PersonalSectionProps) => {
  const { profile } = candidate;

  const getFullAddress = () => {
    const parts = [
      profile?.street,
      profile?.address_complement,
      profile?.postal_code,
      profile?.city,
      profile?.country
    ].filter(Boolean);
    
    return parts.length > 0 ? parts.join(', ') : "Non renseignée";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Informations Personnelles
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Names */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Prénom</label>
            <p className="text-sm">{profile?.first_name || "Non renseigné"}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Nom</label>
            <p className="text-sm">{profile?.last_name || "Non renseigné"}</p>
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Home className="h-4 w-4" />
            Adresse complète
          </label>
          <p className="text-sm mt-1">{getFullAddress()}</p>
        </div>

        {/* Current Company & Position */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Building className="h-4 w-4" />
            <span className="text-sm font-medium">Poste actuel</span>
          </div>
          
          <div className="grid grid-cols-1 gap-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Entreprise</label>
              <p className="text-sm">{profile?.current_company || "Non renseignée"}</p>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Poste</label>
              <p className="text-sm">{profile?.last_position || "Non renseigné"}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PersonalSection;