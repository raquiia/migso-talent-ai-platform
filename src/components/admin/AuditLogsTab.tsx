import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  FileSearch, 
  Shield, 
  User, 
  AlertTriangle,
  Eye,
  RotateCcw,
  Edit3,
  Plus,
  Download,
  Search,
  RefreshCw
} from "lucide-react";
import { useAdminData } from "@/hooks/useAdminData";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AuditLogsTab = () => {
  const { fetchAuditLogs } = useAdminData();
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const loadAuditLogs = async () => {
    setLoading(true);
    const data = await fetchAuditLogs();
    setAuditLogs(data);
    setFilteredLogs(data);
    setLoading(false);
  };

  // Filter logs based on search and filters
  useEffect(() => {
    let filtered = auditLogs;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.target_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Action filter
    if (actionFilter !== "all") {
      filtered = filtered.filter(log => 
        log.action?.toLowerCase().includes(actionFilter.toLowerCase())
      );
    }

    // Date filter
    if (dateFilter !== "all") {
      const now = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case "today":
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(log => new Date(log.timestamp) >= filterDate);
          break;
        case "week":
          filterDate.setDate(now.getDate() - 7);
          filtered = filtered.filter(log => new Date(log.timestamp) >= filterDate);
          break;
        case "month":
          filterDate.setMonth(now.getMonth() - 1);
          filtered = filtered.filter(log => new Date(log.timestamp) >= filterDate);
          break;
      }
    }

    setFilteredLogs(filtered);
  }, [auditLogs, searchTerm, actionFilter, dateFilter]);

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'admin_login':
      case 'login':
      case 'connect':
        return <User className="h-4 w-4 text-green-500" />;
      case 'candidate_deleted':
      case 'delete':
      case 'remove':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'candidate_viewed':
      case 'cv_downloaded':
        return <Eye className="h-4 w-4 text-blue-500" />;
      case 'candidate_restored':
        return <RotateCcw className="h-4 w-4 text-green-500" />;
      case 'update':
      case 'modify':
        return <Edit3 className="h-4 w-4 text-blue-500" />;
      case 'insert':
        return <Plus className="h-4 w-4 text-green-500" />;
      case 'data_exported':
        return <Download className="h-4 w-4 text-purple-500" />;
      default:
        return <Shield className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActionVariant = (action: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (action.toLowerCase()) {
      case 'candidate_deleted':
      case 'delete':
      case 'remove':
        return 'destructive';
      case 'admin_login':
      case 'candidate_restored':
      case 'login':
      case 'connect':
      case 'insert':
        return 'default';
      case 'candidate_viewed':
      case 'cv_downloaded':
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
          Logs d'Audit ({filteredLogs.length}/{auditLogs.length})
        </CardTitle>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            <Input
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-48"
            />
          </div>
          
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes actions</SelectItem>
              <SelectItem value="login">Connexions</SelectItem>
              <SelectItem value="delete">Suppressions</SelectItem>
              <SelectItem value="update">Modifications</SelectItem>
              <SelectItem value="insert">Créations</SelectItem>
              <SelectItem value="view">Consultations</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Période" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              <SelectItem value="today">Aujourd'hui</SelectItem>
              <SelectItem value="week">7 derniers jours</SelectItem>
              <SelectItem value="month">30 derniers jours</SelectItem>
            </SelectContent>
          </Select>
          
          <Button
            variant="outline"
            size="sm"
            onClick={loadAuditLogs}
            className="flex items-center gap-1"
          >
            <RefreshCw className="h-3 w-3" />
            Actualiser
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {filteredLogs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              {auditLogs.length === 0 ? "Aucun log d'audit disponible" : "Aucun résultat pour ces filtres"}
            </p>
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
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-sm">
                    {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm:ss', { locale: fr })}
                  </TableCell>
                  <TableCell className="font-medium text-sm">
                    {log.user_email || 'Système'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getActionVariant(log.action)} className="flex items-center gap-1 w-fit">
                      {getActionIcon(log.action)}
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    <span className="text-muted-foreground">
                      {log.target_type}
                      {log.target_id && (
                        <span className="text-xs block">
                          ID: {log.target_id.substring(0, 8)}...
                        </span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm max-w-xs">
                    <div className="truncate" title={log.details}>
                      {log.details || '-'}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {log.ip_address || '-'}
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