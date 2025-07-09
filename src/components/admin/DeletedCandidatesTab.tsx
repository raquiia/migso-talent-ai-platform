import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface DeletedCandidatesTabProps {
  onCountChange: (count: number) => void;
}

const DeletedCandidatesTab = ({ onCountChange }: DeletedCandidatesTabProps) => {
  useEffect(() => {
    // TODO: Fetch deleted candidates count
    onCountChange(0);
  }, [onCountChange]);

  return (
    <Card>
      <CardContent className="py-8 text-center">
        <p className="text-muted-foreground">Onglet Candidats Supprimés en cours de développement</p>
      </CardContent>
    </Card>
  );
};

export default DeletedCandidatesTab;