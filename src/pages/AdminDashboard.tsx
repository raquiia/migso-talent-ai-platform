import { useEffect } from "react";
import AdminTabs from "@/components/admin/AdminTabs";
import { auditActions } from "@/lib/audit";

// TEMPORAIRE: Accès admin sans authentification
// À restaurer lors de l'implémentation du SSO Azure
const AdminDashboard = () => {
  // Log admin access
  useEffect(() => {
    auditActions.adminLogin();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Administration MIGSO
          </h1>
          <p className="text-muted-foreground mt-2">
            Gestion des candidats et analyse des données
          </p>
        </div>
        
        <AdminTabs />
      </div>
    </div>
  );
};

export default AdminDashboard;