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
import { Shield, CheckCircle, XCircle, Clock, Download } from "lucide-react";
import { useAdminData } from "@/hooks/useAdminData";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const GDPRTab = () => {
  const { candidates } = useAdminData();
  const [gdprStats, setGdprStats] = useState({
    totalUsers: 0,
    gdprAccepted: 0,
    gdprPending: 0,
    semblyConsent: 0,
    dataProcessingConsent: 0,
    dataRetentionConsent: 0,
  });

  useEffect(() => {
    if (candidates.length === 0) return;

    const stats = candidates.reduce((acc, candidate) => {
      acc.totalUsers++;
      if (candidate.gdpr_accepted) acc.gdprAccepted++;
      else acc.gdprPending++;
      if (candidate.sembly_consent) acc.semblyConsent++;
      // Si RGPD accepté, considérer automatiquement traitement et rétention comme acceptés
      if (candidate.gdpr_accepted || candidate.data_processing_consent) acc.dataProcessingConsent++;
      if (candidate.gdpr_accepted || candidate.data_retention_consent) acc.dataRetentionConsent++;
      return acc;
    }, {
      totalUsers: 0,
      gdprAccepted: 0,
      gdprPending: 0,
      semblyConsent: 0,
      dataProcessingConsent: 0,
      dataRetentionConsent: 0,
    });

    setGdprStats(stats);
  }, [candidates]);

  const getConsentIcon = (status: boolean | null) => {
    if (status === true) return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === false) return <XCircle className="h-4 w-4 text-red-500" />;
    return <Clock className="h-4 w-4 text-yellow-500" />;
  };

  const getConsentBadge = (status: boolean | null) => {
    if (status === true) return <Badge variant="default" className="bg-green-100 text-green-800">Accepté</Badge>;
    if (status === false) return <Badge variant="destructive">Refusé</Badge>;
    return <Badge variant="secondary">En attente</Badge>;
  };

  // Helper pour déterminer le statut effectif du consentement
  const getEffectiveConsentStatus = (gdprAccepted: boolean | null, specificConsent: boolean | null) => {
    return gdprAccepted || specificConsent;
  };

  return (
    <div className="space-y-6">
      {/* Statistiques RGPD */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{gdprStats.totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">RGPD Accepté</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{gdprStats.gdprAccepted}</div>
            <p className="text-xs text-muted-foreground">
              {gdprStats.totalUsers > 0 ? Math.round((gdprStats.gdprAccepted / gdprStats.totalUsers) * 100) : 0}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Attente</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{gdprStats.gdprPending}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sembly Consent</CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{gdprStats.semblyConsent}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Traitement Données</CardTitle>
            <Shield className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{gdprStats.dataProcessingConsent}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rétention Données</CardTitle>
            <Shield className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{gdprStats.dataRetentionConsent}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tableau détaillé */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Statut RGPD par Utilisateur
          </CardTitle>
          <Button size="sm" className="flex items-center gap-1">
            <Download className="h-4 w-4" />
            Exporter RGPD
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Utilisateur</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>RGPD Principal</TableHead>
                <TableHead>Date Acceptation</TableHead>
                <TableHead>Sembly</TableHead>
                <TableHead>Traitement</TableHead>
                <TableHead>Rétention</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidates.slice(0, 10).map((candidate) => (
                <TableRow key={candidate.id}>
                  <TableCell className="font-medium">
                    {candidate.full_name || 'Nom non renseigné'}
                  </TableCell>
                  <TableCell>{candidate.email}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getConsentIcon(candidate.gdpr_accepted)}
                      {getConsentBadge(candidate.gdpr_accepted)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {candidate.gdpr_accepted_date 
                      ? format(new Date(candidate.gdpr_accepted_date), 'dd MMM yyyy', { locale: fr })
                      : 'Non accepté'
                    }
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getConsentIcon(candidate.sembly_consent)}
                      {getConsentBadge(candidate.sembly_consent)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getConsentIcon(getEffectiveConsentStatus(candidate.gdpr_accepted, candidate.data_processing_consent))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getConsentIcon(getEffectiveConsentStatus(candidate.gdpr_accepted, candidate.data_retention_consent))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {candidates.length > 10 && (
            <div className="text-center mt-4">
              <p className="text-sm text-muted-foreground">
                Affichage de 10 utilisateurs sur {candidates.length}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GDPRTab;