import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Briefcase, Calendar, Euro, MapPin } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface CandidateHeaderProps {
  candidate: CandidateFullData;
}

const CandidateHeader = ({ candidate }: CandidateHeaderProps) => {
  const { profile, mission_preferences } = candidate;

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-green-500">Accepté</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Refusé</Badge>;
      default:
        return <Badge variant="secondary">En cours</Badge>;
    }
  };

  const getWorkModeLabel = (workMode: string | undefined) => {
    const modeLabels = {
      remote: 'Remote',
      hybrid: 'Hybride',
      onsite: 'Sur site'
    };
    return modeLabels[workMode as keyof typeof modeLabels] || workMode || 'N/A';
  };

  const formatSalary = (salary: number | undefined) => {
    if (!salary) return "N/A";
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(salary) + '/an';
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const getFullName = () => {
    // Try to get full name from profile first
    if (profile?.full_name && profile.full_name.trim()) return profile.full_name;
    
    // Try to construct from first and last name
    const firstName = profile?.first_name || "";
    const lastName = profile?.last_name || "";
    
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }
    
    // Fallback to either first or last name
    if (firstName || lastName) {
      return firstName || lastName;
    }
    
    return "Nom non renseigné";
  };

  const getInitials = (name: string | null) => {
    if (!name) return "?";
    return name.split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="bg-card rounded-lg border p-6">
      <div className="flex items-start gap-6">
        {/* Avatar */}
        <Avatar className="h-20 w-20">
          <AvatarFallback className="text-lg bg-primary text-primary-foreground">
            {getInitials(getFullName())}
          </AvatarFallback>
        </Avatar>

        {/* Main Info */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">
              {getFullName()}
            </h1>
            {getStatusBadge(profile?.application_status)}
          </div>

          {/* Job Title */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Briefcase className="h-4 w-4" />
            <span>{profile?.last_position || "Poste non renseigné"}</span>
          </div>

          {/* Info Badges */}
          <div className="flex flex-wrap gap-3">
            {/* Salary */}
            <div className="flex items-center gap-2 bg-background px-3 py-1 rounded-full border">
              <Euro className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">
                {formatSalary(mission_preferences?.salary)}
              </span>
            </div>

            {/* Availability */}
            <div className="flex items-center gap-2 bg-background px-3 py-1 rounded-full border">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">
                Disponible le {formatDate(mission_preferences?.availability)}
              </span>
            </div>

            {/* Work Mode */}
            <div className="flex items-center gap-2 bg-background px-3 py-1 rounded-full border">
              <MapPin className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium">
                {getWorkModeLabel(mission_preferences?.work_mode)}
              </span>
            </div>
          </div>

          {/* Location */}
          <div className="text-sm text-muted-foreground">
            📍 {profile?.current_location || "Localisation non renseignée"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateHeader;