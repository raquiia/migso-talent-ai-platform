import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  CheckCircle, 
  XCircle, 
  Mail, 
  FileDown, 
  Users, 
  Clock, 
  MessageSquare,
  Calendar,
  Eye
} from "lucide-react";
import { CandidateFullData } from "@/hooks/useCandidateData";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface AdminActionsPanelProps {
  candidate: CandidateFullData;
  onRefresh: () => void;
}

const AdminActionsPanel = ({ candidate, onRefresh }: AdminActionsPanelProps) => {
  const [adminNotes, setAdminNotes] = useState(candidate.pmo_assessments?.admin_notes || '');
  const [isUpdatingNotes, setIsUpdatingNotes] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const { toast } = useToast();

  const updateApplicationStatus = async (newStatus: string) => {
    setIsUpdatingStatus(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ application_status: newStatus })
        .eq('id', candidate.id);

      if (error) throw error;

      toast({
        title: "Statut mis à jour",
        description: `Le candidat a été ${newStatus === 'accepted' ? 'accepté' : 'rejeté'}.`,
      });
      
      onRefresh();
    } catch (error) {
      console.error('Erreur mise à jour statut:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive"
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const updateAdminNotes = async () => {
    setIsUpdatingNotes(true);
    try {
      const { error } = await supabase
        .from('pmo_assessments')
        .update({ admin_notes: adminNotes })
        .eq('user_id', candidate.id);

      if (error) throw error;

      toast({
        title: "Notes sauvegardées",
        description: "Les notes administratives ont été mises à jour.",
      });
      
      onRefresh();
    } catch (error) {
      console.error('Erreur sauvegarde notes:', error);
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder les notes",
        variant: "destructive"
      });
    } finally {
      setIsUpdatingNotes(false);
    }
  };

  const sendEmail = () => {
    const email = candidate.profile?.email;
    if (email) {
      window.location.href = `mailto:${email}?subject=Candidature MIGSO-PCUBED`;
    }
  };

  const exportToPDF = () => {
    window.print();
  };

  const getStatusBadge = () => {
    const status = candidate.profile?.application_status;
    switch (status) {
      case 'accepted':
        return <Badge variant="default" className="bg-green-100 text-green-800">Accepté</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejeté</Badge>;
      case 'pending':
        return <Badge variant="secondary">En attente</Badge>;
      default:
        return <Badge variant="secondary">En cours</Badge>;
    }
  };

  const getActivityTimeline = () => {
    const timeline = [];
    
    if (candidate.profile?.created_at) {
      timeline.push({
        date: new Date(candidate.profile.created_at),
        action: "Profil créé",
        icon: <Calendar className="h-3 w-3" />
      });
    }
    
    if (candidate.profile?.gdpr_accepted_date) {
      timeline.push({
        date: new Date(candidate.profile.gdpr_accepted_date),
        action: "RGPD accepté",
        icon: <CheckCircle className="h-3 w-3" />
      });
    }
    
    if (candidate.pmo_assessments?.created_at) {
      timeline.push({
        date: new Date(candidate.pmo_assessments.created_at),
        action: "Évaluation PMO complétée",
        icon: <Users className="h-3 w-3" />
      });
    }

    return timeline.sort((a, b) => b.date.getTime() - a.date.getTime());
  };

  return (
    <div className="space-y-4">
      {/* Actions principales */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-lg">
            <span>Actions administratives</span>
            {getStatusBadge()}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Button 
              onClick={() => updateApplicationStatus('accepted')}
              disabled={isUpdatingStatus || candidate.profile?.application_status === 'accepted'}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Accepter
            </Button>
            
            <Button 
              variant="destructive"
              onClick={() => updateApplicationStatus('rejected')}
              disabled={isUpdatingStatus || candidate.profile?.application_status === 'rejected'}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Rejeter
            </Button>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={sendEmail}>
              <Mail className="h-4 w-4 mr-2" />
              Contacter
            </Button>
            
            <Button variant="outline" onClick={exportToPDF}>
              <FileDown className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notes administratives */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            Notes administratives
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Ajouter des notes administratives sur ce candidat..."
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            rows={4}
            className="resize-none"
          />
          <Button 
            onClick={updateAdminNotes}
            disabled={isUpdatingNotes}
            className="w-full"
          >
            {isUpdatingNotes ? "Sauvegarde..." : "Sauvegarder les notes"}
          </Button>
        </CardContent>
      </Card>

      {/* Timeline d'activité */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5 text-purple-600" />
            Historique d'activité
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {getActivityTimeline().map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                <div className="text-muted-foreground">{item.icon}</div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{item.action}</div>
                  <div className="text-xs text-muted-foreground">
                    {item.date.toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
            ))}
            
            {getActivityTimeline().length === 0 && (
              <div className="text-center text-muted-foreground text-sm py-4">
                Aucune activité enregistrée
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Statistiques rapides */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Eye className="h-5 w-5 text-orange-600" />
            Aperçu rapide
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {candidate.pmo_assessments?.ai_pmo_score || candidate.pmo_assessments?.cv_pmo_score || 0}%
              </div>
              <div className="text-xs text-blue-700">Score PMO</div>
            </div>
            
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {candidate.profile?.years_of_experience || 0}
              </div>
              <div className="text-xs text-green-700">Années d'exp.</div>
            </div>
            
            <div className="p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {candidate.profile?.sectors_of_interest?.length || 0}
              </div>
              <div className="text-xs text-purple-700">Secteurs</div>
            </div>
            
            <div className="p-3 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {candidate.mission_preferences?.locations?.length || 0}
              </div>
              <div className="text-xs text-yellow-700">Localisations</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminActionsPanel;