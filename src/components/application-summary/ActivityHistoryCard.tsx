import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Upload, Brain, User, FileText } from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";

interface ActivityHistoryCardProps {
  candidate: CandidateFullData;
}

interface ActivityEvent {
  date: string;
  action: string;
  details: string;
  type: 'profile' | 'cv' | 'assessment' | 'analysis' | 'mission';
  source: 'system' | 'manual' | 'ai';
}

const ActivityHistoryCard = ({ candidate }: ActivityHistoryCardProps) => {
  const { profile, pmo_assessments, mission_preferences } = candidate;

  const getActivityEvents = (): ActivityEvent[] => {
    const events: ActivityEvent[] = [];

    // Profile creation
    if (profile?.created_at) {
      events.push({
        date: profile.created_at,
        action: "Profil créé",
        details: "Candidat enregistré dans le système",
        type: 'profile',
        source: 'manual'
      });
    }

    // CV upload
    if (profile?.cv_file_path) {
      events.push({
        date: profile.created_at || '',
        action: "CV uploadé",
        details: `Fichier: ${profile.cv_filename || 'CV.pdf'}`,
        type: 'cv',
        source: 'manual'
      });
    }

    // CV Analysis
    if (pmo_assessments?.cv_analysis) {
      events.push({
        date: profile?.created_at || '',
        action: "Analyse CV complétée",
        details: "Extraction automatique des compétences et expérience",
        type: 'analysis',
        source: 'ai'
      });
    }

    // PMO Assessment
    if (pmo_assessments?.skills_planning || pmo_assessments?.project_methodology) {
      events.push({
        date: profile?.created_at || '',
        action: "Auto-évaluation PMO",
        details: "Compétences et préférences renseignées",
        type: 'assessment',
        source: 'manual'
      });
    }

    // AI Analysis
    if (pmo_assessments?.ai_analysis_summary) {
      events.push({
        date: profile?.created_at || '',
        action: "Analyse IA complétée",
        details: `Recommandation: ${pmo_assessments.ai_recommendation || 'En cours'}`,
        type: 'analysis',
        source: 'ai'
      });
    }

    // Mission Preferences
    if (mission_preferences?.salary) {
      events.push({
        date: profile?.created_at || '',
        action: "Préférences mission",
        details: `Salaire: ${mission_preferences.salary ? new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(mission_preferences.salary) : 'N/A'}`,
        type: 'mission',
        source: 'manual'
      });
    }

    // GDPR acceptance
    if (profile?.gdpr_accepted && profile.gdpr_accepted_date) {
      events.push({
        date: profile.gdpr_accepted_date,
        action: "Consentement RGPD",
        details: "Consentement au traitement des données",
        type: 'profile',
        source: 'manual'
      });
    }

    return events
      .filter(event => event.date) // Only keep events with valid dates
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'cv':
        return <Upload className="h-4 w-4" />;
      case 'analysis':
        return <Brain className="h-4 w-4" />;
      case 'assessment':
        return <FileText className="h-4 w-4" />;
      case 'mission':
        return <Clock className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getEventBadge = (source: string) => {
    switch (source) {
      case 'ai':
        return <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">IA</Badge>;
      case 'manual':
        return <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">Manuel</Badge>;
      default:
        return <Badge variant="outline" className="text-xs bg-gray-50 text-gray-700 border-gray-200">Système</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "Aujourd'hui";
    if (diffDays === 2) return "Hier";
    if (diffDays <= 7) return `Il y a ${diffDays - 1} jours`;
    
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const events = getActivityEvents();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Historique des Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {events.length > 0 ? (
          <div className="space-y-4">
            {events.map((event, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="mt-0.5">
                  {getEventIcon(event.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium">{event.action}</h4>
                    {getEventBadge(event.source)}
                  </div>
                  <p className="text-sm text-muted-foreground">{event.details}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDate(event.date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucun historique disponible</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ActivityHistoryCard;