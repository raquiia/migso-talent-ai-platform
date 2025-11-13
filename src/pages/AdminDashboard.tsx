import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import AdminTabs from "@/components/admin/AdminTabs";
import PasswordChangeCard from "@/components/admin/PasswordChangeCard";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { auditActions } from "@/lib/audit";

const AdminDashboard = () => {
  const { isAdmin, isAuthenticated, loading } = useAdminCheck();

  // Log admin access
  useEffect(() => {
    if (isAdmin) {
      auditActions.adminLogin();
    }
  }, [isAdmin]);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Vérification des permissions...</p>
        </div>
      </div>
    );
  }

  // Redirect to auth if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  // Redirect to access denied page if authenticated but not admin
  if (!isAdmin) {
    return <Navigate to="/access-denied" replace />;
  }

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
        
        <PasswordChangeCard />
        
        <AdminTabs />
      </div>
    </div>
  );
};

export default AdminDashboard;