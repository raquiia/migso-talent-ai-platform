import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Eye, 
  Trash2, 
  Download, 
  Mail, 
  Phone,
  Calendar,
  Euro,
  MapPin,
  Brain,
  FileText,
  ThumbsUp,
  ThumbsDown,
  Shield
} from "lucide-react";
import { CandidateData } from "@/hooks/useAdminData";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface CandidatesTableProps {
  candidates: CandidateData[];
  onDataChange: () => void;
}

const CandidatesTable = ({ candidates, onDataChange }: CandidatesTableProps) => {
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  const { toast } = useToast();

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCandidates(candidates.map(c => c.id));
    } else {
      setSelectedCandidates([]);
    }
  };

  const handleSelectCandidate = (candidateId: string, checked: boolean) => {
    if (checked) {
      setSelectedCandidates(prev => [...prev, candidateId]);
    } else {
      setSelectedCandidates(prev => prev.filter(id => id !== candidateId));
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const formatSalary = (salary: number | undefined) => {
    if (!salary) return "N/A";
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(salary);
  };

  const getDisplayName = (candidate: CandidateData) => {
    if (candidate.full_name) return candidate.full_name;
    if (candidate.first_name && candidate.last_name) {
      return `${candidate.first_name} ${candidate.last_name}`;
    }
    if (candidate.first_name) return candidate.first_name;
    if (candidate.last_name) return candidate.last_name;
    return "N/A";
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-green-500">Accepté</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Refusé</Badge>;
      default:
        return <Badge variant="secondary">En attente</Badge>;
    }
  };

  const getWorkModeBadge = (workMode: string | undefined) => {
    if (!workMode) return <Badge variant="outline">N/A</Badge>;
    
    const modeLabels = {
      remote: 'Remote',
      hybrid: 'Hybride',
      onsite: 'Sur site'
    };
    
    return <Badge variant="outline">{modeLabels[workMode as keyof typeof modeLabels] || workMode}</Badge>;
  };

  const calculateAutoEvalScore = (assessments: any) => {
    console.log('calculateAutoEvalScore called with:', assessments);
    
    if (!assessments) {
      console.log('No assessments found');
      return null;
    }
    
    const skills = [
      assessments.skills_planning,
      assessments.skills_risk_management,
      assessments.skills_stakeholder_management,
      assessments.skills_budget_management,
      assessments.skills_governance
    ];
    
    console.log('Skills array:', skills);
    
    // Filtrer les compétences qui ont été notées (> 0)
    const validSkills = skills.filter(skill => skill && skill > 0);
    
    console.log('Valid skills (> 0):', validSkills);
    
    if (validSkills.length === 0) {
      console.log('No valid skills found');
      return null;
    }
    
    // Calculer la moyenne et convertir sur 100 (les compétences sont notées sur 10)
    const average = validSkills.reduce((sum, skill) => sum + skill, 0) / validSkills.length;
    const result = Math.round(average * 10); // Convertir de /10 à /100
    
    console.log('Calculated auto-eval score:', result);
    return result;
  };

  const handleExportCSV = () => {
    toast({
      title: "Export en cours",
      description: "L'export CSV est en cours de développement"
    });
  };

  const handleDeleteSelected = () => {
    toast({
      title: "Suppression en cours",
      description: `${selectedCandidates.length} candidat(s) sélectionné(s) pour suppression`
    });
  };

  const handleDeleteCandidate = async (candidateId: string, candidateName: string) => {
    try {
      console.log('Deleting candidate:', candidateId, candidateName);
      
      const { error } = await supabase
        .from('profiles')
        .update({ 
          deleted: true, 
          deleted_at: new Date().toISOString() 
        })
        .eq('id', candidateId);

      if (error) {
        console.error('Supabase error during deletion:', error);
        throw error;
      }

      console.log('Candidate successfully marked as deleted in database');

      toast({
        title: "Candidat supprimé",
        description: `${candidateName} a été supprimé avec succès`,
      });
      
      // Forcer le rafraîchissement des données
      console.log('Calling onDataChange to refresh the list');
      onDataChange();
      
    } catch (err) {
      console.error('Error deleting candidate:', err);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le candidat",
        variant: "destructive"
      });
    }
  };

  const CandidateDetailsDialog = ({ candidate }: { candidate: CandidateData }) => (
    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Détails du candidat - {getDisplayName(candidate)}</DialogTitle>
        <DialogDescription>
          Informations complètes du candidat
        </DialogDescription>
      </DialogHeader>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Informations personnelles</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Email:</strong> {candidate.email || "N/A"}</p>
              <p><strong>Téléphone:</strong> {candidate.phone || "N/A"}</p>
              <p><strong>Localisation:</strong> {candidate.current_location || "N/A"}</p>
              <p><strong>Date d'inscription:</strong> {formatDate(candidate.created_at)}</p>
            </div>
          </div>

            <div>
              <h3 className="font-semibold mb-2">Évaluations PMO</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Score auto-éval PMO:</strong> {(() => {
                  const autoEvalScore = calculateAutoEvalScore(candidate.pmo_assessments);
                  return autoEvalScore ? `${autoEvalScore}/100` : "N/A";
                })()}</p>
                <p><strong>Score IA PMO:</strong> {candidate.pmo_assessments?.ai_pmo_score || "N/A"}/100</p>
                <p><strong>Score CV:</strong> {candidate.pmo_assessments?.cv_pmo_score || "N/A"}/100</p>
                <p><strong>Niveau de séniorité:</strong> {candidate.pmo_assessments?.seniority_level || "N/A"}</p>
                <p><strong>Taille d'équipe gérée:</strong> {candidate.pmo_assessments?.team_size_managed || "N/A"}</p>
                <p><strong>Méthodologie:</strong> {candidate.pmo_assessments?.project_methodology || "N/A"}</p>
                <p><strong>Recommandation IA:</strong> {candidate.pmo_assessments?.ai_recommendation || "Non évalué"}</p>
              </div>
            </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Préférences de mission</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Disponibilité:</strong> {candidate.mission_preferences?.availability ? formatDate(candidate.mission_preferences.availability) : "N/A"}</p>
              <p><strong>Salaire souhaité:</strong> {formatSalary(candidate.mission_preferences?.salary)}</p>
              <p><strong>Mode de travail:</strong> {candidate.mission_preferences?.work_mode || "N/A"}</p>
              <p><strong>Rayon de mobilité:</strong> {candidate.mission_preferences?.mobility_radius || "N/A"} km</p>
              <p><strong>Localisations:</strong> {candidate.mission_preferences?.locations?.join(", ") || "N/A"}</p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Consentements</h3>
            <div className="space-y-2 text-sm">
              <p><strong>RGPD:</strong> {candidate.gdpr_accepted ? "✅ Accepté" : "❌ Non accepté"}</p>
              <p><strong>Date RGPD:</strong> {formatDate(candidate.gdpr_accepted_date)}</p>
              <p><strong>Sembly AI:</strong> {candidate.sembly_consent ? "✅ Accepté" : "❌ Non accepté"}</p>
              <p><strong>Traitement des données:</strong> {candidate.data_processing_consent ? "✅ Accepté" : "❌ Non accepté"}</p>
              <p><strong>Conservation données:</strong> {candidate.data_retention_consent ? "✅ Accepté" : "❌ Non accepté"}</p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Statut</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Statut candidature:</strong> {getStatusBadge(candidate.application_status)}</p>
              <p><strong>CV téléchargé:</strong> {candidate.cv_filename || "Aucun"}</p>
            </div>
          </div>
        </div>
      </div>
    </DialogContent>
  );

  if (candidates.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Aucun candidat trouvé avec les filtres appliqués</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Candidats ({candidates.length})
          </CardTitle>
          
          <div className="flex gap-2">
            {selectedCandidates.length > 0 && (
              <>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleExportCSV}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Exporter CSV
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={handleDeleteSelected}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer ({selectedCandidates.length})
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedCandidates.length === candidates.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>Candidat</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>IA Recommandation</TableHead>
                <TableHead>Auto-éval PMO</TableHead>
                <TableHead>Analyse CV</TableHead>
                <TableHead>Disponibilité</TableHead>
                <TableHead>Salaire</TableHead>
                <TableHead>Localisation</TableHead>
                <TableHead>Mode de travail</TableHead>
                <TableHead>RGPD</TableHead>
                <TableHead>Sembly AI</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            
            <TableBody>
              {candidates.map((candidate) => (
                <TableRow key={candidate.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedCandidates.includes(candidate.id)}
                      onCheckedChange={(checked) => 
                        handleSelectCandidate(candidate.id, checked as boolean)
                      }
                    />
                  </TableCell>
                  
                  <TableCell>
                    <div>
                      <div className="font-medium">{getDisplayName(candidate)}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(candidate.created_at)}
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      {candidate.email && (
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3" />
                          {candidate.email}
                        </div>
                      )}
                      {candidate.phone && (
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3" />
                          {candidate.phone}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    {getStatusBadge(candidate.application_status)}
                  </TableCell>
                  
                  <TableCell>
                    {candidate.pmo_assessments?.ai_recommendation ? (
                      <Badge className="flex items-center gap-1">
                        <ThumbsUp className="h-3 w-3" />
                        Recommandé
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="flex items-center gap-1">
                        <ThumbsDown className="h-3 w-3" />
                        Non évalué
                      </Badge>
                    )}
                  </TableCell>
                  
                   <TableCell>
                     <div className="flex items-center gap-1">
                       <Brain className="h-3 w-3" />
                       {(() => {
                         const autoEvalScore = calculateAutoEvalScore(candidate.pmo_assessments);
                         return autoEvalScore ? `${autoEvalScore}/100` : "N/A";
                       })()}
                     </div>
                   </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {candidate.pmo_assessments?.cv_pmo_score || "N/A"}/100
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {candidate.mission_preferences?.availability ? 
                        formatDate(candidate.mission_preferences.availability) : "N/A"}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Euro className="h-3 w-3" />
                      {formatSalary(candidate.mission_preferences?.salary)}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      <span className="text-sm">{candidate.current_location || "N/A"}</span>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    {getWorkModeBadge(candidate.mission_preferences?.work_mode)}
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {candidate.gdpr_accepted ? (
                        <Badge className="bg-green-500 flex items-center gap-1">
                          <Shield className="h-3 w-3" />
                          Accepté
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="flex items-center gap-1">
                          <Shield className="h-3 w-3" />
                          Non accepté
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    {candidate.sembly_consent ? (
                      <Badge className="bg-blue-500">Accepté</Badge>
                    ) : (
                      <Badge variant="outline">Non accepté</Badge>
                    )}
                  </TableCell>
                  
                   <TableCell>
                     <div className="flex gap-1">
                       <Button variant="outline" size="sm" title="Voir le profil complet" asChild>
                         <Link to={`/application-summary/${candidate.id}`}>
                           <Eye className="h-3 w-3" />
                         </Link>
                       </Button>
                      
                       <AlertDialog>
                         <AlertDialogTrigger asChild>
                           <Button 
                             variant="outline" 
                             size="sm" 
                             title="Supprimer le candidat"
                             onClick={() => console.log('Delete button clicked for:', candidate.id)}
                           >
                             <Trash2 className="h-3 w-3" />
                           </Button>
                         </AlertDialogTrigger>
                         <AlertDialogContent>
                           <AlertDialogHeader>
                             <AlertDialogTitle>Supprimer le candidat</AlertDialogTitle>
                              <AlertDialogDescription>
                                Êtes-vous sûr de vouloir supprimer le candidat <strong>{getDisplayName(candidate)}</strong> ? 
                                Cette action peut être annulée depuis l'onglet "Candidats supprimés".
                              </AlertDialogDescription>
                           </AlertDialogHeader>
                           <AlertDialogFooter>
                             <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => {
                                  console.log('AlertDialogAction clicked - about to call handleDeleteCandidate');
                                  handleDeleteCandidate(candidate.id, getDisplayName(candidate));
                                }}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                               Supprimer
                             </AlertDialogAction>
                           </AlertDialogFooter>
                         </AlertDialogContent>
                       </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default CandidatesTable;