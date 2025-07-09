import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { FileSearch, Shield, User, AlertTriangle } from "lucide-react";
import { useAdminData } from "@/hooks/useAdminData";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const AuditLogsTab = () => {
  const { fetchAuditLogs } = useAdminData();
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAuditLogs = async () => {
    setLoading(true);
    const data = await fetchAuditLogs();
    setAuditLogs(data);
    setLoading(false);
  };

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'login':
      case 'connect':
        return <User className="h-4 w-4 text-green-500" />;
      case 'delete':
      case 'remove':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'update':
      case 'modify':
        return <FileSearch className="h-4 w-4 text-blue-500" />;
      default:
        return <Shield className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActionVariant = (action: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (action.toLowerCase()) {
      case 'delete':
      case 'remove':
        return 'destructive';
      case 'login':
      case 'connect':
        return 'default';
      case 'update':
      case 'modify':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Chargement des logs d'audit...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSearch className="h-5 w-5" />
          Logs d'Audit ({auditLogs.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {auditLogs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Aucun log d'audit disponible</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date/Heure</TableHead>
                <TableHead>Utilisateur</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Cible</TableHead>
                <TableHead>Détails</TableHead>
                <TableHead>IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    {log.timestamp 
                      ? format(new Date(log.timestamp), 'dd MMM yyyy HH:mm:ss', { locale: fr })
                      : 'Date inconnue'
                    }
                  </TableCell>
                  <TableCell className="font-medium">
                    {log.user_email || 'Utilisateur inconnu'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getActionVariant(log.action)} className="flex items-center gap-1 w-fit">
                      {getActionIcon(log.action)}
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">{log.target_type}</div>
                      {log.target_id && (
                        <div className="text-muted-foreground text-xs">
                          ID: {log.target_id.substring(0, 8)}...
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground max-w-xs truncate">
                      {log.details || 'Aucun détail'}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {log.ip_address || 'IP inconnue'}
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

export default AuditLogsTab;