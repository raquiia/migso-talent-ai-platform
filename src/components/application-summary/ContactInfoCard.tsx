import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone, MapPin, Linkedin, Calendar, GraduationCap } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface ContactInfoCardProps {
  candidate: CandidateFullData;
}

const ContactInfoCard = ({ candidate }: ContactInfoCardProps) => {
  const { profile } = candidate;

  const formatYearsOfExperience = (years: number | null) => {
    if (!years) return "Non renseigné";
    return `${years} an${years > 1 ? 's' : ''}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Informations de Contact
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Email */}
        <div className="flex items-center gap-3">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            {profile?.email || "Non renseigné"}
          </span>
        </div>

        {/* Phone */}
        <div className="flex items-center gap-3">
          <Phone className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            {profile?.phone || "Non renseigné"}
          </span>
        </div>

        {/* Location - Only current location, not full address */}
        <div className="flex items-center gap-3">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            {profile?.current_location || "Non renseignée"}
          </span>
        </div>

        {/* Years of Experience */}
        <div className="flex items-center gap-3">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            <strong>Expérience :</strong> {formatYearsOfExperience(profile?.years_of_experience)}
          </span>
        </div>

        {/* LinkedIn */}
        {profile?.linkedin_profile && (
          <div className="flex items-center gap-3">
            <Linkedin className="h-4 w-4 text-muted-foreground" />
            <a 
              href={profile.linkedin_profile}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
            >
              Profil LinkedIn
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ContactInfoCard;