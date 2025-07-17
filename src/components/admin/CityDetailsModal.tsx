import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Calendar, User, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Candidate {
  id: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  application_status?: string;
  created_at?: string;
  current_location?: string;
}

interface CityDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  cityName: string;
  candidates: Candidate[];
  type: 'current' | 'mobility';
}

export const CityDetailsModal: React.FC<CityDetailsModalProps> = ({
  isOpen,
  onClose,
  cityName,
  candidates,
  type
}) => {
  const navigate = useNavigate();

  // Sort candidates by creation date (newest first)
  const sortedCandidates = [...candidates].sort((a, b) => {
    const dateA = new Date(a.created_at || '').getTime();
    const dateB = new Date(b.created_at || '').getTime();
    return dateB - dateA;
  });

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Date inconnue';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusBadgeVariant = (status?: string) => {
    switch (status) {
      case 'accepted': return 'default';
      case 'rejected': return 'destructive';
      case 'pending': return 'secondary';
      default: return 'outline';
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case 'accepted': return 'Accepté';
      case 'rejected': return 'Rejeté';
      case 'pending': return 'En attente';
      default: return status || 'Statut inconnu';
    }
  };

  const getCandidateName = (candidate: Candidate) => {
    if (candidate.full_name) return candidate.full_name;
    if (candidate.first_name && candidate.last_name) {
      return `${candidate.first_name} ${candidate.last_name}`;
    }
    return 'Nom non renseigné';
  };

  const handleViewCandidate = (candidateId: string) => {
    navigate(`/application-summary/${candidateId}`);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {cityName}
            <Badge variant="outline" className="ml-auto">
              {candidates.length} candidat{candidates.length > 1 ? 's' : ''}
            </Badge>
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            {type === 'current' 
              ? 'Candidats actuellement localisés dans cette ville'
              : 'Candidats intéressés par cette ville'
            }
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2">
          <div className="space-y-3">
            {sortedCandidates.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <User className="h-8 w-8 mx-auto mb-2" />
                <p>Aucun candidat trouvé pour cette ville</p>
              </div>
            ) : (
              sortedCandidates.map((candidate) => (
                <Card key={candidate.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium truncate">
                            {getCandidateName(candidate)}
                          </h4>
                          <Badge variant={getStatusBadgeVariant(candidate.application_status)}>
                            {getStatusLabel(candidate.application_status)}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>Candidature: {formatDate(candidate.created_at)}</span>
                          </div>
                          {type === 'current' && candidate.current_location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              <span className="truncate">{candidate.current_location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        className="ml-4 flex-shrink-0"
                        onClick={() => handleViewCandidate(candidate.id)}
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Voir le dossier
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};