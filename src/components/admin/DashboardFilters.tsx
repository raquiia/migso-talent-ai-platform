import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Search, Filter, X, ChevronDown } from "lucide-react";
import { CandidateData } from "@/hooks/useAdminData";
import { useFilters } from "@/hooks/useFilters";

interface DashboardFiltersProps {
  candidates: CandidateData[];
  onFilter: (filtered: CandidateData[]) => void;
}

const DashboardFilters = ({ candidates, onFilter }: DashboardFiltersProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const {
    filters,
    activeFiltersCount,
    updateFilter,
    clearFilters,
    getFilteredCandidates
  } = useFilters(candidates);

  useEffect(() => {
    const filtered = getFilteredCandidates(searchQuery);
    onFilter(filtered);
  }, [filters, searchQuery, candidates, getFilteredCandidates, onFilter]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const removeFilter = (key: string, value?: string) => {
    if (value) {
      const currentValues = filters[key] as string[];
      updateFilter(key, currentValues.filter(v => v !== value));
    } else {
      updateFilter(key, key === 'dateRange' ? 'all' : []);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        {/* Barre de recherche principale */}
        <div className="flex gap-4 items-center mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom, email, compétences..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filtres
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {activeFiltersCount}
                  </Badge>
                )}
                <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </Button>
            </CollapsibleTrigger>

            {/* Filtres avancés */}
            <CollapsibleContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t">
                {/* Les filtres seront implémentés ici */}
                <div className="text-sm text-muted-foreground">
                  Filtres avancés en cours d'implémentation...
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {activeFiltersCount > 0 && (
            <Button 
              variant="ghost" 
              onClick={clearFilters}
              className="text-muted-foreground"
            >
              Réinitialiser
            </Button>
          )}
        </div>

        {/* Badges des filtres actifs */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {Object.entries(filters).map(([key, value]) => {
              if (key === 'dateRange' && value !== 'all') {
                return (
                  <Badge key={key} variant="outline" className="bg-primary/5 border-primary/20">
                    Période: {value}
                    <X 
                      className="h-3 w-3 ml-1 cursor-pointer" 
                      onClick={() => removeFilter(key)}
                    />
                  </Badge>
                );
              }
              if (Array.isArray(value) && value.length > 0) {
                return value.map(item => (
                  <Badge key={`${key}-${item}`} variant="outline" className="bg-primary/5 border-primary/20">
                    {item}
                    <X 
                      className="h-3 w-3 ml-1 cursor-pointer" 
                      onClick={() => removeFilter(key, item)}
                    />
                  </Badge>
                ));
              }
              return null;
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DashboardFilters;