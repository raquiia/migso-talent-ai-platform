import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { RotateCcw, Trash2 } from "lucide-react";
import { useAdminData } from "@/hooks/useAdminData";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { auditActions } from "@/lib/audit";

interface DeletedCandidatesTabProps {
  onCountChange: (count: number) => void;
}

const DeletedCandidatesTab = ({ onCountChange }: DeletedCandidatesTabProps) => {
  const { fetchDeletedCandidates, restoreCandidate } = useAdminData();
  const [deletedCandidates, setDeletedCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDeletedCandidates = async () => {
    setLoading(true);
    const data = await fetchDeletedCandidates();
    setDeletedCandidates(data);
    onCountChange(data.length);
    setLoading(false);
  };

  const handleRestore = async (candidateId: string) => {
    const candidate = deletedCandidates.find(c => c.id === candidateId);
    const success = await restoreCandidate(candidateId);
    if (success) {
      // Log audit
      auditActions.candidateRestored(candidateId, candidate?.full_name || candidate?.email);
      await loadDeletedCandidates(); // Refresh the list
    }
  };

  useEffect(() => {
    loadDeletedCandidates();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Chargement des candidats supprimés...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trash2 className="h-5 w-5" />
          Candidats Supprimés ({deletedCandidates.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {deletedCandidates.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Aucun candidat supprimé</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Supprimé le</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deletedCandidates.map((candidate) => (
                <TableRow key={candidate.id}>
                  <TableCell className="font-medium">
                    {candidate.full_name || 'Nom non renseigné'}
                  </TableCell>
                  <TableCell>{candidate.email}</TableCell>
                  <TableCell>
                    {candidate.deleted_at 
                      ? format(new Date(candidate.deleted_at), 'dd MMM yyyy à HH:mm', { locale: fr })
                      : 'Date inconnue'
                    }
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {candidate.application_status || 'Non défini'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRestore(candidate.id)}
                      className="flex items-center gap-1"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restaurer
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default DeletedCandidatesTab;