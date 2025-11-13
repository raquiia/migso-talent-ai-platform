import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Trash2, 
  BarChart3, 
  FileSearch, 
  UserCog, 
  Shield,
  Sparkles
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import CandidatesTab from "./CandidatesTab";
import DeletedCandidatesTab from "./DeletedCandidatesTab";
import AnalyticsTab from "./AnalyticsTab";
import AuditLogsTab from "./AuditLogsTab";
import PermissionsTab from "./PermissionsTab";
import GDPRTab from "./GDPRTab";
import AdminAIChatTab from "./AdminAIChatTab";

const AdminTabs = () => {
  const [deletedCount, setDeletedCount] = useState(0);

  return (
    <Tabs defaultValue="candidates" className="w-full">
      <TabsList className="grid w-full grid-cols-7 bg-white/50 backdrop-blur-sm border">
        <TabsTrigger value="candidates" className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          <span className="hidden sm:inline">Candidats</span>
        </TabsTrigger>
        
        <TabsTrigger value="deleted" className="flex items-center gap-2">
          <Trash2 className="h-4 w-4" />
          <span className="hidden sm:inline">Supprimés</span>
          {deletedCount > 0 && (
            <Badge variant="destructive" className="ml-1">
              {deletedCount}
            </Badge>
          )}
        </TabsTrigger>
        
        <TabsTrigger value="analytics" className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          <span className="hidden sm:inline">Analytique</span>
        </TabsTrigger>
        
        <TabsTrigger value="audit" className="flex items-center gap-2">
          <FileSearch className="h-4 w-4" />
          <span className="hidden sm:inline">Logs</span>
        </TabsTrigger>
        
        <TabsTrigger value="permissions" className="flex items-center gap-2">
          <UserCog className="h-4 w-4" />
          <span className="hidden sm:inline">Permissions</span>
        </TabsTrigger>
        
        <TabsTrigger value="gdpr" className="flex items-center gap-2">
          <Shield className="h-4 w-4" />
          <span className="hidden sm:inline">RGPD</span>
        </TabsTrigger>
        
        <TabsTrigger value="ai-chat" className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">Assistant IA</span>
        </TabsTrigger>
      </TabsList>

      <div className="mt-6">
        <TabsContent value="candidates" className="space-y-6">
          <CandidatesTab />
        </TabsContent>

        <TabsContent value="deleted" className="space-y-6">
          <DeletedCandidatesTab onCountChange={setDeletedCount} />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <AnalyticsTab />
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <AuditLogsTab />
        </TabsContent>

        <TabsContent value="permissions" className="space-y-6">
          <PermissionsTab />
        </TabsContent>

        <TabsContent value="gdpr" className="space-y-6">
          <GDPRTab />
        </TabsContent>

        <TabsContent value="ai-chat" className="space-y-6">
          <AdminAIChatTab />
        </TabsContent>
      </div>
    </Tabs>
  );
};

export default AdminTabs;