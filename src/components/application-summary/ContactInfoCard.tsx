import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone, MapPin, Linkedin, Calendar, User } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { SmartDataDisplay, createDataSource } from "./SmartDataDisplay";

interface ContactInfoCardProps {
  candidate: CandidateFullData;
}

const ContactInfoCard = ({ candidate }: ContactInfoCardProps) => {
  const { profile, pmo_assessments } = candidate;
  const cvAnalysis = pmo_assessments?.cv_analysis as any;

  // Create smart data sources that prioritize CV analysis
  const fullName = createDataSource(
    cvAnalysis?.firstName && cvAnalysis?.lastName ? 
      `${cvAnalysis.firstName} ${cvAnalysis.lastName}` : null,
    profile?.full_name || (profile?.first_name && profile?.last_name ? 
      `${profile.first_name} ${profile.last_name}` : null)
  );
  
  const email = createDataSource(
    cvAnalysis?.email,
    profile?.email
  );
  
  const phone = createDataSource(
    cvAnalysis?.phone,
    profile?.phone
  );
  
  const location = createDataSource(
    cvAnalysis?.currentLocation,
    profile?.current_location
  );
  
  const yearsOfExperience = createDataSource(
    cvAnalysis?.yearsOfExperience,
    profile?.years_of_experience
  );
  
  const linkedinProfile = createDataSource(
    cvAnalysis?.linkedinProfile,
    profile?.linkedin_profile
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Informations de Contact
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Full Name */}
        <SmartDataDisplay
          label="Nom complet"
          data={fullName}
        />

        {/* Email */}
        <SmartDataDisplay
          label="Email"
          data={email}
        />

        {/* Phone */}
        <SmartDataDisplay
          label="Téléphone"
          data={phone}
        />

        {/* Location */}
        <SmartDataDisplay
          label="Localisation"
          data={location}
        />

        {/* Years of Experience */}
        <SmartDataDisplay
          label="Années d'expérience"
          data={{
            ...yearsOfExperience,
            value: yearsOfExperience.value ? 
              `${yearsOfExperience.value} an${yearsOfExperience.value > 1 ? 's' : ''}` : 
              null
          }}
        />

        {/* LinkedIn */}
        {linkedinProfile.value && (
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Linkedin className="h-3 w-3 text-blue-600" />
                LinkedIn
              </label>
              {linkedinProfile.source === 'cv_analysis' && (
                <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded">IA</span>
              )}
            </div>
            <a 
              href={linkedinProfile.value}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline block truncate"
            >
              Voir le profil LinkedIn
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ContactInfoCard;