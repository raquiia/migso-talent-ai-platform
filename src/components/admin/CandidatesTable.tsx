import { useState } from "react";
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
                      <div className="font-medium">{candidate.full_name || "N/A"}</div>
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
                      {candidate.pmo_assessments?.ai_pmo_score || "N/A"}/100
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
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-3 w-3" />
                      </Button>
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