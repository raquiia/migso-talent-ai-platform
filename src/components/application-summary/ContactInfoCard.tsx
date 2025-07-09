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

        {/* Location */}
        <div className="flex items-center gap-3">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            {profile?.current_location || "Non renseignée"}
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

        {/* Years of Experience */}
        <div className="flex items-center gap-3">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            <strong>Expérience :</strong> {formatYearsOfExperience(profile?.years_of_experience)}
          </span>
        </div>

        {/* Education Level */}
        <div className="flex items-center gap-3">
          <GraduationCap className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            <strong>Formation :</strong> {profile?.education_level || "Non renseigné"}
          </span>
        </div>

        {/* Current Company */}
        {profile?.current_company && (
          <div className="pt-2 border-t">
            <p className="text-sm">
              <strong>Entreprise actuelle :</strong> {profile.current_company}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ContactInfoCard;