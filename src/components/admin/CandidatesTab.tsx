import { useState, useEffect } from "react";
import DashboardStats from "./DashboardStats";
import DashboardFilters from "./DashboardFilters";
import CandidatesTable from "./CandidatesTable";
import { useAdminData } from "@/hooks/useAdminData";
import { Loader2 } from "lucide-react";

const CandidatesTab = () => {
  const { candidates, loading, error, refreshData } = useAdminData();
  const [filteredCandidates, setFilteredCandidates] = useState(candidates);

  useEffect(() => {
    setFilteredCandidates(candidates);
  }, [candidates]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Chargement des données...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Erreur lors du chargement des données</p>
        <p className="text-sm text-muted-foreground mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardStats candidates={candidates} />
      
      <DashboardFilters 
        candidates={candidates}
        onFilter={setFilteredCandidates}
      />
      
      <CandidatesTable 
        candidates={filteredCandidates}
        onDataChange={refreshData}
      />
    </div>
  );
};

export default CandidatesTab;