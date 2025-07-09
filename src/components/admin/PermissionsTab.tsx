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
import { UserCog, Shield, Plus, Edit } from "lucide-react";
import { useAdminData } from "@/hooks/useAdminData";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const PermissionsTab = () => {
  const { fetchUserPermissions } = useAdminData();
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPermissions = async () => {
    setLoading(true);
    const data = await fetchUserPermissions();
    setPermissions(data);
    setLoading(false);
  };

  useEffect(() => {
    loadPermissions();
  }, []);

  const getRoleVariant = (role: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'destructive';
      case 'moderator':
        return 'default';
      case 'user':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const formatPermissions = (perms: any) => {
    if (!perms || typeof perms !== 'object') return 'Aucune permission';
    
    const permissionsList = Object.entries(perms)
      .filter(([_, value]) => value === true)
      .map(([key, _]) => key);
    
    return permissionsList.length > 0 
      ? permissionsList.slice(0, 3).join(', ') + (permissionsList.length > 3 ? '...' : '')
      : 'Aucune permission';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Chargement des permissions...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <UserCog className="h-5 w-5" />
          Gestion des Permissions ({permissions.length})
        </CardTitle>
        <Button size="sm" className="flex items-center gap-1">
          <Plus className="h-4 w-4" />
          Ajouter un utilisateur
        </Button>
      </CardHeader>
      <CardContent>
        {permissions.length === 0 ? (
          <div className="text-center py-8">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Aucune permission configurée</p>
            <p className="text-sm text-muted-foreground mt-2">
              Commencez par ajouter des utilisateurs et définir leurs rôles
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Utilisateur</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Modifié le</TableHead>
                <TableHead>Modifié par</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {permissions.map((permission) => (
                <TableRow key={permission.id}>
                  <TableCell className="font-medium">
                    {permission.full_name}
                  </TableCell>
                  <TableCell>{permission.email}</TableCell>
                  <TableCell>
                    <Badge variant={getRoleVariant(permission.role)}>
                      {permission.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground max-w-xs truncate">
                      {formatPermissions(permission.permissions)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {permission.last_modified 
                      ? format(new Date(permission.last_modified), 'dd MMM yyyy', { locale: fr })
                      : 'Jamais'
                    }
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {permission.modified_by}
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline" className="flex items-center gap-1">
                      <Edit className="h-3 w-3" />
                      Modifier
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

export default PermissionsTab;